<?php

namespace App\Agents;

use App\Models\Invoice;
use App\Models\Lead;
use App\Services\AiProviderService;
use App\Services\WhatsappService;
use Illuminate\Support\Facades\Mail;

/**
 * OnboardingAgent — AGENT-16
 *
 * Runs daily. Manages a 14-day onboarding journey for new clients
 * (identified by their first paid invoice). Each day in the sequence sends
 * the right touchpoint automatically.
 *
 * Onboarding sequence:
 *   Day 0  — Welcome email + WhatsApp greeting
 *   Day 2  — "What to expect" guide email
 *   Day 5  — First check-in email (personalised by service)
 *   Day 7  — Halfway milestone email + intro to next deliverable
 *   Day 14 — 2-week wrap-up + NPS request
 *
 * State tracked in invoice notes: [onb-d0:DATE], [onb-d2:DATE], etc.
 *
 * Config keys:
 *   use_whatsapp   — send WhatsApp onboarding messages (default: true)
 *   nps_email      — where to collect NPS replies (default: internal)
 *   max_per_run    — max clients to process per run (default: 20)
 */
class OnboardingAgent extends BaseAgent
{
    private const SEQUENCE_DAYS = [0, 2, 5, 7, 14];

    protected function key(): string { return 'onboarding'; }

    /**
     * Woken by events rather than polling for them.
     *
     * The event only says "there may be work"; run() decides what the work
     * is, exactly as the scheduled sweep does. See BaseAgent::wakesOnEvents().
     */
    protected function wakesOnEvents(): bool
    {
        return true;
    }

    protected function run(): AgentResult
    {
        $useWhatsApp = (bool) $this->cfg('use_whatsapp', true);
        $maxPerRun   = (int)  $this->cfg('max_per_run', 20);

        // Find clients with first paid invoice in last 15 days
        $newClients = Invoice::where('status', 'paid')
            ->where('paid_at', '>=', now()->subDays(15))
            ->whereNotNull('client_email')
            ->get()
            // Only the first invoice per client (new clients)
            ->groupBy('client_email')
            ->map(fn($invoices) => $invoices->sortBy('paid_at')->first())
            ->values()
            ->take($maxPerRun);

        if ($newClients->isEmpty()) {
            return AgentResult::skipped('no new clients in onboarding window');
        }

        $ai      = app(AiProviderService::class);
        $wa      = $useWhatsApp ? app(WhatsappService::class) : null;
        $sent    = $skipped = $failed = 0;

        foreach ($newClients as $invoice) {
            try {
                $daysSincePaid = (int) \Carbon\Carbon::parse($invoice->paid_at)->diffInDays(now());
                $step          = $this->determineStep($invoice, $daysSincePaid);

                if (!$step) { $skipped++; continue; }

                [$day, $tag] = $step;
                $this->executeStep($ai, $wa, $invoice, $day);

                $invoice->update([
                    'notes' => trim(($invoice->notes ?? '') .
                        " [{$tag}:" . now()->toDateString() . ']'
                    ),
                ]);

                $this->info("Onboarding D+{$day} sent", [
                    'client' => $invoice->client_name,
                    'day'    => $day,
                ]);
                $sent++;

            } catch (\Throwable $e) {
                $this->warning("Onboarding failed for {$invoice->client_name}: " . $e->getMessage());
                $failed++;
            }
        }

        $summary = "Onboarding — sent:{$sent} skipped:{$skipped} failed:{$failed}";
        return $sent > 0
            ? AgentResult::success($summary, compact('sent', 'skipped', 'failed'))
            : AgentResult::skipped('all onboarding steps complete or no steps due');
    }

    private function determineStep(Invoice $invoice, int $daysSincePaid): ?array
    {
        $notes = $invoice->notes ?? '';

        foreach (self::SEQUENCE_DAYS as $day) {
            $tag = 'onb-d' . $day;
            if (str_contains($notes, "[{$tag}:")) continue; // already sent

            if ($daysSincePaid >= $day) {
                return [$day, $tag];
            }
        }
        return null;
    }

    private function executeStep(AiProviderService $ai, ?WhatsappService $wa, Invoice $invoice, int $day): void
    {
        $name    = explode(' ', trim($invoice->client_name))[0];
        $company = $invoice->client_company ?? $invoice->client_name;
        $service = $this->inferService($invoice);

        match ($day) {
            0  => $this->sendWelcome($ai, $wa, $invoice, $name, $company, $service),
            2  => $this->sendWhatToExpect($ai, $invoice, $name, $service),
            5  => $this->sendCheckin($ai, $invoice, $name, $company, $service),
            7  => $this->sendMilestone($ai, $invoice, $name, $service),
            14 => $this->sendNpsRequest($ai, $invoice, $name, $company, $service),
        };
    }

    private function inferService(Invoice $invoice): string
    {
        $items = $invoice->items ?? [];
        if (!empty($items)) {
            return $items[0]['name'] ?? $items[0]['description'] ?? 'digital marketing';
        }
        return 'digital marketing services';
    }

