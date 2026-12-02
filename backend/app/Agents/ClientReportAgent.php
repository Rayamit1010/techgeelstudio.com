<?php

namespace App\Agents;

use App\Models\Blog;
use App\Models\Invoice;
use App\Models\Lead;
use App\Services\AiProviderService;
use Illuminate\Support\Facades\Mail;

/**
 * ClientReportAgent — AGENT-05
 *
 * Runs monthly (1st of each month). Gathers performance data for each active
 * client (identified by paid invoice records), writes an AI executive summary,
 * and emails a branded monthly performance report.
 *
 * Config keys:
 *   report_email   — override recipient email (default: from mail config)
 *   send_to_client — also email client directly (default: false)
 *   max_clients    — max clients per run (default: 25)
 */
class ClientReportAgent extends BaseAgent
{
    protected function key(): string { return 'client_report'; }

    protected function run(): AgentResult
    {
        // Only run on 1st-5th of month OR when manually triggered
        $dayOfMonth = (int) now()->format('j');
        if ($dayOfMonth > 5) {
            return AgentResult::skipped('not in monthly report window (runs 1st–5th of month)');
        }

        // Check if already ran this month
        $monthKey = now()->format('Y-m');
        if ($this->record->last_run_at &&
            $this->record->last_run_at->format('Y-m') === $monthKey &&
            $this->record->last_status === 'success') {
            return AgentResult::skipped("monthly report already sent for {$monthKey}");
        }

        $maxClients = (int) $this->cfg('max_clients', 25);
        $internalEmail = $this->cfg('report_email', config('mail.from.address', 'hello@techgeekstudio.com'));

        // Derive active clients from paid invoices in last 90 days
        $clients = Invoice::where('status', 'paid')
            ->where('paid_at', '>=', now()->subDays(90))
            ->whereNotNull('client_email')
            ->selectRaw('client_name, client_email, client_phone, SUM(total) as total_paid, MAX(paid_at) as last_paid')
            ->groupBy('client_name', 'client_email', 'client_phone')
            ->orderByDesc('total_paid')
            ->limit($maxClients)
            ->get();

        if ($clients->isEmpty()) {
            return AgentResult::skipped('no active clients found for report');
        }

        $ai         = app(AiProviderService::class);
        $period     = now()->subMonth()->format('F Y');
        $stats      = $this->gatherGlobalStats();
        $sent       = $failed = 0;

        // Send consolidated report to internal team
        try {
            $html = $this->buildConsolidatedReport($ai, $stats, $clients, $period);
            Mail::html($html, function ($mail) use ($internalEmail, $period) {
                $mail->to($internalEmail)
                     ->subject("Monthly Client Report — {$period} — TechGeekStudio")
                     ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
            });
            $sent++;
            $this->info('Monthly report emailed to internal team', ['period' => $period, 'clients' => $clients->count()]);
        } catch (\Throwable $e) {
            $this->error('Monthly report email failed: ' . $e->getMessage());
            $failed++;
        }

        $summary = "Monthly report — period:{$period} clients:{$clients->count()} sent:{$sent} failed:{$failed}";
        return $sent > 0
            ? AgentResult::success($summary, array_merge($stats, ['clients' => $clients->count(), 'period' => $period]))
            : AgentResult::failure($summary);
    }

