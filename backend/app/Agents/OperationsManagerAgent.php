<?php

namespace App\Agents;

use App\Models\AgentRun;
use App\Models\AgentTask;
use App\Services\TaskEngine;

/**
 * AI COO — keeps the queue moving.
 *
 * Deliberately contains no LLM call. Everything it does is a decision with a
 * correct answer: is this task past its deadline, has that one been RUNNING
 * since a process died, does this department have anyone who can do the work.
 * Asking a model those questions would add cost, latency and a failure mode,
 * and would sometimes get them wrong.
 *
 * It is an agent rather than a cron script because it belongs to the fleet:
 * it self-regulates on a schedule, reports through the same logs, and is
 * subject to the same kill switch.
 *
 * Responsibilities:
 *   1. Assign unassigned tasks to an agent that can actually perform them
 *   2. Recover tasks stranded in RUNNING by a dead process
 *   3. Escalate tasks past their deadline
 *   4. Report queue depth so a growing backlog is visible before it matters
 */
class OperationsManagerAgent extends BaseAgent
{
    protected function key(): string { return 'operations_manager'; }

    /** Consecutive failed runs after which an agent is paused. */
    private const PAUSE_AFTER_FAILURES = 6;

    /**
     * Never paused automatically. Silencing a monitor because it keeps failing
     * removes the thing that would tell anyone something is wrong.
     */
    private const NEVER_PAUSE = [
        'operations_manager', 'security_audit', 'devops_monitor', 'integration_health',
        'qa_manager', 'development_manager',
    ];

    /** A task RUNNING longer than this had its process die under it. */
    private const STUCK_AFTER_MINUTES = 30;

    protected function run(): AgentResult
    {
        $engine = app(TaskEngine::class);

        $moved     = $engine->tick();
        $assigned  = $this->assignUnassigned();
        $recovered = $this->recoverStuck($engine);
        $breached  = $this->escalateOverdue($engine);
        $paused    = $this->pauseChronicFailures();

        $depth = AgentTask::whereNotIn('status', AgentTask::TERMINAL)->count();
        $oldest = AgentTask::whereNotIn('status', AgentTask::TERMINAL)
            ->orderBy('created_at')->value('created_at');

        // A backlog that is merely large is not necessarily a problem; one that
        // is old is. But "old" has two causes that need opposite responses, and
        // conflating them produced 1,683 identical warnings about a queue that
        // was not stalled at all — it was waiting for a person, correctly.
        //
        // Tasks marked approval_required are assigned to a human by design (no
        // agent may reconnect OAuth or touch production infrastructure). Those
        // are BLOCKED, not undrained, and the action is to answer them.
        $awaitingApproval = AgentTask::whereNotIn('status', AgentTask::TERMINAL)
            ->where('approval_required', true)->count();
        $unblocked = $depth - $awaitingApproval;

        $oldestUnblocked = AgentTask::whereNotIn('status', AgentTask::TERMINAL)
            ->where('approval_required', false)
            ->orderBy('created_at')->value('created_at');

        if ($oldestUnblocked && $oldestUnblocked->diffInHours(now()) > 24) {
            $this->warning(sprintf(
                'Oldest unblocked task is %d hours old — %d task(s) nothing is claiming.',
                (int) $oldestUnblocked->diffInHours(now()),
                $unblocked,
            ));
        }

        if ($awaitingApproval > 0) {
            $this->info(sprintf(
                '%d task(s) awaiting human approval (oldest %dh) — blocked by design, not stalled.',
                $awaitingApproval,
                $oldest ? (int) $oldest->diffInHours(now()) : 0,
            ));
        }

        $this->maybeSendDailyReport();

        $parts = array_filter([
            $assigned  ? "{$assigned} assigned"       : null,
            $recovered ? "{$recovered} recovered"     : null,
            $breached  ? "{$breached} escalated"      : null,
            $paused    ? "{$paused} agent(s) paused"  : null,
            $moved['requeued']  ? "{$moved['requeued']} re-queued"  : null,
            $moved['unblocked'] ? "{$moved['unblocked']} unblocked" : null,
        ]);

        return AgentResult::success(
            $parts ? implode(', ', $parts) . "; {$depth} open" : "queue steady; {$depth} open",
            [
                'assigned'   => $assigned,
                'recovered'  => $recovered,
                'escalated'  => $breached,
                'open_tasks' => $depth,
            ],
        );
    }

