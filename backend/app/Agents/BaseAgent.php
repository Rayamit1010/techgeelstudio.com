<?php

namespace App\Agents;

use App\Models\AgentLog;
use App\Models\AgentRun;
use App\Models\AgentTask;
use App\Services\AiProviderService;
use App\Services\TaskEngine;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

/**
 * BaseAgent — all autonomous agents extend this class.
 *
 * Lifecycle:
 *   1. execute() is called by RunAgentsCommand
 *   2. isDue() check — skip if cooldown hasn't elapsed
 *   3. Mark agent as 'running'
 *   4. Call abstract run() — agent-specific logic
 *   5. Persist result: last_status, last_summary, counters, timing
 *   6. Log the summary line
 */
abstract class BaseAgent
{
    /** Unique identifier — must match the agent_key seeded in agent_runs table */
    abstract protected function key(): string;

    /** The core agent work. Return AgentResult::success() or ::failure(). */
    abstract protected function run(): AgentResult;

    // ── State ──────────────────────────────────────────────────────────────
    protected string   $runId;
    protected AgentRun $record;

    /**
     * The agent currently executing, or null outside a run.
     *
     * Read by ThrottleOutgoingMail so an outbound message can be attributed to
     * the agent that triggered it. Static because agents:run is a single
     * sequential process — there is no concurrency here to get wrong.
     */
    private static ?AgentRun $current = null;

    public static function currentRecord(): ?AgentRun
    {
        return self::$current;
    }

    // ── Identity and authority ─────────────────────────────────────────────

    /** Public read of the agent key. key() itself stays protected. */
    public function keyName(): string
    {
        return $this->key();
    }

    /**
     * Return the agent's effective runtime contract for dashboards and audits.
     *
     * This deliberately reports capability names and lifecycle flags only —
     * never secrets or provider credentials. Reading from AgentRun first means
     * an operator can safely narrow a single agent without changing the global
     * registry configuration.
     */
    public function capabilityProfile(): array
    {
        $record = $this->getRecord();

        return [
            'agent_key'        => $this->key(),
            'department'       => $record->department,
            'role'             => $record->role,
            'autonomy'         => $record->autonomy ?? config("agents.autonomy.{$this->key()}", 'A'),
            'permissions'      => $record->permissions ?? config("agents.permissions.{$this->key()}", []),
            'handles_tasks'    => $this->handlesTasks(),
            'event_driven'     => $this->wakesOnEvents(),
            'schedule'         => $record->schedule,
            'retry_limit'      => (int) $record->retry_limit,
            'health_status'    => $record->health_status,
            'kpis'             => $record->kpis ?? [],
            'execution_mode'   => $this->wakesOnEvents() ? 'event+schedule' : 'schedule',
            'health_score'     => $this->healthScore($record),
            'guardrails'       => [
                'approval_required_for_outbound' => in_array(($record->autonomy ?? config("agents.autonomy.{$this->key()}", 'A')), ['B', 'C'], true),
                'least_privilege' => true,
                'concurrency_lock' => true,
                'evidence_required' => $this->handlesTasks(),
            ],
            'budget'           => [
                'daily_calls' => $record->config['ai_daily_calls'] ?? config('ai.budget.per_agent_daily_calls'),
                'daily_usd'   => $record->cost_limit_usd ?: config('ai.budget.per_agent_daily_usd'),
            ],
        ];
    }

    /** A stable 0-100 operational score used by the dashboard and reports. */
    private function healthScore(AgentRun $record): int
    {
        if (! $record->enabled) return 0;
        if ((int) $record->fail_streak >= 3 || $record->health_status === 'failing') return 25;
        if ((int) $record->run_count === 0) return 70;

        $successRate = ((int) $record->success_count / max(1, (int) $record->run_count)) * 100;
        $penalty = min(30, (int) $record->fail_streak * 10);

        return (int) max(40, min(100, round($successRate - $penalty)));
    }

