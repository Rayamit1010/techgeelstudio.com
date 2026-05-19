<?php

namespace App\Agents;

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
                $summary = $this->qualifyLead($ai, $lead);

                // Boost score for high-quality AI qualification
                $bonus = 0;
                if (str_contains(strtolower($summary), 'high potential')) $bonus = 10;
                if (str_contains(strtolower($summary), 'enterprise'))      $bonus = 15;
                if (str_contains(strtolower($summary), 'urgent'))          $bonus = 12;

                $newScore = min(100, ($lead->score ?? 0) + $bonus);
                $lead->update([
                    'score'    => $newScore,
                    'priority' => $scorer->getPriority($newScore),
                    'notes'    => trim(($lead->notes ?? '') .
                        ' [ai-qualified:' . now()->toDateTimeString() . ']' .
                        ' [ai-summary:' . substr($summary, 0, 400) . ']'
                    ),
                ]);

                $this->info("Lead AI-qualified", [
                    'lead_id'    => $lead->id,
                    'score'      => $newScore,
                    'priority'   => $scorer->getPriority($newScore),
                ]);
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
