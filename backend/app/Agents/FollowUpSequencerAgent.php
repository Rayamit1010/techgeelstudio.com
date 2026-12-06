<?php

namespace App\Agents;

use App\Http\Controllers\Api\NewsletterController;
use App\Models\Lead;
use App\Services\AiProviderService;
use App\Services\WhatsappService;
use App\Support\LeadContactDelivery;
use Illuminate\Support\Facades\Mail;

/**
 * FollowUpSequencerAgent — AGENT-03
 *
 * Runs daily. Executes a D+1/D+3/D+7/D+14/D+30 follow-up sequence for
 * leads that haven't converted. Each touchpoint sends a personalised AI
 * email + optionally a WhatsApp message.
 *
 * State is tracked via lead notes tags:
 *   [seq-d1:DATE]  [seq-d3:DATE]  [seq-d7:DATE]  [seq-d14:DATE]  [seq-d30:DATE]
 *
 * Config keys:
 *   use_whatsapp   — send WhatsApp messages in addition to email (default: true)
 *   max_per_run    — max leads to process per run (default: 30)
 *   pause_statuses — comma-separated statuses to skip (default: "won,lost")
 */
class FollowUpSequencerAgent extends BaseAgent
{
    private const SEQUENCE_DAYS = [1, 3, 7, 14, 30];

    protected function key(): string { return 'follow_up_sequencer'; }

    protected function run(): AgentResult
    {
        $useWhatsApp  = (bool)   $this->cfg('use_whatsapp', true);
        $maxPerRun    = (int)    $this->cfg('max_per_run', 30);
        if ($maxPerRun <= 0) {
            return AgentResult::skipped('sequence batch limit is disabled');
        }
        // The old default "won,lost,spam" named two statuses leads.status does
        // not have and missed 'converted', so a lead who became a customer
        // stayed in the follow-up sequence.
        $pauseStatuses = array_unique(array_merge(['won', 'lost', 'converted'],
            array_map('trim', explode(',', $this->cfg('pause_statuses', 'won,lost')))));

        $leads = Lead::prospects()->whereNotNull('email')
            ->whereNull('unsubscribed_at')   // never contact opted-out leads
            ->whereNotIn('status', $pauseStatuses)
            ->where('created_at', '>=', now()->subDays(35));

        $ai          = app(AiProviderService::class);
        $wa          = $useWhatsApp ? app(WhatsappService::class) : null;
        $emailed     = $held = $whatsapped = $skipped = $failed = $processed = 0;

        // Cursor through held rows without letting them exhaust the work limit.
        foreach ($leads->lazyById(100) as $lead) {
            try {
                // Consent is channel-specific. An opted-out WhatsApp contact can
                // still have an independent, eligible email step.
                $whatsAppEligible = $wa && $lead->phone && $lead->created_at->lte(now()->subDays(3))
                    && ! $wa->hasOptedOut($lead->phone);
                $step = $this->determineNextStep($lead, $whatsAppEligible);
                if (!$step) { $skipped++; continue; }
                if ($processed >= $maxPerRun) { break; }
                $processed++;

                [$day, $tag] = $step;
                $waTag = $tag . '-wa';
                if ($whatsAppEligible && $day >= 3) {
                    // Persist intent before either submission. A failed WhatsApp
                    // send remains due even if email approval arrives first.
                    LeadContactDelivery::requested($lead, $waTag . '-required');
                }

                if (! LeadContactDelivery::completed($lead, $tag) && ! LeadContactDelivery::blocked($lead, $tag)) {
                    try {
                        $emailHtml = $this->generateFollowUp($ai, $lead, $day);
                        if ($this->sendEmail($lead, $emailHtml, $day)) {
                            LeadContactDelivery::submitted($lead, $tag);
                            $emailed++;
                        } else {
                            $held++;
                        }
                    } catch (\Throwable $e) {
                        $this->warning("Email D+{$day} failed for lead #{$lead->id}: " . $e->getMessage());
                        $failed++;
                    }
                }

                // Channel approval/failure is independent: holding email must
                // never prevent the configured WhatsApp draft from being made.
                if ($whatsAppEligible && $day >= 3
                    && ! LeadContactDelivery::completed($lead, $waTag)
                    && ! LeadContactDelivery::blocked($lead, $waTag, 'whatsapp')) {
                    try {
                        if ($this->sendWhatsApp($wa, $lead, $day)) {
                            LeadContactDelivery::submitted($lead, $waTag);
                            $whatsapped++;
                        } elseif (LeadContactDelivery::blocked($lead, $waTag, 'whatsapp')) {
                            $held++;
                        } elseif (! $wa->hasOptedOut($lead->phone)) {
                            // The service rechecks consent before sending. A late
                            // opt-out is still an intentional block, not a failure.
                            $failed++;
                        }
                    } catch (\Throwable $e) {
                        $this->warning("WhatsApp D+{$day} failed for lead #{$lead->id}: " . $e->getMessage());
                        $failed++;
                    }
                }

            } catch (\Throwable $e) {
                $this->warning("Follow-up failed for lead #{$lead->id}: " . $e->getMessage());
                $failed++;
            }
        }

        $summary = "Sequences — submitted:{$emailed} awaiting approval:{$held} whatsapp:{$whatsapped} skipped:{$skipped} failed:{$failed}";
        $metrics = compact('emailed', 'held', 'whatsapped', 'skipped', 'failed', 'processed');
        if ($failed > 0) {
            return AgentResult::failure($summary, $metrics);
        }
        return $processed > 0
            ? AgentResult::success($summary, $metrics)
            : AgentResult::skipped('all leads already sequenced, held, or no due steps');
    }