    /** Runtime metadata every advanced agent can attach to an outbound call or log. */
    protected function executionContext(array $extra = []): array
    {
        return array_merge([
            'agent_key' => $this->key(),
            'run_id'    => $this->runId ?? null,
            'trigger'   => $this->wakeResult !== null ? 'event' : 'schedule',
            'started_at'=> now()->toIso8601String(),
        ], $extra);
    }

    /** Deterministic key for idempotent external side effects. */
    protected function idempotencyKey(string $operation, string|int $subject): string
    {
        return hash('sha256', implode(':', [$this->key(), $operation, (string) $subject]));
    }

    /**
     * Least privilege: may this agent do the thing it is about to do?
     *
     * Denies by default. An agent with no permissions granted can do nothing
     * beyond read its own inputs, so a newly added agent is powerless until
     * something is granted explicitly in config/agents.php rather than
     * inheriting the fleet's authority by existing.
     */
    protected function can(string $permission): bool
    {
        $granted = $this->record->permissions
            ?? config("agents.permissions.{$this->key()}", []);

        return in_array($permission, (array) $granted, true);
    }

    /**
     * Assert a permission, or fail the run with a clear reason.
     *
     * Throws rather than returning false so a caller cannot ignore it and
     * carry on doing the thing anyway.
     */
    protected function requirePermission(string $permission): void
    {
        if (! $this->can($permission)) {
            throw new \RuntimeException(
                "Permission denied: agent '{$this->key()}' is not granted '{$permission}'."
            );
        }
    }

    /**
     * Provider outages are an operational dependency problem, not an agent
     * logic failure. Agents that catch provider exceptions internally can use
     * the same classification as execute(), so the dashboard does not turn a
     * quota/auth outage into a misleading red failure streak.
     */
    protected function isAiProviderUnavailable(\Throwable|string $error): bool
    {
        $message = strtolower($error instanceof \Throwable ? $error->getMessage() : $error);

        foreach ([
            'all ai providers', 'api key missing', 'incorrect api key',
            'invalid api key', 'unauthorized', 'quota', 'exceeded', 'billing',
            'insufficient_quota', 'rate limit', 'timed out', 'curl error 28',
            'service unavailable', 'bad gateway', 'budget reached',
        ] as $needle) {
            if (str_contains($message, $needle)) {
                return true;
            }
        }

        return false;
    }

    // ── Delegated work ─────────────────────────────────────────────────────

    /**
     * Does this agent accept delegated tasks from the queue?
     *
     * Opt-in, not opt-out. An agent that has not implemented runTask() would
     * otherwise claim tasks it cannot perform and fail them three times before
     * escalating - noisier and slower than simply never claiming them.
     */
    protected function handlesTasks(): bool
    {
        return $this->wakesOnEvents();
    }

    /**
     * Is this agent's whole job a sweep that an event can trigger?
     *
     * Most of the fleet polled on a timer for work that arrives as an event:
     * 15 agents woke every 30-60 minutes to log "Skipped: nothing to do". An
     * agent that returns true here gets its run() called as soon as a routed
     * event lands (within one 5-minute tick), and its schedule becomes a
     * safety sweep for anything an event failed to deliver.
     *
     * Only for agents whose run() is idempotent - it must find already-done
     * work already done - because a wake and a sweep can overlap.
     */
    protected function wakesOnEvents(): bool
    {
        return false;
    }

    /** Result of this tick's event-triggered sweep, so several events cost one sweep. */
    private ?AgentResult $wakeResult = null;

    private int $taskFailures = 0;

    /**
     * Perform one delegated task. Only called when handlesTasks() is true.
     *
     * Return failure rather than throwing for expected problems; the engine
     * handles the retry ladder either way.
     */
    protected function runTask(AgentTask $task): AgentResult
    {
        if ($this->wakesOnEvents()) {
            return $this->wake($task);
        }

        throw new \LogicException(
            "Agent '{$this->key()}' claims to handle tasks but has not implemented runTask()."
        );
    }

