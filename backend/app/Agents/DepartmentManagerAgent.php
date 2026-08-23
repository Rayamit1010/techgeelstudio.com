<?php

namespace App\Agents;

use App\Models\AgentLog;
use App\Models\AgentRun;
use App\Models\AgentTask;
use App\Services\EventBus;
use App\Services\TaskEngine;

/**
 * Shared behaviour for a department manager.
 *
 * A manager that only forwarded tasks to its team would add latency, cost and
 * a failure mode while deciding nothing — so these do the four things a real
 * manager does that no individual agent can, because each requires looking
 * across the whole department:
 *
 *   1. Notice an agent failing repeatedly, rather than each run failing alone
 *   2. Notice an agent that has gone quiet
 *   3. Report the department's KPIs
 *   4. Escalate what the department cannot fix itself
 *
 * There is no LLM call here. Every judgement is a comparison against a
 * threshold, and a model asked to make it would cost money to be occasionally
 * wrong about arithmetic.
 *
 * Subclasses supply their department slug and their KPIs.
 */
abstract class DepartmentManagerAgent extends BaseAgent
{
    /** Consecutive failures before the manager treats it as a pattern. */
    protected const FAILURE_STREAK = 3;

    /** Multiple of an agent's own schedule after which silence is a problem. */
    protected const SILENCE_MULTIPLE = 3;

    /** Department slug, matching a key in config('agents.departments'). */
    abstract protected function department(): string;

    /**
     * Department KPIs as [label => value]. Numbers the department is
     * accountable for, not activity counts — "3 agents ran" is not a KPI.
     *
     * @return array<string, string|int|float>
     */
    abstract protected function kpis(): array;

    protected function run(): AgentResult
    {
        $team = $this->team();

        if (! $team) {
            // Not a failure: a department with no implemented agents is a
            // planned gap, and saying so beats inventing activity.
            return AgentResult::skipped("no agents assigned to '{$this->department()}'");
        }

        $failing = $this->failingAgents($team);
        $silent  = $this->silentAgents($team);
        $kpis    = $this->kpis();

        foreach ($kpis as $label => $value) {
            $this->info("KPI {$label}: {$value}");
        }

        foreach ($failing as $f) {
            $this->error(sprintf(
                '%s has failed %d run(s) in a row: %s',
                $f['agent'], $f['streak'], mb_substr($f['last_error'], 0, 120),
            ));
        }

        foreach ($silent as $s) {
            $this->warning(sprintf(
                '%s has not run for %d minutes (schedule: %s)',
                $s['agent'], $s['silent_minutes'], $s['schedule'],
            ));
        }

        // A department that cannot fix its own agent needs a person. Raised
        // once per agent per day so a persistent fault does not become noise.
        foreach ($failing as $f) {
            $this->escalateOnce($f['agent'], $f);
        }

        $summary = $failing || $silent
            ? sprintf(
                '%s: %d failing, %d silent, %d healthy',
                $this->department(), count($failing), count($silent),
                count($team) - count($failing) - count($silent),
            )
            : sprintf('%s: all %d agent(s) healthy', $this->department(), count($team));

        return AgentResult::success($summary, [
            'department' => $this->department(),
            'team'       => array_map(fn ($a) => $a->agent_key, $team),
            'failing'    => $failing,
            'silent'     => $silent,
            'kpis'       => $kpis,
        ]);
    }

    /** Enabled agents in this department, excluding the manager itself. */
    protected function team(): array
    {
        return AgentRun::where('department', $this->department())
            ->where('agent_key', '!=', $this->key())
            ->where('enabled', true)
            ->get()
            ->all();
    }

    /**
     * Agents whose recent runs are consistently failing.
     *
     * Reads the last few log lines rather than only last_status, because a
     * single successful run between failures resets the visible status while
     * the underlying fault continues.
     */
    protected function failingAgents(array $team): array
    {
        $out = [];

        foreach ($team as $agent) {
            $recent = AgentLog::where('agent_key', $agent->agent_key)
                ->whereIn('level', ['error', 'success', 'info'])
                ->latest('id')->limit(self::FAILURE_STREAK)->get();

            if ($recent->count() < self::FAILURE_STREAK) {
                continue;
            }

            if ($recent->every(fn ($l) => $l->level === 'error')) {
                $out[] = [
                    'agent'      => $agent->agent_key,
                    'streak'     => $recent->count(),
                    'last_error' => (string) $recent->first()->message,
                ];
            }
        }

        return $out;
    }

    /** Agents that have gone quiet for several times their own schedule. */
    protected function silentAgents(array $team): array
    {
        $out = [];

        foreach ($team as $agent) {
            if (! $agent->last_run_at) {
                continue;   // never run: the health monitor owns that case
            }

            $expected = AgentRun::scheduleToSeconds($agent->schedule) / 60;
            // abs(): Carbon 3 returns a signed diff, and the unsigned reading
            // of it is what left the whole fleet dead for 96 days.
            $silent   = (int) abs(now()->diffInMinutes($agent->last_run_at));

            if ($silent > $expected * self::SILENCE_MULTIPLE) {
                $out[] = [
                    'agent'          => $agent->agent_key,
                    'silent_minutes' => $silent,
                    'schedule'       => $agent->schedule,
                ];
            }
        }

        return $out;
    }

    /** One escalation per agent per day. */
    private function escalateOnce(string $agentKey, array $detail): void
    {
        $marker = storage_path("app/dept-escalated-{$agentKey}");

        if (is_file($marker) && date('Y-m-d', filemtime($marker)) === now()->toDateString()) {
            return;
        }

        EventBus::emit('AGENT_FAILING', [
            'agent'      => $agentKey,
            'department' => $this->department(),
            'streak'     => $detail['streak'],
            'last_error' => mb_substr($detail['last_error'], 0, 300),
        ], null, 'warning', $this->key());

        @touch($marker);
    }

    /** Convenience for KPI subclasses: tasks this department completed lately. */
    protected function tasksCompleted(int $days = 7): int
    {
        return AgentTask::where('department', $this->department())
            ->where('status', AgentTask::COMPLETED)
            ->where('completed_at', '>=', now()->subDays($days))
            ->count();
    }
}
