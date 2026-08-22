<?php

namespace App\Agents;

use App\Models\AgentLog;
use App\Models\AgentRun;
use App\Services\AiProviderService;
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

    // ── Identity and authority ─────────────────────────────────────────────

    /** Public read of the agent key. key() itself stays protected. */
    public function keyName(): string
    {
        return $this->key();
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

    // ── Public entry point ─────────────────────────────────────────────────

    public function execute(): AgentResult
    {
        $this->runId  = Str::uuid()->toString();
        $this->record = AgentRun::firstOrCreate(['agent_key' => $this->key()]);

        // Emergency stop for the whole fleet. Set AGENTS_ENABLED=false rather
        // than editing 21 rows or ripping out the cron entry under pressure.
        if (!config('ai.agents_enabled', true)) {
            return AgentResult::skipped('fleet halted by AGENTS_ENABLED=false');
        }

        if (!$this->record->enabled) {
            return AgentResult::skipped('agent is disabled');
        }

        if (!$this->record->isDue()) {
            return AgentResult::skipped('cooldown not elapsed');
        }

        // Mark running
        $this->record->update(['last_status' => 'running']);
        $this->info('Agent started', ['run_id' => $this->runId]);

        AiProviderService::attributeTo($this->key());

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
            $msg = $e->getMessage();

            // Detect AI provider outages (quota, billing, auth) — skip gracefully
            // rather than counting as a hard failure.
            $isAiOutage = str_contains($msg, 'quota')
                || str_contains($msg, 'exceeded')
                || str_contains($msg, 'billing')
                || str_contains($msg, 'API key missing')
                || str_contains($msg, 'Unauthorized')
                || str_contains($msg, 'insufficient_quota')
                || str_contains($msg, 'rate limit');

            if ($isAiOutage) {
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
            ]);

            return AgentResult::failure($msg);
        } finally {
            AiProviderService::attributeTo(null);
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