    /**
     * Claim and process queued work, newest priority first.
     *
     * Capped per tick so one agent with a deep backlog cannot monopolise the
     * cron run and starve the rest of the fleet.
     */
    private function wake(AgentTask $task): AgentResult
    {
        if ($this->wakeResult === null) {
            try {
                $this->wakeResult = $this->run();
            } catch (\Throwable $e) {
                $this->wakeResult = AgentResult::failure($e->getMessage());
            }
        }

        $event = (string) ($task->context['event'] ?? 'event');

        return $this->wakeResult->success
            ? AgentResult::success("{$event}: " . $this->wakeResult->summary, $this->wakeResult->metrics + ['woken_by' => $event])
            : AgentResult::failure("{$event}: " . $this->wakeResult->summary, $this->wakeResult->metrics + ['woken_by' => $event]);
    }

    /** An event-triggered sweep was this tick's run: record it like one. */
    private function recordWake(AgentResult $result, int $tasks, bool $eventTriggered = true): AgentResult
    {
        $summary = ($eventTriggered ? "woken by {$tasks} event task(s): " : "processed {$tasks} queued task(s): ") . $result->summary;

        $this->record->increment('run_count');
        $this->record->increment($result->success ? 'success_count' : 'fail_count');
        $this->record->update([
            // Restarts the safety-sweep timer: a sweep just ran.
            'last_run_at'  => now(),
            'last_status'  => $result->success ? 'success' : 'failed',
            'last_summary' => $summary,
            'fail_streak'  => $result->success ? 0 : (int) $this->record->fail_streak + 1,
        ]);

        return $result->success
            ? AgentResult::success($summary, $result->metrics)
            : AgentResult::failure($summary, $result->metrics);
    }

    private function drainTasks(int $max = 5): int
    {
        $engine = app(TaskEngine::class);
        $done   = 0;

        while ($done < $max && ($task = $engine->claim($this->key()))) {
            try {
                $result = $this->runTask($task);

                if ($result->success) {
                    // Evidence is required by the engine. Metrics are the real
                    // proof where an agent produced them; the summary is the
                    // floor, so a completion is never evidence-free.
                    $engine->complete(
                        $task,
                        $result->metrics,
                        $result->metrics ?: ['summary' => $result->summary],
                    );
                    $this->info("task completed: {$task->task_uid}", ['objective' => $task->objective]);
                } else {
                    $task->update(['output' => $result->metrics, 'evidence' => $result->metrics]);
                    $engine->fail($task, $result->summary);
                    $this->taskFailures++;
                }
            } catch (\Throwable $e) {
                $this->taskFailures++;
                $engine->fail($task, $e->getMessage());
                $this->warning("task failed: {$task->task_uid} - " . $e->getMessage());
            }

            $done++;
        }

        return $done;
    }

    // ── Public entry point ─────────────────────────────────────────────────

    /** Agents with no safe unlocked mode can opt out of the legacy fallback. */
    protected function requiresRunLock(): bool
    {
        return false;
    }

    public function execute(bool $force = false): AgentResult
    {
        // V2 fleet guard: prevent overlapping cron ticks, manual runs, and
        // event wakes from executing the same agent concurrently. A lock
        // failure is treated as a quiet skip; the next scheduled tick can
        // safely retry without creating duplicate sends or publishes.
        $lock = null;
        try {
            $lock = Cache::lock('agent:v2:run:' . $this->key(), 900);
            if (! $lock->get()) {
                return AgentResult::skipped('another run is already in progress');
            }
        } catch (\Throwable) {
            if ($this->requiresRunLock()) {
                return AgentResult::failure('Concurrency lock unavailable; no work attempted.');
            }
            // Some local test stores do not implement atomic locks. Preserve
            // existing execution behavior there; production stores do.
            $lock = null;
        }

        try {
            return $this->executeUnlocked($force);
        } finally {
            if ($lock) {
                try { $lock->release(); } catch (\Throwable) { /* best effort */ }
            }
        }
    }

