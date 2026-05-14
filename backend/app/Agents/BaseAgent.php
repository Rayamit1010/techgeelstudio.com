<?php

namespace App\Agents;

use App\Models\AgentLog;
use App\Models\AgentRun;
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
    private string   $runId;
    private AgentRun $record;

    // ── Public entry point ─────────────────────────────────────────────────

    public function execute(): AgentResult
    {
        $this->runId  = Str::uuid()->toString();
        $this->record = AgentRun::firstOrCreate(['agent_key' => $this->key()]);

        if (!$this->record->enabled) {
            return AgentResult::skipped('agent is disabled');
        }

        if (!$this->record->isDue()) {
            return AgentResult::skipped('cooldown not elapsed');
        }

        // Mark running
        $this->record->update(['last_status' => 'running']);
        $this->info('Agent started', ['run_id' => $this->runId]);

        try {
            $startMs = microtime(true);
            $result  = $this->run();
            $elapsed = round((microtime(true) - $startMs) * 1000);

            $this->record->increment('run_count');

            if ($result->success) {
                $this->record->increment('success_count');
                $this->info($result->summary, array_merge($result->metrics, ['elapsed_ms' => $elapsed]));
            } else {
                $this->record->increment('fail_count');
                $this->error($result->summary, $result->metrics);
            }

            $this->record->update([
                'last_run_at'   => now(),
                'last_status'   => $result->success ? 'success' : 'failed',
                'last_summary'  => $result->summary,
            ]);

            return $result;

        } catch (\Throwable $e) {
            $this->record->increment('run_count');
            $this->record->increment('fail_count');
            $this->error('Unhandled exception: ' . $e->getMessage(), [
                'exception' => get_class($e),
                'file'      => $e->getFile(),
                'line'      => $e->getLine(),
            ]);
            $this->record->update([
                'last_run_at'  => now(),
                'last_status'  => 'failed',
                'last_summary' => 'Exception: ' . $e->getMessage(),
            ]);

            return AgentResult::failure($e->getMessage());
        }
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
            new \App\Agents\ContentSchedulerAgent(),
            new \App\Agents\LeadNurtureAgent(),
            new \App\Agents\LeadScoringRefreshAgent(),
            new \App\Agents\StaleLeadReactivationAgent(),
            new \App\Agents\InvoiceCollectionAgent(),
            new \App\Agents\SocialAutoPublishAgent(),
            new \App\Agents\WeeklyAnalyticsAgent(),
            new \App\Agents\SeoContentGapAgent(),
        ];
    }

    /** Return only agents whose key matches the given list */
    public static function only(array $keys): array
    {
        return array_filter(self::all(), fn($a) => in_array($a->key(), $keys, true));
    }
}