    /**
     * Stop an agent that fails every run, and tell a person.
     *
     * An agent failing run after run on a 30-minute schedule keeps spending AI
     * calls, keeps writing error rows that bury everything else, and - for the
     * outbound agents - keeps retrying mail. Six consecutive failures is well
     * past a transient fault. Pausing is reversible from the dashboard and is
     * always escalated, so it can never be a silent fix.
     */
    private function pauseChronicFailures(): int
    {
        if (! $this->can('agents.pause')) {
            return 0;
        }

        $paused = 0;

        $chronic = AgentRun::where('enabled', true)
            ->where('fail_streak', '>=', self::PAUSE_AFTER_FAILURES)
            ->whereNotIn('agent_key', self::NEVER_PAUSE)
            ->get();

        foreach ($chronic as $agent) {
            $config = $agent->config ?? [];
            $config['paused'] = [
                'by'             => $this->key(),
                'at'             => now()->toDateTimeString(),
                'after_failures' => (int) $agent->fail_streak,
                'last_error'     => mb_substr((string) $agent->last_summary, 0, 300),
            ];

            // Reset the streak so a re-enabled agent gets a fresh set of tries
            // instead of being paused again by its very next failure.
            $agent->update(['enabled' => false, 'fail_streak' => 0, 'config' => $config]);

            $this->warning(sprintf(
                'Paused %s after %d consecutive failed runs: %s',
                $agent->agent_key, $config['paused']['after_failures'], $config['paused']['last_error'],
            ));

            \App\Services\EventBus::emit('AGENT_FAILING', [
                'agent'      => $agent->agent_key,
                'paused'     => true,
                'streak'     => $config['paused']['after_failures'],
                'last_error' => $config['paused']['last_error'],
                'resume'     => 'Fix the cause, then re-enable the agent in the dashboard.',
            ], null, 'critical', $this->key());

            $paused++;
        }

        return $paused;
    }

    /**
     * Route unassigned tasks to someone who can do them.
     *
     * A task nobody can perform is escalated rather than parked: an unassignable
     * task that silently waits is indistinguishable from one being worked on.
     */
    private function assignUnassigned(): int
    {
        $capable = $this->agentsThatAcceptWork();
        $count   = 0;

        // Both genuinely unassigned tasks AND tasks routed to an agent that
        // does not accept delegated work. The second kind is the dangerous
        // one: it looks assigned, so it reads as in-progress while sitting
        // PENDING forever because nothing will ever claim it.
        $pending = AgentTask::whereNotIn('status', AgentTask::TERMINAL)
            ->where(function ($q) use ($capable) {
                $q->whereNull('assigned_agent');

                if ($capable) {
                    $q->orWhereNotIn('assigned_agent', $capable);
                }
            })
            ->orderBy('priority')
            ->limit(50)
            ->get();

        foreach ($pending as $task) {
            // A task ROUTED to a named agent is not reassignable.
            //
            // Substituting a different agent from the same department produces
            // work nobody asked for while looking successful. Observed exactly
            // once, in testing: "check whether content decay explains the
            // ranking drop" was handed to technical_seo, which crawled two URLs
            // and completed it with entirely valid evidence for a question it
            // had not been asked. The department is not a capability.
            if ($task->assigned_agent && ! in_array($task->assigned_agent, $capable, true)) {
                app(TaskEngine::class)->escalate($task, sprintf(
                    "routed to '%s', which does not accept delegated work; " .
                    'not reassigned because another agent would answer a different question',
                    $task->assigned_agent,
                ));
                continue;
            }

            $candidates = array_values(array_intersect(
                config("agents.departments.{$task->department}.agents", []),
                $capable,
            ));

            if (! $candidates) {
                // Escalation routes marked approval_required are meant to sit
                // waiting for a human — those are not unassignable, they are
                // assigned to a person.
                if ($task->approval_required) {
                    continue;
                }

                app(TaskEngine::class)->escalate($task, sprintf(
                    "no agent in department '%s' accepts delegated work%s",
                    $task->department,
                    $task->assigned_agent ? " (routed to '{$task->assigned_agent}', which does not)" : '',
                ));
                continue;
            }

            // Fewest open tasks wins — crude, but it is real load balancing
            // rather than always picking the first name in the list.
            usort($candidates, fn ($a, $b) => $this->openCountFor($a) <=> $this->openCountFor($b));

            $task->update(['assigned_agent' => $candidates[0]]);
            $count++;
        }

        return $count;
    }


