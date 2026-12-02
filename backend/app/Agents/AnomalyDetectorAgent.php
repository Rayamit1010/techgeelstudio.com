<?php

namespace App\Agents;

use App\Models\AgentTask;
use App\Models\Blog;
use App\Models\Invoice;
use App\Models\Lead;
use Illuminate\Support\Facades\DB;
use App\Services\AiProviderService;
use App\Services\WhatsappService;
use Illuminate\Support\Facades\Mail;

/**
 * AnomalyDetectorAgent — AGENT-18
 *
 * Runs every 6 hours. Monitors key business metrics and alerts the team
 * when any metric deviates significantly from its 30-day rolling baseline.
 *
 * Monitored metrics:
 *   - Lead volume (daily count)
 *   - Revenue collected (daily)
 *   - Invoice overdue total
 *   - Blog publishing velocity
 *   - Chatbot conversation volume
 *
 * Config keys:
 *   deviation_threshold  — % deviation to trigger alert (default: 30)
 *   alert_email          — who receives anomaly alerts (default: internal)
 *   use_whatsapp         — also send WhatsApp alert (default: true)
 *   whatsapp_number      — WhatsApp number for alerts (default: env WHATSAPP_ALERT_NUMBER)
 */
class AnomalyDetectorAgent extends BaseAgent
{
    protected function key(): string { return 'anomaly_detector'; }

    protected function handlesTasks(): bool
    {
        return true;
    }

    /**
     * Confirm a reported traffic drop and name the pages responsible.
     *
     * Answers with evidence either way. "The drop is not visible in our own
     * numbers" is a real finding — it points at the reporting source rather
     * than the site, and is far more useful than silently finding nothing.
     */
    protected function runTask(AgentTask $task): AgentResult
    {
        $this->requirePermission('db.read');

        $recentDays = 7;
        $priorFrom  = now()->subDays($recentDays * 2)->toDateString();
        $priorTo    = now()->subDays($recentDays + 1)->toDateString();
        $recentFrom = now()->subDays($recentDays)->toDateString();
        $today      = now()->toDateString();

        $recent = (int) DB::table('page_views')->whereBetween('day', [$recentFrom, $today])->sum('views');
        $prior  = (int) DB::table('page_views')->whereBetween('day', [$priorFrom, $priorTo])->sum('views');

        if ($prior === 0 && $recent === 0) {
            return AgentResult::success('No first-party traffic recorded in either window', [
                'recent_views' => 0,
                'prior_views'  => 0,
                'verdict'      => 'no_data',
                'note'         => 'the tracking beacon may not be firing, or the site has no visitors',
            ]);
        }

        $changePct = $prior > 0 ? round((($recent - $prior) / $prior) * 100, 1) : 100.0;

        // Per-page comparison, worst first — a sitewide dip and one dead page
        // need completely different responses.
        $recentByPath = DB::table('page_views')->whereBetween('day', [$recentFrom, $today])
            ->groupBy('path')->selectRaw('path, SUM(views) v')->pluck('v', 'path');
        $priorByPath  = DB::table('page_views')->whereBetween('day', [$priorFrom, $priorTo])
            ->groupBy('path')->selectRaw('path, SUM(views) v')->pluck('v', 'path');

        $worst = [];
        foreach ($priorByPath as $path => $was) {
            if ($was < 5) {
                continue;   // too small to draw a conclusion from
            }

            $now  = (int) ($recentByPath[$path] ?? 0);
            $drop = round((($now - $was) / $was) * 100, 1);

            if ($drop <= -25) {
                $worst[] = ['path' => $path, 'was' => (int) $was, 'now' => $now, 'change_pct' => $drop];
            }
        }

        usort($worst, fn ($a, $b) => $a['change_pct'] <=> $b['change_pct']);
        $worst = array_slice($worst, 0, 15);

        $confirmed = $changePct <= -25;

        return AgentResult::success(
            $confirmed
                ? sprintf('Drop confirmed: %s%% over %d days; %d page(s) affected', $changePct, $recentDays, count($worst))
                : sprintf('Not confirmed: traffic moved %s%% over %d days', $changePct, $recentDays),
            [
                'verdict'        => $confirmed ? 'confirmed' : 'not_confirmed',
                'recent_views'   => $recent,
                'prior_views'    => $prior,
                'change_pct'     => $changePct,
                'window_days'    => $recentDays,
                'affected_pages' => $worst,
            ],
        );
    }

