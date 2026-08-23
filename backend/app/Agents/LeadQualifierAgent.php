<?php

namespace App\Agents;

use App\Models\AgentTask;
use App\Models\Lead;
use App\Services\AiProviderService;
use App\Services\LeadScoringService;

/**
 * LeadQualifierAgent — AGENT-01
 *
 * Runs every 30 minutes. Picks up recently created leads that haven't been
 * AI-qualified yet, performs deep qualification with AI reasoning beyond the
 * rule-based score, and stores a rich qualification summary on the lead.
 *
 * Config keys:
 *   delay_min   — minimum minutes after creation before qualifying (default: 1)
 *   max_per_run — max leads to process per execution (default: 15)
 */
class LeadQualifierAgent extends BaseAgent
{
    protected function key(): string { return 'lead_qualifier'; }

    protected function run(): AgentResult
    {
        $delayMin  = (int) $this->cfg('delay_min', 1);
        $maxPerRun = (int) $this->cfg('max_per_run', 15);

        // Leads created in last 24h, not yet AI-qualified, with enough data
        $leads = Lead::whereNotNull('email')
            ->where('created_at', '<=', now()->subMinutes($delayMin))
            ->where('created_at', '>=', now()->subHours(24))
            ->where(function ($q) {
                $q->whereNull('notes')
                  ->orWhere('notes', 'not like', '%[ai-qualified%');
            })
            ->orderByDesc('score')
            ->limit($maxPerRun)
            ->get();

        if ($leads->isEmpty()) {
            return AgentResult::skipped('no leads awaiting AI qualification');
        }

        $ai      = app(AiProviderService::class);
        $scorer  = app(LeadScoringService::class);
        $done    = $failed = 0;

        foreach ($leads as $lead) {
            try {
                $this->processLead($ai, $scorer, $lead);
                $done++;
            } catch (\Throwable $e) {
                $this->warning("Qualification failed for lead #{$lead->id}: " . $e->getMessage());
                $failed++;
            }
        }

        $summary = "AI-qualified {$done} lead(s)" . ($failed ? ", {$failed} failed" : '');
        return $done > 0
            ? AgentResult::success($summary, ['qualified' => $done, 'failed' => $failed])
            : AgentResult::failure($summary);
    }

    /**
     * Qualify one lead. Shared by the scheduled sweep and delegated tasks so
     * both produce identical scoring and notes.
     *
     * @return array{score:int, priority:string, summary:string}
     */
    private function processLead(AiProviderService $ai, LeadScoringService $scorer, Lead $lead): array
    {
        $summary = $this->qualifyLead($ai, $lead);

        // Boost score for high-quality AI qualification
        $bonus = 0;
        if (str_contains(strtolower($summary), 'high potential')) $bonus = 10;
        if (str_contains(strtolower($summary), 'enterprise'))      $bonus = 15;
        if (str_contains(strtolower($summary), 'urgent'))          $bonus = 12;

        $newScore = min(100, ($lead->score ?? 0) + $bonus);
        $priority = $scorer->getPriority($newScore);

        $lead->update([
            'score'    => $newScore,
            'priority' => $priority,
            'notes'    => trim(($lead->notes ?? '') .
                ' [ai-qualified:' . now()->toDateTimeString() . ']' .
                ' [ai-summary:' . substr($summary, 0, 400) . ']'
            ),
        ]);

        $this->info('Lead AI-qualified', [
            'lead_id'  => $lead->id,
            'score'    => $newScore,
            'priority' => $priority,
        ]);

        return ['score' => $newScore, 'priority' => $priority, 'summary' => $summary];
    }

    protected function handlesTasks(): bool
    {
        return true;
    }

    /**
     * Qualify the lead a NEW_LEAD event named.
     *
     * The scheduled sweep waits a configurable delay and works in batches; a
     * task means this specific lead just arrived. Given the site has received
     * very few real enquiries, qualifying one within a tick rather than on the
     * next sweep is the difference that matters.
     */
    protected function runTask(AgentTask $task): AgentResult
    {
        $this->requirePermission('db.write.leads');

        $leadId = $task->inputs['lead_id'] ?? null;
        $lead   = $leadId ? Lead::find($leadId) : null;

        if (! $lead) {
            // Retrying will not bring back a deleted lead.
            return AgentResult::success('Lead no longer exists', ['lead_id' => $leadId, 'matched' => 0]);
        }

        if (str_contains((string) $lead->notes, '[ai-qualified')) {
            return AgentResult::success('Already qualified by the scheduled sweep', [
                'lead_id' => $lead->id, 'skipped' => true,
            ]);
        }

        $out = $this->processLead(app(AiProviderService::class), app(LeadScoringService::class), $lead);

        return AgentResult::success(
            "Qualified lead #{$lead->id} — {$out['priority']} priority, score {$out['score']}",
            [
                'lead_id'  => $lead->id,
                'score'    => $out['score'],
                'priority' => $out['priority'],
                'summary'  => substr($out['summary'], 0, 300),
            ],
        );
    }

    private function qualifyLead(AiProviderService $ai, Lead $lead): string
    {
        $service  = $lead->service_interest ?? 'digital marketing';
        $budget   = $lead->budget_range     ?? 'not specified';
        $company  = $lead->company           ?? 'not provided';
        $message  = $lead->message           ?? '';
        $source   = $lead->source_type       ?? 'form';

        $prompt = <<<PROMPT
You are a senior business development analyst qualifying a lead for TechGeekStudio — an AI-powered digital marketing and software development agency.

Lead information:
- Name: {$lead->name}
- Company: {$company}
- Service interest: {$service}
- Budget range: {$budget}
- Source: {$source}
- Message: {$message}

Based on this information, write a brief 2–3 sentence qualification summary covering:
1. Whether this is a high, medium, or low potential client (use exact words "high potential", "medium potential", or "low potential")
2. Key buying signals or concerns
3. Recommended next action (call, email, WhatsApp, or nurture)

Be specific and business-focused. Do not be generic. Output plain text only.
PROMPT;

        return $ai->generate(
            $prompt,
            'You are a sharp B2B sales analyst. Be concise and direct.',
            300
        );
    }
}