    private function executeUnlocked(bool $force = false): AgentResult
    {
        $this->runId      = Str::uuid()->toString();
        $this->record     = AgentRun::firstOrCreate(['agent_key' => $this->key()]);
        $this->wakeResult = null;
        $this->taskFailures = 0;

        // Emergency stop for the whole fleet. Set AGENTS_ENABLED=false rather
        // than editing 21 rows or ripping out the cron entry under pressure.
        if (!config('ai.agents_enabled', true)) {
            return AgentResult::skipped('fleet halted by AGENTS_ENABLED=false');
        }

        if (!$this->record->enabled) {
            return AgentResult::skipped('agent is disabled');
        }

        // Delegated work runs regardless of the agent's own cooldown: a task
        // created by an event should be picked up on the next tick, not held
        // for up to a day because the agent's schedule says 'daily'.
        $tasksDone = 0;
        if ($this->handlesTasks()) {
            AiProviderService::attributeTo($this->key());
            self::$current = $this->record;
            try {
                $tasksDone = $this->drainTasks();
            } finally {
                AiProviderService::attributeTo(null);
                self::$current = null;
            }
        }

        if ($this->wakeResult !== null) {
            if ($this->taskFailures > 0 && $this->wakeResult->success) {
                $this->wakeResult = AgentResult::failure(
                    "{$this->taskFailures} event task(s) could not be completed",
                    $this->wakeResult->metrics + ['tasks_failed' => $this->taskFailures],
                );
            }
            return $this->recordWake($this->wakeResult, $tasksDone);
        }

        if ($this->taskFailures > 0) {
            return $this->recordWake(AgentResult::failure(
                "{$this->taskFailures} queued task(s) failed; successful task results are retained",
                ['tasks_failed' => $this->taskFailures, 'tasks_completed' => $tasksDone - $this->taskFailures],
            ), $tasksDone, false);
        }

        if (!$force && !$this->record->isDue()) {
            return $tasksDone > 0
                ? AgentResult::success("processed {$tasksDone} queued task(s)", ['tasks' => $tasksDone])
                : AgentResult::skipped('cooldown not elapsed');
        }

        // Mark running
        $this->record->update(['last_status' => 'running']);

        AiProviderService::attributeTo($this->key());
        self::$current = $this->record;

        try {
            $startMs = microtime(true);
            $result  = $this->run();
            $elapsed = round((microtime(true) - $startMs) * 1000);

            // Fold delegated work into the reported summary. Without this the
            // scheduled run's message is all that shows, so an agent that had
            // just qualified a lead from the queue reported "Skipped: no leads
            // awaiting AI qualification" — true of the sweep, and completely
            // misleading about what the agent actually did.
            if ($tasksDone > 0) {
                $result = $result->success
                    ? AgentResult::success(
                        "{$tasksDone} queued task(s); " . $result->summary,
                        $result->metrics + ['tasks' => $tasksDone],
                    )
                    : AgentResult::failure(
                        "{$tasksDone} queued task(s) done, then: " . $result->summary,
                        $result->metrics + ['tasks' => $tasksDone],
                    );
            }

            $this->record->increment('run_count');

            if ($result->success) {
                $this->record->increment('success_count');
                if ($this->worthLogging($result->summary)) {
                    $this->info($result->summary, array_merge($result->metrics, ['elapsed_ms' => $elapsed]));
                }
            } else {
                $this->record->increment('fail_count');
                $this->error($result->summary, $result->metrics);
            }

            $this->record->update([
                'last_run_at'   => now(),
                'last_status'   => $result->success ? 'success' : 'failed',
                'last_summary'  => $result->summary,
                // Consecutive failed RUNS. Error-level log rows could not stand
                // in for this: security_audit logs every critical finding at
                // error level, so a successful audit that found something read
                // as a failing agent.
                'fail_streak'   => $result->success ? 0 : (int) $this->record->fail_streak + 1,
            ]);

            return $result;

        } catch (\Throwable $e) {
            $this->record->increment('run_count');
            $msg = $e->getMessage();

            // Detect AI provider outages (quota, billing, auth) — skip gracefully
            // rather than counting as a hard failure.
            if ($this->isAiProviderUnavailable($msg)) {
                $this->warning('AI provider unavailable — skipped: ' . $msg);
                $this->record->update([
                    'last_run_at'  => now(),
                    'last_status'  => 'skipped',
                    'last_summary' => 'AI provider unavailable: ' . $msg,
                ]);
                return AgentResult::skipped('AI provider unavailable — add billing or switch provider');
            }

            $this->record->increment('fail_count');
            $this->error('Unhandled exception: ' . $msg, [
                'exception' => get_class($e),
                'file'      => $e->getFile(),
                'line'      => $e->getLine(),
            ]);
            $this->record->update([
                'last_run_at'  => now(),
                'last_status'  => 'failed',
                'last_summary' => 'Exception: ' . $msg,
                'fail_streak'  => (int) $this->record->fail_streak + 1,
            ]);

            return AgentResult::failure($msg);
        } finally {
            AiProviderService::attributeTo(null);
            self::$current = null;
        }
    }