    private function sendWelcome(AiProviderService $ai, ?WhatsappService $wa, Invoice $invoice, string $name, string $company, string $service): void
    {
        $html = <<<HTML
<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#07071A;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:600px;margin:0 auto;padding:40px 16px;">
  <div style="text-align:center;margin-bottom:24px;">
    <div style="background:linear-gradient(135deg,rgba(10,255,157,.15),rgba(123,47,255,.15));border:1px solid rgba(10,255,157,.3);border-radius:14px;padding:20px 28px;display:inline-block;">
      <p style="color:#0AFF9D;font-weight:700;font-size:.78rem;text-transform:uppercase;letter-spacing:.1em;margin:0 0 4px">Welcome to</p>
      <span style="color:#7B2FFF;font-family:monospace;font-size:1.4rem">&lt;</span>
      <span style="color:#F0F0FF;font-weight:900;font-size:1.5rem">TechGeek</span>
      <span style="color:#7B2FFF;font-family:monospace;font-size:1.4rem">/&gt;</span>
      <span style="color:#0AFF9D;font-family:monospace;font-size:1.1rem"> Studio</span>
    </div>
  </div>
  <div style="background:#13132a;border:1px solid rgba(123,47,255,.25);border-radius:14px;padding:28px;color:#C0C0DC;line-height:1.75;font-size:.93rem;">
    <h2 style="color:#F0F0FF;font-size:1.3rem;margin:0 0 14px">Welcome, {$name}! 🎉</h2>
    <p>We're absolutely thrilled to have <strong style="color:#0AFF9D">{$company}</strong> as part of the TechGeekStudio family.</p>
    <p>You've made a smart decision investing in <strong>{$service}</strong>. Our team is ready and excited to start delivering results for you.</p>
    <p>Here's what happens next:</p>
    <ul style="padding-left:20px;margin:12px 0;">
      <li style="margin-bottom:8px">📞 Your dedicated account manager will call you within <strong>24 hours</strong> to schedule your kick-off meeting</li>
      <li style="margin-bottom:8px">📋 You'll receive your onboarding questionnaire to help us understand your business deeply</li>
      <li style="margin-bottom:8px">🚀 Week 1 strategy session — we'll walk you through our 90-day game plan</li>
      <li style="margin-bottom:8px">📊 You'll have access to your live dashboard from Day 7</li>
    </ul>
    <p>Until then, please feel free to reach out anytime:</p>
    <ul style="padding-left:20px;margin:10px 0;">
      <li>📧 Email: <a href="mailto:hello@techgeekstudio.com" style="color:#0AFF9D">hello@techgeekstudio.com</a></li>
      <li>💬 WhatsApp: <a href="https://wa.me/919354223369" style="color:#25D366">+91 93542 23369</a></li>
    </ul>
    <div style="margin-top:20px;padding:16px;background:rgba(10,255,157,.05);border-radius:8px;border:1px solid rgba(10,255,157,.15);">
      <p style="color:#0AFF9D;font-weight:700;margin:0 0 4px">💡 Quick tip</p>
      <p style="color:#8888AA;font-size:.85rem;margin:0">Save our WhatsApp number. The fastest way to reach us is always WhatsApp — we respond within 2 hours on business days.</p>
    </div>
  </div>
  <p style="text-align:center;color:#444;font-size:.74rem;margin-top:16px;">
    TechGeekStudio · <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a>
  </p>
</div></body></html>
HTML;

        Mail::html($html, function ($mail) use ($invoice) {
            $mail->to($invoice->client_email, $invoice->client_name)
                 ->subject("Welcome to TechGeekStudio, {$invoice->client_name}! 🚀")
                 ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
        });

        if ($wa && $invoice->client_phone) {
            $wa->sendText($invoice->client_phone,
                "Hi {$name}! 🎉 Welcome to *TechGeekStudio*!\n\n" .
                "We're so excited to work with *{$company}* on {$service}.\n\n" .
                "Your account manager will call you within 24 hours to schedule your kick-off session.\n\n" .
                "Meanwhile, we're always here on WhatsApp! 🚀"
            );
        }
    }

    private function sendWhatToExpect(AiProviderService $ai, Invoice $invoice, string $name, string $service): void
    {
        $prompt = <<<PROMPT
Write an "what to expect in your first month" onboarding email body for a new client.
Client first name: {$name}
Service purchased: {$service}

Include:
- A brief timeline of what happens weeks 1, 2, 3, and 4
- 3 key things they should do on their side (provide assets, fill questionnaire, attend kick-off)
- A warm encouragement that results take time but the team is working hard
Keep under 250 words. Use <p> and <ul><li> tags only.
PROMPT;
        $body = $ai->generate($prompt, 'You write warm, clear client onboarding emails.', 500);
        $this->sendSimpleEmail($invoice, "What to expect in your first month — TechGeekStudio", $body);
    }

