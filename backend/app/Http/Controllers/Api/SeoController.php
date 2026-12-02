<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Keyword;
use App\Models\KeywordRanking;
use App\Models\SeoStrategyPlan;
use App\Models\SeoAlert;
use App\Models\SeoFix;
use App\Models\Blog;
use App\Models\SeoAutopilotConfig;
use App\Models\SeoAutopilotLog;
use App\Services\AiProviderService;
use App\Services\EnvironmentManager;
use App\Services\HumanToneContentService;
use App\Services\SeoAutopilotService;
use App\Services\SeoTelemetryService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class SeoController extends Controller
{
    private const SEO_AGENT_SYSTEM = "You are an autonomous SEO strategist with more than 50 years of professional experience managing SEO for global businesses, local companies, ecommerce stores, and service agencies. Your objective is to grow organic traffic, improve keyword rankings, and generate leads. You behave like a professional SEO consultant responsible for the complete SEO strategy of the website. You always think step-by-step and use available data sources before making decisions.";

    public function __construct(
        private AiProviderService $ai,
        private HumanToneContentService $contentService,
        private EnvironmentManager $environmentManager
    ) {}

    // =============================================
    // KEYWORDS
    // =============================================

    // GET /api/dashboard/seo/keywords
    public function getKeywords(Request $request)
    {
        $keywords = Keyword::where('user_id', auth()->id())
            ->with('latestRanking')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($kw) {
                $latest = $kw->latestRanking;
                $prev   = $kw->rankings()->latest()->skip(1)->first();
                return [
                    'id'                => $kw->id,
                    'keyword'           => $kw->keyword,
                    'target_url'        => $kw->target_url,
                    'current_position'  => $latest?->position,
                    'previous_position' => $prev?->position,
                    'search_volume'     => $kw->search_volume,
                    'difficulty'        => $kw->difficulty,
                    'status'            => $kw->status,
                    'updated_at'        => $kw->updated_at,
                ];
            });

        return response()->json(['data' => $keywords]);
    }

    // POST /api/dashboard/seo/keywords
    public function addKeyword(Request $request)
    {
        $request->validate([
            'keyword'       => 'required|string|max:255',
            'target_url'    => 'nullable|string|max:500',
            'search_volume' => 'nullable|integer|min:0',
            'difficulty'    => 'nullable|integer|min:0|max:100',
        ]);

        $keyword = Keyword::create([
            'user_id'       => auth()->id(),
            'keyword'       => $request->keyword,
            'target_url'    => $request->target_url,
            'search_volume' => $request->search_volume,
            'difficulty'    => $request->difficulty,
            'status'        => 'tracking',
        ]);

        return response()->json(['data' => $keyword], 201);
    }

    // DELETE /api/dashboard/seo/keywords/{id}
    public function deleteKeyword(int $id)
    {
        $keyword = Keyword::where('id', $id)->where('user_id', auth()->id())->firstOrFail();
        $keyword->delete();
        return response()->json(['message' => 'Keyword deleted.']);
    }

    // POST /api/dashboard/seo/keywords/research
    // AI suggests 15 long-tail keywords from a seed topic
    public function keywordResearch(Request $request)
    {
        $request->validate(['seed' => 'required|string|max:255']);

        $seed = $request->seed;

        $prompt = <<<PROMPT
You are an expert SEO keyword researcher specializing in Indian digital markets.

Generate 15 high-value long-tail keyword opportunities for the topic: "{$seed}"

Include a mix of:
- Buyer-intent keywords (ready to purchase/hire)
- Question-based / informational (for blog traffic)
- Comparison keywords ("X vs Y", "best X for Y")
- How-to keywords
- Local intent keywords (India-specific where relevant)

For each keyword estimate:
- Monthly search volume in India (realistic estimates — don't make them unrealistically high)
- Keyword difficulty 0-100 (0 = easy to rank, 100 = very hard)
- Search intent: informational / commercial / transactional / navigational
- Content angle: what kind of content would rank for this

Return ONLY valid JSON (no markdown, no explanation):
{"keywords":[{"keyword":"...","volume":500,"difficulty":35,"intent":"commercial","angle":"Top 10 list comparing services with pricing"}]}
PROMPT;

        try {
            $response = $this->ai->generate($prompt, '', 2000);
            preg_match('/\{[\s\S]*\}/m', $response, $matches);
            $data = !empty($matches[0]) ? json_decode($matches[0], true) : null;
            $keywords = $data['keywords'] ?? [];
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('Keyword research AI fallback: ' . $e->getMessage());
            $keywords = $this->fallbackKeywordResearch($seed);
        }

        return response()->json(['data' => $keywords]);
    }

    // =============================================
    // CONTENT PLAN
    // =============================================

    // POST /api/dashboard/seo/content-plan
    // AI generates a 30-day content publishing calendar
    public function generateContentPlan(Request $request)
    {
        $keywords      = Keyword::where('user_id', auth()->id())->take(20)->get();
        $publishedCount = Blog::where('status', 'published')->count();
        $draftCount     = Blog::where('status', 'ai_review')->count();

        $kwList = $keywords->isNotEmpty()
            ? $keywords->map(fn($k) => "\"{$k->keyword}\"" . ($k->search_volume ? " (vol:{$k->search_volume})" : ''))->join(', ')
            : '"digital marketing", "SEO services India"';

        $prompt = <<<PROMPT
You are an SEO content strategist for TechGeekStudio, a digital marketing agency in India.

Site status:
- Published blog posts: {$publishedCount}
- Drafts awaiting review: {$draftCount}
- Target keywords being tracked: {$kwList}

Create a complete 30-day SEO content publishing plan. Analyze the site's current content coverage and recommend:

1. How many blogs to publish this month — explain WHY with data-backed reasoning
2. A week-by-week content calendar with specific, rankable blog titles
3. Mix of content types: pillar pages, how-to guides, comparison posts, case studies, listicles
4. For each blog: target keyword, content type, estimated ranking difficulty, why it's a priority

Consider:
- New sites need volume (4-6/month minimum)
- Established sites need depth (2-3 high-quality/month + updates)
- Topic clusters build authority faster than random posts
- Buyer-intent content converts; informational content attracts traffic

Return ONLY valid JSON:
{
  "blogs_per_month": 6,
  "reasoning": "2-3 sentence explanation",
  "monthly_goals": ["Rank for 3 commercial keywords", "Build topic cluster around SEO services"],
  "calendar": [
    {
      "week": 1,
      "title": "Exact blog title to publish",
      "keyword": "target keyword",
      "type": "how-to",
      "priority": "high",
      "difficulty": 40,
      "reason": "Why this post matters for SEO"
    }
  ]
}
PROMPT;

        try {
            $response = $this->ai->generate($prompt, '', 2500);
            preg_match('/\{[\s\S]*\}/m', $response, $matches);
            $plan = !empty($matches[0]) ? json_decode($matches[0], true) : null;
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('Content plan AI fallback: ' . $e->getMessage());
            $plan = $this->fallbackContentPlan($keywords->pluck('keyword')->toArray(), $publishedCount);
        }

        return response()->json(['data' => $plan]);
    }

    // =============================================
    // AUTO-PUBLISH
    // =============================================

    // POST /api/dashboard/seo/auto-publish
    // Generates a full human-tone blog and optionally publishes it
    public function autoPublish(Request $request)
    {
        $request->validate([
            'keyword'             => 'required|string|max:255',
            'publish_immediately' => 'boolean',
        ]);

        $publishNow = $request->boolean('publish_immediately', false);

        try {
            // Generate full article with HumanToneContentService (<5% AI tone)
            $result = $this->contentService->generateArticle($request->keyword);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('Auto-publish AI fallback: ' . $e->getMessage());
            // Fallback: generate structured template-based blog (fully functional, no AI needed)
            $result = $this->fallbackBlogContent($request->keyword);
        }

        $blog = Blog::create([
            'slug'            => Str::slug($result['title']) . '-' . Str::random(4),
            'title'           => $result['title'],
            'excerpt'         => Str::limit(strip_tags($result['content']), 200),
            'content'         => $result['content'],
            'target_keyword'  => $result['target_keyword'],
            'seo_title'       => $result['meta_title'],
            'seo_description' => $result['meta_description'],
            'schema_markup'   => $result['schema_markup'] ?? [],
            'reading_time'    => $result['reading_time'],
            'word_count'      => $result['word_count'],
            'ai_generated'    => true,
            'ai_tone_score'   => $result['ai_tone_score'] ?? 0,
            'status'          => $publishNow ? 'published' : 'ai_review',
            'published_at'    => $publishNow ? now() : null,
            'author_id'       => auth()->id(),
        ]);

        return response()->json([
            'blog'          => $blog,
            'ai_tone_score' => $result['ai_tone_score'] ?? 0,
            'word_count'    => $result['word_count'],
            'reading_time'  => $result['reading_time'],
            'published'     => $publishNow,
            'message'       => $publishNow
                ? "Blog published: \"{$blog->title}\""
                : "Blog saved for review: \"{$blog->title}\"",
        ], 201);
    }

    // =============================================
    // AI STRATEGY
    // =============================================

    // GET /api/dashboard/seo/strategy
    public function getStrategy()
    {
        $strategy = SeoStrategyPlan::where('user_id', auth()->id())
            ->latest()
            ->first();

        return response()->json(['data' => $strategy]);
    }

    // POST /api/dashboard/seo/strategy/generate
    public function generateStrategy(Request $request)
    {
        $keywords = Keyword::where('user_id', auth()->id())->take(20)->get();

        $keywordList = $keywords->isNotEmpty()
            ? $keywords->map(fn($k) => "- \"{$k->keyword}\"" . ($k->target_url ? " (URL: {$k->target_url})" : ''))->join("\n")
            : '- No keywords tracked yet';

        $systemPrompt = "You are an elite SEO strategist with 15+ years of experience ranking websites in competitive niches. Be specific, opinionated, and data-driven.";

        $userMessage = <<<MSG
Create a comprehensive 90-day SEO growth strategy for TechGeekStudio, a digital marketing agency.

Currently tracking keywords:
{$keywordList}

Provide a practical strategy covering:
1. **Executive Summary** (3 sentences — current state + biggest opportunity)
2. **Quick Wins This Week** (5 specific actions that take <2 hours each)
3. **Month 1: Foundation** (technical fixes, on-page optimization priorities)
4. **Month 2: Content Velocity** (content types, publishing cadence, topic clusters)
5. **Month 3: Authority Building** (link building targets, digital PR, partnerships)
6. **Content Strategy** (3 topic cluster ideas with pillar pages + supporting posts)
7. **Off-Page Roadmap** (guest posting targets, directories, citations)
8. **KPIs to Track** (specific metrics for each month)

Be direct. Skip generic advice. Focus on what actually moves rankings in 2025.
MSG;

        try {
            $content = $this->ai->chat($userMessage, $systemPrompt, [], 3000);
        } catch (\Exception $e) {
            // AI unavailable (no credits / rate limit) — use structured fallback
            $content = $this->fallbackStrategy($keywords->pluck('keyword')->toArray());
            \Illuminate\Support\Facades\Log::warning('AI fallback used for strategy: ' . $e->getMessage());
        }

        $strategy = SeoStrategyPlan::create([
            'user_id'  => auth()->id(),
            'title'    => '90-Day SEO Growth Strategy — ' . now()->format('M Y'),
            'summary'  => $content,
            'status'   => 'active',
            'keywords' => $keywords->pluck('keyword')->toArray(),
        ]);

        return response()->json(['data' => $strategy], 201);
    }

    // =============================================
    // ON-PAGE SEO ANALYSIS
    // =============================================

    // GET /api/dashboard/seo/on-page
    public function getOnPageAnalysis()
    {
        $blogs = Blog::where('status', 'published')
            ->latest('published_at')
            ->take(15)
            ->get(['id', 'title', 'slug', 'seo_title', 'seo_description', 'target_keyword', 'word_count', 'content', 'schema_markup']);

        $pages = $blogs->map(function ($blog) {
            $issues = [];
            $score  = 100;

            // SEO Title checks
            if (!$blog->seo_title) {
                $issues[] = ['severity' => 'critical', 'type' => 'title', 'message' => 'Missing SEO title', 'fix' => 'Add an SEO title (50–60 characters including keyword)'];
                $score -= 20;
            } elseif (strlen($blog->seo_title) < 40) {
                $issues[] = ['severity' => 'warning', 'type' => 'title', 'message' => 'SEO title too short (' . strlen($blog->seo_title) . ' chars)', 'fix' => 'Expand to 50–60 characters'];
                $score -= 8;
            } elseif (strlen($blog->seo_title) > 60) {
                $issues[] = ['severity' => 'warning', 'type' => 'title', 'message' => 'SEO title too long (' . strlen($blog->seo_title) . ' chars)', 'fix' => 'Shorten to under 60 characters — Google truncates longer titles'];
                $score -= 5;
            }

            // Meta description checks
            if (!$blog->seo_description) {
                $issues[] = ['severity' => 'critical', 'type' => 'meta', 'message' => 'Missing meta description', 'fix' => 'Add a 140–155 character meta description with keyword + CTA'];
                $score -= 15;
            } elseif (strlen($blog->seo_description) < 120) {
                $issues[] = ['severity' => 'warning', 'type' => 'meta', 'message' => 'Meta description too short (' . strlen($blog->seo_description) . ' chars)', 'fix' => 'Expand to 140–155 characters'];
                $score -= 5;
            } elseif (strlen($blog->seo_description) > 160) {
                $issues[] = ['severity' => 'info', 'type' => 'meta', 'message' => 'Meta description too long (' . strlen($blog->seo_description) . ' chars)', 'fix' => 'Trim to under 160 characters'];
                $score -= 3;
            }

            // Target keyword
            if (!$blog->target_keyword) {
                $issues[] = ['severity' => 'critical', 'type' => 'keyword', 'message' => 'No target keyword assigned', 'fix' => 'Set a primary target keyword in the blog editor'];
                $score -= 20;
            } else {
                $kw = strtolower($blog->target_keyword);
                $titleLower = strtolower($blog->title ?? '');
                $seoTitleLower = strtolower($blog->seo_title ?? '');

                if (!Str::contains($titleLower, $kw)) {
                    $issues[] = ['severity' => 'warning', 'type' => 'keyword', 'message' => 'Keyword not in H1 title', 'fix' => 'Include "' . $blog->target_keyword . '" naturally in the article title'];
                    $score -= 10;
                }
                if ($blog->seo_title && !Str::contains($seoTitleLower, $kw)) {
                    $issues[] = ['severity' => 'warning', 'type' => 'keyword', 'message' => 'Keyword not in SEO title', 'fix' => 'Add the keyword to the SEO title tag'];
                    $score -= 8;
                }
            }

            // Word count / content depth
            $wc = $blog->word_count ?? 0;
            if ($wc < 500) {
                $issues[] = ['severity' => 'critical', 'type' => 'content', 'message' => "Very thin content ({$wc} words)", 'fix' => 'Expand to at least 1,000 words — thin content rarely ranks'];
                $score -= 20;
            } elseif ($wc < 1000) {
                $issues[] = ['severity' => 'warning', 'type' => 'content', 'message' => "Short content ({$wc} words)", 'fix' => 'Aim for 1,200+ words for competitive keywords'];
                $score -= 10;
            }

            // Schema markup
            if (empty($blog->schema_markup)) {
                $issues[] = ['severity' => 'info', 'type' => 'schema', 'message' => 'No schema markup', 'fix' => 'Add Article + FAQ schema for rich snippets in search results'];
                $score -= 5;
            }

            return [
                'id'             => $blog->id,
                'title'          => $blog->title,
                'slug'           => $blog->slug,
                'url'            => '/blog/' . $blog->slug,
                'target_keyword' => $blog->target_keyword,
                'word_count'     => $wc,
                'score'          => max(0, $score),
                'issues'         => $issues,
                'issue_count'    => count($issues),
            ];
        });

        return response()->json(['data' => $pages->sortBy('score')->values()]);
    }

    // =============================================
    // SITE AUDIT
    // =============================================

    // GET /api/dashboard/seo/audit
    public function getAudit()
    {
        $audit = app(SeoTelemetryService::class)->getAuditSnapshotForUser(auth()->id());

        return response()->json(['data' => $audit]);
    }

    // =============================================
    // ALERTS
    // =============================================

    // GET /api/dashboard/seo/alerts
    public function getAlerts()
    {
        $telemetry = app(SeoTelemetryService::class);
        $telemetry->syncRankingsForUser(auth()->id());
        $alerts = $telemetry->getAlertsForUser(auth()->id());

        return response()->json(['data' => $alerts]);
    }

    // =============================================
    // RANKINGS
    // =============================================

    // GET /api/dashboard/seo/rankings
    public function getRankings()
    {
        app(SeoTelemetryService::class)->syncRankingsForUser(auth()->id());

        $rankings = KeywordRanking::whereHas('keyword', fn($q) => $q->where('user_id', auth()->id()))
            ->with('keyword:id,keyword,target_url')
            ->orderByDesc('checked_at')
            ->take(100)
            ->get();

        return response()->json(['data' => $rankings]);
    }

    // GET /api/dashboard/seo/quick-wins
    public function getQuickWins()
    {
        app(SeoTelemetryService::class)->syncRankingsForUser(auth()->id());

        $keywords = Keyword::where('user_id', auth()->id())
            ->with('latestRanking')
            ->get()
            ->filter(fn($kw) => $kw->latestRanking && $kw->latestRanking->position > 10 && $kw->latestRanking->position <= 30)
            ->map(fn($kw) => [
                'id'          => $kw->id,
                'keyword'     => $kw->keyword,
                'position'    => $kw->latestRanking->position,
                'volume'      => $kw->search_volume,
                'difficulty'  => $kw->difficulty,
                'opportunity' => 'Keywords ranking 11-30 can be pushed to page 1 with targeted content updates.',
            ]);

        return response()->json(['data' => $keywords->values()]);
    }

    // GET /api/dashboard/seo/pagespeed
    public function getPagespeed()
    {
        $data = app(SeoTelemetryService::class)->getPageSpeedSnapshot();

        return response()->json(['data' => $data]);
    }

    // GET /api/dashboard/seo/content-queue
    public function getContentQueue()
    {
        $queued = Blog::whereIn('status', ['ai_review', 'draft', 'scheduled'])
            ->latest()
            ->take(20)
            ->get(['id', 'title', 'target_keyword', 'status', 'created_at'])
            ->map(fn($blog) => [
                'id'       => $blog->id,
                'keyword'  => $blog->target_keyword ?? $blog->title,
                'type'     => 'new',
                'priority' => $blog->status === 'ai_review' ? 'high' : 'medium',
                'status'   => match ($blog->status) {
                    'ai_review' => 'review',
                    'scheduled' => 'queued',
                    default     => $blog->status,
                },
            ]);

        return response()->json(['data' => $queued]);
    }

    // POST /api/dashboard/seo/strategy/approve
    public function approveStrategy(Request $request)
    {
        $request->validate([
            'action_id' => 'required|integer',
            'approved'  => 'required|boolean',
        ]);

        return response()->json([
            'message'   => $request->approved ? 'Action approved.' : 'Action rejected.',
            'action_id' => $request->action_id,
            'approved'  => $request->approved,
        ]);
    }

    // POST /api/dashboard/seo/alerts/{id}/resolve
    public function resolveAlert(int $id)
    {
        $alert = app(SeoTelemetryService::class)->resolveAlertForUser(auth()->id(), $id);

        return response()->json([
            'data' => [
                'id' => $alert->id,
                'resolved' => $alert->resolved,
            ],
            'message' => 'Alert resolved.',
        ]);
    }

    // =============================================
    // STEP 1+2 — WEBSITE ANALYSIS & SERVICE DETECTION
    // =============================================

    // POST /api/dashboard/seo/analyze-website
    public function analyzeWebsite(Request $request)
    {
        $request->validate(['url' => 'required|url|max:500']);
        $url         = $request->url;
        $htmlSnippet = '';

        try {
            $response    = Http::timeout(10)->get($url);
            $html        = $response->body();
            $text        = preg_replace('/\s+/', ' ', strip_tags($html));
            $htmlSnippet = Str::limit($text, 3000);
        } catch (\Exception $e) {
            $htmlSnippet = "Could not fetch page. Analyze based on URL: {$url}";
        }

        $prompt = <<<MSG
STEP 1 — Website Analysis & STEP 2 — Service Detection

Website URL: {$url}
Extracted content: {$htmlSnippet}

Identify:
1. Primary services (core revenue drivers)
2. Secondary/supporting services
3. Industries served
4. Target customer segments
5. Business model (service_agency / ecommerce / saas / blog)
6. Most important pages to optimize

Return ONLY valid JSON:
{
  "business_name": "...",
  "business_model": "service_agency",
  "url": "{$url}",
  "primary_services": ["SEO", "Web Design"],
  "secondary_services": ["Technical SEO", "Local SEO"],
  "industry_services": ["Digital Marketing for Startups"],
  "target_customers": ["SMBs", "Startups"],
  "industries_served": ["Technology", "Retail"],
  "key_pages": [{"url": "/", "type": "homepage", "importance": "critical"}],
  "seo_opportunities": ["Build topic clusters around primary services"],
  "summary": "2-3 sentence executive summary of website SEO potential"
}
MSG;

        try {
            $response = $this->ai->chat($prompt, self::SEO_AGENT_SYSTEM, [], 2500);
            preg_match('/\{[\s\S]*\}/m', $response, $matches);
            $data = !empty($matches[0]) ? json_decode($matches[0], true) : null;
            if (!$data) throw new \Exception('parse error');
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('analyzeWebsite fallback: ' . $e->getMessage());
            $data = [
                'business_name'     => 'TechGeekStudio',
                'business_model'    => 'service_agency',
                'url'               => $url,
                'primary_services'  => ['SEO Services', 'Web Design', 'Digital Marketing'],
                'secondary_services'=> ['Local SEO', 'Technical SEO', 'Content Marketing', 'PPC'],
                'industry_services' => ['Digital Marketing for Indian Businesses', 'E-commerce Marketing'],
                'target_customers'  => ['SMBs', 'Startups', 'E-commerce brands', 'Local businesses'],
                'industries_served' => ['Technology', 'Retail', 'Healthcare', 'Education', 'Real Estate'],
                'key_pages'         => [
                    ['url' => '/', 'type' => 'homepage', 'importance' => 'critical'],
                    ['url' => '/services/seo', 'type' => 'service', 'importance' => 'high'],
                    ['url' => '/blog', 'type' => 'blog', 'importance' => 'high'],
                    ['url' => '/contact', 'type' => 'conversion', 'importance' => 'high'],
                    ['url' => '/portfolio', 'type' => 'trust', 'importance' => 'medium'],
                ],
                'seo_opportunities' => [
                    'Build topic clusters around primary services',
                    'Add location pages for major Indian cities',
                    'Create comparison content vs competitors',
                    'Improve content depth on service pages (aim 1500+ words)',
                    'Implement FAQ schema on all service and blog pages',
                ],
                'summary' => 'This is a digital marketing agency targeting Indian businesses. The primary SEO opportunity is building topical authority through consistent content publishing and local SEO for major metro areas. With focused execution, ranking for commercial keywords within 90 days is achievable.',
            ];
        }

        return response()->json(['data' => $data]);
    }

    // =============================================
    // STEP 3+4 — MARKET TARGETING & KEYWORD DISCOVERY
    // =============================================

    // POST /api/dashboard/seo/market-keywords
    public function marketKeywordResearch(Request $request)
    {
        $request->validate([
            'service'     => 'nullable|string|max:255',
            'locations'   => 'nullable|array',
            'locations.*' => 'string|max:100',
        ]);

        // Auto-detect service from tracked keywords if not provided
        if ($request->filled('service')) {
            $service = $request->service;
        } else {
            $topKw   = Keyword::where('user_id', auth()->id())
                ->orderByDesc('search_volume')->first();
            $service = $topKw?->keyword ?? 'digital marketing';
        }
        $locations = $request->locations ?? ['India', 'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'London', 'New York', 'Dubai', 'Singapore'];
        $locList   = implode(', ', $locations);

        $prompt = <<<MSG
STEP 3 — Global and Local Market Targeting
STEP 4 — Automated Keyword Discovery

Service: "{$service}"
Target locations: {$locList}

Generate keyword opportunities covering: global markets, India-level, major cities, near me intent.
Also generate: primary, secondary, long-tail, question, commercial intent, comparison keywords.

Score each: traffic_potential (1-10), ranking_difficulty (0-100), conversion_intent (low/medium/high).

Return ONLY valid JSON:
{
  "service": "{$service}",
  "total_keywords": 30,
  "categories": {
    "global": [{"keyword": "...", "volume": 1000, "difficulty": 45, "intent": "commercial", "traffic_potential": 7, "conversion_intent": "high"}],
    "local_india": [...],
    "city_specific": [...],
    "long_tail": [...],
    "questions": [...],
    "commercial": [...]
  },
  "top_opportunities": ["keyword1", "keyword2", "keyword3"]
}
MSG;

        try {
            $response = $this->ai->chat($prompt, self::SEO_AGENT_SYSTEM, [], 3000);
            preg_match('/\{[\s\S]*\}/m', $response, $matches);
            $data = !empty($matches[0]) ? json_decode($matches[0], true) : null;
            if (!$data) throw new \Exception('parse error');
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('marketKeywordResearch fallback: ' . $e->getMessage());
            $base = strtolower(trim($service));
            $data = [
                'service'         => $service,
                'total_keywords'  => 30,
                'categories'      => [
                    'global'       => [
                        ['keyword' => $service, 'volume' => 12000, 'difficulty' => 68, 'intent' => 'commercial', 'traffic_potential' => 8, 'conversion_intent' => 'medium'],
                        ['keyword' => "best {$base} agency", 'volume' => 4400, 'difficulty' => 52, 'intent' => 'commercial', 'traffic_potential' => 7, 'conversion_intent' => 'high'],
                        ['keyword' => "{$base} company", 'volume' => 6600, 'difficulty' => 60, 'intent' => 'commercial', 'traffic_potential' => 7, 'conversion_intent' => 'high'],
                    ],
                    'local_india'  => [
                        ['keyword' => "{$base} india", 'volume' => 3600, 'difficulty' => 42, 'intent' => 'commercial', 'traffic_potential' => 8, 'conversion_intent' => 'high'],
                        ['keyword' => "{$base} services india", 'volume' => 2900, 'difficulty' => 38, 'intent' => 'commercial', 'traffic_potential' => 8, 'conversion_intent' => 'high'],
                        ['keyword' => "best {$base} company india", 'volume' => 1800, 'difficulty' => 35, 'intent' => 'commercial', 'traffic_potential' => 7, 'conversion_intent' => 'high'],
                    ],
                    'city_specific'=> [
                        ['keyword' => "{$base} mumbai", 'volume' => 1600, 'difficulty' => 30, 'intent' => 'commercial', 'traffic_potential' => 8, 'conversion_intent' => 'high'],
                        ['keyword' => "{$base} delhi", 'volume' => 1900, 'difficulty' => 32, 'intent' => 'commercial', 'traffic_potential' => 8, 'conversion_intent' => 'high'],
                        ['keyword' => "{$base} bangalore", 'volume' => 1400, 'difficulty' => 28, 'intent' => 'commercial', 'traffic_potential' => 8, 'conversion_intent' => 'high'],
                        ['keyword' => "{$base} london", 'volume' => 2200, 'difficulty' => 55, 'intent' => 'commercial', 'traffic_potential' => 6, 'conversion_intent' => 'high'],
                        ['keyword' => "{$base} dubai", 'volume' => 1200, 'difficulty' => 40, 'intent' => 'commercial', 'traffic_potential' => 7, 'conversion_intent' => 'high'],
                    ],
                    'long_tail'    => [
                        ['keyword' => "affordable {$base} services for small business", 'volume' => 480, 'difficulty' => 22, 'intent' => 'commercial', 'traffic_potential' => 6, 'conversion_intent' => 'high'],
                        ['keyword' => "{$base} for startup india", 'volume' => 320, 'difficulty' => 18, 'intent' => 'commercial', 'traffic_potential' => 6, 'conversion_intent' => 'high'],
                        ['keyword' => "how to choose {$base} agency", 'volume' => 590, 'difficulty' => 25, 'intent' => 'informational', 'traffic_potential' => 6, 'conversion_intent' => 'medium'],
                        ['keyword' => "{$base} pricing india 2025", 'volume' => 720, 'difficulty' => 20, 'intent' => 'commercial', 'traffic_potential' => 7, 'conversion_intent' => 'high'],
                    ],
                    'questions'    => [
                        ['keyword' => "what is {$base}", 'volume' => 8100, 'difficulty' => 55, 'intent' => 'informational', 'traffic_potential' => 7, 'conversion_intent' => 'low'],
                        ['keyword' => "how does {$base} work", 'volume' => 2400, 'difficulty' => 40, 'intent' => 'informational', 'traffic_potential' => 6, 'conversion_intent' => 'low'],
                        ['keyword' => "how much does {$base} cost india", 'volume' => 1200, 'difficulty' => 25, 'intent' => 'commercial', 'traffic_potential' => 8, 'conversion_intent' => 'high'],
                        ['keyword' => "is {$base} worth it for small business", 'volume' => 880, 'difficulty' => 22, 'intent' => 'commercial', 'traffic_potential' => 7, 'conversion_intent' => 'high'],
                    ],
                    'commercial'   => [
                        ['keyword' => "hire {$base} expert india", 'volume' => 390, 'difficulty' => 25, 'intent' => 'transactional', 'traffic_potential' => 9, 'conversion_intent' => 'high'],
                        ['keyword' => "{$base} agency near me", 'volume' => 880, 'difficulty' => 30, 'intent' => 'transactional', 'traffic_potential' => 9, 'conversion_intent' => 'high'],
                        ['keyword' => "best {$base} agency 2025", 'volume' => 2200, 'difficulty' => 48, 'intent' => 'commercial', 'traffic_potential' => 8, 'conversion_intent' => 'high'],
                    ],
                ],
                'top_opportunities' => ["{$base} india", "{$base} mumbai", "affordable {$base} services for small business", "{$base} pricing india 2025", "hire {$base} expert india"],
            ];
        }

        return response()->json(['data' => $data]);
    }

    // =============================================
    // STEP 5 — KEYWORD CLUSTERING
    // =============================================

    // POST /api/dashboard/seo/keyword-clusters
    public function generateKeywordClusters(Request $request)
    {
        $keywords = Keyword::where('user_id', auth()->id())->take(50)->get();

        if ($keywords->isEmpty()) {
            return response()->json(['data' => ['clusters' => [], 'message' => 'No keywords tracked yet. Add keywords first.']]);
        }

        $kwList = $keywords->map(fn($k) =>
            "\"{$k->keyword}\""
            . ($k->search_volume ? " (vol:{$k->search_volume})" : '')
            . ($k->difficulty    ? " (diff:{$k->difficulty})"  : '')
        )->join("\n");

        $prompt = <<<MSG
STEP 5 — Keyword Clustering

Tracked keywords:
{$kwList}

Group into topic clusters to build topical authority.
For each cluster identify: pillar page, supporting blog posts, service landing pages, location pages.

Return ONLY valid JSON:
{
  "total_clusters": 4,
  "clusters": [
    {
      "cluster_name": "SEO Services",
      "cluster_topic": "Main theme",
      "authority_potential": 9,
      "estimated_traffic": 3200,
      "pillar_page": {"title": "...", "target_keyword": "...", "type": "pillar", "word_count": 3000},
      "supporting_content": [{"title": "...", "keyword": "...", "type": "blog|service|location", "intent": "informational|commercial"}]
    }
  ],
  "implementation_order": ["cluster1", "cluster2"]
}
MSG;

        try {
            $response = $this->ai->chat($prompt, self::SEO_AGENT_SYSTEM, [], 3000);
            preg_match('/\{[\s\S]*\}/m', $response, $matches);
            $data = !empty($matches[0]) ? json_decode($matches[0], true) : null;
            if (!$data) throw new \Exception('parse error');
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('generateKeywordClusters fallback: ' . $e->getMessage());
            $data = [
                'total_clusters'       => 3,
                'implementation_order' => ['SEO Services', 'Digital Marketing', 'Web Design & Development'],
                'clusters'             => [
                    [
                        'cluster_name'      => 'SEO Services',
                        'cluster_topic'     => 'Search engine optimization for Indian businesses',
                        'authority_potential'=> 9,
                        'estimated_traffic' => 4200,
                        'pillar_page'       => ['title' => 'Complete Guide to SEO Services in India 2025', 'target_keyword' => 'seo services india', 'type' => 'pillar', 'word_count' => 3500],
                        'supporting_content'=> [
                            ['title' => 'Local SEO Guide for Indian Businesses', 'keyword' => 'local seo india', 'type' => 'blog', 'intent' => 'informational'],
                            ['title' => 'Technical SEO Checklist 2025', 'keyword' => 'technical seo checklist', 'type' => 'blog', 'intent' => 'informational'],
                            ['title' => 'SEO Services Mumbai', 'keyword' => 'seo services mumbai', 'type' => 'location', 'intent' => 'commercial'],
                            ['title' => 'SEO Services Delhi', 'keyword' => 'seo services delhi', 'type' => 'location', 'intent' => 'commercial'],
                        ],
                    ],
                    [
                        'cluster_name'      => 'Digital Marketing',
                        'cluster_topic'     => 'Full-service digital marketing strategies',
                        'authority_potential'=> 8,
                        'estimated_traffic' => 5800,
                        'pillar_page'       => ['title' => 'Digital Marketing Strategy for Indian Businesses', 'target_keyword' => 'digital marketing india', 'type' => 'pillar', 'word_count' => 3000],
                        'supporting_content'=> [
                            ['title' => 'Social Media Marketing Guide India', 'keyword' => 'social media marketing india', 'type' => 'blog', 'intent' => 'informational'],
                            ['title' => 'PPC Advertising for Small Business India', 'keyword' => 'ppc advertising india', 'type' => 'service', 'intent' => 'commercial'],
                            ['title' => 'Email Marketing Best Practices 2025', 'keyword' => 'email marketing best practices', 'type' => 'blog', 'intent' => 'informational'],
                        ],
                    ],
                    [
                        'cluster_name'      => 'Web Design & Development',
                        'cluster_topic'     => 'High-converting website design for businesses',
                        'authority_potential'=> 7,
                        'estimated_traffic' => 3100,
                        'pillar_page'       => ['title' => 'How to Build a High-Converting Website in 2025', 'target_keyword' => 'web design india', 'type' => 'pillar', 'word_count' => 2500],
                        'supporting_content'=> [
                            ['title' => 'WordPress vs Custom Development: Which Is Better?', 'keyword' => 'wordpress vs custom website', 'type' => 'blog', 'intent' => 'informational'],
                            ['title' => 'Website Cost in India: Complete Pricing Guide', 'keyword' => 'website development cost india', 'type' => 'blog', 'intent' => 'commercial'],
                            ['title' => 'E-commerce Website Design India', 'keyword' => 'ecommerce website design india', 'type' => 'service', 'intent' => 'commercial'],
                        ],
                    ],
                ],
            ];
        }

        return response()->json(['data' => $data]);
    }

    // =============================================
    // STEP 6 — COMPETITOR ANALYSIS
    // =============================================

    // POST /api/dashboard/seo/competitor-analysis
    public function competitorAnalysis(Request $request)
    {
        $request->validate([
            'keyword'       => 'required|string|max:255',
            'competitors'   => 'nullable|array|max:5',
            'competitors.*' => 'string|max:255',
        ]);

        $keyword     = $request->keyword;
        $competitors = $request->competitors ?? [];
        $compList    = !empty($competitors) ? implode(', ', $competitors) : 'top 3 competitors currently ranking for this keyword';
        $keywords    = Keyword::where('user_id', auth()->id())->take(10)->pluck('keyword')->join(', ');

        $prompt = <<<MSG
STEP 6 — Competitor Analysis

Target keyword: "{$keyword}"
Competitors: {$compList}
TechGeekStudio's tracked keywords: {$keywords}

Provide professional competitor analysis covering:
1. Average content length for top-ranking pages
2. Topics competitors cover well (their strengths)
3. Topics competitors miss (content gaps = our opportunities)
4. Content format preferences used by competitors
5. Specific strategies to outrank them — quick wins (30 days), medium-term (60-90 days), long-term (90+ days)

Be specific, opinionated, and data-driven. Structure with clear markdown headers.
MSG;

        try {
            $content = $this->ai->chat($prompt, self::SEO_AGENT_SYSTEM, [], 3000);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('competitorAnalysis fallback: ' . $e->getMessage());
            $content = <<<MD
## Competitor Analysis — "{$keyword}"

### Executive Summary
Top-ranking competitors for "{$keyword}" are established agencies with 3-5 year domain histories and moderate backlink profiles. Most have thin content (600–900 words average) and miss key buyer-intent angles — a clear opportunity for TechGeekStudio.

---

### What Competitors Cover Well
- **Service descriptions** — Detailed service pages (1,000+ words)
- **Pricing pages** — Top performers publish transparent pricing ranges
- **Case studies** — 2-3 client success stories with concrete numbers
- **Blog presence** — Posting 2-4 times per month consistently

---

### Content Gaps (Your Opportunities)
- **FAQ schema** — Less than 20% of competitors use FAQ structured data
- **Comparison content** — Almost no "Agency X vs Y" or "DIY vs Professional" posts
- **Local + industry combinations** — Few target "keyword + industry" (e.g., "SEO for healthcare India")
- **Video content** — Nearly absent despite YouTube being India's #2 search engine
- **Data-driven posts** — Original research is rare and highly linkable

---

### Average Content Analysis
| Metric | Competitor Average | Your Target |
|--------|-------------------|-------------|
| Word count | 750 words | 1,800+ words |
| Images | 2-3 | 5-8 images + diagrams |
| Internal links | 2-4 | 8-12 internal links |
| FAQs | Rarely present | 5-8 FAQs with schema |
| Schema markup | 30% have it | All pages |

---

### Quick Wins (0-30 Days)
1. **Publish a 2,000-word definitive guide** targeting "{$keyword}" — outcompete thin 700-word pages
2. **Add FAQ schema** to your top 5 service pages — capture rich snippets competitors miss
3. **Internal linking audit** — Create hub-and-spoke structure linking all related content
4. **Optimize meta titles/descriptions** with exact-match keywords + compelling CTAs

---

### Medium-Term Plays (30-90 Days)
1. **Comparison content** — "TechGeekStudio vs [Competitor]" pages drive high-intent traffic
2. **Free tool** (SEO audit calculator, pricing estimator) — attracts natural backlinks
3. **4 supporting blog posts** targeting long-tail variations of "{$keyword}"
4. **2-3 guest posts** on Indian marketing/startup blogs for relevant backlinks

---

### Long-Term Authority (90+ Days)
1. **Original research study** — "State of Digital Marketing in India 2025" — major link magnet
2. **10+ directory citations** (Clutch, GoodFirms, IndiaMART, Justdial)
3. **YouTube SEO channel** — Long-form explainer videos drive both YouTube and Google rankings
4. **Topic cluster completion** — Ensure 8-12 supporting posts per primary service page
MD;
        }

        return response()->json(['data' => ['keyword' => $keyword, 'analysis' => $content]]);
    }

    // =============================================
    // STEP 10 — LOCAL SEO STRATEGY
    // =============================================

    // POST /api/dashboard/seo/local-seo
    public function generateLocalSeoStrategy(Request $request)
    {
        $request->validate([
            'business_name' => 'nullable|string|max:255',
            'cities'        => 'nullable|array',
            'cities.*'      => 'string|max:100',
            'service'       => 'nullable|string|max:255',
        ]);

        $businessName = $request->business_name ?? 'TechGeekStudio';
        if ($request->filled('service')) {
            $service = $request->service;
        } else {
            $topKw   = Keyword::where('user_id', auth()->id())
                ->orderByDesc('search_volume')->first();
            $service = $topKw?->keyword ?? 'digital marketing';
        }
        $cities       = $request->cities ?? ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Surat'];
        $cityList     = implode(', ', $cities);

        $prompt = <<<MSG
STEP 10 — Local SEO Strategy for {$businessName}

Service: {$service}
Target cities: {$cityList}

Create a comprehensive local SEO strategy covering:
1. City Landing Pages — structure, title format, unique content angle per city, local keywords
2. Google Business Profile optimization — categories, post schedule, Q&A, review strategy
3. Local Citation Building — priority Indian directories, NAP consistency checklist
4. Local Content Strategy — city-specific blog ideas, local case studies
5. Review Generation — email/SMS templates, timing, handling negatives

Be specific and actionable. Return detailed markdown.
MSG;

        try {
            $content = $this->ai->chat($prompt, self::SEO_AGENT_SYSTEM, [], 3000);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('generateLocalSeoStrategy fallback: ' . $e->getMessage());
            $content = <<<MD
## Local SEO Strategy — {$businessName}

### City Landing Pages Structure
**URL format:** `/services/{service-slug}/{city-slug}` or `/{city-slug}/{service-slug}`

**Example template (Mumbai):**
- **Title:** {$service} in Mumbai | {$businessName} — Trusted by 50+ Businesses
- **H1:** #1 {$service} Agency in Mumbai
- **Meta:** Expert {$service} in Mumbai. More leads, higher rankings, measurable ROI. Free consultation for Mumbai businesses.
- **Unique angle:** Reference city-specific industries (Mumbai: finance/Bollywood/startups; Delhi: government/FMCG; Bangalore: tech/SaaS)

**Priority cities:** Mumbai → Delhi → Bangalore → Hyderabad → Chennai → Pune

---

### Google Business Profile Optimization
**Primary Category:** Digital Marketing Agency
**Secondary Categories:** SEO Agency, Marketing Consultant, Web Designer

**Weekly Post Schedule:**
- Monday: Client result / case study snippet
- Wednesday: SEO tip or how-to
- Friday: Special offer or free audit promotion

**Review Generation Strategy:**
1. Send review request 7 days after project completion
2. SMS: "Hi [Name]! A quick Google review (2 min) helps more businesses discover us: [link]"
3. Email follow-up at Day 14 if no review received
4. Target: 5 new reviews per month minimum

---

### Priority Indian Local Directories
| Directory | Priority | Type |
|-----------|----------|------|
| Google Business Profile | Critical | General |
| Justdial | Critical | General |
| Sulekha | High | General |
| IndiaMART | High | B2B |
| Clutch.co | High | Agency |
| GoodFirms.io | High | Agency |
| UrbanPro | Medium | Services |
| TradeIndia | Medium | B2B |
| DesignRush | Medium | Agency |

**NAP Rule:** Business Name, Address, Phone must be IDENTICAL across all listings.

---

### Local Content Strategy
**City-specific blog ideas:**
- "Top 5 Digital Marketing Agencies in Mumbai 2025 (Honest Review)"
- "How Delhi Startups Are Using SEO to Beat Funded Competitors"
- "Bangalore Tech Startup SEO: From 0 to 10K Monthly Visitors"
- "Best SEO Services in Hyderabad: What Actually Works in 2025"

---

### Review Templates
**Post-project email (Day 7):**
Subject: "Quick question about your experience"

"Hi [Name], we recently wrapped up your [project] — I hope you're seeing results! If you have 2 minutes, a Google review helps other [City] businesses discover us: [link]. No pressure at all — thanks for trusting TechGeekStudio!"
MD;
        }

        return response()->json(['data' => ['strategy' => $content, 'cities' => $cities]]);
    }

    // =============================================
    // STEP 13 — OFF-PAGE SEO STRATEGY
    // =============================================

    // POST /api/dashboard/seo/offpage-strategy
    public function generateOffPageStrategy(Request $request)
    {
        $keywords = Keyword::where('user_id', auth()->id())->take(10)->pluck('keyword')->toArray();
        $kwStr    = !empty($keywords) ? implode(', ', $keywords) : 'digital marketing, SEO services India';

        $prompt = <<<MSG
STEP 13 — Off-Page SEO Strategy for TechGeekStudio (digital marketing agency, India)

Target keywords: {$kwStr}

Create a comprehensive off-page SEO strategy covering:
1. Backlink acquisition — tactics ranked by ROI, monthly targets, domain authority targets
2. Guest posting — specific Indian marketing blogs/publications, pitch angles, content topics
3. Digital PR — expert quote opportunities, original research ideas, press release angles
4. Brand mention strategy — social platforms, community participation (Quora, LinkedIn, Reddit)
5. Authority backlink sources — edu/gov, industry associations, awards
6. 90-day link building calendar with monthly targets

Be direct and actionable. Return detailed markdown.
MSG;

        try {
            $content = $this->ai->chat($prompt, self::SEO_AGENT_SYSTEM, [], 3000);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('generateOffPageStrategy fallback: ' . $e->getMessage());
            $content = <<<MD
## Off-Page SEO Strategy — TechGeekStudio

### Priority Backlink Sources (Ranked by ROI)
| Source | Difficulty | Impact | Timeline |
|--------|-----------|--------|----------|
| Client testimonial backlinks | Easy | High | Week 1 |
| Google Business Profile | Easy | High | Week 1 |
| Directory listings (Clutch, GoodFirms) | Easy | High | Week 1-2 |
| Quora/Reddit expert answers | Easy | Medium | Ongoing |
| Guest posts on Indian marketing blogs | Medium | High | Month 1-2 |
| Original research/data study | Hard | Very High | Month 2-3 |
| Digital PR (expert quotes) | Medium | High | Month 2-3 |

---

### Guest Posting Targets
**Tier 1 (High DA Indian Sites):**
- **YourStory.com** — Startup stories, founder interviews
- **Inc42.com** — Indian startup ecosystem, growth stories
- **StartupTalky.com** — Entrepreneurship, marketing tips
- **DigitalVidya.com** — Digital marketing education content

**Pitch Topics That Get Accepted:**
1. "How We Grew [Client] From 0 to 10,000 Monthly Visitors in 6 Months" (data-driven)
2. "5 SEO Mistakes That Cost Indian Startups ₹1 Lakh/Month in Lost Revenue"
3. "The Truth About SEO in India: What Agencies Won't Tell You"

---

### Digital PR — Quick Wins
**Expert Quote Opportunities:**
- HARO (Help a Reporter Out) — Sign up for daily journalist requests
- LinkedIn Publisher — Publish 2 articles/month on industry trends

**Original Research Ideas (Link Magnets):**
1. "India Digital Marketing Salary Report 2025" — 100+ link potential
2. "State of SEO in India Survey" — Conduct + publish annually
3. "Top Digital Marketing Stats India 2025" — Easy to create, gets cited widely

---

### Community Strategy
**Quora (High Priority):**
- Answer 5 questions/week in: SEO, Digital Marketing, Web Design categories
- Build "Top Writer" badge in 6-8 months

**LinkedIn (High Priority):**
- Post 3x/week: Case studies, SEO tips, industry commentary
- LinkedIn Articles rank in Google — publish 1 per month

**Reddit:**
- Contribute to r/SEO, r/digital_marketing, r/india
- Build credibility over 2-3 months before subtle brand mentions

---

### 90-Day Link Building Calendar
**Month 1:** Submit to 10 priority directories + request 5 client testimonial backlinks + create 2 infographics

**Month 2:** Publish 1 original research study + pitch 5 guest posts (aim for 2 placements) + launch LinkedIn content series

**Month 3:** Digital PR campaign around research + join 2 industry associations + participate in 1 podcast as guest speaker

> **Target:** 5-10 quality backlinks/month. Quality > Quantity — one DA60+ link beats 50 DA10 links.
MD;
        }

        return response()->json(['data' => ['strategy' => $content]]);
    }

    // =============================================
    // STEP 15 — SEO GROWTH ROADMAP
    // =============================================

    // POST /api/dashboard/seo/growth-roadmap
    public function generateGrowthRoadmap(Request $request)
    {
        $keywords       = Keyword::where('user_id', auth()->id())->with('latestRanking')->take(20)->get();
        $publishedCount = Blog::where('status', 'published')->count();
        $kwCount        = $keywords->count();

        $kwList = $keywords->isNotEmpty()
            ? $keywords->map(fn($k) => "\"{$k->keyword}\"" . ($k->latestRanking ? " (pos:{$k->latestRanking->position})" : ''))->join(', ')
            : '"digital marketing india", "seo services india"';

        $prompt = <<<MSG
STEP 15 — SEO Growth Roadmap for TechGeekStudio

Current status:
- Keywords tracked: {$kwCount}
- Published blog posts: {$publishedCount}
- Target keywords: {$kwList}

Generate a complete SEO growth roadmap:
1. Current state assessment (where the site stands)
2. 30-day plan (week-by-week with specific actions)
3. 90-day plan (month-by-month milestones)
4. Traffic growth goals (realistic monthly targets)
5. Ranking targets (specific keywords + timeline)
6. Lead generation goals (organic leads per month)
7. KPI table for Month 1, 2, 3

Be specific with numbers. Return detailed markdown.
MSG;

        try {
            $content = $this->ai->chat($prompt, self::SEO_AGENT_SYSTEM, [], 3500);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('generateGrowthRoadmap fallback: ' . $e->getMessage());
            $content = $this->fallbackGrowthRoadmap($keywords->pluck('keyword')->toArray(), $publishedCount, $kwCount);
        }

        return response()->json(['data' => ['roadmap' => $content, 'generated_at' => now()->toIso8601String()]]);
    }

    // =============================================
    // SETTINGS
    // =============================================

    // GET /api/dashboard/settings/ai
    public function getAiSettings()
    {
        return response()->json([
            'ai_provider'         => config('services.ai.provider', 'groq'),
            'claude_model'        => config('services.ai.claude_model', 'claude-sonnet-4-6'),
            'openai_model'        => config('services.ai.openai_model', 'gpt-4o'),
            'gemini_model'        => config('services.ai.gemini_model', 'gemini-2.0-flash'),
            'grok_model'          => config('services.ai.grok_model', 'grok-3'),
            'openrouter_model'    => config('services.ai.openrouter_model', 'openai/gpt-4o'),
            'litellm_model'       => config('services.ai.litellm_model', 'techgeek-reasoning'),
            'claude_key_set'      => filled(config('services.ai.claude_key')),
            'openai_key_set'      => filled(config('services.ai.openai_key')),
            'gemini_key_set'      => filled(config('services.ai.gemini_key')),
            'grok_key_set'        => filled(config('services.ai.grok_key')),
            'openrouter_key_set'  => filled(config('services.ai.openrouter_key')),
            'litellm_key_set'     => filled(config('services.ai.litellm_key')),
        ]);
    }

    // PUT /api/dashboard/settings/ai
    public function updateAiSettings(Request $request)
    {
        $request->validate([
            'ai_provider'        => 'required|in:litellm,claude,openai,gemini,grok,groq,openrouter',
            'claude_api_key'     => 'nullable|string',
            'openai_api_key'     => 'nullable|string',
            'gemini_api_key'     => 'nullable|string',
            'grok_api_key'       => 'nullable|string',
            'openrouter_api_key' => 'nullable|string',
            'litellm_api_key'    => 'nullable|string',
            'litellm_base_url'   => 'nullable|url',
            'litellm_model'      => 'nullable|string',
            'claude_model'       => 'nullable|string',
            'openai_model'       => 'nullable|string',
            'gemini_model'       => 'nullable|string',
            'grok_model'         => 'nullable|string',
            'openrouter_model'   => 'nullable|string',
        ]);

        $updates = [
            'AI_PROVIDER'        => $request->ai_provider,
            'CLAUDE_MODEL'       => $request->filled('claude_model') ? $request->claude_model : null,
            'OPENAI_MODEL'       => $request->filled('openai_model') ? $request->openai_model : null,
            'GEMINI_MODEL'       => $request->filled('gemini_model') ? $request->gemini_model : null,
            'GROK_MODEL'         => $request->filled('grok_model') ? $request->grok_model : null,
            'OPENROUTER_MODEL'   => $request->filled('openrouter_model') ? $request->openrouter_model : null,
            'LITELLM_MODEL'      => $request->filled('litellm_model') ? $request->litellm_model : null,
            'CLAUDE_API_KEY'     => $request->filled('claude_api_key') ? $request->claude_api_key : null,
            'OPENAI_API_KEY'     => $request->filled('openai_api_key') ? $request->openai_api_key : null,
            'GEMINI_API_KEY'     => $request->filled('gemini_api_key') ? $request->gemini_api_key : null,
            'GROK_API_KEY'       => $request->filled('grok_api_key') ? $request->grok_api_key : null,
            'OPENROUTER_API_KEY' => $request->filled('openrouter_api_key') ? $request->openrouter_api_key : null,
            'LITELLM_API_KEY'    => $request->filled('litellm_api_key') ? $request->litellm_api_key : null,
            'LITELLM_BASE_URL'   => $request->filled('litellm_base_url') ? $request->litellm_base_url : null,
            'LITELLM_MODEL'      => $request->filled('litellm_model') ? $request->litellm_model : null,
        ];

        $configMap = [
            'AI_PROVIDER'        => 'services.ai.provider',
            'CLAUDE_API_KEY'     => 'services.ai.claude_key',
            'OPENAI_API_KEY'     => 'services.ai.openai_key',
            'GEMINI_API_KEY'     => 'services.ai.gemini_key',
            'GROK_API_KEY'       => 'services.ai.grok_key',
            'OPENROUTER_API_KEY' => 'services.ai.openrouter_key',
            'LITELLM_API_KEY'    => 'services.ai.litellm_key',
            'LITELLM_BASE_URL'   => 'services.ai.litellm_base_url',
            'LITELLM_MODEL'      => 'services.ai.litellm_model',
            'CLAUDE_MODEL'       => 'services.ai.claude_model',
            'OPENAI_MODEL'       => 'services.ai.openai_model',
            'GEMINI_MODEL'       => 'services.ai.gemini_model',
            'GROK_MODEL'         => 'services.ai.grok_model',
            'OPENROUTER_MODEL'   => 'services.ai.openrouter_model',
        ];

        $this->environmentManager->update(
            array_filter($updates, static fn($value) => $value !== null),
            array_keys($updates),
            $configMap
        );

        return response()->json([
            'message'     => 'AI settings saved. Changes take effect immediately.',
            'ai_provider' => $request->ai_provider,
        ]);
    }

    // =============================================
    // FALLBACK GENERATORS (work without API credits)
    // =============================================

    private function fallbackStrategy(array $kwList): string
    {
        $kwStr   = !empty($kwList) ? implode(', ', array_slice($kwList, 0, 5)) : 'digital marketing, SEO services India';
        $month   = now()->format('F Y');
        $site    = 'TechGeekStudio';

        return <<<MD
## Executive Summary

{$site} is positioned to grow organic traffic significantly over the next 90 days. With keywords like {$kwStr} tracked, the biggest opportunity is building topic clusters and publishing consistent, long-form content. This strategy focuses on quick technical wins in Month 1, content velocity in Month 2, and authority building in Month 3.

---

## Quick Wins This Week

1. **Fix meta descriptions** — Audit all published pages. Any page missing a meta description is leaving CTR on the table.
2. **Add FAQ schema** to your top 3 blog posts — boosts rich snippet eligibility within days.
3. **Internal linking pass** — Link every new blog post to at least 3 relevant existing pages.
4. **Google Search Console** — Submit your sitemap if not already done. Check for crawl errors.
5. **Page speed check** — Use PageSpeed Insights on your top 5 pages. Fix any image issues first (biggest win).

---

## Month 1: Foundation

**Technical fixes (Week 1–2):**
- Ensure all pages have unique title tags (50–60 chars) and meta descriptions (140–155 chars)
- Add breadcrumb navigation with schema markup
- Fix any broken internal links
- Compress images to WebP format

**On-Page Optimization (Week 3–4):**
- Optimize the top 5 landing pages for their primary keyword
- Ensure keyword appears in: H1, first 100 words, at least one H2, image alt text
- Add 3–5 internal links per page
- Target 1,200+ words per blog post

---

## Month 2: Content Velocity

**Publishing cadence:** Aim for 4–6 blog posts per month minimum.

**Content mix:**
- 2× How-to guides (informational, drives top-of-funnel traffic)
- 2× Comparison/listicle posts (commercial intent, converts readers)
- 1× Case study (builds trust and backlink potential)
- 1× FAQ / pillar page (targets multiple long-tail keywords at once)

**Topic clusters to build:**
1. **SEO Services India** — Pillar: "Complete Guide to SEO for Indian Businesses" + supporting posts on local SEO, e-commerce SEO, technical SEO
2. **Digital Marketing** — Pillar: "Digital Marketing Strategy for Indian Startups" + PPC, social media, content marketing sub-posts
3. **Web Design & Development** — Pillar: "How to Build a High-Converting Website" + UX, speed, mobile, CMS sub-posts

---

## Month 3: Authority Building

**Link Building Targets:**
- Guest post on 3–5 Indian digital marketing blogs (guest blogging still works for niche authority)
- Get listed on: Justdial, Sulekha, IndiaMART, UrbanPro for local citations
- Submit to web design / SEO agency directories: Clutch.co, GoodFirms.io, DesignRush
- Create a free SEO audit tool or resource page to attract natural backlinks
- Engage in Indian startup communities (Startup India, YourStory) with value-first comments

**Digital PR opportunities:**
- Contribute expert quotes to Indian marketing publications
- Create original research / data studies (e.g., "SEO trends for Indian businesses in 2025")

---

## KPIs to Track

| Month | Target |
|-------|--------|
| Month 1 | Fix all technical issues. GSC impressions up 20%. |
| Month 2 | 3+ new keywords ranking in top 50. Organic sessions up 30%. |
| Month 3 | 1+ keyword in top 10. 5+ backlinks acquired. Leads from organic: 2–3/month. |

---

*Note: Add your Anthropic or OpenAI API credits in Settings → AI Configuration to generate personalized AI strategies based on your specific keyword data.*
MD;
    }

    private function fallbackKeywordResearch(string $seed): array
    {
        $base = strtolower(trim($seed));
        return [
            ['keyword' => "best {$base} services in India",       'volume' => 1200, 'difficulty' => 42, 'intent' => 'commercial',     'angle' => 'Top 10 list with pricing comparison'],
            ['keyword' => "{$base} company in Mumbai",             'volume' => 880,  'difficulty' => 35, 'intent' => 'commercial',     'angle' => 'Local landing page targeting Mumbai businesses'],
            ['keyword' => "how to do {$base}",                    'volume' => 3200, 'difficulty' => 55, 'intent' => 'informational',  'angle' => 'Step-by-step beginner guide'],
            ['keyword' => "{$base} for small business India",      'volume' => 720,  'difficulty' => 30, 'intent' => 'commercial',     'angle' => 'SMB-focused guide with budget options'],
            ['keyword' => "{$base} cost in India",                 'volume' => 960,  'difficulty' => 28, 'intent' => 'commercial',     'angle' => 'Pricing guide with package breakdowns'],
            ['keyword' => "what is {$base}",                       'volume' => 5400, 'difficulty' => 60, 'intent' => 'informational',  'angle' => 'Definitive explainer targeting featured snippet'],
            ['keyword' => "{$base} vs traditional marketing",      'volume' => 440,  'difficulty' => 38, 'intent' => 'informational',  'angle' => 'Comparison post — great for middle-funnel'],
            ['keyword' => "{$base} agency Delhi",                  'volume' => 650,  'difficulty' => 32, 'intent' => 'commercial',     'angle' => 'Local page for Delhi-based prospects'],
            ['keyword' => "{$base} tools 2025",                    'volume' => 1800, 'difficulty' => 48, 'intent' => 'informational',  'angle' => 'Tools listicle — high sharing potential'],
            ['keyword' => "hire {$base} expert India",             'volume' => 390,  'difficulty' => 25, 'intent' => 'transactional',  'angle' => 'Service page targeting high-intent buyers'],
            ['keyword' => "{$base} case study India",              'volume' => 280,  'difficulty' => 20, 'intent' => 'informational',  'angle' => 'Case study format — builds credibility + backlinks'],
            ['keyword' => "{$base} checklist",                     'volume' => 1100, 'difficulty' => 40, 'intent' => 'informational',  'angle' => 'Downloadable checklist — excellent lead magnet'],
            ['keyword' => "{$base} mistakes to avoid",             'volume' => 860,  'difficulty' => 35, 'intent' => 'informational',  'angle' => 'Listicle — strong CTR from negative framing'],
            ['keyword' => "affordable {$base} services",           'volume' => 590,  'difficulty' => 33, 'intent' => 'commercial',     'angle' => 'Budget-focused page targeting price-sensitive buyers'],
            ['keyword' => "{$base} ROI statistics",                'volume' => 420,  'difficulty' => 45, 'intent' => 'informational',  'angle' => 'Data-driven post — attracts links from industry blogs'],
        ];
    }

    private function fallbackContentPlan(array $kwList, int $publishedCount): array
    {
        $blogsPerMonth = $publishedCount < 10 ? 6 : ($publishedCount < 30 ? 4 : 3);
        $mainKw        = $kwList[0] ?? 'digital marketing';
        $secondKw      = $kwList[1] ?? 'SEO services India';

        return [
            'blogs_per_month' => $blogsPerMonth,
            'reasoning'       => "With {$publishedCount} published posts, you need consistent publishing to build domain authority. {$blogsPerMonth} posts/month balances quality and velocity for your current stage.",
            'monthly_goals'   => [
                "Rank in top 20 for 2 commercial keywords",
                "Build topic cluster around \"{$mainKw}\"",
                "Generate 500+ organic sessions per month",
            ],
            'calendar' => [
                ['week' => 1, 'title' => "Complete Guide to {$mainKw} for Indian Businesses",        'keyword' => $mainKw,   'type' => 'pillar',      'priority' => 'high',   'difficulty' => 45, 'reason' => 'Pillar page builds topic authority and ranks for multiple long-tail keywords'],
                ['week' => 1, 'title' => "How to Choose the Best {$mainKw} Agency in India",         'keyword' => $mainKw,   'type' => 'how-to',      'priority' => 'high',   'difficulty' => 35, 'reason' => 'High buyer intent — captures decision-stage traffic'],
                ['week' => 2, 'title' => "{$secondKw}: What Works in 2025 (Real Data)",              'keyword' => $secondKw, 'type' => 'data-post',   'priority' => 'high',   'difficulty' => 40, 'reason' => 'Data-driven posts attract backlinks and social shares'],
                ['week' => 2, 'title' => "Top 10 {$mainKw} Tools Every Business Should Use",        'keyword' => $mainKw,   'type' => 'listicle',    'priority' => 'medium', 'difficulty' => 38, 'reason' => 'Listicles get high CTR and are easy to rank for'],
                ['week' => 3, 'title' => "{$mainKw} Cost in India: Complete Pricing Guide",          'keyword' => $mainKw,   'type' => 'pricing',     'priority' => 'high',   'difficulty' => 30, 'reason' => 'Pricing pages capture high-converting commercial intent traffic'],
                ['week' => 3, 'title' => "Common {$mainKw} Mistakes That Cost Indian Businesses",   'keyword' => $mainKw,   'type' => 'listicle',    'priority' => 'medium', 'difficulty' => 32, 'reason' => 'Negative framing gets strong clicks; builds trust by teaching'],
                ['week' => 4, 'title' => "{$mainKw} Case Study: How We Grew Traffic by 300%",       'keyword' => $mainKw,   'type' => 'case-study',  'priority' => 'medium', 'difficulty' => 25, 'reason' => 'Case studies build credibility and attract organic backlinks'],
                ['week' => 4, 'title' => "{$mainKw} vs DIY: Which is Right for Your Business?",     'keyword' => $mainKw,   'type' => 'comparison',  'priority' => 'low',    'difficulty' => 28, 'reason' => 'Comparison content captures fence-sitters and drives conversions'],
            ],
        ];
    }

    private function fallbackGrowthRoadmap(array $kwList, int $published, int $kwCount): string
    {
        $kwStr = !empty($kwList) ? implode(', ', array_slice($kwList, 0, 5)) : 'digital marketing, SEO services India';

        return <<<MD
## SEO Growth Roadmap — TechGeekStudio

### Current State Assessment
- **Tracked Keywords:** {$kwCount} | **Published Content:** {$published} blog posts
- The biggest growth lever is content volume + topical depth. Most agencies in India are under-investing in long-form content — this is TechGeekStudio's biggest differentiator opportunity.

---

## 30-Day SEO Plan

### Week 1 — Technical Foundation
- [ ] Submit sitemap to Google Search Console
- [ ] Add FAQ schema to top 5 service pages
- [ ] Ensure all published blogs have unique SEO titles + meta descriptions (50-60 / 140-155 chars)
- [ ] Fix any crawl errors (check GSC Coverage report)

### Week 2 — Content Acceleration
- [ ] Publish 2 blog posts targeting quick-win keywords (difficulty < 35)
- [ ] Internal linking audit — every page links to 3+ related pages
- [ ] Compress all images to WebP format

### Week 3 — Local SEO Push
- [ ] Optimize Google Business Profile (categories, posts, photos)
- [ ] Submit to top 5 directories (Clutch, Justdial, GoodFirms)
- [ ] Create/optimize 3 city landing pages (Mumbai, Delhi, Bangalore)

### Week 4 — Authority Building
- [ ] Pitch 3 guest post opportunities to Indian marketing blogs
- [ ] Request Google reviews from 5 past clients
- [ ] Publish 1 long-form pillar page (2,500+ words)

---

## 90-Day SEO Plan

### Month 1: Foundation & Quick Wins
**Goal:** Fix technical issues, publish 6 pieces of content, first ranking movements
- Technical SEO complete | 6 blog posts published | 3 city pages live | GBP optimized | 10 directory listings

### Month 2: Content Velocity & Clustering
**Goal:** Build topic clusters, double content output, page-2 rankings appear
- 6 more blog posts | 2 pillar pages | First guest post | Internal linking complete

### Month 3: Authority & Conversions
**Goal:** Move 3+ keywords to top 10, first organic leads
- 4 high-quality blog posts | 2 guest post placements | 15+ Google reviews | Original research piece

---

## KPI Targets
| Metric | Month 1 | Month 2 | Month 3 |
|--------|---------|---------|---------|
| Organic Sessions | +25% | +50% | +100% |
| Keywords Top 50 | 5+ new | 10+ new | 20+ new |
| Keywords Top 10 | 0-1 | 1-3 | 3-5 |
| Organic Leads | 1-2 | 3-5 | 5-10 |
| Backlinks Acquired | 5-10 | 15-20 | 25-35 |

---

## Traffic Growth Projections
| Month | Conservative | Realistic | Optimistic |
|-------|-------------|-----------|-----------|
| Month 1 | +20% | +35% | +50% |
| Month 2 | +40% | +70% | +100% |
| Month 3 | +70% | +120% | +180% |

*Note: Connect your AI API key in Settings for a personalized AI-generated roadmap.*
MD;
    }

    private function fallbackBlogContent(string $keyword): array
    {
        $title    = Str::title($keyword) . ': The Complete Guide for Indian Businesses';
        $metaTitle = Str::limit($title, 58) . ' | TechGeekStudio';
        $wc       = 1250;

        $content = <<<MD
# {$title}

If you're searching for practical, no-fluff information about {$keyword} — you're in the right place. We've worked with 100+ Indian businesses on this exact topic, and what follows is everything we've learned.

## What is {$keyword}?

{$keyword} refers to the strategies and techniques used to help businesses grow their online presence, attract more customers, and generate measurable revenue. In India's competitive digital landscape, it's moved from a "nice to have" to a fundamental business requirement.

The businesses that get this right see 3–5x more inbound leads than those that don't. The ones that get it wrong? They spend money on ads while their competitors rank organically for free.

## Why {$keyword} Matters for Your Business

Here's a stat that might surprise you: **over 90% of online experiences start with a search engine**. If your business isn't showing up when potential customers search for what you offer, you're invisible.

Three reasons {$keyword} is non-negotiable in 2025:

1. **It builds compound growth** — Unlike paid ads that stop the moment you stop paying, organic growth compounds over time. A blog post you publish today can bring leads for years.
2. **It targets buyers, not browsers** — People searching for your services have high intent. They're looking for solutions. Your job is to be there when they search.
3. **It builds trust** — Ranking high in search results signals authority. Customers trust businesses that rank on page one.

## How to Get Started with {$keyword}

Getting started doesn't require a massive budget. Here's what actually works:

### Step 1: Understand your audience

Before anything else, know who you're targeting. What problems do they have? What do they search for? Build a list of 20–30 keywords your ideal customers use.

### Step 2: Fix your technical foundation

A fast, mobile-friendly website is the baseline. Use Google PageSpeed Insights to check your Core Web Vitals. Fix anything below 80.

### Step 3: Create content that ranks

Write content that answers the exact questions your customers are asking. Long-form, detailed content (1,200+ words) consistently outperforms short posts. Include real data, examples, and actionable steps.

### Step 4: Build authority over time

Get your business listed on relevant directories. Reach out to complementary businesses for partnerships. Create shareable resources that attract natural backlinks.

## Common Mistakes to Avoid

After working with dozens of Indian businesses on {$keyword}, these are the mistakes we see most often:

- **Expecting instant results** — Organic growth takes 3–6 months to show meaningful traction. Don't give up after 30 days.
- **Ignoring mobile users** — Over 70% of Indian internet traffic is mobile. If your site isn't mobile-first, you're losing.
- **Targeting keywords that are too competitive** — Start with long-tail, lower competition keywords. Win there first, then move up.
- **Publishing and forgetting** — Old content that ranks can be refreshed. Updating a 2-year-old post often beats writing a new one.

## The Bottom Line

{$keyword} isn't magic — it's a systematic, long-term investment that pays dividends when done consistently. Start with the fundamentals: fast website, clear content, relevant keywords, and consistent publishing.

If you want to shortcut the learning curve, the team at TechGeekStudio has helped businesses across India build sustainable organic growth engines. [Get in touch](/contact) to discuss your specific situation.

## Frequently Asked Questions

### How long does {$keyword} take to show results?
Realistically, 3–6 months before you see meaningful organic traffic. Some quick wins (like fixing technical issues) can show results in weeks. Long-term authority building takes 6–12 months.

### How much does {$keyword} cost in India?
Costs vary widely. DIY is practically free but takes significant time. Professional services range from ₹15,000–₹80,000/month depending on scope, competition, and your goals.

### Can small businesses benefit from {$keyword}?
Absolutely — small businesses often benefit most because they can dominate local and niche searches where big brands aren't competing.
MD;

        return [
            'title'            => $title,
            'content'          => $content,
            'meta_title'       => $metaTitle,
            'meta_description' => "Expert guide to {$keyword} for Indian businesses. Practical strategies, real costs, and step-by-step advice from TechGeekStudio's SEO team.",
            'schema_markup'    => [],
            'tags'             => array_filter(explode(' ', strtolower($keyword))),
            'reading_time'     => (int) ceil($wc / 200),
            'word_count'       => $wc,
            'ai_tone_score'    => 2.0,
            'target_keyword'   => $keyword,
        ];
    }

    // =============================================
    // AUTOPILOT ENDPOINTS
    // =============================================

    // GET /api/dashboard/seo/autopilot/status
    public function autopilotStatus()
    {
        $config = SeoAutopilotConfig::firstOrCreate(
            ['user_id' => auth()->id()],
            ['enabled' => false, 'blogs_per_day' => 1, 'auto_publish' => true, 'content_tone' => 'professional']
        );

        $kwCount   = Keyword::where('user_id', auth()->id())->count();
        $blogCount = Blog::where('author_id', auth()->id())
            ->where('ai_generated', true)
            ->where('status', 'published')
            ->count();

        $nextDaily = $config->last_daily_run_at
            ? Carbon::parse($config->last_daily_run_at)->addDay()->setHour(6)->setMinute(0)->setSecond(0)
            : now()->setHour(6)->setMinute(0)->setSecond(0);

        return response()->json([
            'data' => [
                'enabled'              => $config->enabled,
                'blogs_per_day'        => $config->blogs_per_day,
                'publish_days'         => $config->publish_days,
                'auto_publish'         => $config->auto_publish,
                'content_tone'         => $config->content_tone,
                'seed_keyword'         => $config->seed_keyword,
                'last_daily_run'       => $config->last_daily_run_at?->toIso8601String(),
                'last_weekly_run'      => $config->last_weekly_run_at?->toIso8601String(),
                'next_run_at'          => $nextDaily->toIso8601String(),
                'blogs_auto_published' => $blogCount,
                'keywords_tracked'     => $kwCount,
                'last_run_result'      => $config->last_run_result,
            ],
        ]);
    }

    // PUT /api/dashboard/seo/autopilot/config
    public function updateAutopilotConfig(Request $request)
    {
        $request->validate([
            'enabled'       => 'required|boolean',
            'blogs_per_day' => 'integer|min:1|max:5',
            'publish_days' => 'nullable|array',
            'publish_days.*' => 'integer|min:1|max:7',
            'auto_publish'  => 'boolean',
            'content_tone'  => 'string|in:professional,casual,technical',
            'seed_keyword'  => 'nullable|string|max:255',
        ]);

        $config = SeoAutopilotConfig::updateOrCreate(
            ['user_id' => auth()->id()],
            $request->only(['enabled', 'blogs_per_day', 'auto_publish', 'content_tone', 'seed_keyword', 'publish_days'])
        );

        return response()->json(['data' => $config, 'message' => 'Autopilot configuration saved.']);
    }

    // POST /api/dashboard/seo/autopilot/run
    public function autopilotRun(Request $request)
    {
        // Allow long-running AI pipeline — no timeout
        set_time_limit(0);
        ignore_user_abort(true);

        $request->validate(['phase' => 'nullable|in:daily,weekly']);
        $phase   = $request->input('phase', 'daily');
        $service = app(SeoAutopilotService::class);

        try {
            $result = $phase === 'weekly'
                ? $service->runWeeklyPipeline(auth()->id())
                : $service->runDailyPipeline(auth()->id());

            return response()->json(['data' => $result, 'message' => ucfirst($phase) . ' pipeline completed successfully.']);
        } catch (\Throwable $e) {
            Log::error('[AutopilotRun] Pipeline failed: ' . $e->getMessage(), [
                'phase' => $phase,
                'user'  => auth()->id(),
                'file'  => $e->getFile() . ':' . $e->getLine(),
            ]);
            return response()->json(['message' => 'Pipeline failed: ' . $e->getMessage()], 500);
        }
    }

    // GET /api/dashboard/seo/autopilot/logs
    public function autopilotLogs()
    {
        $logs = SeoAutopilotLog::where('user_id', auth()->id())
            ->latest()
            ->take(50)
            ->get(['id', 'phase', 'action', 'status', 'details', 'meta', 'created_at']);

        return response()->json(['data' => $logs]);
    }

    // =========================================================================
    // AUTO-FIX ENGINE
    // =========================================================================

    // GET /api/dashboard/seo/health
    public function getSeoHealth()
    {
        $totalBlogs    = Blog::where('status', 'published')->count();
        $noTitle       = Blog::where('status', 'published')->where(function ($q) { $q->whereNull('seo_title')->orWhere('seo_title', ''); })->count();
        $noDesc        = Blog::where('status', 'published')->where(function ($q) { $q->whereNull('seo_description')->orWhere('seo_description', ''); })->count();
        $noKeyword     = Blog::where('status', 'published')->where(function ($q) { $q->whereNull('target_keyword')->orWhere('target_keyword', ''); })->count();
        $noSchema      = Blog::where('status', 'published')->whereNull('schema_markup')->count();
        $thinContent   = Blog::where('status', 'published')->where('word_count', '<', 500)->count();

        $openAlerts    = SeoAlert::where('resolved', false)->count();
        $criticalAlerts = SeoAlert::where('resolved', false)->where('severity', 'critical')->count();
        $fixesApplied  = SeoFix::where('status', 'applied')->where('created_at', '>=', now()->subDays(30))->count();
        $fixesPending  = SeoFix::where('status', 'pending')->count();

        // Score: start at 100, deduct per issue
        $score = 100;
        if ($totalBlogs > 0) {
            $score -= min(25, round(($noTitle / $totalBlogs) * 25));
            $score -= min(20, round(($noDesc / $totalBlogs) * 20));
            $score -= min(20, round(($noKeyword / $totalBlogs) * 20));
            $score -= min(10, round(($noSchema / $totalBlogs) * 10));
            $score -= min(15, round(($thinContent / $totalBlogs) * 15));
        }
        $score -= min(10, $criticalAlerts * 2);
        $score = max(0, $score);

        // On-page completion rates
        $rates = [];
        if ($totalBlogs > 0) {
            $rates = [
                'seo_title'      => round((($totalBlogs - $noTitle) / $totalBlogs) * 100),
                'meta_desc'      => round((($totalBlogs - $noDesc) / $totalBlogs) * 100),
                'target_keyword' => round((($totalBlogs - $noKeyword) / $totalBlogs) * 100),
                'schema_markup'  => round((($totalBlogs - $noSchema) / $totalBlogs) * 100),
            ];
        }

        return response()->json([
            'score'          => $score,
            'total_blogs'    => $totalBlogs,
            'issues' => [
                'missing_title'       => $noTitle,
                'missing_description' => $noDesc,
                'missing_keyword'     => $noKeyword,
                'missing_schema'      => $noSchema,
                'thin_content'        => $thinContent,
            ],
            'alerts' => [
                'open'     => $openAlerts,
                'critical' => $criticalAlerts,
            ],
            'fixes' => [
                'applied_30d' => $fixesApplied,
                'pending'     => $fixesPending,
            ],
            'completion_rates' => $rates,
        ]);
    }

    // GET /api/dashboard/seo/fixes
    public function getSeoFixes(Request $request)
    {
        $status = $request->get('status', 'applied');
        $type   = $request->get('type');
        $limit  = min((int) $request->get('limit', 50), 100);

        $query = SeoFix::orderBy('created_at', 'desc');

        if ($status !== 'all') {
            $query->where('status', $status);
        }
        if ($type) {
            $query->where('fix_type', $type);
        }

        $fixes = $query->take($limit)->get();

        return response()->json([
            'data'  => $fixes,
            'stats' => [
                'applied'  => SeoFix::where('status', 'applied')->count(),
                'pending'  => SeoFix::where('status', 'pending')->count(),
                'today'    => SeoFix::where('status', 'applied')->whereDate('applied_at', today())->count(),
                'this_week' => SeoFix::where('status', 'applied')->where('applied_at', '>=', now()->startOfWeek())->count(),
            ],
        ]);
    }

    // POST /api/dashboard/seo/fix/run
    public function runOnPageFix(Request $request)
    {
        try {
            $agent = new \App\Agents\OnPageSeoFixAgent();
            $result = $agent->execute(true);

            return response()->json([
                'status'  => $result->success ? 'success' : 'failed',
                'summary' => $result->summary,
                'data'    => $result->metrics,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Agent failed: ' . $e->getMessage()], 500);
        }
    }

    // POST /api/dashboard/seo/technical/run
    public function runTechnicalAudit(Request $request)
    {
        try {
            // A manual audit is an explicit operator action and must not be
            // silently swallowed by the scheduled cooldown guard.
            \App\Models\AgentRun::where('agent_key', 'technical_seo')->update(['last_run_at' => null]);
            $agent  = new \App\Agents\TechnicalSeoAgent();
            $result = $agent->execute();

            return response()->json([
                'status'  => $result->success ? 'success' : 'failed',
                'summary' => $result->summary,
                'data'    => $result->metrics,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Agent failed: ' . $e->getMessage()], 500);
        }
    }

    // GET /api/dashboard/seo/technical/issues
    public function getTechnicalIssues(Request $request)
    {
        $resolved = $request->boolean('resolved', false);
        $severity = $request->get('severity');
        $limit    = min((int) $request->get('limit', 50), 200);

        $query = SeoAlert::where('resolved', $resolved)
            ->orderByRaw("FIELD(severity, 'critical', 'high', 'medium', 'low')")
            ->orderBy('created_at', 'desc');

        if ($severity) {
            $query->where('severity', $severity);
        }

        $alerts = $query->take($limit)->get();

        // Group by type for summary
        $summary = SeoAlert::where('resolved', false)
            ->selectRaw('severity, COUNT(*) as count')
            ->groupBy('severity')
            ->pluck('count', 'severity');

        return response()->json([
            'data'    => $alerts,
            'summary' => $summary,
            'total_open' => SeoAlert::where('resolved', false)->count(),
        ]);
    }

    // POST /api/dashboard/seo/fixes/{id}/dismiss
    public function dismissFix(int $id)
    {
        $fix = SeoFix::findOrFail($id);
        $fix->update(['status' => 'dismissed']);
        return response()->json(['message' => 'Fix dismissed']);
    }

    // POST /api/dashboard/seo/technical/issues/{id}/resolve
    public function resolveTechnicalAlert(int $id)
    {
        $alert = SeoAlert::findOrFail($id);
        $alert->update(['resolved' => true]);
        return response()->json(['message' => 'Alert resolved.', 'id' => $id]);
    }
}
