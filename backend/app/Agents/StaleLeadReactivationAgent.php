<?php

namespace App\Agents;

use App\Models\Lead;
use App\Services\AiProviderService;
use Illuminate\Support\Facades\Mail;

/**
 * StaleLeadReactivationAgent
 *
 * Runs daily — finds leads that were contacted 7–30 days ago and have
 * gone cold (still in 'contacted' status). Generates a personalised
 * re-engagement email and sends it once, then marks the lead
 * [auto-reactivated] so it is never targeted again.
 */
class StaleLeadReactivationAgent extends BaseAgent
{
    protected function key(): string { return 'stale_lead_reactivation'; }

    protected function run(): AgentResult
    {
        $minDays = (int) $this->cfg('stale_days_min', 7);
        $maxDays = (int) $this->cfg('stale_days_max', 30);
        $maxRun  = (int) $this->cfg('max_per_run', 15);
        if ($maxRun <= 0) {
            return AgentResult::skipped('reactivation batch limit is disabled');
        }

        $leads = \App\Support\LeadContactDelivery::available(Lead::prospects(), 'auto-reactivated')->where('status', 'contacted')
            ->whereBetween('updated_at', [
                now()->subDays($maxDays),
                now()->subDays($minDays),
            ])
            ->where(function ($q) {
                $q->whereNull('notes')
                  ->orWhere('notes', 'not like', '%[auto-reactivated%');
            })
            ->whereNotNull('email')
            ->whereNull('unsubscribed_at')   // never contact opted-out leads
            ->orderBy('id')
            ->limit($maxRun)
            ->get();

        if ($leads->isEmpty()) {
            return AgentResult::skipped('no stale leads in window');
        }

        $ai   = app(AiProviderService::class);
        $sent = $held = $failed = 0;

        foreach ($leads as $lead) {
            try {
                if (\App\Support\LeadContactDelivery::blocked($lead, 'auto-reactivated')) {
                    $held++;
                    continue;
                }
                $emailHtml = $this->buildReactivationEmail($ai, $lead);
                if (! $this->dispatch($lead, $emailHtml)) {
                    $held++;
                    continue;
                }

                \App\Support\LeadContactDelivery::submitted($lead, 'auto-reactivated');

                $this->info('Reactivation email sent', ['lead_id' => $lead->id]);
                $sent++;

            } catch (\Throwable $e) {
                $this->warning("Reactivation failed #{$lead->id}: " . $e->getMessage());
                $failed++;
            }
        }

        $summary = "Reactivation — submitted:{$sent} awaiting approval:{$held} failed:{$failed}";
        return ($sent + $held) > 0
            ? AgentResult::success($summary, compact('sent', 'held', 'failed'))
            : AgentResult::failure($summary, ['failed' => $failed]);
    }

    private function buildReactivationEmail(AiProviderService $ai, Lead $lead): string
    {
        $name    = explode(' ', trim($lead->name))[0];
        $service = $lead->service_interest ?? 'digital marketing';

        $prompt = <<<PROMPT
Write a warm, non-pushy re-engagement email for a digital marketing agency.
We spoke with this lead a while ago but haven't heard back.

Lead details:
- First name: {$name}
- Service interest: {$service}
- Company: {$lead->company}

Instructions:
- Acknowledge the time gap naturally (don't apologise excessively)
- Mention 1–2 specific recent results TechGeekStudio has achieved for similar clients
- Offer genuine value: a free 15-min "quick-wins audit" relevant to {$service}
- 3 short paragraphs, conversational, NOT salesy
- Output ONLY the email body HTML using <p> tags, no subject or headers

Agency: TechGeekStudio — AI-powered digital marketing, Delhi, India
Verified scale (do NOT inflate): 20+ projects delivered across 16 cities, 12+ industries
Booking: https://techgeekstudio.com/contact
WhatsApp: +91 93542 23369
PROMPT;

        $body = $ai->generate($prompt, 'You are an expert email copywriter specialising in warm re-engagement.', 500);

        return $this->htmlWrap($name, $body, $service);
    }

    private function htmlWrap(string $name, string $body, string $service): string
    {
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
      <a href="https://techgeekstudio.com/contact"
         style="display:inline-block;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:700;font-size:.9rem">
        Claim Your Free Audit →
      </a>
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

    private function dispatch(Lead $lead, string $html): bool
    {
        return Mail::html($html, function ($mail) use ($lead) {
            \App\Support\LeadContactDelivery::headers($mail, $lead, 'auto-reactivated');
            $service = $lead->service_interest ?? 'your project';
            $mail->to($lead->email, $lead->name)
                 ->subject("Still thinking about {$service}? Let's pick up where we left off 🚀")
                 ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
        }) !== null;
    }
}