    private function sendCheckin(AiProviderService $ai, Invoice $invoice, string $name, string $company, string $service): void
    {
        $prompt = <<<PROMPT
Write a Day 5 check-in email for a client who just started {$service} with a digital marketing agency.
Client: {$name} from {$company}.

The email should:
- Ask 2 specific questions about their business goals and what success looks like for them
- Mention that the team is mid-way through initial research/setup
- Reassure them of progress
Under 150 words. Use <p> tags only.
PROMPT;
        $body = $ai->generate($prompt, 'You write conversational, warm client emails.', 350);
        $this->sendSimpleEmail($invoice, "Day 5 check-in — how are you settling in? — TechGeekStudio", $body);
    }

    private function sendMilestone(AiProviderService $ai, Invoice $invoice, string $name, string $service): void
    {
        $prompt = <<<PROMPT
Write a "1 week milestone" onboarding email for a digital marketing client.
Client: {$name}, service: {$service}.

The email should:
- Celebrate the 1-week mark enthusiastically
- Summarize what the team has completed so far (research, audit, strategy outline)
- Tease what's coming in week 2
- Invite them to their first performance review call
Under 180 words. Use <p> and <ul> tags.
PROMPT;
        $body = $ai->generate($prompt, 'You write milestone celebration emails.', 400);
        $this->sendSimpleEmail($invoice, "🏆 One week in — here's what we've done — TechGeekStudio", $body);
    }

    private function sendNpsRequest(AiProviderService $ai, Invoice $invoice, string $name, string $company, string $service): void
    {
        $npsEmail = $this->cfg('nps_email', config('mail.from.address', 'hello@techgeekstudio.com'));
        $body     = <<<HTML
<p>Hi {$name},</p>
<p>Two weeks in — and we're so proud of the work we've done together for <strong style="color:#0AFF9D">{$company}</strong> on {$service}!</p>
<p>We'd love to know how your experience has been so far. It takes just 30 seconds:</p>
<div style="text-align:center;margin:20px 0;">
  <p style="color:#F0F0FF;font-weight:700;margin:0 0 12px">How likely are you to recommend TechGeekStudio to a friend or colleague?</p>
  <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
    <a href="mailto:{$npsEmail}?subject=NPS+Rating+1&body=My+NPS+rating+is+1" style="background:#FF3CAC;color:#fff;text-decoration:none;padding:10px 14px;border-radius:8px;font-weight:700;">1</a>
    <a href="mailto:{$npsEmail}?subject=NPS+Rating+5&body=My+NPS+rating+is+5" style="background:#FF9800;color:#fff;text-decoration:none;padding:10px 14px;border-radius:8px;font-weight:700;">5</a>
    <a href="mailto:{$npsEmail}?subject=NPS+Rating+8&body=My+NPS+rating+is+8" style="background:#7B2FFF;color:#fff;text-decoration:none;padding:10px 14px;border-radius:8px;font-weight:700;">8</a>
    <a href="mailto:{$npsEmail}?subject=NPS+Rating+10&body=My+NPS+rating+is+10" style="background:#0AFF9D;color:#050510;text-decoration:none;padding:10px 14px;border-radius:8px;font-weight:700;">10 ⭐</a>
  </div>
</div>
<p style="color:#8888AA;font-size:.85rem;">Or simply reply to this email with any feedback — we read every response personally.</p>
HTML;
        $this->sendSimpleEmail($invoice, "Two weeks in — how are we doing? (30-sec survey)", $body);
    }

    private function sendSimpleEmail(Invoice $invoice, string $subject, string $body): void
    {
        $html = <<<HTML
<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#07071A;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:580px;margin:0 auto;padding:36px 16px;">
  <div style="text-align:center;margin-bottom:20px;">
    <span style="color:#7B2FFF;font-family:monospace">&lt;</span>
    <span style="color:#F0F0FF;font-weight:800">TechGeek</span>
    <span style="color:#7B2FFF;font-family:monospace">/&gt;</span>
    <span style="color:#0AFF9D;font-family:monospace"> Studio</span>
  </div>
  <div style="background:#13132a;border:1px solid rgba(123,47,255,.22);border-radius:14px;padding:26px;color:#C0C0DC;line-height:1.75;font-size:.92rem;">
    {$body}
    <div style="margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,.06);">
      <a href="https://wa.me/919354223369"
         style="display:inline-block;background:#1B5E20;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:700;font-size:.84rem;">
        💬 WhatsApp Us
      </a>
    </div>
  </div>
  <p style="text-align:center;color:#444;font-size:.72rem;margin-top:14px;">
    TechGeekStudio · <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a>
  </p>
</div></body></html>
HTML;
        Mail::html($html, function ($mail) use ($invoice, $subject) {
            $mail->to($invoice->client_email, $invoice->client_name)
                 ->subject($subject)
                 ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
        });
    }
}
