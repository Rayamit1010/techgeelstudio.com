<?php

namespace App\Console\Commands;

use App\Models\Blog;
use App\Models\User;
use App\Services\HumanToneContentService;
use App\Services\ImageGenerationService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class GenerateDailyBlog extends Command
{
    protected $signature   = 'blogs:generate-daily {--draft : Save as draft instead of auto-publishing}';
    protected $description = 'Auto-generate and publish one SEO blog post per day using AI (topic self-selected)';

    /**
     * Rotating topic pool — service-page aligned for TechGeekStudio.
     * The command cycles through these so content stays varied.
     */
    private const TOPIC_POOL = [
        // SEO
        'Local SEO for small businesses in India 2026',
        'How to rank on Google in 90 days India',
        'Voice search SEO strategies for Indian businesses',
        'On-page SEO checklist for e-commerce India',
        'Google Search Console tips for better rankings',
        'Technical SEO audit guide for Indian websites',
        'SEO for startups with zero budget India',
        'E-E-A-T and why Google trusts some sites more',
        'Keyword research strategies for Indian market',

        // PPC / Google Ads
        'How to reduce Google Ads cost per click India',
        'Google Ads vs Meta Ads — which works better India 2026',
        'Performance Max campaigns guide for Indian businesses',
        'Retargeting strategies that increase ROAS India',
        'Google Shopping Ads for Indian e-commerce brands',

        // Social Media
        'Instagram marketing strategy for Indian brands 2026',
        'LinkedIn B2B marketing for Indian SaaS companies',
        'WhatsApp marketing automation for Indian businesses',
        'Reels strategy that grows followers organically India',
        'Social media content calendar — how to plan 30 days',

        // Web Design / UI-UX
        'Website conversion rate optimisation tips India',
        'UX mistakes that kill conversions on Indian websites',
        'Mobile-first design principles for Indian users',
        'Page speed optimisation for Indian hosting environments',
        'Landing page design best practices for lead generation',

        // Content Marketing
        'Content marketing ROI — how to measure it properly',
        'Blog post frequency — how often should you publish India',
        'Pillar page strategy for dominating topic clusters',
        'Video content marketing for Indian brands YouTube',
        'Long-form content vs short-form — what works in India',

        // Shopify / E-commerce
        'Shopify SEO guide for Indian online stores 2026',
        'How to reduce cart abandonment on Shopify India',
        'Shopify vs WooCommerce for Indian businesses',
        'Product page optimisation for higher conversions',
        'Email marketing for Shopify stores India',

        // AI / Automation
        'AI tools for digital marketing in India 2026',
        'Marketing automation for growing Indian businesses',
        'Chatbots for lead generation on Indian websites',
        'AI-powered content marketing — real use cases India',
        'CRM automation for Indian service businesses',

        // Lead Generation / Analytics
        'B2B lead generation strategies for Indian companies',
        'Google Analytics 4 setup guide for Indian websites',
        'Conversion rate optimisation for service businesses India',
        'Marketing funnel optimisation for Indian SMEs',
        'How to generate 100 leads per month without paid ads',

        // App Development
        'Mobile app marketing strategy India 2026',
        'App Store Optimisation for Indian market',
        'React Native vs Flutter for Indian startup apps',

        // Local / Regional
        'Digital marketing for Mumbai small businesses',
        'SEO for Bangalore tech startups',
        'Digital marketing for Delhi NCR businesses',
    ];

    public function __construct(
        private HumanToneContentService $contentService,
        private ImageGenerationService  $imageService,
    ) {
        parent::__construct();
    }

    public function handle(): int
    {
        Log::info('[DailyBlog] Starting daily blog generation');

        $topic = $this->selectTopic();
        $this->info("Selected topic: {$topic}");
        Log::info("[DailyBlog] Topic: {$topic}");

        // ── Generate content ────────────────────────────────────────────────
        try {
            $result = $this->contentService->generateArticle($topic);
        } catch (\Throwable $e) {
            Log::error('[DailyBlog] Content generation failed: ' . $e->getMessage());
            $this->error('Content generation failed: ' . $e->getMessage());
            return self::FAILURE;
        }

        // ── Generate featured image (non-fatal) ─────────────────────────────
        $imageUrl = null;
        try {
            $imageUrl = $this->imageService->generateForBlog(
                $result['title'],
                $result['target_keyword'] ?? $topic,
                Str::limit(strip_tags($result['content']), 200)
            );
        } catch (\Throwable $e) {
            Log::warning('[DailyBlog] Image generation failed: ' . $e->getMessage());
        }

        // ── Find author (first admin user) ──────────────────────────────────
        $author = User::first();

        // ── Build slug ──────────────────────────────────────────────────────
        $slug = Str::slug($result['title']) . '-' . Str::random(4);

        // ── Status: published by default; use --draft to skip auto-publish ────
        $status = $this->option('draft') ? 'ai_review' : 'published';

        // ── Save to database ─────────────────────────────────────────────────
        $blog = Blog::create([
            'slug'            => $slug,
            'title'           => $result['title'],
            'excerpt'         => Str::limit(strip_tags($result['content']), 200),
            'content'         => $result['content'],
            'featured_image'  => $imageUrl,
            'target_keyword'  => $result['target_keyword'],
            'seo_title'       => $result['meta_title'],
            'seo_description' => $result['meta_description'],
            'schema_markup'   => $result['schema_markup'],
            'reading_time'    => $result['reading_time'],
            'word_count'      => $result['word_count'],
            'tags'            => $result['tags'],
            'ai_generated'    => true,
            'ai_tone_score'   => $result['ai_tone_score'],
            'status'          => $status,
            'author_id'       => $author?->id,
            'published_at'    => now(), // always set so it appears in feeds
        ]);

        $this->info("Blog created #{$blog->id}: {$blog->title} (status: {$status})");
        Log::info("[DailyBlog] Created blog #{$blog->id}: {$blog->title} | Words: {$result['word_count']} | Image: " . ($imageUrl ? 'yes' : 'no'));

        return self::SUCCESS;
    }

    /**
     * Pick a topic that wasn't used recently to avoid repetition.
     * Uses a round-robin approach based on day-of-year.
     */
    private function selectTopic(): string
    {
        $pool = self::TOPIC_POOL;
        $poolSize = count($pool);

        // Day-of-year rotation (restarts yearly)
        $dayIndex = (int) now()->format('z'); // 0–365
        $baseIndex = $dayIndex % $poolSize;

        // Check last 7 generated blogs and skip if topic was used recently
        $recentTitles = Blog::where('ai_generated', true)
            ->orderByDesc('created_at')
            ->limit(7)
            ->pluck('title')
            ->toArray();

        // Try up to 10 candidates; skip if title is too similar
        for ($i = 0; $i < 10; $i++) {
            $idx   = ($baseIndex + $i) % $poolSize;
            $topic = $pool[$idx];

            // Simple similarity check: if the first 5 words appear in recent title, skip
            $firstWords = implode(' ', array_slice(explode(' ', strtolower($topic)), 0, 5));
            $alreadyUsed = false;
            foreach ($recentTitles as $title) {
                if (str_contains(strtolower($title), $firstWords)) {
                    $alreadyUsed = true;
                    break;
                }
            }

            if (!$alreadyUsed) {
                return $topic;
            }
        }

        // Fallback: use index as-is
        return $pool[$baseIndex];
    }
}
