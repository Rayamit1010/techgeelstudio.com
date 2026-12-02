<?php

namespace App\Services;

use App\Models\AgentTask;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * The task lifecycle.
 *
 * Two rules drive the design.
 *
 * First: an agent may not mark its own work complete without evidence. The
 * whole point of a task engine here is that "SEO fixed" and "email sent" stop
 * being claims and start being records. complete() rejects an empty evidence
 * set for exactly that reason.
 *
 * Second: failure is not the same as giving up. A failed task retries with
 * backoff until max_retries, then escalates to a human rather than silently
 * sitting in FAILED where nobody looks.
 */
class TaskEngine
{
    /** Tasks are leased while running so a killed cron process cannot strand work forever. */
    private const RUN_LEASE_MINUTES = 20;

    /**
     * Claim the next runnable task for an agent.
     *
     * Locks the row so two overlapping cron ticks cannot both pick up the same
     * task — which is a live risk here, because agents:run and the event
     * dispatcher share a schedule.
     */
    public function claim(string $agentKey): ?AgentTask
    {
        return DB::transaction(function () use ($agentKey) {
            $task = AgentTask::runnable()
                ->where('assigned_agent', $agentKey)
                ->orderBy('priority')
                ->orderBy('id')
                ->lockForUpdate()
                ->first();

            if (! $task) {
                return null;
            }

            // Dependencies are checked after locking, not before: another tick
            // may have completed the blocker in between.
            if (! $task->dependenciesSatisfied()) {
                $task->update(['status' => AgentTask::WAITING]);

                return null;
            }

            $task->update([
                'status'     => AgentTask::RUNNING,
                'started_at' => now(),
            ]);

            return $task;
        });
    }

    /**
     * Mark a task done.
     *
     * @param  array  $evidence  What proves it happened — an id, a URL, a row
     *                           count, an API response. Refused if empty.
     */
    public function complete(AgentTask $task, array $output = [], array $evidence = [], ?int $confidence = null): AgentTask
    {
        if (! $evidence) {
            throw new \InvalidArgumentException(
                "Task {$task->task_uid} cannot be completed without evidence. " .
                'Record what proves the work happened, or fail the task instead.'
            );
        }

        $task->update([
            'status'       => AgentTask::COMPLETED,
            'output'       => $output,
            'evidence'     => $evidence,
            'confidence'   => $confidence,
            'error'        => null,
            'completed_at' => now(),
        ]);

        return $task;
    }

    /**
     * Record a failure, and decide whether to retry or escalate.
     *
     * Backoff is expressed as a deadline push rather than a sleep: nothing here
     * runs long enough to sleep, and a cron tick that blocks would delay every
     * other agent behind it.
     */
    public function fail(AgentTask $task, string $error): AgentTask
    {
        $task->increment('retry_count');
        $task->refresh();

        if (! $task->hasRetriesLeft()) {
            return $this->escalate(
                $task,
                "exhausted {$task->max_retries} retries; last error: {$error}"
            );
        }

        // Add bounded jitter so a burst of failures does not make every task
        // wake on the same minute and hammer the same provider again.
        $baseMinutes = min(60, 2 ** $task->retry_count); // 2, 4, 8...60
        $jitter       = random_int(0, max(1, (int) ceil($baseMinutes * 0.25)));
        $backoffMinutes = $baseMinutes + $jitter;

        $task->update([
            'status'   => AgentTask::RETRYING,
            'error'    => mb_substr($error, 0, 2000),
            'deadline' => now()->addMinutes($backoffMinutes),
        ]);

        Log::warning("task retrying: {$task->task_uid}", [
            'attempt' => $task->retry_count,
            'in_min'  => $backoffMinutes,
        ]);

        return $task;
    }

    /** Stop, and put it in front of a human. */
    public function escalate(AgentTask $task, string $reason): AgentTask
    {
        $task->update([
            'status' => AgentTask::ESCALATED,
            'error'  => mb_substr($reason, 0, 2000),
        ]);

        EventBus::emit('TASK_ESCALATED', [
            'task_uid'  => $task->task_uid,
            'objective' => $task->objective,
            'reason'    => $reason,
        ], $task->client_id, 'warning', 'task_engine');

        Log::error("task escalated: {$task->task_uid}", ['reason' => $reason]);

        return $task;
    }

    /** Grant the approval a Level-B task is waiting on. */
    public function approve(AgentTask $task, string $approvedBy): AgentTask
    {
        $task->update([
            'approved_at' => now(),
            'approved_by' => $approvedBy,
            'status'      => AgentTask::PENDING,
        ]);

        return $task;
    }

    /**
     * Move RETRYING tasks whose backoff has elapsed back into the queue, and
     * un-block WAITING tasks whose dependencies have since completed.
     */
    public function tick(): array
    {
        $recovered = $this->recoverStaleRuns();

        $requeued = AgentTask::where('status', AgentTask::RETRYING)
            ->where(fn ($q) => $q->whereNull('deadline')->orWhere('deadline', '<=', now()))
            ->update(['status' => AgentTask::PENDING]);

        $unblocked = 0;
        foreach (AgentTask::where('status', AgentTask::WAITING)->get() as $task) {
            if ($task->dependenciesSatisfied()) {
                $task->update(['status' => AgentTask::PENDING]);
                $unblocked++;
            }
        }

        return ['requeued' => $requeued + $recovered, 'unblocked' => $unblocked, 'recovered' => $recovered];
    }

    /**
     * Recover tasks whose worker died after claiming them. This is deliberately
     * conservative: only RUNNING tasks with an old heartbeat are re-queued,
     * and the normal retry ladder still decides whether they eventually
     * escalate to a human.
     */
    private function recoverStaleRuns(): int
    {
        $stale = AgentTask::where('status', AgentTask::RUNNING)
            ->whereNotNull('started_at')
            ->where('started_at', '<=', now()->subMinutes(self::RUN_LEASE_MINUTES))
            ->get();

        $recovered = 0;
        foreach ($stale as $task) {
            $this->fail($task, 'Recovered stale worker lease after ' . self::RUN_LEASE_MINUTES . ' minutes.');
            $recovered++;
            Log::warning('agent task recovered from stale lease', [
                'task_uid' => $task->task_uid,
                'agent' => $task->assigned_agent,
            ]);
        }

        return $recovered;
    }
}