    /**
     * Fire the executive report once a day, from the tick we already have.
     *
     * The alternative was asking the owner to add a second hPanel cron entry.
     * Riding the existing schedule means the report starts arriving without
     * anyone touching the server, which is the difference between a feature
     * that works and one that waits on a task nobody gets to.
     */
    private function maybeSendDailyReport(): void
    {
        $marker = storage_path('app/exec-report-last-sent');

        if (is_file($marker) && date('Y-m-d', filemtime($marker)) === now()->toDateString()) {
            return;
        }

        // Early morning only, so the report covers a whole day rather than
        // whatever happened to have run by mid-afternoon.
        if ((int) now()->format('G') < 6) {
            return;
        }

        try {
            \Illuminate\Support\Facades\Artisan::call('agents:daily-report', ['--send' => true]);
            @touch($marker);
            $this->info('daily executive report sent');
        } catch (\Throwable $e) {
            $this->warning('could not send daily report: ' . $e->getMessage());
        }
    }

    /** Tasks left RUNNING by a process that died mid-run. */
    private function recoverStuck(TaskEngine $engine): int
    {
        $stuck = AgentTask::where('status', AgentTask::RUNNING)
            ->where('started_at', '<', now()->subMinutes(self::STUCK_AFTER_MINUTES))
            ->get();

        foreach ($stuck as $task) {
            // Through fail() rather than straight back to PENDING, so a task
            // that reliably kills its process still exhausts retries and
            // escalates instead of looping forever.
            $engine->fail($task, sprintf(
                'stranded in RUNNING for over %d minutes; assuming the process died',
                self::STUCK_AFTER_MINUTES,
            ));
        }

        return $stuck->count();
    }

    private function escalateOverdue(TaskEngine $engine): int
    {
        $overdue = AgentTask::whereNotNull('deadline')
            ->where('deadline', '<', now())
            ->whereNotIn('status', array_merge(AgentTask::TERMINAL, [AgentTask::RETRYING]))
            ->get();

        foreach ($overdue as $task) {
            $engine->escalate($task, 'missed its deadline of ' . $task->deadline->toDateTimeString());
        }

        return $overdue->count();
    }

    /** Agent keys whose class actually implements runTask(). */
    private function agentsThatAcceptWork(): array
    {
        $keys = [];

        foreach (BaseAgent::all() as $agent) {
            $ref    = new \ReflectionMethod($agent, 'handlesTasks');
            $ref->setAccessible(true);

            if ($ref->invoke($agent) === true) {
                $keys[] = $agent->keyName();
            }
        }

        return $keys;
    }

    private function openCountFor(string $agentKey): int
    {
        return AgentTask::where('assigned_agent', $agentKey)
            ->whereNotIn('status', AgentTask::TERMINAL)
            ->count();
    }
}