    /** Determine which day step is due next and hasn't been sent */
    private function determineNextStep(Lead $lead, bool $useWhatsApp): ?array
    {
        $ageInDays  = (int) $lead->created_at->diffInDays(now());

        foreach (self::SEQUENCE_DAYS as $day) {
            $tag = 'seq-d' . $day;
            if ($ageInDays >= $day) {
                $emailDone = LeadContactDelivery::completed($lead, $tag);
                $waTag = $tag . '-wa';
                // Do not replay WhatsApp for historical email-only markers.
                // New multichannel work records its intent before submission.
                $waRequired = $useWhatsApp && $lead->phone && $day >= 3
                    && (! $emailDone || LeadContactDelivery::completed($lead, $waTag . '-required'));
                $waDone = ! $waRequired || LeadContactDelivery::completed($lead, $waTag);
                if ($emailDone && $waDone) {
                    continue;
                }
                $emailAvailable = ! $emailDone && ! LeadContactDelivery::blocked($lead, $tag);
                $waAvailable = ! $waDone && ! LeadContactDelivery::blocked($lead, $waTag, 'whatsapp');
                return ($emailAvailable || $waAvailable) ? [$day, $tag] : null;
            }
        }
        return null;
    }

    private function generateFollowUp(AiProviderService $ai, Lead $lead, int $day): string
    {
        $name    = explode(' ', trim($lead->name))[0];
        $service = $lead->service_interest ?? 'digital marketing';
        $company = $lead->company           ?? 'your business';

        $context = match (true) {
            $day === 1  => "This is their first follow-up, 1 day after initial contact. Keep it brief, warm, and curious.",
            $day === 3  => "Third day. Add a relevant insight or quick win about {$service} that shows expertise.",
            $day === 7  => "One week in. Share a specific case study result relevant to their industry. Make it tangible.",
            $day === 14 => "Two weeks. Address possible objections (budget, timing, need). Be direct but empathetic.",
            default     => "One month later. This is the final touchpoint. Make it memorable. Mention a time-limited offer.",
        };

        $prompt = <<<PROMPT
Write a concise follow-up email (150–200 words) for a digital marketing agency.

Context: {$context}

Lead details:
- First name: {$name}
- Company: {$company}
- Service interest: {$service}
- Follow-up day: D+{$day}

Requirements:
- Natural, not pushy tone
- Reference their specific service interest
- Include ONE specific value point or insight for day {$day}
- End with a single soft CTA (book a call / reply / WhatsApp us)
- Output ONLY the email body HTML using <p> tags. No placeholders.
PROMPT;

        $body = $ai->generate($prompt, 'You are a master of warm, effective follow-up emails.', 500);

        return $this->wrapEmail($body, NewsletterController::unsubscribeUrl($lead->email));
    }