    protected function run(): AgentResult
    {
        $threshold   = (int)  $this->cfg('deviation_threshold', 30);
        $alertEmail  = $this->cfg('alert_email', config('mail.from.address', 'hello@techgeekstudio.com'));
        $useWhatsApp = (bool) $this->cfg('use_whatsapp', true);
        $waNumber    = $this->cfg('whatsapp_number', config('services.whatsapp.alert_number', ''));

        $metrics    = $this->gatherMetrics();
        $baselines  = $this->computeBaselines();
        $anomalies  = $this->detectAnomalies($metrics, $baselines, $threshold);

        if (empty($anomalies)) {
            return AgentResult::success(
                'All metrics within normal range — no anomalies detected',
                array_merge($metrics, ['threshold_pct' => $threshold])
            );
        }

        // Don't re-send an alert the owner has already seen.
        //
        // This agent runs every 6h and re-alerted on an unchanged condition
        // every time — four identical "critical" emails a day. An alert that
        // arrives on a schedule regardless of whether anything changed teaches
        // the reader to ignore it, which costs more than sending nothing.
        // Fingerprint the *shape* of the anomaly set (metric + direction), not
        // the exact percentage, so ordinary drift doesn't count as new.
        $cooldownHours = (int) $this->cfg('realert_cooldown_hours', 24);
        $shape = array_map(fn ($a) => $a['metric'] . ':' . $a['type'], $anomalies);
        sort($shape);
        $fingerprint = md5(implode('|', $shape));

        $lastPrint = $this->cfg('last_alert_fingerprint');
        $lastAt    = $this->cfg('last_alert_at');
        $withinCooldown = $lastAt && now()->diffInHours(\Carbon\Carbon::parse($lastAt), true) < $cooldownHours;

        if ($fingerprint === $lastPrint && $withinCooldown) {
            $this->info(sprintf(
                'Same %d anomaly(s) as the last alert %s — suppressed, %dh cooldown',
                count($anomalies), $lastAt, $cooldownHours
            ));

            return AgentResult::success(
                sprintf('%d ongoing anomaly(s); alert suppressed (unchanged within %dh cooldown)',
                    count($anomalies), $cooldownHours),
                array_merge($metrics, ['anomalies' => count($anomalies), 'alert_suppressed' => true])
            );
        }

        $ai         = app(AiProviderService::class);
        $analysis   = $this->generateAnomalyAnalysis($ai, $anomalies, $metrics, $baselines);
        $html       = $this->buildAlertEmail($anomalies, $metrics, $baselines, $analysis);

        // Send email alert
        try {
            Mail::html($html, function ($mail) use ($alertEmail, $anomalies) {
                $count = count($anomalies);
                $mail->to($alertEmail)
                     ->subject("⚠️ {$count} Business Metric Anomaly Detected — " . now()->format('d M Y H:i'))
                     ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio Anomaly Detector');
            });
        } catch (\Throwable $e) {
            $this->warning('Alert email failed: ' . $e->getMessage());
        }

        // Send WhatsApp alert for critical anomalies
        if ($useWhatsApp && $waNumber) {
            $criticalAnomalies = array_filter($anomalies, fn($a) => abs($a['deviation']) >= 50);
            if (!empty($criticalAnomalies)) {
                try {
                    $wa  = app(WhatsappService::class);
                    $msg = $this->buildWhatsAppAlert($criticalAnomalies);
                    $wa->sendText($waNumber, $msg);
                } catch (\Throwable $e) {
                    $this->warning('WhatsApp alert failed: ' . $e->getMessage());
                }
            }
        }

        // Record what was sent so an unchanged condition stays quiet until the
        // cooldown lapses.
        $this->record->config = array_merge($this->record->config ?? [], [
            'last_alert_fingerprint' => $fingerprint,
            'last_alert_at'          => now()->toDateTimeString(),
        ]);
        $this->record->save();

        $anomalyCount = count($anomalies);
        return AgentResult::success(
            "{$anomalyCount} anomaly(s) detected and alerted",
            array_merge($metrics, ['anomalies' => $anomalyCount])
        );
    }

