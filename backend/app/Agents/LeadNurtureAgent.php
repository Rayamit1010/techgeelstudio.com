<?php

namespace App\Agents;

use App\Models\Lead;
use App\Services\AiProviderService;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

/**
 * LeadNurtureAgent
 *
 * Every 30 minutes — picks up new leads that have been waiting 2–12 hours
 * without a follow-up, generates a personalised AI email, sends it, and
 * marks the lead so it is never re-targeted.
 */
class LeadNurtureAgent extends BaseAgent
{
    protected function key(): string { return 'lead_nurture'; }

    protected function run(): AgentResult
    {
        $minHours = (int) $this->cfg('delay_hours_min', 2);
        $maxHours = (int) $this->cfg('delay_hours_max', 12);
        $maxRun   = (int) $this->cfg('max_per_run', 20);
        if ($maxRun <= 0) {
            return AgentResult::skipped('nurture batch limit is disabled');
        }

        // Find leads in the nurture window that haven't been contacted yet
        $leads = \App\Support\LeadContactDelivery::available(Lead::prospects(), 'auto-nurtured')->where('status', 'new')
            ->whereBetween('created_at', [
                now()->subHours($maxHours),
                now()->subHours($minHours),
            ])
            ->where(function ($q) {
                // Include leads with no notes yet, or notes that show neither a prior
                // auto-nurture nor a lead-magnet welcome (those are already handled).
                $q->whereNull('notes')
                  ->orWhere(function ($q2) {
                      $q2->where('notes', 'not like', '%[auto-nurtured%')
                         ->where('notes', 'not like', '%[lead-magnet-welcome%');
                  });
            })
            ->whereNotNull('email')
            ->whereNull('unsubscribed_at')   // never contact opted-out leads
            ->orderBy('id')
            ->limit($maxRun)
            ->get();

        if ($leads->isEmpty()) {
            return AgentResult::skipped('no leads in nurture window');
        }

        $ai   = app(AiProviderService::class);
        $sent = $held = $failed = 0;

        foreach ($leads as $lead) {
            try {
                if (\App\Support\LeadContactDelivery::blocked($lead, 'auto-nurtured')) {
                    $held++;
                    continue;
                }
                $emailHtml = $this->generateNurtureEmail($ai, $lead);
                if (! $this->sendEmail($lead, $emailHtml)) {
                    $held++;
                    $this->info('Nurture not submitted; awaiting approval', ['lead_id' => $lead->id]);
                    continue;
                }

                // Mark as nurtured — append tag to notes
                \App\Support\LeadContactDelivery::submitted($lead, 'auto-nurtured');

                $this->info("Nurture email sent", ['lead_id' => $lead->id, 'email' => $lead->email]);
                $sent++;

            } catch (\Throwable $e) {
                $this->warning("Failed to nurture lead #{$lead->id}: " . $e->getMessage());
                $failed++;
            }
        }

        $summary = "Nurture — submitted:{$sent} awaiting approval:{$held} failed:{$failed}";
        return ($sent + $held) > 0
            ? AgentResult::success($summary, compact('sent', 'held', 'failed'))
            : AgentResult::failure($summary, ['failed' => $failed]);
    }

    private function generateNurtureEmail(AiProviderService $ai, Lead $lead): string
    {
        $service = $lead->service_interest ?? 'digital marketing';
        $budget  = $lead->budget_range    ?? 'flexible';
        $name    = explode(' ', trim($lead->name))[0]; // first name only

        $prompt = <<<PROMPT
Write a warm, personalised follow-up email for a digital marketing agency lead.

Lead details:
- First name: {$name}
- Service interest: {$service}
- Budget: {$budget}
- Company: {$lead->company}

Instructions:
- 3–4 short paragraphs, conversational tone, NOT salesy
- Reference their specific service interest naturally
- Include one compelling stat or social proof relevant to {$service}
- End with a soft CTA to book a 15-min discovery call
- Output ONLY the email body HTML (no subject, no headers), use <p> tags

Agency: TechGeekStudio — AI-powered digital marketing, Delhi, India
Verified scale (do NOT inflate): 20+ projects delivered across 16 cities, 12+ industries
WhatsApp: +91 93542 23369
Booking link: https://techgeekstudio.com/contact
PROMPT;

        $body = $ai->generate($prompt, 'You are a conversion-focused email copywriter. Write concise, human emails.', 600);

        return $this->wrapEmailTemplate($name, $body, $service);
    }

    private function wrapEmailTemplate(string $name, string $body, string $service): string
    {
        $subject = "Following up on your {$service} enquiry";
        return <<<HTML
<!DOCTYPE html><html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0D0D1F;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:600px;margin:0 auto;padding:40px 20px;">
  <div style="text-align:center;margin-bottom:28px;">
    <span style="color:#7B2FFF;font-family:monospace">&lt;</span>
    <span style="color:#F0F0FF;font-weight:800;font-size:1.15rem">TechGeek</span>
    <span style="color:#7B2FFF;font-family:monospace">/&gt;</span>
    <span style="color:#0AFF9D;font-family:monospace;font-size:.9rem"> Studio</span>
  </div>
  <div style="background:#13132a;border:1px solid rgba(123,47,255,.3);border-radius:16px;padding:32px;">
    {$body}
    <div style="margin-top:24px;padding-top:20px;border-top:1px solid rgba(255,255,255,.07)">
      <a href="https://techgeekstudio.com/contact" style="display:inline-block;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:700;font-size:.9rem">Book a Free Discovery Call →</a>
    </div>
  </div>
  <p style="text-align:center;color:#666;font-size:.78rem;margin-top:20px">
    TechGeekStudio · <a href="https://wa.me/919354223369" style="color:#25D366">WhatsApp</a> ·
    <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a>
  </p>
</div>
</body></html>
HTML;
    }

    private function sendEmail(Lead $lead, string $html): bool
    {
        return Mail::html($html, function ($mail) use ($lead) {
            \App\Support\LeadContactDelivery::headers($mail, $lead, 'auto-nurtured');
            $service = $lead->service_interest ?? 'your enquiry';
            $mail->to($lead->email, $lead->name)
                 ->subject("Following up on your {$service} enquiry — TechGeekStudio")
                 ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
        }) !== null;
    }
}
