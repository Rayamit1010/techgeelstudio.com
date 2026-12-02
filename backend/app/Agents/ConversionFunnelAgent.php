<?php

namespace App\Agents;

use App\Models\AgentTask;
use App\Models\Lead;
use Illuminate\Support\Facades\DB;

/**
 * CRO department — where visits stop becoming enquiries.
 *
 * Joins first-party page views against the page each lead came from, so the
 * question "which pages get read but never convert" has an answer drawn from
 * this site rather than an industry benchmark.
 *
 * Deliberately refuses to compute a conversion rate it cannot support. With
 * no traffic, or no leads, the honest output is which of those two is missing
 * — a "0.00% conversion rate" implies a measurement that did not happen, and
 * points at the page when the problem is that nobody arrived.
 */
class ConversionFunnelAgent extends BaseAgent
{
    protected function key(): string { return 'conversion_funnel'; }

    /** Below this, one lead either way swings the rate enough to mislead. */
    private const MIN_VIEWS_TO_JUDGE = 30;

    protected function run(): AgentResult
    {
        $days  = (int) $this->cfg('window_days', 30);
        $since = now()->subDays($days);

        $views = DB::table('page_views')
            ->where('day', '>=', $since->format('Y-m-d'))
            ->groupBy('path')
            ->select('path', DB::raw('SUM(views) v'))
            ->pluck('v', 'path');

        $totalViews = (int) $views->sum();

        $leads = Lead::prospects()->where('created_at', '>=', $since)
            ->whereNotNull('source_page')
            ->select('source_page', DB::raw('COUNT(*) c'))
            ->groupBy('source_page')
            ->pluck('c', 'source_page');

        $totalLeads = (int) $leads->sum();

        if ($totalViews === 0) {
            return AgentResult::success('No traffic in the window — nothing to analyse', [
                'window_days' => $days, 'views' => 0, 'leads' => $totalLeads,
                'verdict'     => 'no_traffic',
            ]);
        }

        // Pages carrying real traffic and producing nothing. This is the list
        // the department exists to shorten.
        $deadPages = [];
        foreach ($views as $path => $v) {
            if ($v < self::MIN_VIEWS_TO_JUDGE) {
                continue;
            }

            $got = (int) ($leads[$path] ?? 0);
            if ($got === 0) {
                $deadPages[] = ['path' => $path, 'views' => (int) $v];
            }
        }
        usort($deadPages, fn ($a, $b) => $b['views'] <=> $a['views']);

        $converting = [];
        foreach ($leads as $path => $c) {
            $v = (int) ($views[$path] ?? 0);
            $converting[] = [
                'path'  => $path,
                'views' => $v,
                'leads' => (int) $c,
                'rate'  => $v > 0 ? round($c / $v * 100, 2) : null,
            ];
        }
        usort($converting, fn ($a, $b) => $b['leads'] <=> $a['leads']);

        $siteRate = round($totalLeads / $totalViews * 100, 2);

        foreach (array_slice($deadPages, 0, 10) as $p) {
            $this->warning("No enquiries from {$p['path']} despite {$p['views']} views");
        }

        $summary = $totalLeads === 0
            ? sprintf('%s views over %d days produced no enquiries at all', number_format($totalViews), $days)
            : sprintf('%s views, %d enquir(y|ies), %.2f%% site-wide', number_format($totalViews), $totalLeads, $siteRate);

        return AgentResult::success($summary, [
            'window_days'      => $days,
            'views'            => $totalViews,
            'leads'            => $totalLeads,
            'site_rate_pct'    => $totalLeads === 0 ? null : $siteRate,
            'pages_no_leads'   => array_slice($deadPages, 0, 15),
            'pages_converting' => array_slice($converting, 0, 15),
        ]);
    }

    protected function handlesTasks(): bool
    {
        return true;
    }

    protected function runTask(AgentTask $task): AgentResult
    {
        $this->requirePermission('db.read');

        return $this->run();
    }
}

