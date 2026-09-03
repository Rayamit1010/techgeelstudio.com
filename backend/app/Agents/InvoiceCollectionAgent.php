<?php

namespace App\Agents;

use App\Models\Invoice;
use App\Services\WhatsappService;
use Illuminate\Support\Facades\Mail;

/**
 * InvoiceCollectionAgent
 *
 * Runs daily — finds overdue invoices (due_date passed, status = 'sent').
 * Day 1–3 overdue  → email reminder
 * Day 4–7 overdue  → email + WhatsApp message
 * Day 8+ overdue   → escalation email (marked urgent) + WhatsApp (once per week)
 *
 * Tracks state in invoice notes: [reminder_sent:DATE], [whatsapp_sent:DATE], [escalated:DATE]
 */
class InvoiceCollectionAgent extends BaseAgent
{
    protected function key(): string { return 'invoice_collection'; }

    protected function run(): AgentResult
    {
        $invoices = Invoice::where('status', 'sent')
            ->whereNotNull('due_date')
            ->where('due_date', '<', now()->startOfDay())
            ->whereNull('paid_at')
            ->with('lead')
            ->limit(30)
            ->get();

        if ($invoices->isEmpty()) {
            return AgentResult::skipped('no overdue invoices');
        }

        $wa       = app(WhatsappService::class);
        $emailed  = $whatsapped = $escalated = $skipped = 0;

        foreach ($invoices as $invoice) {
            try {
                // Operand order is load-bearing. Carbon 3 returns a SIGNED
                // diff, so now()->diffInDays($pastDueDate) is NEGATIVE — and
                // every overdue invoice then matched the first rung
                // ($daysOverdue <= 3), collapsing the whole ladder to a single
                // gentle nudge. The firm and escalation branches, WhatsApp
                // included, could never run, and any invoice that survived the
                // gentle email was marked [reminder_sent:] and never chased
                // again.
                //
                // AgentRun::isDue() documents this exact Carbon 3 change and
                // guards it with abs(). This call site was missed.
                $daysOverdue = (int) $invoice->due_date->startOfDay()->diffInDays(now()->startOfDay());
                $notes       = $invoice->notes ?? '';

                if ($daysOverdue <= 3) {
                    // First gentle reminder (email only, once — stored as [reminder_sent:DATE])
                    if (str_contains($notes, '[reminder_sent:')) { $skipped++; continue; }
                    $this->sendReminderEmail($invoice, $daysOverdue, 'gentle');
                    $invoice->update(['notes' => trim($notes . ' [reminder_sent:' . now()->toDateString() . ']')]);
                    $emailed++;

                } elseif ($daysOverdue <= 7) {
                    // Firm reminder — email + WhatsApp (stored as [firm_sent:Nd:DATE])
                    if (str_contains($notes, '[firm_sent:')) { $skipped++; continue; }
                    $this->sendReminderEmail($invoice, $daysOverdue, 'firm');
                    $this->sendWhatsApp($wa, $invoice, $daysOverdue, 'firm');
                    $invoice->update(['notes' => trim($notes . " [firm_sent:{$daysOverdue}d:" . now()->toDateString() . ']')]);
                    $emailed++; $whatsapped++;

                } else {
                    // Escalation — once a week max
                    $weekAgo = now()->subDays(7)->toDateString();
                    if (preg_match('/\[escalated:(\d{4}-\d{2}-\d{2})\]/', $notes, $m) && $m[1] >= $weekAgo) {
                        $skipped++; continue;
                    }
                    $this->sendReminderEmail($invoice, $daysOverdue, 'escalation');
                    $this->sendWhatsApp($wa, $invoice, $daysOverdue, 'escalation');
                    $invoice->update(['notes' => trim($notes . ' [escalated:' . now()->toDateString() . ']')]);
                    $emailed++; $escalated++;
                }

                $this->info("Invoice reminder sent", [
                    'invoice' => $invoice->invoice_number,
                    'overdue_days' => $daysOverdue,
                ]);

            } catch (\Throwable $e) {
                $this->warning("Invoice reminder failed #{$invoice->id}: " . $e->getMessage());
            }
        }

        $summary = "Invoices — emailed:{$emailed} whatsapp:{$whatsapped} escalated:{$escalated} skipped:{$skipped}";
        return $emailed > 0
            ? AgentResult::success($summary, compact('emailed', 'whatsapped', 'escalated', 'skipped'))
            : AgentResult::skipped('all overdue invoices already reminded recently');
    }

