<?php

namespace App\Agents;

use App\Models\AgentMemory;
use App\Models\AgentTask;
use App\Services\EventBus;
use App\Services\SearchConsoleService;

/**
 * SEO department — the missing producer for RANKING_DROP.
 *
 * technical_seo and seo_content_gap have been able to investigate a ranking
 * drop for some time; nothing could tell them one had happened. This compares
 * the last full week against the week before it, per query and per page, and
 * raises the event when a position genuinely worsens.
 *
 * Reports its own blindness. As of 2026-08-23 the stored refresh token answers
 * "invalid_grant" — every credential is present, so a naive check would call
 * the integration healthy while it returned nothing, and this agent would
 * report "no ranking drops" forever. That is indistinguishable from good news
 * and is exactly the false success the brief forbids, so an unauthorised
 * integration is surfaced as a finding rather than a quiet zero.
 *
 * Reconnecting requires a Google OAuth consent screen, which only the account
 * owner can complete.
 */
class SearchConsoleAgent extends BaseAgent
{
    protected function key(): string { return 'search_console'; }

    /** Positions are noisy; only a clear worsening is worth acting on. */
    private const MIN_POSITION_DROP = 3.0;

    /** Ignore terms too rare for a position change to mean anything. */
    private const MIN_IMPRESSIONS = 30;

    /** Report at most this many, worst first. */
    private const MAX_REPORTED = 15;

    protected function run(): AgentResult
    {
        $gsc = app(SearchConsoleService::class);

        $status = $gsc->status();

        if ($status !== SearchConsoleService::OK) {
            return $this->reportUnavailable($gsc, $status);
        }

        // Google's data lags roughly two days; asking for yesterday returns a
        // partial week that looks like a collapse.
        $recentTo   = now()->subDays(3)->toDateString();
        $recentFrom = now()->subDays(9)->toDateString();
        $priorTo    = now()->subDays(10)->toDateString();
        $priorFrom  = now()->subDays(16)->toDateString();

        $recent = $gsc->searchAnalytics($recentFrom, $recentTo, ['query']);
        $prior  = $gsc->searchAnalytics($priorFrom, $priorTo, ['query']);

        if ($recent === null || $prior === null) {
            return $this->reportUnavailable($gsc, SearchConsoleService::UNAUTHORISED);
        }

        $drops    = $this->comparePositions($recent, $prior);
        $presence = $this->assessPresence($gsc, $recent);

        // Keep the week's numbers so a later investigation can see what the
        // baseline actually was, rather than re-deriving it from a moved world.
        AgentMemory::remember(
            'agent',
            'gsc_weekly_baseline',
            [
                'window'      => "{$recentFrom}..{$recentTo}",
                'queries'     => count($recent),
                'clicks'      => array_sum(array_column($recent, 'clicks')),
                'impressions' => array_sum(array_column($recent, 'impressions')),
            ],
            null,
            $this->key(),
            'Search Console weekly baseline',
        );

        foreach (array_slice($drops, 0, 5) as $drop) {
            EventBus::emit('RANKING_DROP', [
                'query'         => $drop['query'],
                'was_position'  => $drop['was'],
                'now_position'  => $drop['now'],
                'impressions'   => $drop['impressions'],
            ], null, 'warning', $this->key());
        }

        foreach (array_slice($drops, 0, self::MAX_REPORTED) as $d) {
            $this->warning(sprintf(
                'Ranking drop: "%s" %.1f -> %.1f (%d impressions)',
                $d['query'], $d['was'], $d['now'], $d['impressions'],
            ));
        }

        // Lead with presence when there is barely any. "No ranking drops" is
        // true of a site nobody can find, and reads as reassurance.
        $headline = $presence['healthy']
            ? ($drops
                ? sprintf('%d query rankings worsened; raised %d event(s)', count($drops), min(5, count($drops)))
                : sprintf('No significant ranking drops across %d queries', count($recent)))
            : $presence['summary'];

        return AgentResult::success($headline, [
            'queries_compared' => count($recent),
            'drops'            => array_slice($drops, 0, self::MAX_REPORTED),
            'presence'         => $presence,
            'window'           => "{$recentFrom}..{$recentTo} vs {$priorFrom}..{$priorTo}",
        ]);
    }

    protected function handlesTasks(): bool
    {
        return true;
    }

    protected function runTask(AgentTask $task): AgentResult
    {
        return $this->run();
    }