    private function gatherMetrics(): array
    {
        $today     = now()->startOfDay();
        $yesterday = now()->subDay()->startOfDay();

        return [
            'leads_today'       => Lead::prospects()->where('created_at', '>=', $today)->count(),
            'leads_yesterday'   => Lead::prospects()->whereBetween('created_at', [$yesterday, $today])->count(),
            'revenue_today'     => Invoice::where('status', 'paid')->where('paid_at', '>=', $today)->sum('total'),
            'revenue_yesterday' => Invoice::where('status', 'paid')->whereBetween('paid_at', [$yesterday, $today])->sum('total'),
            'overdue_total'     => Invoice::where('status', 'sent')->where('due_date', '<', now())->sum('total'),
            'overdue_count'     => Invoice::where('status', 'sent')->where('due_date', '<', now())->count(),
            'blogs_this_week'   => Blog::where('status', 'published')->where('published_at', '>=', now()->subWeek())->count(),
            'urgent_leads'      => Lead::prospects()->where('priority', 'urgent')->where('status', 'new')->count(),

            // First-party page views. This agent watched leads, revenue and
            // invoices but was blind to traffic — the upstream signal that
            // moves all three, and the one a TRAFFIC_DROP event is about.
            'views_today'       => (int) DB::table('page_views')->whereDate('day', today())->sum('views'),
            'views_yesterday'   => (int) DB::table('page_views')->whereDate('day', today()->subDay())->sum('views'),
        ];
    }

    private function computeBaselines(): array
    {
        // 30-day rolling daily averages
        $days    = 30;
        $from    = now()->subDays($days);

        $avgDailyLeads = Lead::prospects()->where('created_at', '>=', $from)
            ->selectRaw('COUNT(*) / ? as avg_per_day', [$days])
            ->value('avg_per_day') ?? 0;

        $avgDailyRevenue = Invoice::where('status', 'paid')
            ->where('paid_at', '>=', $from)
            ->selectRaw('SUM(total) / ? as avg_per_day', [$days])
            ->value('avg_per_day') ?? 0;

        $avgOverdue = Invoice::where('status', 'sent')
            ->where('created_at', '>=', $from)
            ->where('due_date', '<', now())
            ->avg('total') ?? 0;

        // Excludes today, so a partial day cannot drag its own baseline down
        // and hide a real drop.
        $avgDailyViews = DB::table('page_views')
            ->whereBetween('day', [now()->subDays($days)->toDateString(), now()->subDay()->toDateString()])
            ->sum('views') / $days;

        return [
            'avg_daily_leads'   => round($avgDailyLeads, 1),
            'avg_daily_revenue' => round($avgDailyRevenue, 2),
            'avg_overdue'       => round($avgOverdue, 2),
            'avg_daily_views'   => round($avgDailyViews, 1),
        ];
    }

