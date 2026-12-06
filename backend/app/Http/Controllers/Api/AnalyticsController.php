<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Blog;
use App\Models\Lead;
use App\Models\ChatbotConversation;
use App\Models\PortfolioItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class AnalyticsController extends Controller
{
    /** OAuth state tokens live 10 minutes, matching GoogleOAuthController. */
    private const STATE_CACHE_TTL = 600;

    /** Inclusive calendar-day bounds in the app's reporting timezone. */
    private function reportingBounds(Request $request, int $default = 30): array
    {
        $days = max(1, min(90, (int) $request->get('days', $default)));
        $today = Carbon::today();

        return [$today->copy()->subDays($days - 1), $today, $today->copy()->addDay()];
    }

    // GET /api/dashboard/analytics/overview
    public function overview(Request $request)
    {
        [$from, $today, $until] = $this->reportingBounds($request);
        $thisMonth = Carbon::now()->startOfMonth();
        $lastMonth = Carbon::now()->subMonth()->startOfMonth();

        $totalLeads      = Lead::prospects()->count();
        $leadsThisMonth  = Lead::prospects()->where('created_at', '>=', $thisMonth)->count();
        $leadsLastMonth  = Lead::prospects()->where('created_at', '>=', $lastMonth)->where('created_at', '<', $thisMonth)->count();
        $leadsToday      = Lead::prospects()->where('created_at', '>=', $today)->count();

        $totalBlogs     = Blog::count();
        $publishedBlogs = Blog::where('status', 'published')->count();
        $draftBlogs     = Blog::where('status', 'draft')->count();

        $totalPortfolio = PortfolioItem::count();
        $chatSessions   = ChatbotConversation::count();
        $newLeadSources = Lead::prospects()->where('created_at', '>=', $from)->where('created_at', '<', $until)->select('source_type', DB::raw('count(*) as total'))
            ->groupBy('source_type')
            ->get()
            ->pluck('total', 'source_type');

        $conversionRate = $totalLeads > 0
            ? round((Lead::prospects()->where('status', 'won')->count() / $totalLeads) * 100, 1)
            : 0;

        $leadTrend = Lead::prospects()->select(
            DB::raw('DATE(created_at) as date'),
            DB::raw('count(*) as total')
        )
            ->where('created_at', '>=', $from)->where('created_at', '<', $until)
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        return response()->json([
            'data' => [
                'leads' => [
                    'total'           => $totalLeads,
                    'this_month'      => $leadsThisMonth,
                    'last_month'      => $leadsLastMonth,
                    'today'           => $leadsToday,
                    'conversion_rate' => $conversionRate,
                    'by_source'       => $newLeadSources,
                    'trend_30d'       => $leadTrend, // Legacy alias; honors days when present.
                    'trend'           => $leadTrend,
                ],
                'content' => [
                    'total_blogs'      => $totalBlogs,
                    'published_blogs'  => $publishedBlogs,
                    'draft_blogs'      => $draftBlogs,
                    'portfolio_items'  => $totalPortfolio,
                ],
                'engagement' => [
                    'chat_sessions' => $chatSessions,
                ],
                'period' => ['from' => $from->toDateString(), 'to' => $today->toDateString()],
            ],
        ]);
    }

    // GET /api/dashboard/analytics/leads
    public function leadAnalytics(Request $request)
    {
        [$from, , $until] = $this->reportingBounds($request);
        $withinPeriod = Lead::prospects()->where('created_at', '>=', $from)->where('created_at', '<', $until);

        $trend = (clone $withinPeriod)->select(
            DB::raw('DATE(created_at) as date'),
            DB::raw('count(*) as total'),
            'status'
        )
            ->groupBy('date', 'status')
            ->orderBy('date')
            ->get();

        $byService = (clone $withinPeriod)->select('service_interest', DB::raw('count(*) as total'))
            ->whereNotNull('service_interest')
            ->groupBy('service_interest')
            ->orderByDesc('total')
            ->get();

        $byBudget = (clone $withinPeriod)->select('budget_range', DB::raw('count(*) as total'))
            ->whereNotNull('budget_range')
            ->groupBy('budget_range')
            ->orderByDesc('total')
            ->get();

        return response()->json([
            'data' => [
                'trend'      => $trend,
                'by_service' => $byService,
                'by_budget'  => $byBudget,
            ],
        ]);
    }

    // GET /api/dashboard/analytics/content
    public function contentAnalytics()
    {
        $topBlogs = Blog::where('status', 'published')
            ->orderByDesc('created_at')
            ->take(10)
            ->get(['id', 'title', 'slug', 'reading_time', 'published_at', 'ai_tone_score']);

        $avgToneScore = Blog::where('status', 'published')
            ->whereNotNull('ai_tone_score')
            ->avg('ai_tone_score');

        $byCategory = Blog::select('category_id', DB::raw('count(*) as total'))
            ->where('status', 'published')
            ->groupBy('category_id')
            ->with('category:id,name')
            ->get();

        return response()->json([
            'data' => [
                'top_blogs'      => $topBlogs,
                'avg_tone_score' => round($avgToneScore ?? 0, 1),
                'by_category'    => $byCategory,
            ],
        ]);
    }

    // GET /api/dashboard/analytics/gsc
    public function gscData(Request $request)
    {
        [$defaultFrom, $today] = $this->reportingBounds($request, 28);
        $range = $request->validate(['from' => 'sometimes|date_format:Y-m-d', 'to' => 'sometimes|date_format:Y-m-d']);
        $from = $range['from'] ?? $defaultFrom->toDateString();
        $to = $range['to'] ?? $today->toDateString();

        $cacheKey = "gsc_trend_{$from}_{$to}";
        $cached   = Cache::get($cacheKey);
        if ($cached !== null) {
            return response()->json(['data' => $cached, 'source' => 'cache']);
        }

        $token = $this->getGscAccessToken();

        if ($token === null) {
            return response()->json([
                'data'    => [],
                'source'  => 'not_configured',
                'message' => 'Google Search Console is not configured. Add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GSC_REFRESH_TOKEN, and GOOGLE_SEARCH_CONSOLE_SITE in Settings → API Keys.',
            ]);
        }

        $siteUrl = config('services.google.gsc_site');

        try {
            $response = Http::withToken($token)
                ->timeout(20)
                ->acceptJson()
                ->post("https://www.googleapis.com/webmasters/v3/sites/" . urlencode($siteUrl) . "/searchAnalytics/query", [
                    'startDate'  => $from,
                    'endDate'    => $to,
                    'dimensions' => ['date'],
                    'rowLimit'   => 90,
                ]);

            $response->throw();

            $data = collect($response->json('rows') ?? [])
                ->map(fn(array $row) => [
                    'date'         => $row['keys'][0] ?? null,
                    'clicks'       => (int)   ($row['clicks']      ?? 0),
                    'impressions'  => (int)   ($row['impressions'] ?? 0),
                    'ctr'          => round(  ($row['ctr']         ?? 0) * 100, 1),
                    'avg_position' => round(  ($row['position']    ?? 0), 1),
                ])
                ->values()
                ->all();

            Cache::put($cacheKey, $data, now()->addHours(6));

            return response()->json(['data' => $data, 'source' => 'gsc']);

        } catch (\Throwable $e) {
            Log::warning('[GSC] searchAnalytics query failed', ['error' => $e->getMessage()]);
            return response()->json([
                'data'    => [],
                'source'  => 'error',
                'message' => 'Google Search Console request failed: ' . $e->getMessage(),
            ], 502);
        }
    }

    // GET /api/dashboard/analytics/top-pages
    public function topPages(Request $request)
    {
        [$earliest, $today] = $this->reportingBounds($request, 28);
        $from = $earliest->toDateString();
        $to = $today->toDateString();
        $cacheKey = "gsc_top_pages_{$from}_{$to}";
        $cached   = Cache::get($cacheKey);
        if ($cached !== null) {
            return response()->json(['data' => $cached, 'source' => 'cache']);
        }

        $token = $this->getGscAccessToken();

        if ($token === null) {
            // No credentials — return real pages from DB with null GSC metrics so frontend can still display them
            $pages = Blog::where('status', 'published')
                ->latest('published_at')
                ->take(10)
                ->get(['id', 'title', 'slug'])
                ->map(fn($blog) => [
                    'url'         => '/blog/' . $blog->slug,
                    'title'       => $blog->title,
                    'clicks'      => null,
                    'impressions' => null,
                    'ctr'         => null,
                    'position'    => null,
                ]);

            return response()->json([
                'data'    => $pages,
                'source'  => 'not_configured',
                'message' => 'Google Search Console is not configured. Add credentials in Settings → API Keys to see real traffic data.',
            ]);
        }

        $siteUrl = config('services.google.gsc_site');

        try {
            $response = Http::withToken($token)
                ->timeout(20)
                ->acceptJson()
                ->post("https://www.googleapis.com/webmasters/v3/sites/" . urlencode($siteUrl) . "/searchAnalytics/query", [
                    'startDate'  => $from,
                    'endDate'    => $to,
                    'dimensions' => ['page'],
                    'rowLimit'   => 25,
                    'orderBy'    => [['fieldName' => 'clicks', 'sortOrder' => 'DESCENDING']],
                ]);

            $response->throw();

            $data = collect($response->json('rows') ?? [])
                ->map(fn(array $row) => [
                    'url'         => $row['keys'][0] ?? null,
                    'title'       => $row['keys'][0] ?? null, // page URL; frontend resolves title separately if needed
                    'clicks'      => (int)   ($row['clicks']      ?? 0),
                    'impressions' => (int)   ($row['impressions'] ?? 0),
                    'ctr'         => round(  ($row['ctr']         ?? 0) * 100, 1),
                    'position'    => round(  ($row['position']    ?? 0), 1),
                ])
                ->values()
                ->all();

            Cache::put($cacheKey, $data, now()->addHours(6));

            return response()->json(['data' => $data, 'source' => 'gsc']);

        } catch (\Throwable $e) {
            Log::warning('[GSC] topPages query failed', ['error' => $e->getMessage()]);
            return response()->json([
                'data'    => [],
                'source'  => 'error',
                'message' => 'Google Search Console request failed: ' . $e->getMessage(),
            ], 502);
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GET /api/dashboard/analytics/ga4/auth-url
    // Returns the Google OAuth URL to authorize analytics.readonly access.
    // ─────────────────────────────────────────────────────────────────────────
    public function ga4AuthUrl(): JsonResponse
    {
        $clientId    = config('services.google.client_id');
        $redirectUri = url('/api/dashboard/analytics/ga4/callback');

        // CSRF protection. With no state token, anyone could hand this
        // callback an authorization code of their own and have the server
        // exchange it and store the resulting refresh token — pointing our
        // dashboard at THEIR analytics property. GoogleOAuthController has
        // done this since the GSC flow was built; this one never did.
        $state = \Illuminate\Support\Str::random(40);
        Cache::put("ga4_oauth_state:{$state}", true, self::STATE_CACHE_TTL);

        $params = http_build_query([
            'client_id'     => $clientId,
            'redirect_uri'  => $redirectUri,
            'scope'         => 'https://www.googleapis.com/auth/analytics.readonly',
            'response_type' => 'code',
            'access_type'   => 'offline',
            'prompt'        => 'consent',
            'state'         => $state,
        ]);

        return response()->json([
            'url'          => 'https://accounts.google.com/o/oauth2/auth?' . $params,
            'redirect_uri' => $redirectUri,
        ]);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GET /api/dashboard/analytics/ga4/callback
    // Handles the OAuth callback, saves GA4_REFRESH_TOKEN to .env.
    // ─────────────────────────────────────────────────────────────────────────
    public function ga4Callback(Request $request)
    {
        $code  = $request->query('code');
        $error = $request->query('error');
        $state = (string) $request->query('state', '');

        // One-time use, same contract as the GSC callback.
        $stateKey = "ga4_oauth_state:{$state}";
        if (! $state || ! Cache::has($stateKey)) {
            Log::warning('[GA4 OAuth] Invalid or expired state token — rejecting callback');

            return response('<html><body style="font-family:sans-serif;background:#0a0a1a;color:#f00;padding:40px">
                <h2>GA4 Connection Rejected</h2><p>Invalid or expired authorization state. Start the connection again from the dashboard.</p>
                <script>setTimeout(()=>window.close(),4000)</script></body></html>', 400)
                ->header('Content-Type', 'text/html');
        }
        Cache::forget($stateKey);

        if ($error || !$code) {
            return response('<html><body style="font-family:sans-serif;background:#0a0a1a;color:#f00;padding:40px">
                <h2>GA4 Connection Failed</h2><p>' . htmlspecialchars($error ?? 'No code returned') . '</p>
                <script>setTimeout(()=>window.close(),4000)</script></body></html>', 400)
                ->header('Content-Type', 'text/html');
        }

        try {
            $resp = Http::asForm()->timeout(15)->post('https://oauth2.googleapis.com/token', [
                'code'          => $code,
                'client_id'     => config('services.google.client_id'),
                'client_secret' => config('services.google.client_secret'),
                'redirect_uri'  => url('/api/dashboard/analytics/ga4/callback'),
                'grant_type'    => 'authorization_code',
            ]);

            $tokens = $resp->json();
            $refreshToken = $tokens['refresh_token'] ?? null;

            if (!$refreshToken) {
                throw new \RuntimeException('No refresh_token in response. Try revoking access at myaccount.google.com/permissions and re-authorizing.');
            }

            // Persist through EnvironmentManager, which writes .env AND mirrors
            // into .env.{APP_ENV} before rebuilding the config cache.
            //
            // Writing base_path('.env') directly — as this did — is the bug that
            // has bitten this project three times: production loads BOTH files
            // and .env.production WINS for any key present in both. A token
            // written only to .env is shadowed and never takes effect, so the
            // connection reports success while analytics stays empty.
            app(\App\Services\EnvironmentManager::class)->update(
                ['GA4_REFRESH_TOKEN' => $refreshToken],
                ['GA4_REFRESH_TOKEN'],
                ['GA4_REFRESH_TOKEN' => 'services.google.ga4_refresh_token'],
            );

            Cache::forget('ga4_access_token');
            // Cast: config() returns null (not the default) for a key that
            // exists with a null value, and md5(null) is deprecated in PHP 8.1+.
            Cache::forget('ga4_property_id_' . md5((string) (config('services.analytics.ga_id') ?? '')));

            return response('<html><body style="font-family:sans-serif;background:#050510;color:#0AFF9D;padding:40px;text-align:center">
                <h2 style="font-size:2rem">Google Analytics Connected!</h2>
                <p style="color:#aaa">You can close this window. Refresh the Analytics dashboard to see your GA4 data.</p>
                <script>
                    if(window.opener){ window.opener.postMessage({type:"GA4_CONNECTED"}, window.location.origin); }
                    setTimeout(()=>window.close(),3000);
                </script></body></html>')
                ->header('Content-Type', 'text/html');

        } catch (\Throwable $e) {
            return response('<html><body style="font-family:sans-serif;background:#0a0a1a;color:#f00;padding:40px">
                <h2>Error</h2><p>' . htmlspecialchars($e->getMessage()) . '</p>
                <script>setTimeout(()=>window.close(),6000)</script></body></html>', 500)
                ->header('Content-Type', 'text/html');
        }
    }

    /**
     * Exchange GA4_REFRESH_TOKEN for a short-lived access token.
     * Returns null when GA4 credentials are not configured.
     */
    private function getGa4AccessToken(): ?string
    {
        $clientId     = config('services.google.client_id');
        $clientSecret = config('services.google.client_secret');
        $refreshToken = config('services.google.ga4_refresh_token');

        if (blank($clientId) || blank($clientSecret) || blank($refreshToken)) {
            return null;
        }

        $cacheKey = 'ga4_access_token';
        $cached   = Cache::get($cacheKey);
        if ($cached !== null) {
            return $cached;
        }

        try {
            $response = Http::asForm()->timeout(15)->post('https://oauth2.googleapis.com/token', [
                'client_id'     => $clientId,
                'client_secret' => $clientSecret,
                'refresh_token' => $refreshToken,
                'grant_type'    => 'refresh_token',
            ]);

            $response->throw();
            $accessToken = $response->json('access_token');
            $expiresIn   = (int) ($response->json('expires_in') ?? 3600);

            if (blank($accessToken)) return null;

            Cache::put($cacheKey, $accessToken, now()->addSeconds($expiresIn - 60));
            return $accessToken;

        } catch (\Throwable $e) {
            Log::warning('[GA4] Access token refresh failed', ['error' => $e->getMessage()]);
            return null;
        }
    }

    /**
     * Exchange the stored OAuth2 refresh token for a short-lived access token.
     * Returns null when credentials are not configured.
     */
    private function getGscAccessToken(): ?string
    {
        $clientId     = config('services.google.client_id');
        $clientSecret = config('services.google.client_secret');
        $refreshToken = config('services.google.gsc_refresh');
        $siteUrl      = config('services.google.gsc_site');

        if (blank($clientId) || blank($clientSecret) || blank($refreshToken) || blank($siteUrl)) {
            return null;
        }

        $cacheKey = 'gsc_access_token';
        $cached   = Cache::get($cacheKey);
        if ($cached !== null) {
            return $cached;
        }

        try {
            $response = Http::asForm()
                ->timeout(15)
                ->post('https://oauth2.googleapis.com/token', [
                    'client_id'     => $clientId,
                    'client_secret' => $clientSecret,
                    'refresh_token' => $refreshToken,
                    'grant_type'    => 'refresh_token',
                ]);

            $response->throw();
            $accessToken = $response->json('access_token');
            $expiresIn   = (int) ($response->json('expires_in') ?? 3600);

            if (blank($accessToken)) {
                return null;
            }

            // Cache for slightly less than Google's 3600s to avoid using an expired token
            Cache::put($cacheKey, $accessToken, now()->addSeconds($expiresIn - 60));

            return $accessToken;

        } catch (\Throwable $e) {
            Log::warning('[GSC] Access token refresh failed', ['error' => $e->getMessage()]);
            return null;
        }
    }

    // GET /api/dashboard/analytics/chatbot
    public function chatbotAnalytics(Request $request)
    {
        [$from, , $until] = $this->reportingBounds($request);
        $conversations = ChatbotConversation::where('started_at', '>=', $from)->where('started_at', '<', $until);
        $sessions = (clone $conversations)->count();
        $leadsCapt = (clone $conversations)->where('lead_captured', true)->count();
        $crmEnquiries = Lead::prospects()->where('source_type', 'chatbot')->where('created_at', '>=', $from)->where('created_at', '<', $until)->count();
        $captureRate  = $sessions > 0 ? round(($leadsCapt / $sessions) * 100, 1) : 0;

        $recent = (clone $conversations)->orderByDesc('started_at')->take(20)->get(['id', 'session_id', 'lead_captured', 'started_at']);

        return response()->json([
            'data' => [
                'total_sessions'  => $sessions,
                'leads_captured'  => $leadsCapt, // Legacy session flags; not all chatbot enquiries.
                'crm_enquiries'   => $crmEnquiries,
                'capture_rate'    => $captureRate,
                'recent_sessions' => $recent,
            ],
        ]);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GET /api/dashboard/analytics/ga4
    // Returns page views, sessions, users from the Google Analytics Data API.
    // Auto-discovers the GA4 property ID from the configured measurement ID.
    // ─────────────────────────────────────────────────────────────────────────
    public function ga4Data(Request $request)
    {
        [$earliest, $today] = $this->reportingBounds($request, 28);
        $from = $earliest->toDateString();
        $to = $today->toDateString();
        $cacheKey = "ga4_overview_v2_{$from}_{$to}";

        $cached = Cache::get($cacheKey);
        if ($cached !== null) {
            return response()->json(['data' => $cached, 'source' => 'cache']);
        }

        $token = $this->getGa4AccessToken();
        if ($token === null) {
            return response()->json([
                'data'    => null,
                'source'  => 'not_configured',
                'message' => 'GA4 not connected. Click "Connect Google Analytics" in the dashboard to authorize.',
            ]);
        }

        $propertyId = $this->getGa4PropertyId($token);
        if ($propertyId === null) {
            return response()->json([
                'data'    => null,
                'source'  => 'not_configured',
                'message' => 'GA4 Property not found. Set GOOGLE_ANALYTICS_PROPERTY_ID in your .env, or ensure the OAuth token has the analytics.readonly scope.',
            ]);
        }


        try {
            $metrics = ['screenPageViews', 'sessions', 'totalUsers', 'bounceRate', 'averageSessionDuration'];
            $period = [
                'dateRanges' => [['startDate' => $from, 'endDate' => $to]],
                'metrics' => array_map(static fn (string $name): array => ['name' => $name], $metrics),
            ];

            // A dimensionless report counts users once across the whole period and computes
            // the rates at period scope. Daily rows are only for drawing the trend.
            $response = Http::withToken($token)
                ->timeout(20)
                ->acceptJson()
                ->post("https://analyticsdata.googleapis.com/v1beta/properties/{$propertyId}:batchRunReports", [
                    'requests' => [$period, $period + [
                        'dimensions' => [['name' => 'date']],
                        'orderBys' => [['dimension' => ['dimensionName' => 'date'], 'desc' => false]],
                    ]],
                ]);

            $response->throw();
            $aggregate = $response->json('reports.0');
            $daily = $response->json('reports.1');
            if (!is_array($aggregate) || !is_array($daily)
                || array_column($aggregate['metricHeaders'] ?? [], 'name') !== $metrics
                || array_column($daily['metricHeaders'] ?? [], 'name') !== $metrics) {
                throw new \UnexpectedValueException('GA4 did not return both reports with the expected metrics.');
            }

            $formatMetrics = static function (array $row): array {
                $values = array_column($row['metricValues'] ?? [], 'value');
                if (count($values) !== 5 || count(array_filter($values, 'is_numeric')) !== 5) {
                    throw new \UnexpectedValueException('GA4 returned incomplete metrics.');
                }

                return [
                    'page_views' => (int) $values[0],
                    'sessions' => (int) $values[1],
                    'users' => (int) $values[2],
                    'bounce_rate' => round((float) $values[3] * 100, 1),
                    'avg_session' => (int) round((float) $values[4]),
                ];
            };
            $summaryRows = $aggregate['rows'] ?? [];
            $rows = $daily['rows'] ?? [];
            if (count($summaryRows) === 1) {
                $totals = $formatMetrics($summaryRows[0]);
            } elseif ($summaryRows === [] && $rows === [] && !($aggregate['metadata']['subjectToThresholding'] ?? false)) {
                // A valid, empty report is different from a missing or suppressed aggregate.
                $totals = ['page_views' => 0, 'sessions' => 0, 'users' => 0, 'bounce_rate' => 0, 'avg_session' => 0];
            } else {
                throw new \UnexpectedValueException('GA4 period totals are unavailable.');
            }

            $trend = array_map(static function (array $row) use ($formatMetrics): array {
                $date = $row['dimensionValues'][0]['value'] ?? '';
                if (!is_string($date) || !preg_match('/^\d{8}$/D', $date)) {
                    throw new \UnexpectedValueException('GA4 returned an invalid trend date.');
                }

                return ['date' => substr($date, 0, 4).'-'.substr($date, 4, 2).'-'.substr($date, 6, 2)] + $formatMetrics($row);
            }, $rows);

            $data = compact('trend', 'totals');
            Cache::put($cacheKey, $data, now()->addMinutes(30));

            return response()->json(['data' => $data, 'source' => 'ga4']);

        } catch (\Throwable $e) {
            Log::warning('[GA4] Data API failed', ['error' => $e->getMessage()]);
            $msg = $e->getMessage();
            if (str_contains($msg, '403') || str_contains($msg, 'PERMISSION_DENIED') || str_contains($msg, 'forbidden')) {
                return response()->json([
                    'data'    => null,
                    'source'  => 'scope_error',
                    'message' => 'GA4 access denied — re-authorize your Google account with the analytics.readonly scope, or set GOOGLE_ANALYTICS_PROPERTY_ID in .env.',
                ], 403);
            }
            return response()->json([
                'data'    => null,
                'source'  => 'error',
                'message' => 'GA4 Data API request failed: ' . substr($msg, 0, 200),
            ], 502);
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GET /api/dashboard/analytics/pagespeed-summary
    // Returns the last cached PageSpeed scores without triggering a new audit.
    // ─────────────────────────────────────────────────────────────────────────
    public function pageSpeedSummary()
    {
        $siteUrl  = rtrim(config('services.frontend.url', ''), '/');
        if (blank($siteUrl)) {
            return response()->json(['data' => null, 'source' => 'not_configured',
                'message' => 'FRONTEND_URL is not set.']);
        }

        $cacheKey = 'seo_pagespeed_' . md5($siteUrl);
        $cached   = Cache::get($cacheKey);

        if ($cached === null) {
            return response()->json([
                'data'    => null,
                'source'  => 'not_fetched',
                'message' => 'No PageSpeed data yet. Open the SEO dashboard to run the first audit.',
            ]);
        }

        $row = is_array($cached) && isset($cached[0]) ? $cached[0] : ($cached ?? []);
        return response()->json(['data' => $row, 'source' => 'cache']);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Discover the numeric GA4 property ID from the configured measurement ID.
    // Calls Analytics Admin API → lists accounts → matches measurement ID.
    // Result cached for 7 days so subsequent requests are fast.
    // ─────────────────────────────────────────────────────────────────────────
    private function getGa4PropertyId(string $token): ?string
    {
        // 1) Explicit override wins
        $explicit = config('services.analytics.property_id');
        if (!blank($explicit)) {
            return (string) $explicit;
        }

        $measurementId = config('services.analytics.ga_id'); // e.g. G-2EWTKRB03K
        if (blank($measurementId)) {
            return null;
        }

        $cacheKey = 'ga4_property_id_' . md5($measurementId);
        $cached   = Cache::get($cacheKey);
        if ($cached !== null) {
            return $cached === 'NOT_FOUND' ? null : $cached;
        }

        try {
            // 2) Fetch all account summaries
            $summariesRes = Http::withToken($token)->timeout(15)->acceptJson()
                ->get('https://analyticsadmin.googleapis.com/v1beta/accountSummaries', ['pageSize' => 50]);

            if (!$summariesRes->ok()) {
                // Admin API scope issue — token probably lacks analytics.readonly
                Cache::put($cacheKey, 'NOT_FOUND', now()->addMinutes(30));
                return null;
            }

            foreach ($summariesRes->json('accountSummaries') ?? [] as $account) {
                foreach ($account['propertySummaries'] ?? [] as $property) {
                    $propName = $property['property'] ?? ''; // "properties/XXXXXXXXX"
                    if (blank($propName)) {
                        continue;
                    }

                    // 3) Check streams for this property
                    $streamsRes = Http::withToken($token)->timeout(10)->acceptJson()
                        ->get("https://analyticsadmin.googleapis.com/v1beta/{$propName}/dataStreams");

                    if ($streamsRes->ok()) {
                        foreach ($streamsRes->json('dataStreams') ?? [] as $stream) {
                            $webData = $stream['webStreamData'] ?? [];
                            if (($webData['measurementId'] ?? '') === $measurementId) {
                                $numericId = ltrim(str_replace('properties/', '', $propName), '/');
                                Cache::put($cacheKey, $numericId, now()->addDays(7));
                                return $numericId;
                            }
                        }
                    }
                }
            }

            Cache::put($cacheKey, 'NOT_FOUND', now()->addHours(6));
            return null;

        } catch (\Throwable $e) {
            Log::warning('[GA4] Property ID discovery failed', ['error' => $e->getMessage()]);
            return null;
        }
    }
}

