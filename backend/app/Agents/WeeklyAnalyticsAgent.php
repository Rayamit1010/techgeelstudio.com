<?php

namespace App\Agents;

use App\Models\Blog;
use App\Models\Invoice;
use App\Models\Lead;
use App\Services\AiProviderService;
use Illuminate\Support\Facades\Mail;

/**
 * WeeklyAnalyticsAgent
 *
 * Runs weekly (Sunday night) — computes a full week's KPIs across leads,
 * revenue, content, and emails an AI-written executive summary to the
 * configured report recipient (default: hello@techgeekstudio.com).
 */
class WeeklyAnalyticsAgent extends BaseAgent
{
    protected function key(): string { return 'weekly_analytics'; }

    protected function run(): AgentResult
    {
        $recipient = $this->cfg('report_email', config('mail.from.address', 'hello@techgeekstudio.com'));

        $stats = $this->gatherStats();

        if (empty($stats)) {
            return AgentResult::failure('failed to gather stats');
        }

        $ai      = app(AiProviderService::class);
        $insight = $this->generateInsight($ai, $stats);
        $html    = $this->buildReport($stats, $insight);

        try {
            Mail::html($html, function ($mail) use ($recipient) {
                $week = now()->subWeek()->format('d M') . ' – ' . now()->format('d M Y');
                $mail->to($recipient)
                     ->subject("TechGeekStudio Weekly Report — {$week}")
                     ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio');
            });

            $this->info('Weekly report sent', ['recipient' => $recipient, 'stats' => $stats]);
            return AgentResult::success("Weekly report emailed to {$recipient}", $stats);

        } catch (\Throwable $e) {
            return AgentResult::failure('Email dispatch failed: ' . $e->getMessage());
        }
    }

    private function gatherStats(): array
    {
        $now      = now();
        $weekAgo  = now()->subDays(7);
        $twoWeeks = now()->subDays(14);

        // Current week
        $leadsThisWeek = Lead::prospects()->whereBetween('created_at', [$weekAgo, $now])->count();
        $leadsLastWeek = Lead::prospects()->whereBetween('created_at', [$twoWeeks, $weekAgo])->count();

        $newLeads       = Lead::prospects()->where('status', 'new')->where('created_at', '>=', $weekAgo)->count();
        $contactedLeads = Lead::prospects()->where('status', 'contacted')->where('updated_at', '>=', $weekAgo)->count();
        $qualifiedLeads = Lead::prospects()->where('status', 'qualified')->where('updated_at', '>=', $weekAgo)->count();
        $urgentLeads    = Lead::prospects()->where('priority', 'urgent')->count();

        // Revenue / Invoices
        $invoicesPaid    = Invoice::where('status', 'paid')->whereBetween('paid_at', [$weekAgo, $now])->count();
        $revenueThisWeek = Invoice::where('status', 'paid')->whereBetween('paid_at', [$weekAgo, $now])->sum('total');
        $revenueLastWeek = Invoice::where('status', 'paid')->whereBetween('paid_at', [$twoWeeks, $weekAgo])->sum('total');
        $overdueTotal    = Invoice::where('status', 'sent')->where('due_date', '<', $now)->sum('total');
        $overdueCount    = Invoice::where('status', 'sent')->where('due_date', '<', $now)->count();

        // Content
        $publishedPosts = Blog::where('status', 'published')->whereBetween('published_at', [$weekAgo, $now])->count();
        $totalPosts     = Blog::where('status', 'published')->count();
        $pendingPosts   = Blog::where('status', 'scheduled')->count();

        // Revenue change
        $revChange = $revenueLastWeek > 0
            ? round((($revenueThisWeek - $revenueLastWeek) / $revenueLastWeek) * 100, 1)
            : ($revenueThisWeek > 0 ? 100 : 0);

        $leadChange = $leadsLastWeek > 0
            ? round((($leadsThisWeek - $leadsLastWeek) / $leadsLastWeek) * 100, 1)
            : ($leadsThisWeek > 0 ? 100 : 0);

        return compact(
            'leadsThisWeek', 'leadsLastWeek', 'leadChange',
            'newLeads', 'contactedLeads', 'qualifiedLeads', 'urgentLeads',
            'invoicesPaid', 'revenueThisWeek', 'revenueLastWeek', 'revChange',
            'overdueTotal', 'overdueCount',
            'publishedPosts', 'totalPosts', 'pendingPosts'
        );
    }