    private function sendReminderEmail(Invoice $invoice, int $days, string $tone): void
    {
        $name     = $invoice->client_name;
        $first    = explode(' ', trim($name))[0];
        $amount   = number_format($invoice->total, 2);
        $currency = $invoice->currency ?? 'INR';
        $num      = $invoice->invoice_number;
        $due      = $invoice->due_date->format('d M Y');
        $payLink  = $invoice->payment_link ?? 'https://techgeekstudio.com/contact';

        [$subject, $intro, $urgency] = match ($tone) {
            'gentle'    => [
                "Friendly reminder: Invoice {$num} is due",
                "This is a gentle reminder that invoice {$num} for {$currency} {$amount} was due on {$due}.",
                "No worries — just wanted to make sure it didn't slip through. You can settle it via the link below.",
            ],
            'firm'      => [
                "Action required: Invoice {$num} is {$days} days overdue",
                "Invoice {$num} for {$currency} {$amount} (due {$due}) remains unpaid after {$days} days.",
                "Please process payment at your earliest convenience to avoid any disruption to your services.",
            ],
            default     => [ // escalation
                "URGENT: Invoice {$num} — {$days} days overdue",
                "Invoice {$num} for {$currency} {$amount} is now {$days} days overdue (due {$due}).",
                "This is our final automated notice. Please settle immediately or contact us to arrange a payment plan.",
            ],
        };

        $html = <<<HTML
<!DOCTYPE html><html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#0D0D1F;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:600px;margin:0 auto;padding:40px 20px;">
  <div style="text-align:center;margin-bottom:28px;">
    <span style="color:#7B2FFF;font-family:monospace">&lt;</span>
    <span style="color:#F0F0FF;font-weight:800;font-size:1.15rem">TechGeek</span>
    <span style="color:#7B2FFF;font-family:monospace">/&gt;</span>
    <span style="color:#0AFF9D;font-family:monospace;font-size:.9rem"> Studio</span>
  </div>
  <div style="background:#13132a;border:1px solid rgba(123,47,255,.3);border-radius:16px;padding:32px;">
    <p style="color:#F0F0FF;font-size:1rem">Hi {$first},</p>
    <p style="color:#B0B0CC;line-height:1.7">{$intro}</p>
    <p style="color:#B0B0CC;line-height:1.7">{$urgency}</p>
    <table style="width:100%;margin:20px 0;border-collapse:collapse">
      <tr><td style="color:#8888AA;padding:6px 0">Invoice</td><td style="color:#F0F0FF;text-align:right">{$num}</td></tr>
      <tr><td style="color:#8888AA;padding:6px 0">Amount</td><td style="color:#0AFF9D;text-align:right;font-weight:700">{$currency} {$amount}</td></tr>
      <tr><td style="color:#8888AA;padding:6px 0">Due Date</td><td style="color:#FF3CAC;text-align:right">{$due}</td></tr>
    </table>
    <div style="margin-top:24px">
      <a href="{$payLink}"
         style="display:inline-block;background:linear-gradient(135deg,#FF3CAC,#7B2FFF);color:#fff;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:700;font-size:.9rem">
        Pay Now →
      </a>
    </div>
    <p style="color:#666;font-size:.8rem;margin-top:20px">
      Questions? Reply to this email or WhatsApp us at +91 93542 23369
    </p>
  </div>
</div>
</body></html>
HTML;

        Mail::html($html, function ($mail) use ($invoice, $subject) {
            $mail->to($invoice->client_email, $invoice->client_name)
                 ->subject($subject)
                 ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
        });
    }

    private function sendWhatsApp(WhatsappService $wa, Invoice $invoice, int $days, string $tone): void
    {
        if (!$invoice->client_phone) return;

        $name   = explode(' ', trim($invoice->client_name))[0];
        $amount = number_format($invoice->total, 2);
        $curr   = $invoice->currency ?? 'INR';
        $num    = $invoice->invoice_number;
        $link   = $invoice->payment_link ?? 'https://techgeekstudio.com/contact';

        $msg = $tone === 'escalation'
            ? "⚠️ *URGENT — TechGeekStudio*\n\nHi {$name}, invoice *{$num}* for *{$curr} {$amount}* is {$days} days overdue. Please settle immediately or contact us.\n\nPay: {$link}\nWhatsApp: +91 93542 23369"
            : "📋 *TechGeekStudio Invoice Reminder*\n\nHi {$name}! Invoice *{$num}* for *{$curr} {$amount}* is overdue by {$days} days.\n\nPay here: {$link}\n\nReply to this message if you need help 🙏";

        $wa->sendText($invoice->client_phone, $msg);
    }
}