    private function detectAnomalies(array $metrics, array $baselines, int $threshold): array
    {
        $anomalies = [];

        // Daily metrics compare YESTERDAY — a complete day — against the
        // baseline, never today.
        //
        // Comparing a partial day against a full-day average is a guaranteed
        // false alarm: this agent runs every 6h, so the 01:20 run was pitting
        // ~80 minutes of traffic against a 24-hour mean and "detecting" a 91.5%
        // collapse every single night. It fired on four consecutive runs.
        //
        // 'floor' is the smallest baseline at which a percentage is meaningful.
        // At this site's ~12 views/day, a single quiet hour is a 90% swing, so
        // percentage alerting below the floor is noise, not signal.
        $checks = [
            [
                'metric'    => 'Daily Lead Volume',
                'current'   => $metrics['leads_yesterday'],
                'baseline'  => $baselines['avg_daily_leads'],
                'direction' => 'either',
                'unit'      => 'leads',
                'floor'     => 3,
            ],
            [
                'metric'    => 'Daily Revenue',
                'current'   => $metrics['revenue_yesterday'],
                'baseline'  => $baselines['avg_daily_revenue'],
                'direction' => 'down',
                'unit'      => '₹',
                'floor'     => 1000,
            ],
            [
                'metric'    => 'Daily Page Views',
                'current'   => $metrics['views_yesterday'],
                'baseline'  => $baselines['avg_daily_views'],
                'direction' => 'down',
                'unit'      => 'views',
                'floor'     => 30,
            ],
            [
                'metric'    => 'Overdue Invoice Total',
                'current'   => $metrics['overdue_total'],
                'baseline'  => $baselines['avg_overdue'] * $metrics['overdue_count'],
                'direction' => 'up',
                'unit'      => '₹',
                'floor'     => 1000,
            ],
        ];

        foreach ($checks as $check) {
            if ($check['baseline'] <= 0) continue;

            // Below the floor the metric is too small to reason about in
            // percentages. Say so in the run output rather than alerting.
            if ($check['baseline'] < $check['floor']) {
                $this->info(sprintf(
                    '%s: baseline %.1f is below the %s floor of %d — too small for percentage alerting, skipped',
                    $check['metric'], $check['baseline'], $check['unit'], $check['floor']
                ));
                continue;
            }

            $deviation = round((($check['current'] - $check['baseline']) / $check['baseline']) * 100, 1);
            $isAnomaly = match ($check['direction']) {
                'up'     => $deviation >= $threshold,
                'down'   => $deviation <= -$threshold,
                default  => abs($deviation) >= $threshold,
            };

            if ($isAnomaly) {
                $anomalies[] = array_merge($check, [
                    'deviation'  => $deviation,
                    'type'       => $deviation > 0 ? 'spike' : 'drop',
                    'severity'   => abs($deviation) >= 60 ? 'critical' : 'warning',
                    'period'     => 'yesterday vs 30-day average',
                ]);
            }
        }

        // Always alert on unresponsive urgent leads
        if ($metrics['urgent_leads'] >= 5) {
            $anomalies[] = [
                'metric'    => 'Urgent Leads (Unresponded)',
                'current'   => $metrics['urgent_leads'],
                'baseline'  => 2,
                'deviation' => 100,
                'type'      => 'spike',
                'severity'  => 'critical',
                'unit'      => 'leads',
            ];
        }

        return $anomalies;
    }