    private function generateInsight(AiProviderService $ai, array $s): string
    {
        $rev   = number_format($s['revenueThisWeek'], 0);
        $revCh = ($s['revChange'] >= 0 ? '+' : '') . $s['revChange'] . '%';
        $ldCh  = ($s['leadChange'] >= 0 ? '+' : '') . $s['leadChange'] . '%';

        $prompt = <<<PROMPT
Write a short (4–5 sentences) executive insight paragraph for a digital marketing agency weekly report.

This week's KPIs:
- Leads: {$s['leadsThisWeek']} total ({$ldCh} vs last week) — {$s['urgentLeads']} currently urgent
- Revenue collected: ₹{$rev} ({$revCh} vs last week)
- Overdue invoices: {$s['overdueCount']} totalling ₹{$s['overdueTotal']}
- New blog posts published: {$s['publishedPosts']}

Tone: data-driven, confident, forward-looking. Start with the most important trend.
Flag any risks (e.g. overdue revenue, lead drop). End with one recommended focus for next week.
Output plain text only — no bullet points, no markdown, no HTML.
PROMPT;

        try {
            return $ai->generate($prompt, 'You are a senior business analyst writing to a CEO.', 300);
        } catch (\Throwable $e) {
            $this->warning('AI insight generation failed: ' . $e->getMessage());
            return 'Automated insight unavailable this week. Review KPIs below.';
        }
    }