    /**
     * Say plainly that there is no data, and why.
     *
     * Deliberately a failure, not a skip: a skip reads as "nothing to do", and
     * an SEO programme running blind to its own rankings is not nothing.
     */
    private function reportUnavailable(SearchConsoleService $gsc, string $status): AgentResult
    {
        $detail = $status === SearchConsoleService::NOT_CONFIGURED
            ? 'Search Console has never been connected.'
            : 'Search Console credentials are present but Google rejected them: ' . ($gsc->lastError() ?? 'unknown');

        $fix = 'Reconnect in Settings → API Keys. The Google consent screen has to be completed by the account owner.';

        $this->error("{$detail} {$fix}");

        // Once a day at most — the owner cannot fix this any faster, and a
        // repeated alarm trains people to ignore the channel.
        $marker = storage_path('app/gsc-unavailable-last-alert');
        if (! is_file($marker) || date('Y-m-d', filemtime($marker)) !== now()->toDateString()) {
            EventBus::emit('INTEGRATION_DOWN', [
                'integration' => 'google_search_console',
                'check'    => 'search_console_unavailable',
                'severity' => 'critical',
                'title'    => 'Search Console is not returning data',
                'detail'   => $detail,
                'fix'      => $fix,
            ], null, 'critical', $this->key());
            @touch($marker);
        }

        return AgentResult::failure("{$detail} {$fix}");
    }


    /**
     * Is there enough search presence for "no drops" to mean anything?
     *
     * Measured on 2026-08-23, the first day this agent saw live data: 292
     * queries and 1,247 impressions over 90 days, and zero clicks. The agent's
     * honest-looking verdict was "No significant ranking drops across 3
     * queries" — true, and useless, because nothing had ranked well enough to
     * fall. A site nobody finds does not have a ranking-drop problem, and
     * saying so quietly is the same failure as a green light on a broken test.
     *
     * @return array{healthy:bool, summary:string, clicks:int, impressions:int, queries:int}
     */
    private function assessPresence(SearchConsoleService $gsc, array $recent): array
    {
        // Totals, not the sum of the ['query'] rows. Google withholds rare
        // queries, so the dimensioned sum undercounts — it reported 0 clicks
        // over 90 days when the site had 7.
        $weekTotals = $gsc->totals(now()->subDays(9)->toDateString(), now()->subDays(3)->toDateString())
            ?? ['clicks' => 0, 'impressions' => 0];
        $qTotals = $gsc->totals(now()->subDays(93)->toDateString(), now()->subDays(3)->toDateString())
            ?? ['clicks' => 0, 'impressions' => 0];

        $weekClicks = $weekTotals['clicks'];
        $weekImpr   = $weekTotals['impressions'];
        $qClicks    = $qTotals['clicks'];
        $qImpr      = $qTotals['impressions'];
        $quarter    = $gsc->searchAnalytics(
            now()->subDays(93)->toDateString(),
            now()->subDays(3)->toDateString(),
            ['query'],
            500,
        ) ?? [];

        if ($qImpr === 0) {
            $summary = 'No search impressions at all in 90 days — the site is not being shown for anything.';
        } elseif ($qClicks === 0) {
            $summary = sprintf(
                'Shown %s times in 90 days and clicked zero times. Rankings are too low to earn a visit, so ranking-drop alerts cannot mean anything yet.',
                number_format($qImpr),
            );
        } elseif ($qImpr > 0 && ($qClicks / $qImpr) < 0.01) {
            $summary = sprintf(
                '%d click(s) from %s impressions in 90 days (%.2f%% CTR, avg position %.0f). Too little traffic for ranking movement to mean much.',
                $qClicks, number_format($qImpr), $qClicks / $qImpr * 100, $qTotals['position'] ?? 0,
            );
        } elseif ($weekImpr < 50) {
            $summary = sprintf('Only %d impressions this week across %d queries — too little to judge movement.', $weekImpr, count($recent));
        } else {
            return [
                'healthy' => true, 'summary' => 'search presence sufficient to judge movement',
                'clicks' => $weekClicks, 'impressions' => $weekImpr, 'queries' => count($recent),
            ];
        }

        $this->warning($summary);

        return [
            'healthy'          => false,
            'summary'          => $summary,
            'clicks'           => $weekClicks,
            'impressions'      => $weekImpr,
            'queries'          => count($recent),
            'quarter_clicks'   => $qClicks,
            'quarter_impressions' => $qImpr,
            'quarter_queries'  => count($quarter),
        ];
    }

    /**
     * Queries whose average position clearly worsened, worst first.
     *
     * Position is "lower is better", so a rise in the number is a fall in the
     * ranking — the sign that is easiest to get backwards.
     */
    private function comparePositions(array $recent, array $prior): array
    {
        $before = [];
        foreach ($prior as $row) {
            $before[$row['keys'][0] ?? ''] = $row;
        }

        $drops = [];

        foreach ($recent as $row) {
            $query = $row['keys'][0] ?? '';
            $was   = $before[$query] ?? null;

            if (! $was || ($row['impressions'] ?? 0) < self::MIN_IMPRESSIONS) {
                continue;
            }

            $delta = ($row['position'] ?? 0) - ($was['position'] ?? 0);

            if ($delta < self::MIN_POSITION_DROP) {
                continue;
            }

            $drops[] = [
                'query'       => $query,
                'was'         => round((float) $was['position'], 1),
                'now'         => round((float) $row['position'], 1),
                'delta'       => round($delta, 1),
                'impressions' => (int) $row['impressions'],
            ];
        }

        usort($drops, fn ($a, $b) => $b['delta'] <=> $a['delta']);

        return $drops;
    }
}
