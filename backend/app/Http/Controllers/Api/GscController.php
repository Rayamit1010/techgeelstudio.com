<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * GscController — Full Google Search Console data API
 *
 * Endpoints:
 *   GET /api/dashboard/gsc/overview          — summary stats
 *   GET /api/dashboard/gsc/performance       — search analytics (all dimensions)
 *   GET /api/dashboard/gsc/top-queries       — top search queries
 *   GET /api/dashboard/gsc/top-pages         — top pages
 *   GET /api/dashboard/gsc/by-country        — performance by country
 *   GET /api/dashboard/gsc/by-device         — performance by device
 *   GET /api/dashboard/gsc/by-search-type    — performance by search type (web/image/video)
 *   GET /api/dashboard/gsc/url-inspect       — URL inspection API
 *   GET /api/dashboard/gsc/sitemaps          — list submitted sitemaps
 *   GET /api/dashboard/gsc/coverage          — indexing coverage stats
 */
class GscController extends Controller
{
    private function token(): ?string
    {
        $clientId     = config('services.google.client_id');
        $clientSecret = config('services.google.client_secret');
        $refreshToken = config('services.google.gsc_refresh');
        $siteUrl      = config('services.google.gsc_site');

        if (blank($clientId) || blank($clientSecret) || blank($refreshToken) || blank($siteUrl)) {
            return null;
        }

        $cacheKey = 'gsc_access_token';
        if ($t = Cache::get($cacheKey)) return $t;

        try {
            $resp = Http::asForm()->timeout(15)->post('https://oauth2.googleapis.com/token', [
                'client_id'     => $clientId,
                'client_secret' => $clientSecret,
                'refresh_token' => $refreshToken,
                'grant_type'    => 'refresh_token',
            ]);
            $resp->throw();
            $at  = $resp->json('access_token');
            $exp = (int) ($resp->json('expires_in') ?? 3600);
            Cache::put($cacheKey, $at, now()->addSeconds($exp - 60));
            return $at;
        } catch (\Throwable $e) {
            Log::warning('[GSC] Token refresh failed', ['error' => $e->getMessage()]);
            return null;
        }
    }

    private function siteUrl(): string
    {
        // Cast: config() returns NULL rather than the default when the key
        // exists with a null value, and a null here would TypeError against
        // the `: string` return — turning every GSC endpoint into a 500
        // instead of the notConfigured() response written for this exact case.
        // GSC_REFRESH_TOKEN has been blanked twice on this project, so the
        // empty-value path is not hypothetical. Same fault that stopped
        // competitor_intel from ever running.
        return (string) (config('services.google.gsc_site') ?? '');
    }

    private function notConfigured(): JsonResponse
    {
        return response()->json([
            'data'    => null,
            'source'  => 'not_configured',
            'message' => 'Google Search Console not connected. Go to Settings → API Keys to connect.',
        ]);
    }

    private function searchAnalytics(string $token, string $from, string $to, array $dimensions, int $limit = 100, array $extra = []): array
    {
        $body = array_merge([
            'startDate'  => $from,
            'endDate'    => $to,
            'dimensions' => $dimensions,
            'rowLimit'   => $limit,
        ], $extra);

        $resp = Http::withToken($token)
            ->timeout(25)
            ->acceptJson()
            ->post(
                'https://www.googleapis.com/webmasters/v3/sites/' . urlencode($this->siteUrl()) . '/searchAnalytics/query',
                $body
            );

        $resp->throw();
        return $resp->json('rows') ?? [];
    }

    // ── Overview ──────────────────────────────────────────────────────────────

