<?php

namespace App\Agents;

use App\Models\Lead;
use App\Services\AiProviderService;
use Illuminate\Support\Facades\Mail;

/**
 * ProposalGeneratorAgent — AGENT-02
 *
 * Runs every 30 minutes. Finds qualified leads that don't have a proposal
 * yet, generates a personalised proposal email, and sends it — optionally
 * gating on human approval via config.
 *
 * Config keys:
 *   auto_send      — true = send immediately; false = save draft only (default: false)
 *   max_per_run    — max proposals per execution (default: 5)
 */
class ProposalGeneratorAgent extends BaseAgent
{
    protected function key(): string { return 'proposal_generator'; }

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
        $autoSend  = (bool) $this->cfg('auto_send', false);
        $maxPerRun = (int)  $this->cfg('max_per_run', 5);

        // Find qualified leads without a proposal sent in the last 7 days
        $leads = Lead::where('status', 'qualified')
            ->whereNotNull('email')
            ->where(function ($q) {
                $q->whereNull('notes')
                  ->orWhere('notes', 'not like', '%[proposal-sent%');
            })
            ->where('created_at', '>=', now()->subDays(30))
            ->orderByDesc('score')
            ->limit($maxPerRun)
            ->get();

        if ($leads->isEmpty()) {
            return AgentResult::skipped('no qualified leads awaiting proposals');
        }

        $ai       = app(AiProviderService::class);
        $sent     = $drafted = $failed = 0;

        foreach ($leads as $lead) {
            try {
                $proposalHtml = $this->generateProposal($ai, $lead);

                if ($autoSend) {
                    $this->sendProposalEmail($lead, $proposalHtml);
                    $lead->update([
                        'notes' => trim(($lead->notes ?? '') .
                            ' [proposal-sent:' . now()->toDateTimeString() . ']'
                        ),
                    ]);
                    $this->info('Proposal sent', ['lead_id' => $lead->id, 'email' => $lead->email]);
                    $sent++;
                } else {
                    // Store proposal draft in notes for human review
                    $lead->update([
                        'notes' => trim(($lead->notes ?? '') .
                            ' [proposal-draft:' . now()->toDateTimeString() . ']' .
                            ' [proposal-html:' . substr(base64_encode($proposalHtml), 0, 200) . '...]'
                        ),
                    ]);
                    $this->info('Proposal drafted (awaiting approval)', ['lead_id' => $lead->id]);
                    $drafted++;
                }

            } catch (\Throwable $e) {
                $this->warning("Proposal generation failed for lead #{$lead->id}: " . $e->getMessage());
                $failed++;
            }
        }