    private function gatherGlobalStats(): array
    {
        $monthStart   = now()->startOfMonth()->subMonth();
        $monthEnd     = now()->startOfMonth();
        $prevStart    = $monthStart->copy()->subMonth();

        $revenueThisMonth = Invoice::where('status', 'paid')
            ->whereBetween('paid_at', [$monthStart, $monthEnd])->sum('total');
        $revenueLastMonth = Invoice::where('status', 'paid')
            ->whereBetween('paid_at', [$prevStart, $monthStart])->sum('total');

        $leadsThisMonth  = Lead::prospects()->whereBetween('created_at', [$monthStart, $monthEnd])->count();
        $leadsLastMonth  = Lead::prospects()->whereBetween('created_at', [$prevStart, $monthStart])->count();
        $qualifiedLeads  = Lead::prospects()->where('status', 'qualified')->whereBetween('updated_at', [$monthStart, $monthEnd])->count();
        // 'won' (renamed from 'converted' 2026-09-14 when the pipeline gained
        // meeting, proposal and negotiation stages).
        $wonLeads        = Lead::prospects()->where('status', 'won')->whereBetween('updated_at', [$monthStart, $monthEnd])->count();

        $blogsPublished  = Blog::where('status', 'published')->whereBetween('published_at', [$monthStart, $monthEnd])->count();
        $overdueRevenue  = Invoice::where('status', 'sent')->where('due_date', '<', now())->sum('total');
        $overdueCount    = Invoice::where('status', 'sent')->where('due_date', '<', now())->count();

        $revChange  = $revenueLastMonth > 0
            ? round((($revenueThisMonth - $revenueLastMonth) / $revenueLastMonth) * 100, 1)
            : ($revenueThisMonth > 0 ? 100 : 0);
        $leadChange = $leadsLastMonth > 0
            ? round((($leadsThisMonth - $leadsLastMonth) / $leadsLastMonth) * 100, 1)
            : ($leadsThisMonth > 0 ? 100 : 0);

        return compact(
            'revenueThisMonth', 'revenueLastMonth', 'revChange',
            'leadsThisMonth', 'leadsLastMonth', 'leadChange',
            'qualifiedLeads', 'wonLeads',
            'blogsPublished', 'overdueRevenue', 'overdueCount'
        );
    }