    public function overview(Request $request): JsonResponse
    {
        $days = max(7, min(90, (int) $request->get('days', 28)));
        $cacheKey = "gsc_overview_{$days}d";

        if ($cached = Cache::get($cacheKey)) {
            return response()->json(['data' => $cached, 'source' => 'cache']);
        }

        $token = $this->token();
        if (!$token) return $this->notConfigured();

        $from = Carbon::now()->subDays($days)->toDateString();
        $to   = Carbon::now()->toDateString();

        try {
            // Trend by date
            $rows = $this->searchAnalytics($token, $from, $to, ['date'], 90);

            $trend = collect($rows)->map(fn($r) => [
                'date'         => $r['keys'][0],
                'clicks'       => (int)   $r['clicks'],
                'impressions'  => (int)   $r['impressions'],
                'ctr'          => round($r['ctr'] * 100, 2),
                'avg_position' => round($r['position'], 1),
            ])->values()->all();

            $totals = [
                'clicks'       => array_sum(array_column($trend, 'clicks')),
                'impressions'  => array_sum(array_column($trend, 'impressions')),
                'ctr'          => count($trend) ? round(array_sum(array_column($trend, 'ctr')) / count($trend), 2) : 0,
                'avg_position' => count($trend) ? round(array_sum(array_column($trend, 'avg_position')) / count($trend), 1) : 0,
            ];

            // Prev period for delta
            $prevFrom = Carbon::now()->subDays($days * 2)->toDateString();
            $prevTo   = Carbon::now()->subDays($days + 1)->toDateString();
            $prevRows = $this->searchAnalytics($token, $prevFrom, $prevTo, ['date'], 90);
            $prevClicks = array_sum(array_column(array_column($prevRows ?? [], null), 'clicks'));
            $prevImpressions = array_sum(array_column($prevRows ?? [], 'impressions'));

            $data = [
                'trend'   => $trend,
                'totals'  => $totals,
                'deltas'  => [
                    'clicks'      => $prevClicks > 0 ? round((($totals['clicks'] - $prevClicks) / $prevClicks) * 100, 1) : null,
                    'impressions' => $prevImpressions > 0 ? round((($totals['impressions'] - $prevImpressions) / $prevImpressions) * 100, 1) : null,
                ],
            ];

            Cache::put($cacheKey, $data, now()->addHours(2));
            return response()->json(['data' => $data, 'source' => 'gsc']);
        } catch (\Throwable $e) {
            Log::warning('[GSC] Overview failed', ['error' => $e->getMessage()]);
            return response()->json(['data' => null, 'source' => 'error', 'message' => $e->getMessage()], 502);
        }
    }

    // ── Performance by dimension ──────────────────────────────────────────────

    public function performance(Request $request): JsonResponse
    {
        $days      = max(7, min(90, (int) $request->get('days', 28)));
        $dimension = in_array($request->get('dimension'), ['query', 'page', 'country', 'device', 'searchAppearance'], true)
            ? $request->get('dimension') : 'query';
        $limit     = min(500, max(10, (int) $request->get('limit', 50)));
        $sortBy    = in_array($request->get('sort'), ['clicks', 'impressions', 'ctr', 'position'], true)
            ? $request->get('sort') : 'clicks';

        $cacheKey = "gsc_perf_{$dimension}_{$days}d_{$limit}_{$sortBy}";
        if ($cached = Cache::get($cacheKey)) {
            return response()->json(['data' => $cached, 'source' => 'cache']);
        }

        $token = $this->token();
        if (!$token) return $this->notConfigured();

        $from = Carbon::now()->subDays($days)->toDateString();
        $to   = Carbon::now()->toDateString();

        try {
            $rows = $this->searchAnalytics($token, $from, $to, [$dimension], $limit);

            $data = collect($rows)->map(fn($r) => [
                'key'          => $r['keys'][0] ?? '',
                'clicks'       => (int)   $r['clicks'],
                'impressions'  => (int)   $r['impressions'],
                'ctr'          => round($r['ctr'] * 100, 2),
                'avg_position' => round($r['position'], 1),
            ])->sortByDesc($sortBy)->values()->all();

            Cache::put($cacheKey, $data, now()->addHours(3));
            return response()->json(['data' => $data, 'source' => 'gsc']);
        } catch (\Throwable $e) {
            Log::warning('[GSC] Performance failed', ['error' => $e->getMessage(), 'dimension' => $dimension]);
            return response()->json(['data' => [], 'source' => 'error', 'message' => $e->getMessage()], 502);
        }
    }

    // ── URL Inspection ────────────────────────────────────────────────────────

    public function inspectUrl(Request $request): JsonResponse
    {
        $url = $request->get('url');
        if (!$url) {
            return response()->json(['error' => 'url parameter is required'], 422);
        }

        $token = $this->token();
        if (!$token) return $this->notConfigured();

        try {
            $resp = Http::withToken($token)
                ->timeout(20)
                ->acceptJson()
                ->post('https://searchconsole.googleapis.com/v1/urlInspectionResult:inspect', [
                    'inspectionUrl' => $url,
                    'siteUrl'       => $this->siteUrl(),
                    'languageCode'  => 'en',
                ]);

            $resp->throw();
            $result = $resp->json('inspectionResult') ?? [];

            $indexStatus = $result['indexStatusResult'] ?? [];
            $richResults  = $result['richResultsResult'] ?? [];
            $mobileResult = $result['mobileUsabilityResult'] ?? [];

            $data = [
                'url'                  => $url,
                'verdict'              => $indexStatus['verdict'] ?? null,
                'coverage_state'       => $indexStatus['coverageState'] ?? null,
                'robots_txt_state'     => $indexStatus['robotsTxtState'] ?? null,
                'indexing_state'       => $indexStatus['indexingState'] ?? null,
                'page_fetch_state'     => $indexStatus['pageFetchState'] ?? null,
                'last_crawl_time'      => $indexStatus['lastCrawlTime'] ?? null,
                'crawled_as'           => $indexStatus['crawledAs'] ?? null,
                'google_canonical'     => $indexStatus['googleCanonical'] ?? null,
                'user_canonical'       => $indexStatus['userCanonical'] ?? null,
                'referring_urls'       => $indexStatus['referringUrls'] ?? [],
                'crawl_allowed'        => $indexStatus['crawlAllowed'] ?? null,
                'index_eligible'       => $indexStatus['indexEligible'] ?? null,
                'mobile_usability'     => [
                    'verdict' => $mobileResult['verdict'] ?? null,
                    'issues'  => $mobileResult['issues'] ?? [],
                ],
                'rich_results'         => [
                    'verdict' => $richResults['verdict'] ?? null,
                    'items'   => $richResults['detectedItems'] ?? [],
                ],
            ];

            return response()->json(['data' => $data, 'source' => 'live']);
        } catch (\Throwable $e) {
            Log::warning('[GSC] URL Inspection failed', ['url' => $url, 'error' => $e->getMessage()]);
            return response()->json(['data' => null, 'source' => 'error', 'message' => $e->getMessage()], 502);
        }
    }

