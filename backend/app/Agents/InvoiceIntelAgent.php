<?php

namespace App\Agents;

use App\Models\Invoice;
use App\Services\AiProviderService;
use Illuminate\Support\Facades\Mail;

/**
 * InvoiceIntelAgent — AGENT-15
 *
 * Runs daily. Analyzes invoice patterns across the business and produces
 * an intelligent financial intelligence brief covering:
 * - Revenue velocity (week-over-week trend)
 * - Payment speed by client
 * - Outstanding balance alerts
 * - Cash flow forecast (next 30 days)
 * - Top payers vs at-risk accounts
 * - Auto-draft invoices for recurring services approaching billing date
 *
 * Config keys:
 *   report_email         — recipient for daily intelligence brief (default: internal)
 *   forecast_days        — days ahead for cash flow forecast (default: 30)
 *   auto_draft_recurring — create drafts for recurring clients (default: true)
 *   recurring_interval   — days between recurring billings (default: 30)
 */
class InvoiceIntelAgent extends BaseAgent
{
    protected function key(): string { return 'invoice_intel'; }

    protected function run(): AgentResult
    {
        $reportEmail       = $this->cfg('report_email', config('mail.from.address', 'hello@techgeekstudio.com'));
        $forecastDays      = (int)  $this->cfg('forecast_days', 30);
        $autoDraftRecurring = (bool) $this->cfg('auto_draft_recurring', true);
        $recurringInterval = (int)  $this->cfg('recurring_interval', 30);

        // A daily "Revenue ₹0 | Overdue ₹0 | Drafts 0" brief, written by an AI
        // call, for a business with no invoices in the system at all. It said
        // nothing, every day, and taught its reader to skip the digest.
        if (! Invoice::exists()) {
            return AgentResult::skipped('no invoices in the system yet — nothing to report');
        }

        $ai      = app(AiProviderService::class);
        $metrics = $this->gatherFinancialMetrics($forecastDays);

        if (empty($metrics)) {
            return AgentResult::failure('Could not gather financial metrics');
        }

        // Auto-draft recurring invoices
        $drafted = 0;
        if ($autoDraftRecurring) {
            $drafted = $this->draftRecurringInvoices($recurringInterval);
        }

        // Generate AI financial insight
        $insight = $this->generateFinancialInsight($ai, $metrics, $forecastDays);
        $html    = $this->buildFinancialReport($metrics, $insight, $forecastDays, $drafted);

        try {
            Mail::html($html, function ($mail) use ($reportEmail) {
                $mail->to($reportEmail)
                     ->subject('Daily Financial Intelligence — ' . now()->format('d M Y'))
                     ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio Finance Agent');
            });

            $this->info('Financial intelligence sent', array_merge($metrics, ['drafted' => $drafted]));

            return AgentResult::success(
                "Financial intel sent — Revenue collected: ₹" . number_format($metrics['collectedThisMonth'], 0) .
                " | Overdue: ₹" . number_format($metrics['totalOverdue'], 0) .
                " | Drafts created: {$drafted}",
                $metrics
            );
        } catch (\Throwable $e) {
            return AgentResult::failure('Financial report email failed: ' . $e->getMessage());
        }
    }

    private function gatherFinancialMetrics(int $forecastDays): array
    {
        $now        = now();
        $monthStart = now()->startOfMonth();
        $weekAgo    = now()->subDays(7);
        $twoWeeksAgo = now()->subDays(14);

        // Collections
        $collectedThisMonth = Invoice::where('status', 'paid')->where('paid_at', '>=', $monthStart)->sum('total');
        $collectedThisWeek  = Invoice::where('status', 'paid')->where('paid_at', '>=', $weekAgo)->sum('total');
        $collectedLastWeek  = Invoice::where('status', 'paid')->whereBetween('paid_at', [$twoWeeksAgo, $weekAgo])->sum('total');

        // Outstanding
        $totalOverdue       = Invoice::where('status', 'sent')->where('due_date', '<', $now)->sum('total');
        $overdueCount       = Invoice::where('status', 'sent')->where('due_date', '<', $now)->count();
        $pendingTotal       = Invoice::where('status', 'draft')->sum('total');
        $pendingCount       = Invoice::where('status', 'draft')->count();

        // Cash flow forecast — invoices expected in next N days
        $forecastTotal      = Invoice::where('status', 'sent')
            ->where('due_date', '>=', $now)
            ->where('due_date', '<=', $now->copy()->addDays($forecastDays))
            ->sum('total');
        $forecastCount      = Invoice::where('status', 'sent')
            ->where('due_date', '>=', $now)
            ->where('due_date', '<=', $now->copy()->addDays($forecastDays))
            ->count();

        // Avg payment speed (days)
        $avgPaymentDays = Invoice::where('status', 'paid')
            ->whereNotNull('sent_at')
            ->whereNotNull('paid_at')
            ->where('paid_at', '>=', now()->subDays(90))
            ->selectRaw('AVG(DATEDIFF(paid_at, sent_at)) as avg_days')
            ->value('avg_days') ?? 0;

        // Week-over-week revenue change
        $weekChange = $collectedLastWeek > 0
            ? round((($collectedThisWeek - $collectedLastWeek) / $collectedLastWeek) * 100, 1)
            : ($collectedThisWeek > 0 ? 100 : 0);

        // Highest value overdue
        $highestOverdue = Invoice::where('status', 'sent')
            ->where('due_date', '<', $now)
            ->orderByDesc('total')
            ->first();

        return compact(
            'collectedThisMonth', 'collectedThisWeek', 'collectedLastWeek', 'weekChange',
            'totalOverdue', 'overdueCount', 'pendingTotal', 'pendingCount',
            'forecastTotal', 'forecastCount', 'avgPaymentDays',
            'highestOverdue'
        );
    }

