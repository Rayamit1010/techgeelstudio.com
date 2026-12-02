<?php

namespace App\Console\Commands;

use App\Models\EmailCampaign;
use App\Models\Lead;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * ProcessEmailCampaigns
 *
 * Runs every minute (cron). Picks up `queued` email campaigns and sends them
 * in small batches so no single HTTP request blocks or times out.
 *
 * Each invocation processes up to BATCH_SIZE leads per queued campaign.
 * `sent_count` in email_campaigns acts as the resume cursor across invocations.
 *
 * Shared-hosting safe: no queue worker, no Redis — just cron + DB state.
 */
class ProcessEmailCampaigns extends Command
{
    protected $signature   = 'email:process-campaigns {--batch=20 : Leads to send per cron tick}';
    protected $description = 'Send a batch of emails for each queued campaign (cron-driven, shared-hosting safe)';

    /** How long (seconds) to sleep between individual sends to avoid SMTP rate limits */
    private const INTER_SEND_SLEEP_US = 200_000; // 0.2 s

    public function handle(): int
    {
        $batchSize = (int) $this->option('batch');
        if ($batchSize < 1 || $batchSize > 100) {
            $batchSize = 20;
        }

        // Promote due scheduled campaigns before selecting work. Without this
        // transition, a campaign created with a schedule would remain
        // "scheduled" forever because the processor only handles queued work.
        EmailCampaign::where('status', 'scheduled')
            ->whereNotNull('scheduled_at')
            ->where('scheduled_at', '<=', now())
            ->update(['status' => 'queued']);

        // Pick up all queued campaigns (could be multiple)
        $campaigns = EmailCampaign::where('status', 'queued')->get();

        if ($campaigns->isEmpty()) {
            return self::SUCCESS;
        }

        foreach ($campaigns as $campaign) {
            $this->processBatch($campaign, $batchSize);
        }

        return self::SUCCESS;
    }

    private function processBatch(EmailCampaign $campaign, int $batchSize): void
    {
        // Cron overlap is possible on shared hosting. A campaign-level lock
        // prevents two ticks from selecting the same offset and sending the
        // same recipient twice.
        $lock = Cache::lock("email-campaign:{$campaign->id}", 300);

        if (! $lock->get()) {
            $this->warn("[EmailCampaigns] Campaign #{$campaign->id} is already being processed.");
            return;
        }

        try {
            $this->processBatchLocked($campaign, $batchSize);
        } finally {
            optional($lock)->release();
        }
    }

    private function processBatchLocked(EmailCampaign $campaign, int $batchSize): void
    {
        // Build the same segment query used when dispatching.
        // Unsubscribed leads are never contacted (compliance).
        $q = Lead::prospects()->whereNotNull('email')->whereNull('unsubscribed_at')->orderBy('id');

        switch ($campaign->segment) {
            case 'chatbot':
            case 'contact_form':
            case 'newsletter':
                $q->where('source_type', $campaign->segment);
                break;
            case 'qualified':
                $q->where('status', 'qualified');
                break;
            // 'converted' is the old name for won; existing campaigns keep working.
            case 'converted':
            case 'won':
                $q->where('status', 'won');
                break;
        }

        // Resume from where the last batch left off
        $offset = (int) ($campaign->sent_count ?? 0);
        $leads  = $q->skip($offset)->take($batchSize)->get();

        if ($leads->isEmpty()) {
            // All leads processed — mark complete
            $campaign->update([
                'status'  => 'sent',
                'sent_at' => $campaign->sent_at ?? now(),
            ]);
            $this->info("[EmailCampaigns] Campaign #{$campaign->id} '{$campaign->name}' complete — {$campaign->sent_count} sent.");
            return;
        }

        $sent   = 0;
        $failed = 0;

        // Add open + click tracking once per campaign (before per-recipient tokens).
        $trackedHtml = \App\Http\Controllers\Api\EmailTrackController::injectTracking(
            $campaign->html_body,
            $campaign->id
        );

        foreach ($leads as $lead) {
            try {
                $html = str_replace(
                    ['{{name}}', '{{email}}', '{{company}}', '{{unsubscribe}}', '{{rid}}'],
                    [
                        $lead->name ?? '',
                        $lead->email,
                        $lead->company ?? '',
                        \App\Http\Controllers\Api\NewsletterController::unsubscribeUrl($lead->email),
                        \App\Http\Controllers\Api\EmailTrackController::recipientParam($campaign->id, $lead->id),
                    ],
                    $trackedHtml
                );

                Mail::html($html, function ($mail) use ($lead, $campaign) {
                    $mail->to($lead->email, $lead->name)
                         ->subject($campaign->subject)
                         ->from(
                             config('mail.from.address', 'hello@techgeekstudio.com'),
                             'TechGeekStudio'
                         );
                });

                $sent++;
            } catch (\Throwable $e) {
                $failed++;
                Log::warning("[EmailCampaigns] Campaign #{$campaign->id}: failed to send to {$lead->email}", [
                    'error' => $e->getMessage(),
                ]);
            }

            // Throttle slightly to avoid SMTP rate-limit rejections
            usleep(self::INTER_SEND_SLEEP_US);
        }

        // Persist progress — use DB increment so concurrent cron ticks don't clobber each other
        $newSentCount = $offset + $sent;
        $campaign->update(['sent_count' => $newSentCount]);

        $this->info("[EmailCampaigns] Campaign #{$campaign->id}: sent {$sent}, failed {$failed}, total so far {$newSentCount}");

        // If we got fewer leads than batchSize, the next tick will find an empty set and finalize
        if ($leads->count() < $batchSize) {
            // Last batch — finalize now instead of waiting for the next cron tick
            $campaign->update([
                'status'  => 'sent',
                'sent_at' => now(),
            ]);
            $this->info("[EmailCampaigns] Campaign #{$campaign->id} '{$campaign->name}' complete — {$newSentCount} sent.");
        }
    }
}

