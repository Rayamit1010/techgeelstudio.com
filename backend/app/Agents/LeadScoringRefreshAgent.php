<?php

namespace App\Agents;

use App\Models\Lead;
use App\Services\LeadScoringService;
use App\Services\WhatsappService;
use Illuminate\Support\Facades\Mail;

/**
 * LeadScoringRefreshAgent
 *
 * Runs hourly — rescores all active leads (status: new/contacted/qualified).
 * Detects when a lead's score jumps into the "urgent" tier (≥75) for the
 * first time and fires an internal WhatsApp alert to the sales team.
 */
class LeadScoringRefreshAgent extends BaseAgent
{
    protected function key(): string { return 'lead_scoring_refresh'; }

    protected function run(): AgentResult
    {
        $scorer  = app(LeadScoringService::class);
        $wa      = app(WhatsappService::class);
        $alertPhone = $this->cfg('alert_phone', env('SALES_ALERT_PHONE', '919354223369'));

        // Only rescore active pipeline leads
        $leads = Lead::prospects()->whereIn('status', Lead::ACTIVE_STATUSES)
            ->orderBy('updated_at')
            ->get();

        if ($leads->isEmpty()) {
            return AgentResult::skipped('no active leads to rescore');
        }

        $rescored = $upgraded = $alerted = 0;

        foreach ($leads as $lead) {
            $oldScore    = (int) ($lead->score    ?? 0);
            $oldPriority = $lead->priority ?? 'low';

            $scorer->scoreAndSave($lead);
            $lead->refresh();

            $rescored++;

            // Detect hot lead upgrade (new entry into urgent tier)
            if ($lead->priority === 'urgent' && $oldPriority !== 'urgent') {
                $upgraded++;
                $this->info('Lead upgraded to urgent', [
                    'lead_id'      => $lead->id,
                    'name'         => $lead->name,
                    'score'        => $lead->score,
                    'prev_score'   => $oldScore,
                    'service'      => $lead->service_interest,
                ]);

                // Alert sales team via WhatsApp
                if ($alertPhone) {
                    $this->fireAlert($wa, $lead, $alertPhone);
                    $alerted++;
                }
            }
        }

        $summary = "Rescored {$rescored} leads — {$upgraded} promoted to urgent, {$alerted} alerts sent";
        return AgentResult::success($summary, compact('rescored', 'upgraded', 'alerted'));
    }

    private function fireAlert(WhatsappService $wa, Lead $lead, string $phone): void
    {
        $score   = $lead->score;
        $service = $lead->service_interest ?? 'N/A';
        $budget  = $lead->budget_range ?? 'N/A';
        $company = $lead->company ?? 'N/A';
        $source  = $lead->source_type ?? 'N/A';
        $email   = $lead->email ?? '';
        $leadPhone = $lead->phone ?? '';

        $msg = <<<MSG
🔥 *HOT LEAD ALERT — TechGeekStudio*

A lead just hit *urgent* tier (score: {$score}/100)

👤 *{$lead->name}*
🏢 Company: {$company}
🎯 Service: {$service}
💰 Budget: {$budget}
📧 {$email}
📱 {$leadPhone}
🔗 Source: {$source}

➡️ Contact NOW while they're hot: https://techgeekstudio.com/dashboard/leads/{$lead->id}
MSG;

        try {
            $wa->sendText($phone, $msg);
        } catch (\Throwable $e) {
            $this->warning('WhatsApp alert failed: ' . $e->getMessage());
        }
    }
}