    private function generateAnomalyAnalysis(AiProviderService $ai, array $anomalies, array $metrics, array $baselines): string
    {
        $anomalyText = '';
        foreach ($anomalies as $a) {
            $anomalyText .= "- {$a['metric']}: {$a['type']} of {$a['deviation']}% (current: {$a['current']}, baseline: {$a['baseline']})\n";
        }

        // Ground the model in which channels actually exist.
        //
        // Without this the model confidently blamed "a paused paid-search
        // campaign" and "broken UTM tagging" for a traffic dip — neither of
        // which can happen here, because no paid channel has ever been
        // configured. An invented cause is worse than no cause: it sends the
        // reader off to check systems that do not exist.
        $channels = [
            'Google Ads'    => (bool) config('services.google_ads.id'),
            'Meta Pixel'    => (bool) config('services.meta.pixel_id'),
            'Meta CAPI'     => (bool) config('services.meta.capi_token'),
            'LinkedIn Ads'  => (bool) config('services.linkedin.token'),
        ];
        $active   = array_keys(array_filter($channels));
        $inactive = array_keys(array_filter($channels, fn ($v) => ! $v));

        $paidLine = $active
            ? 'Active paid channels: ' . implode(', ', $active) . '.'
            : 'There are NO paid advertising channels configured — no ad spend exists to pause or misconfigure.';
        $offLine  = $inactive ? 'Not configured (cannot be a cause): ' . implode(', ', $inactive) . '.' : '';

        $prompt = <<<PROMPT
A monitoring system flagged these metric deviations for TechGeekStudio, a
digital marketing agency in Delhi:

{$anomalyText}
Context you must respect:
- {$paidLine}
- {$offLine}
- Traffic is measured by a first-party beacon on the site's own pages, not by
  an analytics vendor, so vendor tag/UTM problems are not a possible cause.
- The site is a static export on shared hosting. Total traffic is very low
  (roughly 10-15 page views per day), so small absolute changes produce large
  percentages.
- Comparisons are whole-day vs a 30-day average.

Write 2-3 sentences covering the most likely cause, one concrete next check,
and whether this looks like noise or a trend.

Rules:
- Do NOT propose causes involving systems listed above as not configured.
- If the numbers are too small or too sparse to support a conclusion, say
  exactly that instead of guessing. "Insufficient data to identify a cause" is
  a correct and acceptable answer.
- Do not invent figures. Use only the numbers given.
Output plain text only.
PROMPT;

        try {
            return $ai->generate(
                $prompt,
                'You are a careful analyst. You state only what the given data supports, '
                . 'and you say when it supports nothing. You never speculate about systems '
                . 'you have been told do not exist.',
                250
            );
        } catch (\Throwable) {
            return 'AI analysis unavailable — review metrics manually and investigate root causes.';
        }
    }

    /** Render a metric value in its own unit — currency prefixed, counts suffixed. */
    private function formatValue(float|int $value, string $unit): string
    {
        if ($unit === '₹') {
            return '₹' . number_format((float) $value, 0, '.', ',');
        }

        $n = fmod((float) $value, 1.0) === 0.0
            ? number_format((float) $value, 0, '.', ',')
            : number_format((float) $value, 1, '.', ',');

        return trim($n . ' ' . $unit);
    }

