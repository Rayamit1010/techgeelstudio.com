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
        $leads = Lead::prospects()->whereNotNull('email')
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
    /**
     * Qualify one lead. Shared by the scheduled sweep and delegated tasks so
     * both produce identical scoring and notes.
     *
     * Persists the assessment as data and then defers to LeadScoringService
     * for the number. Previously this added its own bonus on top of whatever
     * score happened to be there, which lead_scoring_refresh then overwrote on
     * its next run — so the AI's judgement never survived.
     *
     * @return array{score:int, priority:string, potential:string, urgency:string, summary:string}
     */
    private function processLead(AiProviderService $ai, LeadScoringService $scorer, Lead $lead): array
    {
        $assessment = $this->qualifyLead($ai, $lead);

        $lead->ai_potential    = $assessment['potential'];
        $lead->ai_urgency      = $assessment['urgency'];
        $lead->ai_assessed_at  = now();
        $lead->notes           = trim(($lead->notes ?? '') .
            ' [ai-qualified:' . now()->toDateTimeString() . ']' .
            ' [ai-summary:' . $assessment['summary'] . ']'
        );
        $lead->save();

        // One authority for the number, now that it can see the assessment.
        $scorer->scoreAndSave($lead->fresh());
        $lead->refresh();

        $this->info('Lead AI-qualified', [
            'lead_id'   => $lead->id,
            'potential' => $assessment['potential'],
            'urgency'   => $assessment['urgency'],
            'score'     => $lead->score,
            'priority'  => $lead->priority,
        ]);

        return [
            'score'     => (int) $lead->score,
            'priority'  => (string) $lead->priority,
            'potential' => $assessment['potential'],
            'urgency'   => $assessment['urgency'],
            'summary'   => $assessment['summary'],
        ];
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
        $lead   = $leadId ? Lead::prospects()->find($leadId) : null;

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
            sprintf(
                'Qualified lead #%d — %s potential, %s urgency, score %d, priority %s',
                $lead->id, $out['potential'], $out['urgency'], $out['score'], $out['priority'],
            ),
            [
                'lead_id'   => $lead->id,
                'potential' => $out['potential'],
                'urgency'   => $out['urgency'],
                'score'     => $out['score'],
                'priority'  => $out['priority'],
                'summary'   => $out['summary'],
            ],
        );
    }

    /**
     * Ask for a structured judgement, not prose to be grepped later.
     *
     * The previous version asked for free text and then inferred a score from
     * it with str_contains. Measured on 2026-08-23: a real lead summarised as
     * "Medium potential ... moderate urgency" scored a bonus of 0, because
     * "urgency" does not contain "urgent"; and the phrase "not urgent" scored
     * +12, because a negation is invisible to substring matching.
     *
     * @return array{potential:string, urgency:string, summary:string}
     */
    private function qualifyLead(AiProviderService $ai, Lead $lead): array
    {
        $service  = $lead->service_interest ?? 'digital marketing';
        $budget   = $lead->budget_range     ?? 'not specified';
        $company  = $lead->company          ?? 'not provided';
        $message  = $lead->message          ?? '';
        $source   = $lead->source_type      ?? 'form';

        $prompt = <<<PROMPT
You are a senior business development analyst qualifying a lead for TechGeekStudio — an AI-powered digital marketing and software development agency.

Lead information:
- Name: {$lead->name}
- Company: {$company}
- Service interest: {$service}
- Budget range: {$budget}
- Source: {$source}
- Message: {$message}

Reply with ONLY a JSON object, no markdown fence and no commentary:

{
  "potential": "high" | "medium" | "low",
  "urgency":   "high" | "medium" | "low",
  "summary":   "2-3 sentences: buying signals or concerns, and the recommended next action (call, email, WhatsApp, or nurture)"
}

"urgency" means how time-sensitive this opportunity is, not how valuable it is.
A large budget with no stated deadline is high potential and low urgency.
PROMPT;

        $raw = $ai->generate(
            $prompt,
            'You are a sharp B2B sales analyst. Reply with JSON only.',
            400,
        );

        return $this->parseAssessment($raw);
    }

    /**
     * Parse and validate the model's reply.
     *
     * An unreadable or out-of-range reply degrades to a neutral assessment
     * rather than throwing: a lead that cannot be graded should still be
     * captured and scored on its contact details, not lost to a retry loop.
     *
     * @return array{potential:string, urgency:string, summary:string}
     */
    private function parseAssessment(string $raw): array
    {
        $allowed = ['high', 'medium', 'low'];
        $text    = trim($raw);

        // Models wrap JSON in ```json fences even when told not to.
        if (preg_match('/\{.*\}/s', $text, $m)) {
            $text = $m[0];
        }

        $data = json_decode($text, true);

        if (! is_array($data)) {
            $this->warning('Qualification reply was not JSON; recording neutral assessment');

            return [
                'potential' => 'medium',
                'urgency'   => 'medium',
                'summary'   => mb_substr(trim($raw), 0, 400) ?: 'No assessment returned.',
            ];
        }

        $potential = strtolower(trim((string) ($data['potential'] ?? '')));
        $urgency   = strtolower(trim((string) ($data['urgency'] ?? '')));
        $summary   = trim((string) ($data['summary'] ?? ''));

        if (! in_array($potential, $allowed, true)) {
            $this->warning("Unrecognised potential '{$potential}'; defaulting to medium");
            $potential = 'medium';
        }

        if (! in_array($urgency, $allowed, true)) {
            $this->warning("Unrecognised urgency '{$urgency}'; defaulting to medium");
            $urgency = 'medium';
        }

        return [
            'potential' => $potential,
            'urgency'   => $urgency,
            'summary'   => $summary !== '' ? mb_substr($summary, 0, 400) : 'No summary returned.',
        ];
    }

}

