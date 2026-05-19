<?php

namespace App\Agents;

use App\Models\Invoice;
use App\Services\AiProviderService;
use App\Services\WhatsappService;
use Illuminate\Support\Facades\Mail;

/**
 * RenewalIntelligenceAgent — AGENT-06
 *
 * Runs daily. Identifies clients whose contracts are within 45 days of expiry,
 * scores their renewal risk, sends personalised renewal outreach, and creates
 * draft renewal invoices.
 *
 * Contract end is inferred from the invoice due_date of the latest paid invoice.
 * State tracked via invoice notes: [renewal-alert-sent:DATE]
 *
 * Config keys:
 *   alert_days_before  — days before expiry to start outreach (default: 45)
 *   auto_draft_invoice — auto-create renewal invoice draft (default: true)
 *   use_whatsapp       — send WhatsApp renewal message (default: true)
 */
class RenewalIntelligenceAgent extends BaseAgent
{
    protected function key(): string { return 'renewal_intelligence'; }

    protected function run(): AgentResult
    {
        $alertDays        = (int)  $this->cfg('alert_days_before', 45);
        $autoDraftInvoice = (bool) $this->cfg('auto_draft_invoice', true);
        $useWhatsApp      = (bool) $this->cfg('use_whatsapp', true);

        // Find the latest paid invoice per client where due_date is within alert window
        $renewalWindow = [now(), now()->addDays($alertDays)];

        $invoices = Invoice::where('status', 'paid')
            ->whereBetween('due_date', $renewalWindow)
            ->whereNotNull('client_email')
            ->where(function ($q) {
                $q->whereNull('notes')
                  ->orWhere('notes', 'not like', '%[renewal-alert-sent%');
            })
            ->orderBy('due_date')
            ->get();

        if ($invoices->isEmpty()) {
            return AgentResult::skipped('no contracts expiring in renewal window');
        }

        $ai        = app(AiProviderService::class);
        $wa        = $useWhatsApp ? app(WhatsappService::class) : null;
        $alerted   = $drafted = $failed = 0;

        foreach ($invoices as $invoice) {
            try {
                $daysLeft    = (int) now()->diffInDays($invoice->due_date, false);
                $risk        = $this->assessRenewalRisk($invoice, $daysLeft);
                $emailHtml   = $this->generateRenewalEmail($ai, $invoice, $daysLeft, $risk);

                // Send renewal email
                Mail::html($emailHtml, function ($mail) use ($invoice) {
                    $mail->to($invoice->client_email, $invoice->client_name)
                         ->subject("Your TechGeekStudio services renew soon — let's continue growing")
                         ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
                });
                $alerted++;

                // Optional WhatsApp
                if ($wa && $invoice->client_phone) {
                    $this->sendRenewalWhatsApp($wa, $invoice, $daysLeft);
                }

                // Optional auto-draft renewal invoice
                if ($autoDraftInvoice) {
                    $this->createRenewalDraft($invoice);
                    $drafted++;
                }

                // Mark as alerted
                $invoice->update([
                    'notes' => trim(($invoice->notes ?? '') .
                        ' [renewal-alert-sent:' . now()->toDateString() . ']' .
                        ' [renewal-risk:' . $risk . ']'
                    ),
                ]);

                $this->info('Renewal alert sent', [
                    'invoice' => $invoice->invoice_number,
                    'client'  => $invoice->client_name,
                    'days_left' => $daysLeft,
                    'risk'    => $risk,
                ]);

            } catch (\Throwable $e) {
                $this->warning("Renewal alert failed for invoice #{$invoice->id}: " . $e->getMessage());
                $failed++;
            }
        }

        $summary = "Renewals — alerted:{$alerted} invoices_drafted:{$drafted} failed:{$failed}";
        return $alerted > 0
            ? AgentResult::success($summary, compact('alerted', 'drafted', 'failed'))
            : AgentResult::failure($summary);
    }

    private function assessRenewalRisk(Invoice $invoice, int $daysLeft): string
    {
        // Simple heuristic — can be enhanced with engagement data later
        if ($daysLeft <= 14) return 'high';
        if ($daysLeft <= 30) return 'medium';
        return 'low';
    }

