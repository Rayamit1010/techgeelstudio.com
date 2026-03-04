<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Blog;
use App\Models\Lead;
use App\Models\ChatbotConversation;
use App\Models\PortfolioItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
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
        $newLeadSources = Lead::select('source', DB::raw('count(*) as total'))
            ->groupBy('source')
            ->get()
            ->pluck('total', 'source');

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

        $byService = Lead::select('service', DB::raw('count(*) as total'))
            ->whereNotNull('service')
            ->groupBy('service')
            ->orderByDesc('total')
            ->get();

        $byBudget = Lead::select('budget', DB::raw('count(*) as total'))
            ->whereNotNull('budget')
            ->groupBy('budget')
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