    private function draftRecurringInvoices(int $interval): int
    {
        $drafted  = 0;
        $cutoff   = now()->subDays($interval);

        // Find clients whose last paid invoice is approximately $interval days ago
        $candidates = Invoice::where('status', 'paid')
            ->whereBetween('paid_at', [$cutoff->copy()->subDays(5), $cutoff->copy()->addDays(2)])
            ->whereNotNull('client_email')
            ->get();

        foreach ($candidates as $invoice) {
            // Check no existing draft for this client this month
            $existingDraft = Invoice::where('client_email', $invoice->client_email)
                ->where('status', 'draft')
                ->where('created_at', '>=', now()->startOfMonth())
                ->exists();

            if ($existingDraft) continue;

            $newId = null;
            try {
                $newInvoice = Invoice::create([
                    'invoice_number' => 'DRAFT-REC-' . time() . '-' . $invoice->id,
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
                    'currency'       => $invoice->currency ?? 'INR',
                    'status'         => 'draft',
                    'payment_link'   => $invoice->payment_link,
                    'notes'          => '[auto-recurring-draft:' . now()->toDateString() . '] Based on ' . $invoice->invoice_number,
                    'due_date'       => now()->addDays(7),
                ]);
                $drafted++;
                $this->info('Recurring invoice draft created', ['client' => $invoice->client_name, 'amount' => $invoice->total]);
            } catch (\Throwable $e) {
                $this->warning('Recurring draft failed: ' . $e->getMessage());
            }
        }
        return $drafted;
    }

    private function generateFinancialInsight(AiProviderService $ai, array $m, int $forecastDays): string
    {
        $prompt = <<<PROMPT
Write a 3-sentence financial intelligence brief for a digital marketing agency.

Today's financial snapshot:
- Collected this month: ₹{$m['collectedThisMonth']}
- This week: ₹{$m['collectedThisWeek']} ({$m['weekChange']}% vs last week)
- Overdue: {$m['overdueCount']} invoices totalling ₹{$m['totalOverdue']}
- Expected in next {$forecastDays} days: ₹{$m['forecastTotal']} ({$m['forecastCount']} invoices)
- Average payment time: {$m['avgPaymentDays']} days

Tone: CFO-level, data-driven, direct. Highlight the most urgent financial risk and one recommended action.
Output plain text only.
PROMPT;

        try {
            return $ai->generate($prompt, 'You are a CFO writing a daily financial brief.', 200);
        } catch (\Throwable) {
            return 'AI insight unavailable — review key metrics below.';
        }
    }