    /**
     * Whether a successful run's summary adds anything to the log.
     *
     * Most log rows were noise: every run wrote "Agent started", and agents
     * polling every 5-30 minutes wrote "Skipped: no leads" or "queue steady"
     * hundreds of times a day. That buried the rows that matter, and blinded
     * the failure-streak check in DepartmentManagerAgent - a failing run wrote
     * "Agent started" (info) before its error, so three errors in a row never
     * appeared as three log rows in a row. last_run_at and last_summary still
     * record every run; the log keeps what changed.
     */
    private function worthLogging(string $summary): bool
    {
        if (str_starts_with($summary, 'Skipped:')) {
            return false;
        }

        return ! AgentLog::where('agent_key', $this->key())
            ->where('created_at', '>=', now()->subHours(6))
            ->where('message', $summary)
            ->exists();
    }

    // ── Logging helpers ────────────────────────────────────────────────────

    protected function info(string $message, array $context = []): void
    {
        $this->writeLog('info', $message, $context);
    }

    protected function success(string $message, array $context = []): void
    {
        $this->writeLog('success', $message, $context);
    }

    protected function warning(string $message, array $context = []): void
    {
        $this->writeLog('warning', $message, $context);
    }

    protected function error(string $message, array $context = []): void
    {
        $this->writeLog('error', $message, $context);
    }

    private function writeLog(string $level, string $message, array $context): void
    {
        AgentLog::create([
            'agent_key' => $this->key(),
            'run_id'    => $this->runId ?? 'bootstrap',
            'level'     => $level,
            'message'   => $message,
            'context'   => $context ?: null,
        ]);
    }

    // ── Config helper ──────────────────────────────────────────────────────

    /** Read a config value with a default fallback */
    protected function cfg(string $key, mixed $default = null): mixed
    {
        return ($this->record->config ?? [])[$key] ?? $default;
    }

    /**
     * Expose the agent's AgentRun record for external readers (controller, command).
     * Lazy-loads from DB if execute() has not been called yet.
     */
    public function getRecord(): AgentRun
    {
        if (!isset($this->record)) {
            $this->record = AgentRun::firstOrCreate(['agent_key' => $this->key()]);
        }
        return $this->record;
    }

    // ── Agent Registry ─────────────────────────────────────────────────────

