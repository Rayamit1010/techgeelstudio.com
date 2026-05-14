<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Blog;
use App\Models\Lead;
use App\Models\ChatbotConversation;
use App\Models\PortfolioItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class AnalyticsController extends Controller
{
    // GET /api/dashboard/analytics/overview
    public function overview()
    {
        $today     = Carbon::today();
        $thisMonth = Carbon::now()->startOfMonth();
        $lastMonth = Carbon::now()->subMonth()->startOfMonth();

        $totalLeads      = Lead::count();
        $leadsThisMonth  = Lead::where('created_at', '>=', $thisMonth)->count();
        $leadsLastMonth  = Lead::whereBetween('created_at', [$lastMonth, $thisMonth])->count();
        $leadsToday      = Lead::where('created_at', '>=', $today)->count();

        $totalBlogs     = Blog::count();
        $publishedBlogs = Blog::where('status', 'published')->count();
        $draftBlogs     = Blog::where('status', 'draft')->count();

        $totalPortfolio = PortfolioItem::count();
        $chatSessions   = ChatbotConversation::count();
        $newLeadSources = Lead::select('source_type', DB::raw('count(*) as total'))
            ->groupBy('source_type')
            ->get()
            ->pluck('total', 'source_type');

        $conversionRate = $totalLeads > 0
            ? round((Lead::where('status', 'converted')->count() / $totalLeads) * 100, 1)
            : 0;

        $leadTrend = Lead::select(
            DB::raw('DATE(created_at) as date'),
            DB::raw('count(*) as total')
        )
            ->where('created_at', '>=', Carbon::now()->subDays(30))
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
                    'trend_30d'       => $leadTrend,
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
            ],
        ]);
    }

    // GET /api/dashboard/analytics/leads
    public function leadAnalytics(Request $request)
    {
        $days = (int) $request->get('days', 30);

        $trend = Lead::select(
            DB::raw('DATE(created_at) as date'),
            DB::raw('count(*) as total'),
            'status'
        )
            ->where('created_at', '>=', Carbon::now()->subDays($days))
            ->groupBy('date', 'status')
            ->orderBy('date')
            ->get();

        $byService = Lead::select('service_interest', DB::raw('count(*) as total'))
            ->whereNotNull('service_interest')
            ->groupBy('service_interest')
            ->orderByDesc('total')
            ->get();

        $byBudget = Lead::select('budget_range', DB::raw('count(*) as total'))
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
        $from = $request->get('from', Carbon::now()->subDays(28)->toDateString());
        $to   = $request->get('to', Carbon::now()->toDateString());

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
    public function topPages()
    {
        $cacheKey = 'gsc_top_pages_28d';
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
        $from    = Carbon::now()->subDays(28)->toDateString();
        $to      = Carbon::now()->toDateString();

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
    public function chatbotAnalytics()
    {
        $sessions     = ChatbotConversation::count();
        $leadsCapt    = ChatbotConversation::where('lead_captured', true)->count();
        $captureRate  = $sessions > 0 ? round(($leadsCapt / $sessions) * 100, 1) : 0;

        $recent = ChatbotConversation::latest()->take(20)->get(['id', 'session_id', 'lead_captured', 'created_at']);

        return response()->json([
            'data' => [
                'total_sessions'  => $sessions,
                'leads_captured'  => $leadsCapt,
                'capture_rate'    => $captureRate,
                'recent_sessions' => $recent,
            ],
        ]);
    }
}