    private function generateRenewalEmail(AiProviderService $ai, Invoice $invoice, int $daysLeft, string $risk): string
    {
        $name    = explode(' ', trim($invoice->client_name))[0];
        $amount  = number_format($invoice->total, 0, '.', ',');
        $dueDate = $invoice->due_date->format('d F Y');

        $urgencyContext = match ($risk) {
            'high'   => "This is urgent — their contract expires in {$daysLeft} days. Be warm but direct.",
            'medium' => "Their contract expires in {$daysLeft} days. Strike an appreciative, value-focused tone.",
            default  => "Early outreach — their contract renews in {$daysLeft} days. Focus on achievements and future potential.",
        };

        $prompt = <<<PROMPT
Write a personalised renewal email body for a digital marketing agency.

Client: {$name} | Amount paid: ₹{$amount} | Contract end: {$dueDate}
Context: {$urgencyContext}

The email should:
1. Open by celebrating a specific achievement or thanking them for their partnership
2. Present 2–3 tangible results we've delivered (make them specific to digital marketing)
3. Present what's planned for the next period if they renew
4. Include a special renewal incentive (e.g., 10% loyalty discount, extra service)
5. End with a warm CTA to confirm renewal or discuss options
Keep it under 300 words. Output ONLY email body HTML using <p> and <ul> tags. No placeholders.
PROMPT;

        $body = $ai->generate($prompt, 'You are a client success manager writing retention emails.', 700);

        return <<<HTML
<!DOCTYPE html><html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0A0A1E;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:620px;margin:0 auto;padding:40px 16px;">
  <div style="text-align:center;margin-bottom:26px;">
    <span style="color:#7B2FFF;font-family:monospace;font-size:1.2rem">&lt;</span>
    <span style="color:#F0F0FF;font-weight:800;font-size:1.25rem">TechGeek</span>
    <span style="color:#7B2FFF;font-family:monospace;font-size:1.2rem">/&gt;</span>
    <span style="color:#0AFF9D;font-family:monospace"> Studio</span>
  </div>
  <div style="background:#13132a;border:1px solid rgba(10,255,157,.2);border-radius:14px;padding:30px;color:#C0C0DC;line-height:1.75;font-size:.93rem;">
    {$body}
    <div style="margin-top:24px;padding-top:18px;border-top:1px solid rgba(255,255,255,.07);">
      <p style="color:#F0F0FF;font-weight:600;margin:0 0 12px">Your contract renews: <span style="color:#FF3CAC">{$dueDate}</span></p>
      <a href="https://techgeekstudio.com/contact"
         style="display:inline-block;background:linear-gradient(135deg,#0AFF9D,#7B2FFF);color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:700;font-size:.9rem;">
        Confirm Renewal →
      </a>
    </div>
  </div>
  <p style="text-align:center;color:#444;font-size:.74rem;margin-top:16px">
    TechGeekStudio · Mumbai ·
    <a href="https://wa.me/919354223369" style="color:#25D366">WhatsApp</a> ·
    <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a>
  </p>
</div></body></html>
HTML;
    }

    private function sendRenewalWhatsApp(WhatsappService $wa, Invoice $invoice, int $daysLeft): void
    {
        $name  = explode(' ', trim($invoice->client_name))[0];
        $msg   = "Hi {$name}! 🌟\n\nYour TechGeekStudio services are up for renewal in *{$daysLeft} days*.\n\n"
               . "We've loved working with you and have exciting plans for the next phase of your growth! 🚀\n\n"
               . "Check your email for your renewal details, or reply here to discuss options.\n\n"
               . "Book a renewal call: https://techgeekstudio.com/contact";

        $wa->sendText($invoice->client_phone, $msg);
    }

    private function createRenewalDraft(Invoice $invoice): void
    {
        // Create a draft renewal invoice (status = 'draft')
        $renewalInvoice = Invoice::create([
            'invoice_number' => 'DRAFT-RNW-' . $invoice->id . '-' . now()->format('Ym'),
            'lead_id'        => $invoice->lead_id,
            'client_name'    => $invoice->client_name,
            'client_email'   => $invoice->client_email,
            'client_phone'   => $invoice->client_phone,
            'client_company' => $invoice->client_company,
            'items'          => $invoice->items,
            'subtotal'       => $invoice->subtotal,
            'tax_percent'    => $invoice->tax_percent,
            'tax_amount'     => $invoice->tax_amount,
            'discount'       => 0,
            'total'          => $invoice->total,
            'currency'       => $invoice->currency,
            'status'         => 'draft',
            'payment_link'   => $invoice->payment_link,
            'notes'          => '[auto-renewal-draft:' . now()->toDateString() . '] Based on invoice ' . $invoice->invoice_number,
            'due_date'       => now()->addDays(30),
        ]);

        $this->info('Renewal invoice draft created', [
            'draft_id' => $renewalInvoice->id,
            'client'   => $invoice->client_name,
        ]);
    }
}