    private function buildReport(array $s, string $insight): string
    {
        $week     = now()->subWeek()->format('d M') . ' – ' . now()->format('d M Y');
        $rev      = number_format($s['revenueThisWeek'], 2);
        $revLast  = number_format($s['revenueLastWeek'], 2);
        $overdue  = number_format($s['overdueTotal'], 2);
        $revArrow = $s['revChange'] >= 0 ? '▲' : '▼';
        $ldArrow  = $s['leadChange'] >= 0 ? '▲' : '▼';
        $revColor = $s['revChange'] >= 0 ? '#0AFF9D' : '#FF3CAC';
        $ldColor  = $s['leadChange'] >= 0 ? '#0AFF9D' : '#FF3CAC';

        return <<<HTML
<!DOCTYPE html><html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0D0D1F;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:640px;margin:0 auto;padding:40px 20px;">

  <!-- Logo -->
  <div style="text-align:center;margin-bottom:28px;">
    <span style="color:#7B2FFF;font-family:monospace;font-size:1.2rem">&lt;</span>
    <span style="color:#F0F0FF;font-weight:900;font-size:1.3rem">TechGeek</span>
    <span style="color:#7B2FFF;font-family:monospace;font-size:1.2rem">/&gt;</span>
    <span style="color:#0AFF9D;font-family:monospace;font-size:1rem"> Studio</span>
    <p style="color:#8888AA;font-size:.82rem;margin:6px 0 0">Weekly Performance Report · {$week}</p>
  </div>

  <!-- AI Insight -->
  <div style="background:linear-gradient(135deg,rgba(123,47,255,.15),rgba(10,255,157,.08));border:1px solid rgba(123,47,255,.4);border-radius:12px;padding:20px 24px;margin-bottom:24px;">
    <p style="color:#7B2FFF;font-weight:700;font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;margin:0 0 10px">AI Executive Summary</p>
    <p style="color:#D0D0E8;line-height:1.7;margin:0;font-size:.95rem">{$insight}</p>
  </div>

  <!-- KPI Grid -->
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:24px;">

    <div style="background:#13132a;border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:18px;">
      <p style="color:#8888AA;font-size:.75rem;text-transform:uppercase;margin:0 0 6px">Leads This Week</p>
      <p style="color:#F0F0FF;font-size:2rem;font-weight:800;margin:0">{$s['leadsThisWeek']}</p>
      <p style="color:{$ldColor};font-size:.82rem;margin:4px 0 0">{$ldArrow} {$s['leadChange']}% vs last week</p>
    </div>

    <div style="background:#13132a;border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:18px;">
      <p style="color:#8888AA;font-size:.75rem;text-transform:uppercase;margin:0 0 6px">Revenue Collected</p>
      <p style="color:#0AFF9D;font-size:2rem;font-weight:800;margin:0">₹{$rev}</p>
      <p style="color:{$revColor};font-size:.82rem;margin:4px 0 0">{$revArrow} {$s['revChange']}% vs ₹{$revLast}</p>
    </div>

    <div style="background:#13132a;border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:18px;">
      <p style="color:#8888AA;font-size:.75rem;text-transform:uppercase;margin:0 0 6px">Urgent Leads</p>
      <p style="color:#FF3CAC;font-size:2rem;font-weight:800;margin:0">{$s['urgentLeads']}</p>
      <p style="color:#8888AA;font-size:.82rem;margin:4px 0 0">Require immediate follow-up</p>
    </div>

    <div style="background:#13132a;border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:18px;">
      <p style="color:#8888AA;font-size:.75rem;text-transform:uppercase;margin:0 0 6px">Overdue Invoices</p>
      <p style="color:#FF3CAC;font-size:2rem;font-weight:800;margin:0">{$s['overdueCount']}</p>
      <p style="color:#FF3CAC;font-size:.82rem;margin:4px 0 0">₹{$overdue} outstanding</p>
    </div>

  </div>

  <!-- Pipeline Breakdown -->
  <div style="background:#13132a;border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:20px;margin-bottom:24px;">
    <p style="color:#7B2FFF;font-weight:700;font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;margin:0 0 14px">Lead Pipeline</p>
    <table style="width:100%;border-collapse:collapse">
      <tr>
        <td style="color:#8888AA;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.05)">New (this week)</td>
        <td style="color:#F0F0FF;font-weight:700;text-align:right;border-bottom:1px solid rgba(255,255,255,.05)">{$s['newLeads']}</td>
      </tr>
      <tr>
        <td style="color:#8888AA;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.05)">Contacted</td>
        <td style="color:#F0F0FF;font-weight:700;text-align:right;border-bottom:1px solid rgba(255,255,255,.05)">{$s['contactedLeads']}</td>
      </tr>
      <tr>
        <td style="color:#8888AA;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.05)">Qualified</td>
        <td style="color:#0AFF9D;font-weight:700;text-align:right;border-bottom:1px solid rgba(255,255,255,.05)">{$s['qualifiedLeads']}</td>
      </tr>
      <tr>
        <td style="color:#8888AA;padding:7px 0">Invoices paid (this week)</td>
        <td style="color:#0AFF9D;font-weight:700;text-align:right">{$s['invoicesPaid']}</td>
      </tr>
    </table>
  </div>

  <!-- Content Stats -->
  <div style="background:#13132a;border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:20px;margin-bottom:24px;">
    <p style="color:#7B2FFF;font-weight:700;font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;margin:0 0 14px">Content Output</p>
    <table style="width:100%;border-collapse:collapse">
      <tr>
        <td style="color:#8888AA;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.05)">Published this week</td>
        <td style="color:#F0F0FF;font-weight:700;text-align:right;border-bottom:1px solid rgba(255,255,255,.05)">{$s['publishedPosts']}</td>
      </tr>
      <tr>
        <td style="color:#8888AA;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.05)">Total live posts</td>
        <td style="color:#F0F0FF;font-weight:700;text-align:right;border-bottom:1px solid rgba(255,255,255,.05)">{$s['totalPosts']}</td>
      </tr>
      <tr>
        <td style="color:#8888AA;padding:7px 0">Scheduled (upcoming)</td>
        <td style="color:#7B2FFF;font-weight:700;text-align:right">{$s['pendingPosts']}</td>
      </tr>
    </table>
  </div>

  <!-- CTA -->
  <div style="text-align:center;margin-bottom:20px;">
    <a href="https://techgeekstudio.com/dashboard"
       style="display:inline-block;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;text-decoration:none;padding:12px 28px;border-radius:8px;font-weight:700;font-size:.9rem">
      Open Dashboard →
    </a>
  </div>

  <p style="text-align:center;color:#444;font-size:.75rem">
    This report was generated automatically by TechGeekStudio Agents v3 ·
    <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a>
  </p>

</div>
</body></html>
HTML;
    }
}

