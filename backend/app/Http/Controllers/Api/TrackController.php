<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * First-party pageview beacon.
 *
 * Exists because we could not answer "how many people visited last week"
 * without logging into GA4 — which is why a two-month traffic collapse went
 * unnoticed. This is a counter, not an analytics product: aggregate rows only,
 * no IP, no user agent, no cookie, no identifier stored.
 */
class TrackController extends Controller
{
    /** Obvious crawlers. Not exhaustive — it only needs to stop the counts being nonsense. */
    private const BOT_PATTERN = '/bot|crawl|spider|slurp|bingpreview|facebookexternalhit|'
        . 'headless|lighthouse|pingdom|uptime|curl|wget|python-requests|axios|monitor/i';

    public function store(Request $request): JsonResponse
    {
        // Never let a tracking failure surface to a visitor: this endpoint
        // always answers 204, whatever happens underneath.
        try {
            $ua = (string) $request->userAgent();
            if ($ua === '' || preg_match(self::BOT_PATTERN, $ua)) {
                return response()->json(null, 204);
            }

            $path = (string) $request->input('path', '/');
            // Normalise: strip query/hash, force a leading slash, cap length.
            $path = strtok($path, '?#') ?: '/';
            if (! str_starts_with($path, '/')) {
                $path = '/' . $path;
            }
            $path = mb_substr($path, 0, 255);

            // Referrer HOST only — a full referrer URL can carry search terms.
            $host = null;
            $ref = (string) $request->input('ref', '');
            if ($ref !== '') {
                $parsed = parse_url($ref, PHP_URL_HOST);
                if (is_string($parsed) && $parsed !== '') {
                    $host = mb_substr(preg_replace('/^www\./', '', $parsed), 0, 120);
                    // Our own pages are not a referrer worth recording.
                    if (str_contains($host, 'techgeekstudio.com')) {
                        $host = null;
                    }
                }
            }

            // Atomic upsert — concurrent hits on the same path must not race.
            DB::table('page_views')->upsert(
                [[
                    'day'           => now()->toDateString(),
                    'path'          => $path,
                    'referrer_host' => $host,
                    'views'         => 1,
                    'created_at'    => now(),
                    'updated_at'    => now(),
                ]],
                ['day', 'path', 'referrer_host'],
                ['views' => DB::raw('views + 1'), 'updated_at' => DB::raw('VALUES(updated_at)')]
            );
        } catch (\Throwable $e) {
            // Swallowed on purpose — a counter is never worth a visible error.
        }

        return response()->json(null, 204);
    }

    /** Rolling traffic summary for the dashboard. */
    public function summary(Request $request): JsonResponse
    {
        $days = max(1, min(90, (int) $request->input('days', 30)));
        $since = now()->subDays($days)->toDateString();

        $daily = DB::table('page_views')
            ->where('day', '>=', $since)
            ->selectRaw('day, SUM(views) as views')
            ->groupBy('day')->orderBy('day')->get();

        $topPages = DB::table('page_views')
            ->where('day', '>=', $since)
            ->selectRaw('path, SUM(views) as views')
            ->groupBy('path')->orderByDesc('views')->limit(15)->get();

        $sources = DB::table('page_views')
            ->where('day', '>=', $since)->whereNotNull('referrer_host')
            ->selectRaw('referrer_host, SUM(views) as views')
            ->groupBy('referrer_host')->orderByDesc('views')->limit(15)->get();

        return response()->json([
            'days'       => $days,
            'total'      => (int) $daily->sum('views'),
            'daily'      => $daily,
            'top_pages'  => $topPages,
            'sources'    => $sources,
        ]);
    }
}