    // ── Sitemaps ──────────────────────────────────────────────────────────────

    public function sitemaps(): JsonResponse
    {
        $cacheKey = 'gsc_sitemaps';
        if ($cached = Cache::get($cacheKey)) {
            return response()->json(['data' => $cached, 'source' => 'cache']);
        }

        $token = $this->token();
        if (!$token) return $this->notConfigured();

        try {
            $resp = Http::withToken($token)
                ->timeout(15)
                ->acceptJson()
                ->get('https://www.googleapis.com/webmasters/v3/sites/' . urlencode($this->siteUrl()) . '/sitemaps');

            $resp->throw();
            $maps = $resp->json('sitemap') ?? [];

            $data = collect($maps)->map(fn($s) => [
                'path'              => $s['path'] ?? '',
                'last_submitted'    => $s['lastSubmitted'] ?? null,
                'last_downloaded'   => $s['lastDownloaded'] ?? null,
                'is_sitemaps_index' => $s['isSitemapsIndex'] ?? false,
                'type'              => $s['type'] ?? 'sitemap',
                'warnings'          => (int) ($s['warnings'] ?? 0),
                'errors'            => (int) ($s['errors'] ?? 0),
                'pages'             => collect($s['contents'] ?? [])->sum(fn($c) => (int) ($c['submitted'] ?? 0)),
                'indexed'           => collect($s['contents'] ?? [])->sum(fn($c) => (int) ($c['indexed'] ?? 0)),
                'contents'          => $s['contents'] ?? [],
            ])->values()->all();

            Cache::put($cacheKey, $data, now()->addHours(6));
            return response()->json(['data' => $data, 'source' => 'gsc']);
        } catch (\Throwable $e) {
            Log::warning('[GSC] Sitemaps failed', ['error' => $e->getMessage()]);
            return response()->json(['data' => [], 'source' => 'error', 'message' => $e->getMessage()], 502);
        }
    }

    // ── Coverage (indexing) ───────────────────────────────────────────────────

    public function coverage(): JsonResponse
    {
        $cacheKey = 'gsc_coverage_90d';
        if ($cached = Cache::get($cacheKey)) {
            return response()->json(['data' => $cached, 'source' => 'cache']);
        }

        $token = $this->token();
        if (!$token) return $this->notConfigured();

        $from = Carbon::now()->subDays(90)->toDateString();
        $to   = Carbon::now()->toDateString();

        try {
            // Use page dimension to count unique indexed pages
            $rows = $this->searchAnalytics($token, $from, $to, ['page'], 1000);

            $uniquePages = count($rows);
            $totalClicks = array_sum(array_column($rows, 'clicks'));

            // 28-day window for "active" pages
            $rows28 = $this->searchAnalytics(
                $token,
                Carbon::now()->subDays(28)->toDateString(),
                $to,
                ['page'],
                1000
            );

            $data = [
                'indexed_pages_90d'  => $uniquePages,
                'active_pages_28d'   => count($rows28),
                'total_clicks_90d'   => $totalClicks,
                'top_indexed_pages'  => collect($rows)->map(fn($r) => [
                    'url'         => $r['keys'][0],
                    'clicks'      => (int) $r['clicks'],
                    'impressions' => (int) $r['impressions'],
                ])->sortByDesc('clicks')->take(20)->values()->all(),
            ];

            Cache::put($cacheKey, $data, now()->addHours(6));
            return response()->json(['data' => $data, 'source' => 'gsc']);
        } catch (\Throwable $e) {
            Log::warning('[GSC] Coverage failed', ['error' => $e->getMessage()]);
            return response()->json(['data' => null, 'source' => 'error', 'message' => $e->getMessage()], 502);
        }
    }
}