    private function buildConsolidatedReport(AiProviderService $ai, array $s, $clients, string $period): string
    {
        $rev    = number_format($s['revenueThisMonth'], 0, '.', ',');
        $revL   = number_format($s['revenueLastMonth'], 0, '.', ',');
        $od     = number_format($s['overdueRevenue'], 0, '.', ',');
        $revArrow = $s['revChange'] >= 0 ? '▲' : '▼';
        $ldArrow  = $s['leadChange'] >= 0 ? '▲' : '▼';
        $revColor = $s['revChange'] >= 0 ? '#0AFF9D' : '#FF3CAC';
        $ldColor  = $s['leadChange'] >= 0 ? '#0AFF9D' : '#FF3CAC';

        // AI executive narrative
        $insightPrompt = <<<PROMPT
Write a 4-sentence executive insight for TechGeekStudio's monthly business report.

Key metrics for {$period}:
- Revenue: ₹{$rev} ({$revArrow} {$s['revChange']}% vs last month ₹{$revL})
- New leads: {$s['leadsThisMonth']} ({$ldArrow} {$s['leadChange']}% vs last month)
- Qualified leads: {$s['qualifiedLeads']} | Won: {$s['wonLeads']}
- Blogs published: {$s['blogsPublished']}
- Overdue invoices: {$s['overdueCount']} totalling ₹{$od}
- Active client base: {$clients->count()}

Tone: Data-driven, forward-looking, CEO-level. Highlight the most important trend.
Flag any risks. End with a clear recommended priority action for next month.
Output plain text only.
PROMPT;

        $insight = '';
        try {
            $insight = $ai->generate($insightPrompt, 'You are a senior business analyst reporting to a CEO.', 250);
        } catch (\Throwable) {
            $insight = 'Automated insight unavailable. Please review the KPIs below.';
        }

        // Build client table rows
        $clientRows = '';
        foreach ($clients as $c) {
            $total = number_format($c->total_paid, 0, '.', ',');
            $lastPaid = \Carbon\Carbon::parse($c->last_paid)->format('d M Y');
            $clientRows .= <<<ROW
<tr>
  <td style="color:#F0F0FF;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.05)">{$c->client_name}</td>
  <td style="color:#0AFF9D;font-weight:700;text-align:right;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.05)">₹{$total}</td>
  <td style="color:#8888AA;text-align:right;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.05)">{$lastPaid}</td>
</tr>
ROW;
        }

        return <<<HTML
<!DOCTYPE html><html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0A0A1E;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:660px;margin:0 auto;padding:40px 16px;">

  <div style="text-align:center;margin-bottom:28px;">
    <span style="color:#7B2FFF;font-family:monospace;font-size:1.3rem">&lt;</span>
    <span style="color:#F0F0FF;font-weight:900;font-size:1.4rem">TechGeek</span>
    <span style="color:#7B2FFF;font-family:monospace;font-size:1.3rem">/&gt;</span>
    <span style="color:#0AFF9D;font-family:monospace"> Studio</span>
    <p style="color:#8888AA;font-size:.8rem;margin:6px 0 0">📊 Monthly Business Report — {$period}</p>
  </div>

  <!-- AI Insight -->
  <div style="background:linear-gradient(135deg,rgba(123,47,255,.15),rgba(10,255,157,.08));border:1px solid rgba(10,255,157,.25);border-radius:12px;padding:20px 24px;margin-bottom:22px;">
    <p style="color:#0AFF9D;font-weight:700;font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;margin:0 0 8px">AI Executive Summary</p>
    <p style="color:#D0D0E8;line-height:1.7;margin:0;font-size:.92rem">{$insight}</p>
  </div>

  <!-- KPI Grid -->
  <div style="margin-bottom:22px;display:grid;grid-template-columns:1fr 1fr;gap:12px;">
    <div style="background:#13132a;border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:18px;">
      <p style="color:#8888AA;font-size:.73rem;text-transform:uppercase;margin:0 0 5px">Revenue Collected</p>
      <p style="color:#0AFF9D;font-size:1.9rem;font-weight:800;margin:0">₹{$rev}</p>
      <p style="color:{$revColor};font-size:.8rem;margin:3px 0 0">{$revArrow} {$s['revChange']}% vs ₹{$revL}</p>
    </div>
    <div style="background:#13132a;border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:18px;">
      <p style="color:#8888AA;font-size:.73rem;text-transform:uppercase;margin:0 0 5px">New Leads</p>
      <p style="color:#F0F0FF;font-size:1.9rem;font-weight:800;margin:0">{$s['leadsThisMonth']}</p>
      <p style="color:{$ldColor};font-size:.8rem;margin:3px 0 0">{$ldArrow} {$s['leadChange']}% vs last month</p>
    </div>
    <div style="background:#13132a;border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:18px;">
      <p style="color:#8888AA;font-size:.73rem;text-transform:uppercase;margin:0 0 5px">Deals Won</p>
      <p style="color:#7B2FFF;font-size:1.9rem;font-weight:800;margin:0">{$s['wonLeads']}</p>
      <p style="color:#8888AA;font-size:.8rem;margin:3px 0 0">{$s['qualifiedLeads']} qualified pipeline</p>
    </div>
    <div style="background:#13132a;border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:18px;">
      <p style="color:#8888AA;font-size:.73rem;text-transform:uppercase;margin:0 0 5px">Overdue Revenue</p>
      <p style="color:#FF3CAC;font-size:1.9rem;font-weight:800;margin:0">₹{$od}</p>
      <p style="color:#FF3CAC;font-size:.8rem;margin:3px 0 0">{$s['overdueCount']} invoices past due</p>
    </div>
  </div>

  <!-- Active Clients -->
  <div style="background:#13132a;border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:20px;margin-bottom:22px;">
    <p style="color:#7B2FFF;font-weight:700;font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;margin:0 0 14px">Active Client Revenue</p>
    <table style="width:100%;border-collapse:collapse">
      <tr>
        <th style="color:#8888AA;font-size:.73rem;font-weight:600;text-align:left;padding:0 0 8px">Client</th>
        <th style="color:#8888AA;font-size:.73rem;font-weight:600;text-align:right;padding:0 0 8px">Revenue</th>
        <th style="color:#8888AA;font-size:.73rem;font-weight:600;text-align:right;padding:0 0 8px">Last Payment</th>
      </tr>
      {$clientRows}
    </table>
  </div>

  <!-- Content & Action -->
  <div style="background:#13132a;border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:20px;margin-bottom:22px;">
    <p style="color:#7B2FFF;font-weight:700;font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;margin:0 0 10px">Content Output</p>
    <p style="color:#F0F0FF;font-size:.9rem;margin:0">{$s['blogsPublished']} blog articles published this month.</p>
  </div>

  <div style="text-align:center;margin-bottom:20px;">
    <a href="https://techgeekstudio.com/dashboard"
       style="display:inline-block;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;text-decoration:none;padding:12px 26px;border-radius:8px;font-weight:700;font-size:.9rem;">
      View Full Dashboard →
    </a>
  </div>

  <p style="text-align:center;color:#333;font-size:.72rem;">
    Auto-generated by TechGeekStudio Agents · {$period} ·
    <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a>
  </p>
</div></body></html>
HTML;
    }
}