    private function buildAlertEmail(array $anomalies, array $metrics, array $baselines, string $analysis): string
    {
        $alertCards = '';
        foreach ($anomalies as $a) {
            $color   = $a['severity'] === 'critical' ? '#FF3CAC' : '#FF9800';
            $icon    = $a['type'] === 'spike' ? '▲' : '▼';
            $devText = ($a['deviation'] > 0 ? '+' : '') . $a['deviation'] . '%';
            // Format by the metric's declared unit, not by PHP type. Choosing
            // on is_float() put a rupee sign on the page-view baseline — the
            // alert literally read "Baseline: ₹12 views" — because
            // avg_daily_views is a round()ed float while views_today is an int.
            $current = $this->formatValue($a['current'], $a['unit']);
            $base    = $this->formatValue($a['baseline'], $a['unit']);
            $period  = $a['period'] ?? 'current vs baseline';

            $alertCards .= <<<CARD
<div style="background:#0D0D25;border-left:4px solid {$color};border-radius:0 10px 10px 0;padding:14px;margin-bottom:12px;">
  <div style="display:flex;justify-content:space-between;align-items:center;">
    <p style="color:#F0F0FF;font-weight:700;margin:0">{$a['metric']}</p>
    <p style="color:{$color};font-weight:800;font-size:1.1rem;margin:0">{$icon} {$devText}</p>
  </div>
  <div style="display:flex;gap:20px;margin-top:8px;font-size:.8rem;">
    <span style="color:#8888AA">Current: <strong style="color:{$color}">{$current}</strong></span>
    <span style="color:#8888AA">Baseline: <strong style="color:#F0F0FF">{$base}</strong></span>
    <span style="background:{$color}22;color:{$color};padding:2px 8px;border-radius:4px;font-weight:700;">{$a['severity']}</span>
  </div>
  <p style="color:#666;font-size:.72rem;margin:6px 0 0">{$period}</p>
</div>
CARD;
        }

        $dt = now()->format('d M Y, H:i');
        return <<<HTML
<!DOCTYPE html><html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#07071A;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:620px;margin:0 auto;padding:36px 16px;">
  <div style="text-align:center;margin-bottom:20px;">
    <p style="color:#FF3CAC;font-weight:700;font-size:1.1rem;margin:0 0 4px">⚠️ Business Anomaly Alert</p>
    <p style="color:#8888AA;font-size:.78rem;margin:0">TechGeekStudio · {$dt}</p>
  </div>

  <!-- AI Analysis -->
  <div style="background:linear-gradient(135deg,rgba(255,60,172,.12),rgba(123,47,255,.08));border:1px solid rgba(255,60,172,.25);border-radius:12px;padding:18px 22px;margin-bottom:20px;">
    <p style="color:#FF3CAC;font-weight:700;font-size:.73rem;text-transform:uppercase;letter-spacing:.08em;margin:0 0 8px">AI Root Cause Analysis</p>
    <p style="color:#D0D0E8;font-size:.9rem;line-height:1.7;margin:0">{$analysis}</p>
  </div>

  <!-- Anomaly Cards -->
  <p style="color:#7B2FFF;font-weight:700;font-size:.73rem;text-transform:uppercase;letter-spacing:.08em;margin:0 0 12px">Detected Anomalies</p>
  {$alertCards}

  <!-- Current Snapshot -->
  <div style="background:#13132a;border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:16px;margin-top:16px;">
    <p style="color:#7B2FFF;font-weight:700;font-size:.73rem;text-transform:uppercase;margin:0 0 10px">Current Metrics Snapshot</p>
    <table style="width:100%;border-collapse:collapse;font-size:.83rem;">
      <tr><td style="color:#8888AA;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.05)">Leads today</td><td style="color:#F0F0FF;font-weight:700;text-align:right;border-bottom:1px solid rgba(255,255,255,.05)">{$metrics['leads_today']}</td></tr>
      <tr><td style="color:#8888AA;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.05)">Revenue today</td><td style="color:#0AFF9D;font-weight:700;text-align:right;border-bottom:1px solid rgba(255,255,255,.05)">₹{$metrics['revenue_today']}</td></tr>
      <tr><td style="color:#8888AA;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.05)">Overdue invoices</td><td style="color:#FF3CAC;font-weight:700;text-align:right;border-bottom:1px solid rgba(255,255,255,.05)">{$metrics['overdue_count']} (₹{$metrics['overdue_total']})</td></tr>
      <tr><td style="color:#8888AA;padding:5px 0">Urgent leads (unresponded)</td><td style="color:#FF9800;font-weight:700;text-align:right">{$metrics['urgent_leads']}</td></tr>
    </table>
  </div>

  <div style="text-align:center;margin-top:18px;">
    <a href="https://techgeekstudio.com/dashboard"
       style="display:inline-block;background:linear-gradient(135deg,#FF3CAC,#7B2FFF);color:#fff;text-decoration:none;padding:11px 22px;border-radius:8px;font-weight:700;font-size:.87rem;">
      Investigate in Dashboard →
    </a>
  </div>
  <p style="text-align:center;color:#333;font-size:.72rem;margin-top:14px;">
    Auto-generated by TechGeekStudio Anomaly Detector ·
    <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a>
  </p>
</div></body></html>
HTML;
    }

    private function buildWhatsAppAlert(array $criticalAnomalies): string
    {
        $lines = "🚨 *BUSINESS ANOMALY ALERT — TechGeekStudio*\n\n";
        foreach ($criticalAnomalies as $a) {
            $icon  = $a['type'] === 'spike' ? '📈' : '📉';
            $dev   = ($a['deviation'] > 0 ? '+' : '') . $a['deviation'] . '%';
            $lines .= "{$icon} *{$a['metric']}*: {$dev} deviation (Severity: {$a['severity']})\n";
        }
        $lines .= "\nCheck dashboard: https://techgeekstudio.com/dashboard";
        return $lines;
    }
}