    private function buildFinancialReport(array $m, string $insight, int $forecastDays, int $drafted): string
    {
        $collected    = number_format($m['collectedThisMonth'], 0, '.', ',');
        $thisWeek     = number_format($m['collectedThisWeek'], 0, '.', ',');
        $overdue      = number_format($m['totalOverdue'], 0, '.', ',');
        $forecast     = number_format($m['forecastTotal'], 0, '.', ',');
        $avgDays      = round($m['avgPaymentDays'], 1);
        $weekArrow    = $m['weekChange'] >= 0 ? '▲' : '▼';
        $weekColor    = $m['weekChange'] >= 0 ? '#0AFF9D' : '#FF3CAC';
        $highestName  = $m['highestOverdue']?->client_name ?? '—';
        $highestAmt   = $m['highestOverdue'] ? '₹' . number_format($m['highestOverdue']->total, 0, '.', ',') : '—';
        $date         = now()->format('d M Y');

        return <<<HTML
<!DOCTYPE html><html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#07071A;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:640px;margin:0 auto;padding:40px 16px;">
  <div style="text-align:center;margin-bottom:24px;">
    <span style="color:#7B2FFF;font-family:monospace;font-size:1.2rem">&lt;</span>
    <span style="color:#F0F0FF;font-weight:800;font-size:1.2rem">TechGeek</span>
    <span style="color:#7B2FFF;font-family:monospace;font-size:1.2rem">/&gt;</span>
    <span style="color:#0AFF9D;font-family:monospace"> Studio</span>
    <p style="color:#8888AA;font-size:.78rem;margin:6px 0 0">💰 Daily Financial Intelligence — {$date}</p>
  </div>
  <!-- AI Insight -->
  <div style="background:linear-gradient(135deg,rgba(10,255,157,.12),rgba(123,47,255,.08));border:1px solid rgba(10,255,157,.25);border-radius:12px;padding:18px 22px;margin-bottom:20px;">
    <p style="color:#0AFF9D;font-weight:700;font-size:.73rem;text-transform:uppercase;letter-spacing:.08em;margin:0 0 8px">AI Financial Brief</p>
    <p style="color:#D0D0E8;font-size:.9rem;line-height:1.7;margin:0">{$insight}</p>
  </div>
  <!-- KPIs -->
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
    <div style="background:#13132a;border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:16px;">
      <p style="color:#8888AA;font-size:.72rem;text-transform:uppercase;margin:0 0 5px">This Month</p>
      <p style="color:#0AFF9D;font-size:1.8rem;font-weight:800;margin:0">₹{$collected}</p>
    </div>
    <div style="background:#13132a;border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:16px;">
      <p style="color:#8888AA;font-size:.72rem;text-transform:uppercase;margin:0 0 5px">This Week</p>
      <p style="color:#F0F0FF;font-size:1.8rem;font-weight:800;margin:0">₹{$thisWeek}</p>
      <p style="color:{$weekColor};font-size:.78rem;margin:3px 0 0">{$weekArrow} {$m['weekChange']}%</p>
    </div>
    <div style="background:#13132a;border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:16px;">
      <p style="color:#8888AA;font-size:.72rem;text-transform:uppercase;margin:0 0 5px">Total Overdue</p>
      <p style="color:#FF3CAC;font-size:1.8rem;font-weight:800;margin:0">₹{$overdue}</p>
      <p style="color:#8888AA;font-size:.78rem;margin:3px 0 0">{$m['overdueCount']} invoices past due</p>
    </div>
    <div style="background:#13132a;border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:16px;">
      <p style="color:#8888AA;font-size:.72rem;text-transform:uppercase;margin:0 0 5px">{$forecastDays}-Day Forecast</p>
      <p style="color:#7B2FFF;font-size:1.8rem;font-weight:800;margin:0">₹{$forecast}</p>
      <p style="color:#8888AA;font-size:.78rem;margin:3px 0 0">{$m['forecastCount']} invoices due</p>
    </div>
  </div>
  <!-- Additional Metrics -->
  <div style="background:#13132a;border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:16px;margin-bottom:20px;">
    <table style="width:100%;border-collapse:collapse;font-size:.85rem;">
      <tr><td style="color:#8888AA;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.05)">Avg. payment time</td><td style="color:#F0F0FF;font-weight:700;text-align:right;border-bottom:1px solid rgba(255,255,255,.05)">{$avgDays} days</td></tr>
      <tr><td style="color:#8888AA;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.05)">Largest overdue</td><td style="color:#FF3CAC;font-weight:700;text-align:right;border-bottom:1px solid rgba(255,255,255,.05)">{$highestName} ({$highestAmt})</td></tr>
      <tr><td style="color:#8888AA;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.05)">Pending drafts</td><td style="color:#7B2FFF;font-weight:700;text-align:right;border-bottom:1px solid rgba(255,255,255,.05)">{$m['pendingCount']} (₹{$m['pendingTotal']})</td></tr>
      <tr><td style="color:#8888AA;padding:6px 0">Auto-drafted today</td><td style="color:#0AFF9D;font-weight:700;text-align:right">{$drafted} recurring invoices</td></tr>
    </table>
  </div>
  <div style="text-align:center;margin-bottom:16px;">
    <a href="https://techgeekstudio.com/dashboard/invoices"
       style="display:inline-block;background:linear-gradient(135deg,#0AFF9D,#7B2FFF);color:#fff;text-decoration:none;padding:11px 22px;border-radius:8px;font-weight:700;font-size:.87rem;">
      View Invoice Dashboard →
    </a>
  </div>
  <p style="text-align:center;color:#333;font-size:.72rem;">
    Auto-generated by TechGeekStudio Invoice Intel Agent ·
    <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a>
  </p>
</div></body></html>
HTML;
    }
}