    private function wrapEmail(string $body, string $unsubscribeUrl): string
    {
        $unsubscribeHref = e($unsubscribeUrl);

        return <<<HTML
<!DOCTYPE html><html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0D0D1F;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:600px;margin:0 auto;padding:40px 20px;">
  <div style="text-align:center;margin-bottom:24px;">
    <span style="color:#7B2FFF;font-family:monospace">&lt;</span>
    <span style="color:#F0F0FF;font-weight:800;font-size:1.1rem">TechGeek</span>
    <span style="color:#7B2FFF;font-family:monospace">/&gt;</span>
    <span style="color:#0AFF9D;font-family:monospace;font-size:.88rem"> Studio</span>
  </div>
  <div style="background:#13132a;border:1px solid rgba(123,47,255,.25);border-radius:14px;padding:28px;color:#C0C0DC;line-height:1.7;font-size:.93rem;">
    {$body}
    <div style="margin-top:22px;padding-top:18px;border-top:1px solid rgba(255,255,255,.06);">
      <a href="https://techgeekstudio.com/contact"
         style="display:inline-block;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;text-decoration:none;padding:11px 22px;border-radius:8px;font-weight:700;font-size:.87rem">
        Book a Free Call →
      </a>
      &nbsp;&nbsp;
      <a href="https://wa.me/919354223369"
         style="display:inline-block;background:#1B5E20;color:#fff;text-decoration:none;padding:11px 22px;border-radius:8px;font-weight:700;font-size:.87rem">
        WhatsApp Us
      </a>
    </div>
  </div>
  <p style="text-align:center;color:#444;font-size:.74rem;margin-top:16px">
    TechGeekStudio · <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a> ·
    <a href="{$unsubscribeHref}" style="color:#555">Unsubscribe</a>
  </p>
</div></body></html>
HTML;
    }

    private function sendEmail(Lead $lead, string $html, int $day): bool
    {
        $subjects = [
            1  => "Quick follow-up on your enquiry — TechGeekStudio",
            3  => "A quick insight for " . ($lead->company ?? 'your business'),
            7  => "Results like these could be yours — TechGeekStudio",
            14 => "Still exploring your options? — TechGeekStudio",
            30 => "One last thought from TechGeekStudio",
        ];

        return Mail::html($html, function ($mail) use ($lead, $subjects, $day) {
            \App\Support\LeadContactDelivery::headers($mail, $lead, 'seq-d' . $day);
            $mail->to($lead->email, $lead->name)
                 ->subject($subjects[$day] ?? "Checking in — TechGeekStudio")
                 ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
        }) !== null;
    }

    private function sendWhatsApp(WhatsappService $wa, Lead $lead, int $day): bool
    {
        $name    = explode(' ', trim($lead->name))[0];
        $service = $lead->service_interest ?? 'digital marketing';

        $messages = [
            3  => "Hi {$name}! 👋 Following up on your {$service} enquiry. We'd love to show you what's possible for your business. Ready for a quick 15-min call?\n\nhttps://techgeekstudio.com/contact",
            7  => "Hi {$name}! 🚀 Our clients see an average 3× ROI in the first 6 months. Would love to walk you through what we'd do for *{$name}'s* {$service} strategy. \n\nBook a call: https://techgeekstudio.com/contact",
            14 => "Hey {$name}, no pressure at all — just wanted to check if you had any questions about our {$service} services 😊 Happy to share a custom plan. WhatsApp or call us anytime!",
            30 => "Hi {$name}! 🙏 This is our last follow-up. If the timing's right for {$service} in the future, we're here. Wishing you and your business all the best! — Team TechGeekStudio",
        ];

        $msg = $messages[$day] ?? null;
        if ($msg) {
            return $wa->sendText($lead->phone, $msg, $lead, 'seq-d' . $day . '-wa');
        }
        return false;
    }
}