    /**
     * Returns every concrete agent instance in execution priority order.
     * Add new agents here when created.
     */
    public static function all(): array
    {
        return [
            // ── Original agents ───────────────────────────────────────
            new \App\Agents\ContentSchedulerAgent(),
            new \App\Agents\LeadNurtureAgent(),
            new \App\Agents\LeadScoringRefreshAgent(),
            new \App\Agents\StaleLeadReactivationAgent(),
            new \App\Agents\InvoiceCollectionAgent(),
            new \App\Agents\SocialAutoPublishAgent(),
            new \App\Agents\WeeklyAnalyticsAgent(),
            new \App\Agents\SeoContentGapAgent(),

            // SEO self-heal. Both classes existed with live agent_runs rows but
            // were absent from this array, so agents:run never invoked them —
            // meaning on-page and technical SEO auto-fixing has been off since
            // long before the fleet-wide Carbon outage. Found by agents:health
            // reporting them overdue while the runner never mentioned them.
            new \App\Agents\OperationsManagerAgent(),
            new \App\Agents\SecurityAuditAgent(),
            new \App\Agents\DevOpsMonitorAgent(),
            new \App\Agents\IntegrationHealthAgent(),
            new \App\Agents\EmailAccountsAgent(),
            new \App\Agents\SearchConsoleAgent(),
            new \App\Agents\BacklinkProspectorAgent(),
            new \App\Agents\SeoManagerAgent(),
            new \App\Agents\ContentManagerAgent(),
            new \App\Agents\SmmManagerAgent(),
            new \App\Agents\AnalyticsManagerAgent(),
            new \App\Agents\DevelopmentManagerAgent(),
            new \App\Agents\QaManagerAgent(),
            new \App\Agents\ConversionFunnelAgent(),
            new \App\Agents\OnPageSeoFixAgent(),
            new \App\Agents\TechnicalSeoAgent(),

            // ── AGENT-01: Intelligent Lead Qualifier ──────────────────
            new \App\Agents\LeadQualifierAgent(),

            // ── AGENT-02: Instant Proposal Generator ──────────────────
            new \App\Agents\ProposalGeneratorAgent(),

            // ── AGENT-03: Lead Follow-Up Sequencer ────────────────────
            new \App\Agents\FollowUpSequencerAgent(),

            // ── AGENT-04: WhatsApp AI Responder ───────────────────────
            new \App\Agents\WhatsAppAiAgent(),

            // ── AGENT-05: Monthly Client Report ───────────────────────
            new \App\Agents\ClientReportAgent(),

            // ── AGENT-06: Renewal Intelligence ────────────────────────
            new \App\Agents\RenewalIntelligenceAgent(),

            // ── AGENT-07: Newsletter Composer ─────────────────────────
            new \App\Agents\NewsletterComposerAgent(),

            // ── AGENT-08: Competitor Intelligence ─────────────────────
            new \App\Agents\CompetitorIntelAgent(),

            // ── AGENT-09: Social Media Scheduler ──────────────────────
            new \App\Agents\SocialSchedulerAgent(),

            // ── AGENT-10: Ad Copy Generator ───────────────────────────
            new \App\Agents\AdCopyGeneratorAgent(),

            // ── AGENT-11: Client Health & Churn ───────────────────────
            new \App\Agents\ClientHealthAgent(),

            // ── AGENT-12: Support Ticket Classifier ───────────────────
            new \App\Agents\SupportClassifierAgent(),

            // ── AGENT-13: Blog Quality Gate ───────────────────────────
            new \App\Agents\BlogQualityAgent(),

            // ── AGENT-14: Image SEO Agent ─────────────────────────────
            new \App\Agents\ImageSeoAgent(),

            // ── AGENT-15: Invoice Intelligence ────────────────────────
            new \App\Agents\InvoiceIntelAgent(),

            // ── AGENT-16: Client Onboarding Sequencer ─────────────────
            new \App\Agents\OnboardingAgent(),

            // ── AGENT-17: Internal Knowledge Base ─────────────────────
            new \App\Agents\KnowledgeBaseAgent(),

            // ── AGENT-18: Performance Anomaly Detector ────────────────
            new \App\Agents\AnomalyDetectorAgent(),

            // ── AGENT-19: Subscriber Re-engagement & Sunset ───────────
            new \App\Agents\SubscriberReengagementAgent(),
        ];
    }

    /** Return only agents whose key matches the given list */
    public static function only(array $keys): array
    {
        return array_filter(self::all(), fn($a) => in_array($a->key(), $keys, true));
    }
}