        $summary = "Proposals — sent:{$sent} drafted:{$drafted} failed:{$failed}";
        return ($sent + $drafted) > 0
            ? AgentResult::success($summary, compact('sent', 'drafted', 'failed'))
            : AgentResult::failure($summary);
    }

    private function generateProposal(AiProviderService $ai, Lead $lead): string
    {
        $name     = explode(' ', trim($lead->name))[0];
        $service  = $lead->service_interest ?? 'digital marketing';
        $budget   = $lead->budget_range     ?? 'flexible';
        $company  = $lead->company           ?? 'your business';

        // Build case study context for the service
        $caseStudies = $this->getCaseStudyForService($service);

        $prompt = <<<PROMPT
Write a personalised, professional proposal email body for a digital marketing agency proposal.

Client details:
- First name: {$name}
- Company: {$company}
- Service requested: {$service}
- Budget: {$budget}

Relevant case study for context:
{$caseStudies}

The email should:
1. Open with a compelling statement about their specific industry/service need
2. Present a clear 3-phase proposed approach specific to "{$service}"
3. Include 2 relevant results/proof points from the case study
4. Present a pricing overview: Starter (₹15K–25K/mo), Growth (₹30K–50K/mo), Scale (₹60K+/mo) — recommend the best fit based on their budget "{$budget}"
5. List 5 deliverables they'll receive in the first month
6. End with a clear CTA to book a discovery call
7. Keep total length to 400–500 words

Output ONLY the email body HTML using <p>, <h3>, <ul>, <li> tags. No placeholders. Be specific.
PROMPT;

        $body = $ai->generate($prompt, 'You are an expert digital marketing proposal writer. Write persuasively and specifically.', 1200);

        return $this->wrapProposalEmail($name, $body, $service);
    }

    private function getCaseStudyForService(string $service): string
    {
        $service = strtolower($service);

        if (str_contains($service, 'seo')) {
            return "Healthcare brand: 340% organic traffic growth in 8 months through technical SEO + content clusters. D2C brand: ranked #1 for 45 commercial keywords in 6 months.";
        }
        if (str_contains($service, 'ppc') || str_contains($service, 'ads') || str_contains($service, 'google')) {
            return "Real estate client: CPL reduced from ₹4,200 to ₹680 (8× ROAS) using Smart Bidding + landing page optimization. E-commerce: 4.8× ROAS on Meta Ads in 90 days.";
        }
        if (str_contains($service, 'shopify') || str_contains($service, 'ecommerce')) {
            return "D2C skincare brand: 340% revenue increase after Shopify rebuild + AI support agent. Luxury fashion brand: 12× ROI on Shopify + WhatsApp automation.";
        }
        if (str_contains($service, 'social')) {
            return "EdTech brand: 5× engagement growth in 90 days through content strategy + paid social. SaaS startup: 250% increase in trial sign-ups via LinkedIn + content.";
        }
        if (str_contains($service, 'ai') || str_contains($service, 'automation') || str_contains($service, 'crm')) {
            return "B2B SaaS: 754% MQL growth + 77% CAC reduction with AI lead scoring + automated onboarding. Real estate: 145 qualified leads/month via CRM automation.";
        }
        if (str_contains($service, 'web') || str_contains($service, 'design') || str_contains($service, 'development')) {
            return "B2B SaaS: rebuilt platform increased trial conversions by 65%. D2C brand: new website + CRO improvements led to 2.3× conversion rate improvement.";
        }

        // Audited figures only (commit 4c96396). This said "500+ successful
        // projects with average 3x ROI" — a number the business cannot
        // support, sent to prospects inside a commercial proposal.
        return "TechGeekStudio has delivered 20+ projects across 16 cities and 12+ industries, with live client sites you can inspect at techgeekstudio.com/portfolio.";
    }

    private function wrapProposalEmail(string $name, string $body, string $service): string
    {
        $serviceTitle = ucwords($service);
        return <<<HTML
<!DOCTYPE html><html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0A0A1E;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:640px;margin:0 auto;padding:40px 16px;">

  <!-- Header -->
  <div style="text-align:center;margin-bottom:32px;">
    <div style="display:inline-block;background:linear-gradient(135deg,#050510,#0D0D2F);border:1px solid rgba(123,47,255,.4);border-radius:16px;padding:16px 28px;">
      <span style="color:#7B2FFF;font-family:monospace;font-size:1.3rem">&lt;</span>
      <span style="color:#F0F0FF;font-weight:900;font-size:1.4rem">TechGeek</span>
      <span style="color:#7B2FFF;font-family:monospace;font-size:1.3rem">/&gt;</span>
      <span style="color:#0AFF9D;font-family:monospace"> Studio</span>
    </div>
    <p style="color:#8888AA;font-size:.82rem;margin:10px 0 0">📋 Custom Proposal — {$serviceTitle}</p>
  </div>

  <!-- Proposal Body -->
  <div style="background:#13132a;border:1px solid rgba(123,47,255,.25);border-radius:16px;padding:32px;color:#C0C0DC;line-height:1.75;font-size:.95rem;">
    {$body}
  </div>

  <!-- CTA Block -->
  <div style="background:linear-gradient(135deg,rgba(123,47,255,.2),rgba(10,255,157,.1));border:1px solid rgba(10,255,157,.3);border-radius:12px;padding:24px;margin-top:24px;text-align:center;">
    <p style="color:#F0F0FF;font-weight:700;font-size:1.05rem;margin:0 0 8px">Ready to get started?</p>
    <p style="color:#8888AA;font-size:.87rem;margin:0 0 16px">Book a free 30-minute strategy call. No obligations.</p>
    <a href="https://techgeekstudio.com/contact"
       style="display:inline-block;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;text-decoration:none;padding:13px 28px;border-radius:8px;font-weight:700;font-size:.95rem;">
      Book Discovery Call →
    </a>
    <p style="color:#666;font-size:.78rem;margin:14px 0 0">
      Or WhatsApp us directly: <a href="https://wa.me/919354223369" style="color:#25D366">+91 93542 23369</a>
    </p>
  </div>

  <!-- Footer -->
  <p style="text-align:center;color:#444;font-size:.74rem;margin-top:20px;">
    TechGeekStudio · Delhi, India ·
    <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a><br>
    <span style="color:#333">This proposal was crafted specifically for you and is valid for 14 days.</span>
  </p>
</div>
</body></html>
HTML;
    }

    private function sendProposalEmail(Lead $lead, string $html): void
    {
        $service = $lead->service_interest ?? 'your project';
        Mail::html($html, function ($mail) use ($lead, $service) {
            $mail->to($lead->email, $lead->name)
                 ->subject("Your Custom {$service} Proposal from TechGeekStudio")
                 ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
        });
    }
}
