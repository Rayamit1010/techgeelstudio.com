<?php

namespace App\Services;

use App\Models\Blog;
use App\Support\KeywordSimilarity;
use App\Models\Keyword;
use App\Models\SeoAutopilotConfig;
use App\Models\SeoAutopilotLog;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use App\Services\HumanToneContentService;

class SeoAutopilotService
{
    private const SEO_AGENT_SYSTEM = "You are an autonomous SEO strategist with more than 50 years of professional experience managing SEO for global businesses, local companies, ecommerce stores, and service agencies. Your objective is to grow organic traffic, improve keyword rankings, and generate leads. You behave like a professional SEO consultant responsible for the complete SEO strategy of the website. You always think step-by-step and use available data sources before making decisions.";

    public function __construct(
        private AiProviderService $ai,
        private HumanToneContentService $contentService,
        private ImageGenerationService $imageService,
        private ?SeoTelemetryService $telemetry = null,
    ) {}

    // =============================================
    // DAILY PIPELINE (run every morning at 06:00)
    // =============================================

    public function runDailyPipeline(int $userId): array
    {
        // Prevent race condition: if two schedule:run processes fire simultaneously,
        // only one should proceed. Lock is held for up to 5 minutes.
        $lock = Cache::lock("seo_autopilot_daily_{$userId}", 300);
        if (!$lock->get()) {
            $details = 'Another pipeline instance is already running for this user.';
            $this->log($userId, 'daily', 'pipeline_check', 'skipped', $details);
            return [
                'success' => true,
                'phase' => 'daily',
                'blogs_created' => 0,
                'blogs_refreshed' => 0,
                'summary' => ['Pipeline skipped — concurrent run detected.'],
                'steps' => [$this->makeStep('pipeline_check', 'Run window', 'skipped', $details)],
                'ran_at' => now()->toIso8601String(),
                'skipped' => true,
            ];
        }

        try {
            return $this->runDailyPipelineInner($userId);
        } finally {
            $lock->release();
        }
    }

    private function runDailyPipelineInner(int $userId): array
    {
        $config = SeoAutopilotConfig::firstOrCreate(
            ['user_id' => $userId],
            ['enabled' => false, 'blogs_per_day' => 1, 'auto_publish' => true, 'content_tone' => 'professional']
        );

        // Publishing volume was the problem, not the cadence code: 151 posts
        // earned 1 click in 90 days. publish_days lets the schedule say "twice a
        // week" instead of the minimum the old config could express (1/day).
        $days = $config->publish_days;
        if (is_string($days)) {
            $days = json_decode($days, true);
        }
        if (is_array($days) && $days && ! in_array((int) now()->dayOfWeekIso, array_map('intval', $days), true)) {
            $details = 'Not a publishing day (' . now()->format('l') . ').';
            $this->log($userId, 'daily', 'pipeline_check', 'skipped', $details);

            return [
                'success' => true,
                'phase' => 'daily',
                'blogs_created' => 0,
                'blogs_refreshed' => 0,
                'summary' => ['Pipeline skipped.'],
                'steps' => [
                    $this->makeStep('pipeline_check', 'Publishing day', 'skipped', $details),
                ],
                'ran_at' => now()->toIso8601String(),
                'skipped' => true,
            ];
        }

        if ($config->last_daily_run_at && $config->last_daily_run_at->diffInHours(now()) < 12) {
            $details = 'Already ran within the last 12 hours.';
            $this->log($userId, 'daily', 'pipeline_check', 'skipped', $details);

            return [
                'success' => true,
                'phase' => 'daily',
                'blogs_created' => 0,
                'blogs_refreshed' => 0,
                'summary' => ['Pipeline skipped.'],
                'steps' => [
                    $this->makeStep('pipeline_check', 'Run window', 'skipped', $details),
                ],
                'ran_at' => now()->toIso8601String(),
                'skipped' => true,
            ];
        }

        $blogsCreated = 0;
        $blogsRefreshed = 0;
        $summary = [];
        $steps = [];

        $seededCount = $this->ensureKeywordsExist($userId, $config);
        $keywordReadyDetails = $seededCount > 0
            ? "Auto-seeded {$seededCount} keyword(s) using the current business focus."
            : 'Tracked keywords already exist.';
        $this->log($userId, 'daily', 'keyword_check', 'success', $keywordReadyDetails);
        $steps[] = $this->makeStep('keyword_check', 'Keyword readiness', 'success', $keywordReadyDetails);

        $allKeywords = Keyword::where('user_id', $userId)
            ->where('status', 'tracking')
            ->orderByDesc('search_volume')
            ->get();

        if ($allKeywords->isEmpty()) {
            $details = 'No tracked keywords are available, so the content pipeline could not start.';
            $this->log($userId, 'daily', 'keyword_selection', 'failed', $details);
            $steps[] = $this->makeStep('keyword_selection', 'Keyword selection', 'failed', $details);

            $result = [
                'phase' => 'daily',
                'blogs_created' => 0,
                'blogs_refreshed' => 0,
                'summary' => ['No tracked keywords were available.'],
                'steps' => $steps,
                'ran_at' => now()->toIso8601String(),
            ];

            $config->update([
                'last_daily_run_at' => now(),
                'last_run_result' => $result,
            ]);

            return array_merge(['success' => false], $result);
        }

        $selection = $this->selectKeywordsForDailyRun($userId, $allKeywords, $config->blogs_per_day);
        $this->log($userId, 'daily', 'keyword_selection', 'success', $selection['details']);
        $steps[] = $this->makeStep('keyword_selection', 'Keyword selection', 'success', $selection['details']);

        $contentMessages = [];
        $contentFailures = 0;
        $contentSkips = 0;

        foreach ($selection['keywords'] as $kw) {
            try {
                $refreshTarget = $selection['mode'] === 'refresh'
                    ? $this->findRefreshTarget($userId, $kw->keyword)
                    : null;

                if ($refreshTarget && !$config->auto_publish) {
                    $details = "Skipped refresh for '{$kw->keyword}' because draft revisions are not supported yet. Enable auto-publish or add new keywords to create draft content safely.";
                    $contentMessages[] = $details;
                    $contentSkips++;
                    $this->log($userId, 'daily', 'generate_blog', 'skipped', $details, [
                        'keyword' => $kw->keyword,
                        'blog_id' => $refreshTarget->id,
                    ]);
                    continue;
                }

                // A refresh keeps the existing article's angle; a new post follows its brief.
                $brief  = $selection['mode'] === 'create' && method_exists($kw, 'brief') ? $kw->brief() : [];
                $result = $this->contentService->generateArticle($kw->keyword, [], $config->content_tone, $brief);

                // The generator falls back to canned text when every AI call
                // fails. That text was published as real articles for months:
                // 48 of 96 live posts were one template with the keyword swapped
                // in. A failed generation now publishes nothing.
                if (! empty($result['used_fallback'])) {
                    $details = "AI generation failed for '{$kw->keyword}'; nothing published (fallback text is never published).";
                    Log::warning('[SeoAutopilot] ' . $details);
                    $contentMessages[] = $details;
                    $contentSkips++;
                    $this->log($userId, 'daily', 'generate_blog', 'skipped', $details, ['keyword' => $kw->keyword]);
                    continue;
                }

                  // Never let a refresh replace a good article with a worse one.
                  //
                  // On 2026-09-11 this rewrote a 1,892-word post down to 404
                  // words and published it, because the run coincided with a
                  // Groq rate-limit and the generator returned a truncated
                  // draft. persistGeneratedBlog() overwrites the target
                  // unconditionally, so a degraded generation silently destroys
                  // content that took a previous run to produce — and it is
                  // logged as "generate_blog success".
                  //
                  // A refresh is only an improvement if it is at least roughly
                  // as substantial as what it replaces. Otherwise keep what we
                  // have: the existing article is live, indexed, and known good.
                  if ($refreshTarget && $config->auto_publish) {
                      $existingWords = (int) ($refreshTarget->word_count ?: 0);
                      $newWords      = (int) ($result['word_count'] ?? 0);
                      $floor         = (int) max(600, round($existingWords * 0.7));

                      if ($existingWords > 0 && $newWords < $floor) {
                          $details = sprintf(
                              "Refresh REJECTED for '%s': new draft is %d words against an existing %d "
                              . '(floor %d). Keeping the existing article.',
                              $kw->keyword, $newWords, $existingWords, $floor,
                          );
                          $contentMessages[] = $details;
                          $contentSkips++;
                          $this->log($userId, 'daily', 'generate_blog', 'skipped', $details, [
                              'keyword'        => $kw->keyword,
                              'blog_id'        => $refreshTarget->id,
                              'mode'           => 'refresh',
                              'existing_words' => $existingWords,
                              'new_words'      => $newWords,
                          ]);
                          continue;
                      }
                  }


                $blog = $this->persistGeneratedBlog(
                    $result,
                    $userId,
                    $config,
                    $refreshTarget && $config->auto_publish ? $refreshTarget : null
                );

                if ($refreshTarget && $config->auto_publish) {
                    $blogsRefreshed++;
                    $details = "Refreshed existing URL '{$blog->slug}' for keyword '{$kw->keyword}' ({$result['word_count']} words, {$result['reading_time']} min read).";
                    $summary[] = "Blog refreshed: {$result['title']}";
                    $this->log($userId, 'daily', 'generate_blog', 'success', $details, [
                        'blog_id' => $blog->id,
                        'keyword' => $kw->keyword,
                        'mode' => 'refresh',
                        'status' => $blog->status,
                    ]);
                } else {
                    $blogsCreated++;
                    $details = "Created new blog '{$result['title']}' for keyword '{$kw->keyword}' ({$result['word_count']} words, {$result['reading_time']} min read).";
                    $summary[] = "Blog created: {$result['title']}";
                    $this->log($userId, 'daily', 'generate_blog', 'success', $details, [
                        'blog_id' => $blog->id,
                        'keyword' => $kw->keyword,
                        'mode' => 'create',
                        'status' => $blog->status,
                    ]);
                }

                $contentMessages[] = $details;
            } catch (\Throwable $e) {
                $contentFailures++;
                $details = "Blog generation failed for keyword '{$kw->keyword}': " . $e->getMessage();
                $contentMessages[] = $details;
                Log::error("[SeoAutopilot] {$details}");
                $this->log($userId, 'daily', 'generate_blog', 'failed', $details, ['keyword' => $kw->keyword]);
            }
        }

        $contentStatus = match (true) {
            ($blogsCreated + $blogsRefreshed) > 0 => 'success',
            $contentFailures > 0 => 'failed',
            default => 'skipped',
        };

        $steps[] = $this->makeStep(
            'content_generation',
            'Content generation',
            $contentStatus,
            implode(' ', $contentMessages) ?: 'No content action was taken.'
        );

        $steps[] = $this->runDailyOnPageCheck($userId);
        $steps[] = $this->runDailyAlertCheck($userId);

        $result = [
            'phase' => 'daily',
            'blogs_created' => $blogsCreated,
            'blogs_refreshed' => $blogsRefreshed,
            'summary' => !empty($summary) ? $summary : ['No blog content was created or refreshed.'],
            'steps' => $steps,
            'ran_at' => now()->toIso8601String(),
        ];

        $config->update([
            'last_daily_run_at' => now(),
            'last_run_result' => $result,
        ]);

        Log::info("[SeoAutopilot] Daily pipeline complete for user #{$userId}: {$blogsCreated} created, {$blogsRefreshed} refreshed.");

        return array_merge(['success' => true], $result);
    }

    // =============================================
    // WEEKLY PIPELINE (run every Monday at 07:00)
    // =============================================

    public function runWeeklyPipeline(int $userId): array
    {
        $config = SeoAutopilotConfig::firstOrCreate(
            ['user_id' => $userId],
            ['enabled' => false, 'blogs_per_day' => 1, 'auto_publish' => true, 'content_tone' => 'professional']
        );

        if ($config->last_weekly_run_at && $config->last_weekly_run_at->diffInDays(now()) < 5) {
            $details = 'Already ran within the last 5 days.';
            $this->log($userId, 'weekly', 'pipeline_check', 'skipped', $details);

            return [
                'success' => true,
                'phase' => 'weekly',
                'summary' => ['Pipeline skipped.'],
                'steps' => [
                    $this->makeStep('pipeline_check', 'Run window', 'skipped', $details),
                ],
                'ran_at' => now()->toIso8601String(),
                'skipped' => true,
            ];
        }

        $steps = [
            $this->weeklyKeywordResearch($userId, $config),
            $this->weeklyAuditCheck($userId),
            $this->weeklyOffpageStrategy($userId, $config),
            $this->weeklyGrowthRoadmap($userId),
        ];

        $result = [
            'phase' => 'weekly',
            'summary' => collect($steps)->pluck('details')->filter()->values()->all(),
            'steps' => $steps,
            'ran_at' => now()->toIso8601String(),
        ];

        $config->update([
            'last_weekly_run_at' => now(),
            'last_run_result' => $result,
        ]);

        Log::info("[SeoAutopilot] Weekly pipeline complete for user #{$userId}.");

        return array_merge(['success' => true], $result);
    }

    // =============================================
    // WEEKLY HELPERS
    // =============================================

    private function weeklyKeywordResearch(int $userId, SeoAutopilotConfig $config): array
    {
        $service = $this->resolveAutopilotTopic($userId, $config->seed_keyword);

        $prompt = <<<PROMPT
Research high-value SEO keywords for a digital marketing agency in India offering: {$service}.
Find 20 keywords across: informational, commercial, local, and long-tail categories.
Focus on keywords with real ranking opportunity (difficulty < 60, volume > 200).

Return ONLY valid JSON:
{"keywords":[{"keyword":"...","volume":500,"difficulty":35,"intent":"commercial"}]}
PROMPT;

        try {
            $response = $this->ai->chat($prompt, self::SEO_AGENT_SYSTEM, [], 2000);
            preg_match('/\{[\s\S]*\}/m', $response, $matches);
            $data = !empty($matches[0]) ? json_decode($matches[0], true) : null;
            $keywords = $data['keywords'] ?? [];

            $added = 0;
            foreach (array_slice($keywords, 0, 20) as $kw) {
                if (empty($kw['keyword'])) {
                    continue;
                }

                $created = Keyword::firstOrCreate(
                    ['user_id' => $userId, 'keyword' => strtolower(trim($kw['keyword']))],
                    [
                        'search_volume' => $kw['volume'] ?? null,
                        'difficulty' => $kw['difficulty'] ?? null,
                        'status' => 'tracking',
                    ]
                );

                if ($created->wasRecentlyCreated) {
                    $added++;
                }
            }

            $details = "Market keyword research complete around '{$service}'. Added {$added} new keyword(s) to tracking.";
            $this->log($userId, 'weekly', 'keyword_research', 'success', $details);

            return $this->makeStep('keyword_research', 'Market keyword research', 'success', $details);
        } catch (\Throwable $e) {
            $details = 'Keyword research failed: ' . $e->getMessage();
            $this->log($userId, 'weekly', 'keyword_research', 'failed', $details);

            return $this->makeStep('keyword_research', 'Market keyword research', 'failed', $details);
        }
    }

    private function weeklyAuditCheck(int $userId): array
    {
        try {
            $audit = ($this->telemetry ?? app(SeoTelemetryService::class))->getAuditSnapshotForUser($userId);
            $issueCount  = count($audit['issues'] ?? []);
            $techScore   = $audit['technical_score'] ?? 'n/a';
            $mobileScore = $audit['mobile_score'] ?? 'n/a';
            $details = "Audit summary: technical score {$techScore}, mobile score {$mobileScore}, {$issueCount} issue(s) currently flagged.";
            $this->log($userId, 'weekly', 'technical_audit', 'success', $details);

            return $this->makeStep('technical_audit', 'Technical audit summary', 'success', $details);
        } catch (\Throwable $e) {
            $details = 'Audit check failed: ' . $e->getMessage();
            $this->log($userId, 'weekly', 'technical_audit', 'failed', $details);

            return $this->makeStep('technical_audit', 'Technical audit summary', 'failed', $details);
        }
    }

    private function weeklyOffpageStrategy(int $userId, SeoAutopilotConfig $config): array
    {
        $keyword = $this->resolveAutopilotTopic($userId, $config->seed_keyword);

        $prompt = <<<PROMPT
Create a weekly off-page SEO action plan for a digital marketing agency targeting "{$keyword}".
Include: 5 link-building opportunities, 3 guest post targets, 2 PR/outreach ideas, citation sources.
Keep it concise, actionable, India-focused.
Return as plain text (no JSON needed).
PROMPT;

        try {
            $strategy = $this->ai->chat($prompt, self::SEO_AGENT_SYSTEM, [], 1500);
            $details = 'Off-page strategy generated. ' . Str::limit($strategy, 200);
            $this->log($userId, 'weekly', 'offpage_strategy', 'success', $details, [
                'strategy_preview' => Str::limit($strategy, 500),
            ]);

            return $this->makeStep('offpage_strategy', 'Off-page strategy', 'success', $details);
        } catch (\Throwable $e) {
            $details = 'Off-page strategy failed: ' . $e->getMessage();
            $this->log($userId, 'weekly', 'offpage_strategy', 'failed', $details);

            return $this->makeStep('offpage_strategy', 'Off-page strategy', 'failed', $details);
        }
    }

    private function weeklyGrowthRoadmap(int $userId): array
    {
        $kwCount = Keyword::where('user_id', $userId)->count();
        $blogCount = Blog::where('author_id', $userId)->where('status', 'published')->count();

        $prompt = <<<PROMPT
Generate a concise 30-day SEO growth roadmap for a digital marketing agency.
Current stats: {$kwCount} keywords tracked, {$blogCount} published blogs.
Include: top 3 priorities for this week, content milestones, link-building targets.
PROMPT;

        try {
            $roadmap = $this->ai->chat($prompt, self::SEO_AGENT_SYSTEM, [], 1000);
            $details = 'Growth roadmap updated. ' . Str::limit($roadmap, 200);
            $this->log($userId, 'weekly', 'growth_roadmap', 'success', $details);

            return $this->makeStep('growth_roadmap', 'Growth roadmap', 'success', $details);
        } catch (\Throwable $e) {
            $details = 'Roadmap update failed: ' . $e->getMessage();
            $this->log($userId, 'weekly', 'growth_roadmap', 'failed', $details);

            return $this->makeStep('growth_roadmap', 'Growth roadmap', 'failed', $details);
        }
    }

    // =============================================
    // DAILY HELPERS
    // =============================================

    /**
     * A keyword discovered by research rather than taken from the static table.
     *
     * The static list is what produced 27 posts chasing one query. Research asks
     * what the competition is actually publishing, what's trending, and which of
     * those we don't cover — then expands the winner with Google Autocomplete and
     * targets the most specific commercial variant, because "best X services in
     * india" is winnable where the bare head term is not.
     *
     * Fails soft: any problem returns null and the caller falls back to the
     * existing keyword table, so a flaky feed can never cost us the day's post.
     */
    private function researchDrivenKeyword(int $userId): ?Keyword
    {
        try {
            $best = app(TopicResearchService::class)->bestOpportunity();
            if (! $best) return null;

            $topic = $best['phrase'];

            // Prefer a specific commercial variant of the researched topic.
            $expanded = app(KeywordExpansionService::class)->expand($topic, false);
            $candidates = array_merge($expanded['commercial'] ?? [], $expanded['long_tail'] ?? []);

            $chosen = $topic;
            foreach ($candidates as $c) {
                if (str_word_count($c) >= 3 && str_word_count($c) <= 8) {
                    $chosen = $c;
                    break;
                }
            }

            // Never resurrect something we already cover, even via a variant.
            $existing = Blog::where('author_id', $userId)
                ->whereNotNull('target_keyword')
                ->pluck('target_keyword');
            foreach ($existing as $k) {
                if (KeywordSimilarity::score($chosen, (string) $k) >= KeywordSimilarity::THRESHOLD) {
                    Log::info("[SeoAutopilot] Research topic '{$chosen}' already covered — falling back.");
                    return null;
                }
            }

            $keyword = Keyword::firstOrCreate(
                ['user_id' => $userId, 'keyword' => $chosen],
                ['status' => 'tracking'],
            );

            Log::info("[SeoAutopilot] Research-driven topic '{$chosen}' (from '{$topic}'; competitors: "
                . implode(', ', $best['competitors']) . ').');

            return $keyword;
        } catch (\Throwable $e) {
            Log::warning('[SeoAutopilot] Topic research skipped: ' . $e->getMessage());
            return null;
        }
    }

    private function selectKeywordsForDailyRun(int $userId, Collection $allKeywords, int $limit): array
    {
        // Reject anything that merely rephrases a topic we've already covered.
        $eligible = app(KeywordPoolService::class)->eligible($userId, $allKeywords);

        // The content calendar (seo:load-calendar) comes first: those topics
        // were chosen for readers close to hiring, which is what brings leads.
        // Competitor-research topics were winning every day and skewed the
        // blog towards news and definitions.
        $calendar = $eligible->filter(fn ($k) => $k->calendar_rank !== null)->take($limit)->values();
        if ($calendar->isNotEmpty()) {
            return [
                'mode'     => 'create',
                'keywords' => $calendar,
                'details'  => 'Content calendar: ' . $calendar->map(fn ($k) => "#{$k->calendar_rank} {$k->intent} '{$k->keyword}'")->implode(', ') . '.',
            ];
        }

        // Then research — a corroborated, uncovered gap beats the static table.
        if ($researched = $this->researchDrivenKeyword($userId)) {
            return [
                'mode'     => 'create',
                'keywords' => collect([$researched])->take($limit),
                'details'  => "Research-driven topic '{$researched->keyword}' — competitor-corroborated gap not covered by existing posts.",
            ];
        }

        $newKeywords = $eligible->take($limit)->values();

        // Say so BEFORE the pool is empty. It ran dry once already and the
        // autopilot spent weeks rewriting old posts without anyone noticing.
        // KEYWORD_POOL_LOW wakes seo_content_gap to refill it from real queries.
        $remaining = $eligible->count() - $newKeywords->count();
        if ($remaining < KeywordPoolService::LOW_WATER) {
            try {
                EventBus::emit('KEYWORD_POOL_LOW', [
                    'user_id'  => $userId,
                    'eligible' => $remaining,
                ], null, 'warning', 'seo_autopilot');
            } catch (\Throwable $e) {
                Log::warning('[SeoAutopilot] KEYWORD_POOL_LOW emit failed: ' . $e->getMessage());
            }
        }

        if ($newKeywords->isNotEmpty()) {
            return [
                'mode' => 'create',
                'keywords' => $newKeywords,
                'details' => "Selected {$newKeywords->count()} keyword(s) with no existing blog coverage.",
            ];
        }

        $refreshKeywords = $allKeywords->take($limit)->values();

        return [
            'mode' => 'refresh',
            'keywords' => $refreshKeywords,
            // Say what actually happened. This used to read "All tracked
            // keywords already map to existing content", which was false:
            // 14 of 135 had no post at all and seo_content_gap was reporting
            // exactly those 14 as gaps. They were rejected by the similarity
            // guard, not covered — and the wrong wording is why the autopilot
            // producing 0 new posts for weeks read as normal.
            'details' => sprintf(
                '%d tracked keyword(s) were all rejected as too similar to existing posts '
                . '(cannibalisation guard). Refreshing the oldest matching URLs instead. '
                . 'This is NOT "everything is covered" — add genuinely distinct keywords to get new posts.',
                $allKeywords->count(),
            ),
        ];
    }

    private function findRefreshTarget(int $userId, string $keyword): ?Blog
    {
        $candidates = Blog::where('author_id', $userId)
            ->whereIn('status', ['published', 'scheduled', 'ai_review', 'draft'])
            ->whereNotNull('target_keyword')
            ->orderByRaw('COALESCE(published_at, created_at) asc')
            ->get();

        // Exact match wins; otherwise fall back to the closest topical match so
        // a rephrased keyword refreshes the post that already owns the topic
        // instead of silently creating yet another near-duplicate.
        $needle = strtolower(trim($keyword));
        $exact = $candidates->first(fn ($b) => strtolower(trim((string) $b->target_keyword)) === $needle);
        if ($exact) return $exact;

        $best = null;
        $bestScore = 0.0;
        foreach ($candidates as $blog) {
            $score = KeywordSimilarity::score($needle, (string) $blog->target_keyword);
            if ($score > $bestScore) {
                $bestScore = $score;
                $best = $blog;
            }
        }

        return $bestScore >= 0.6 ? $best : null;
    }

    /**
     * Publish an article prepared outside the daily run (blog:import-article)
     * through the same pipeline: dedup guard, images, internal links, IndexNow.
     */
    public function publishPrepared(array $result, int $userId): Blog
    {
        $config = SeoAutopilotConfig::where('user_id', $userId)->first() ?? new SeoAutopilotConfig(['user_id' => $userId]);
        $config->auto_publish = true; // an imported article is finished; not saved

        return $this->persistGeneratedBlog($result, $userId, $config);
    }

    private function persistGeneratedBlog(
        array $result,
        int $userId,
        SeoAutopilotConfig $config,
        ?Blog $existingBlog = null
    ): Blog {
        // Hard dedup guard: if a blog with this exact keyword already exists (another
        // concurrent process may have created it after our keyword-selection query ran),
        // return that blog instead of creating a duplicate.
        if (!$existingBlog) {
            $dedup = Blog::where('author_id', $userId)
                ->whereIn('status', ['published', 'ai_review', 'scheduled', 'draft'])
                ->where(function ($q) use ($result) {
                    $q->whereRaw('LOWER(target_keyword) = ?', [strtolower(trim($result['target_keyword']))])
                      ->orWhereRaw('LOWER(title) = ?', [strtolower(trim($result['title']))]);
                })
                ->first();

            if ($dedup) {
                Log::info("[SeoAutopilot] Dedup guard: blog already exists for '{$result['target_keyword']}' (id={$dedup->id}), skipping create.");
                return $dedup;
            }
        }

        $payload = [
            'title' => $result['title'],
            'excerpt' => Str::limit(strip_tags($result['content']), 220),
            'content' => $result['content'],
            'target_keyword' => $result['target_keyword'],
            'seo_title' => HumanToneContentService::truncateSeoTitle((string) ($result['meta_title'] ?? '')),
            'seo_description' => mb_substr((string) ($result['meta_description'] ?? ''), 0, 155),
            'schema_markup' => $result['schema_markup'] ?? [],
            'tags' => $result['tags'] ?? [],
            'reading_time' => $result['reading_time'],
            'word_count' => $result['word_count'],
            'ai_generated' => true,
            'ai_tone_score' => $result['ai_tone_score'] ?? 0,
            'status' => $existingBlog
                ? 'published'
                : ($config->auto_publish ? 'published' : 'ai_review'),
            'published_at' => $config->auto_publish
                ? now()
                : $existingBlog?->published_at,
            'author_id' => $userId,
        ];

        if ($existingBlog) {
            $existingBlog->fill($payload);
            $existingBlog->save();
            $blog = $existingBlog->refresh();
        } else {
            $blog = Blog::create([
                'slug' => Str::slug($result['title']) . '-' . Str::random(4),
                ...$payload,
            ]);
        }

        // Auto-generate featured image if missing — failure is non-fatal
        if (empty($blog->featured_image)) {
            try {
                $imageUrl = $this->imageService->generateForBlog(
                    $blog->title,
                    $blog->target_keyword ?? '',
                    Str::limit(strip_tags($blog->content ?? ''), 200)
                );
                if ($imageUrl) {
                    $blog->update(['featured_image' => $imageUrl]);
                    $blog = $blog->fresh();
                }
            } catch (\Throwable $e) {
                Log::warning("[SeoAutopilot] Image generation skipped for '{$blog->title}': " . $e->getMessage());
            }
        }

        // Break up the wall of text with credited section images — non-fatal.
        try {
            $sec = app(BlogSectionImageService::class)->addToPost($blog);
            if (! empty($sec['added'])) {
                $blog->content = $sec['content'];
                $blog->saveQuietly();
                Log::info("[SeoAutopilot] Added " . count($sec['added']) . " section image(s) to '{$blog->slug}'.");
            }
        } catch (\Throwable $e) {
            Log::warning("[SeoAutopilot] Section images skipped for '{$blog->slug}': " . $e->getMessage());
        }

        // Weave the post into the internal link mesh — failure is non-fatal.
        // Forward: link out to related posts + the service/tool page its topic
        // implies. Backward: update a few older related posts to link to this
        // one, so new content isn't an orphan at the bottom of the link graph.
        try {
            $linker = app(InternalLinkService::class);
            $result = $linker->linkify($blog);
            $blog->content = $result['content'];
            // Related-reading block: guarantees the post joins its topic
            // cluster even when no inline anchor happens to match.
            $rel = $linker->appendRelatedSection($blog);
            $count = count($result['added']) + count($rel['added']);
            if ($count > 0) {
                $blog->content = $rel['content'] ?: $result['content'];
                $blog->saveQuietly();
                Log::info("[SeoAutopilot] Added {$count} internal links to '{$blog->slug}'.");
            }
            if ($blog->status === 'published') {
                $back = $linker->addBacklinks($blog);
                if ($back) {
                    Log::info("[SeoAutopilot] Added backlinks from " . count($back) . " older posts to '{$blog->slug}'.");
                }
            }
            $blog = $blog->fresh();
        } catch (\Throwable $e) {
            Log::warning("[SeoAutopilot] Internal linking skipped for '{$blog->slug}': " . $e->getMessage());
        }

        // Ping search engines for fast indexing — failure is non-fatal
        if ($blog->status === 'published' && $blog->slug) {
            $this->pingSearchEngines($blog->slug);
        }

        return $blog;
    }

    private function pingSearchEngines(string $slug): void
    {
        $siteUrl  = config('services.frontend.url', 'https://techgeekstudio.com');
        $pageUrl  = rtrim($siteUrl, '/') . '/blog/' . $slug . '/';
        $sitemapUrl = rtrim($siteUrl, '/') . '/sitemap.xml';

        // IndexNow — instant notification to Bing, Yandex, others
        $indexNowKey = config('services.indexnow.key');
        if ($indexNowKey) {
            try {
                \Illuminate\Support\Facades\Http::timeout(10)
                    ->post('https://api.indexnow.org/indexnow', [
                        'host'    => parse_url($siteUrl, PHP_URL_HOST),
                        'key'     => $indexNowKey,
                        'keyLocation' => rtrim($siteUrl, '/') . '/' . $indexNowKey . '.txt',
                        'urlList' => [$pageUrl],
                    ]);
                Log::info("[SeoAutopilot] IndexNow pinged for {$pageUrl}");
            } catch (\Throwable $e) {
                Log::warning("[SeoAutopilot] IndexNow ping failed: " . $e->getMessage());
            }
        } else {
            Log::warning('[SeoAutopilot] INDEXNOW_KEY not set — published post was not submitted for indexing.');
        }

        // NOTE: the old Google/Bing "?ping?sitemap=" calls were removed. Google
        // retired that endpoint in 2023 (it now 404s) and Bing deprecated its
        // own in favour of IndexNow, so both were silently doing nothing.
        // Google discovery is handled by the sitemap + Search Console instead.
        unset($sitemapUrl);
    }

    private function runDailyOnPageCheck(int $userId): array
    {
        try {
            $recentBlogs = Blog::where('author_id', $userId)
                ->where('ai_generated', true)
                ->where('status', 'published')
                ->latest('published_at')
                ->take(5)
                ->get(['id', 'title', 'target_keyword', 'word_count', 'seo_title', 'seo_description']);

            $issues = 0;
            foreach ($recentBlogs as $blog) {
                if (!$blog->seo_title || strlen($blog->seo_title) < 10) {
                    $issues++;
                }
                if (!$blog->seo_description || strlen($blog->seo_description) < 50) {
                    $issues++;
                }
                if ($blog->word_count < 800) {
                    $issues++;
                }
            }

            $details = "Checked {$recentBlogs->count()} recent published blog(s) and found {$issues} lightweight on-page issue(s).";
            $this->log($userId, 'daily', 'on_page_check', 'success', $details);

            return $this->makeStep('on_page_check', 'On-page QA', 'success', $details);
        } catch (\Throwable $e) {
            $details = 'On-page check failed: ' . $e->getMessage();
            $this->log($userId, 'daily', 'on_page_check', 'failed', $details);

            return $this->makeStep('on_page_check', 'On-page QA', 'failed', $details);
        }
    }

    private function runDailyAlertCheck(int $userId): array
    {
        try {
            $sync = ($this->telemetry ?? app(SeoTelemetryService::class))->syncRankingsForUser($userId);
            $status = in_array($sync['status'] ?? 'failed', ['success', 'skipped'], true)
                ? $sync['status']
                : 'failed';
            $details = $sync['details'] ?? 'Ranking sync did not return any details.';
            $this->log($userId, 'daily', 'alert_check', $status, $details, [
                'provider' => $sync['provider'] ?? null,
                'checked_keywords' => $sync['checked_keywords'] ?? 0,
                'synced_keywords' => $sync['synced_keywords'] ?? 0,
                'open_alerts' => $sync['open_alerts'] ?? 0,
            ]);

            return $this->makeStep('alert_check', 'Ranking alert check', $status, $details);
        } catch (\Throwable $e) {
            $details = 'Alert check failed: ' . $e->getMessage();
            $this->log($userId, 'daily', 'alert_check', 'failed', $details);

            return $this->makeStep('alert_check', 'Ranking alert check', 'failed', $details);
        }
    }

    // =============================================
    // AUTO-SEED KEYWORDS
    // =============================================

    private function ensureKeywordsExist(int $userId, SeoAutopilotConfig $config): int
    {
        if (Keyword::where('user_id', $userId)->exists()) {
            return 0;
        }

        $seedTopic = $this->resolveAutopilotTopic($userId, $config->seed_keyword);
        $prompt = <<<PROMPT
Generate 10 high-value SEO keywords for a digital marketing agency in India targeting: "{$seedTopic}".
Focus on keywords with good ranking opportunity (difficulty < 55, volume > 300).

Return ONLY valid JSON:
{"keywords":[{"keyword":"...","volume":500,"difficulty":35}]}
PROMPT;

        try {
            $response = $this->ai->chat($prompt, self::SEO_AGENT_SYSTEM, [], 800);
            preg_match('/\{[\s\S]*\}/m', $response, $matches);
            $data = !empty($matches[0]) ? json_decode($matches[0], true) : null;
            $keywords = $data['keywords'] ?? [];
        } catch (\Throwable $e) {
            Log::warning("[SeoAutopilot] Keyword seeding AI failed, using defaults: " . $e->getMessage());
            $keywords = [
                ['keyword' => 'seo services india',           'volume' => 3600, 'difficulty' => 42],
                ['keyword' => 'digital marketing agency',     'volume' => 8100, 'difficulty' => 55],
                ['keyword' => 'web design company india',     'volume' => 4400, 'difficulty' => 48],
                ['keyword' => 'ppc management services',      'volume' => 1900, 'difficulty' => 38],
                ['keyword' => 'social media marketing india', 'volume' => 2400, 'difficulty' => 44],
                ['keyword' => 'content marketing services',   'volume' => 1600, 'difficulty' => 36],
                ['keyword' => 'local seo services india',     'volume' => 1200, 'difficulty' => 32],
                ['keyword' => 'ecommerce seo services',       'volume' => 1800, 'difficulty' => 40],
                ['keyword' => 'google ads management india',  'volume' => 1100, 'difficulty' => 35],
                ['keyword' => 'website development india',    'volume' => 5400, 'difficulty' => 50],
            ];
        }

        $seeded = 0;
        foreach (array_slice($keywords, 0, 10) as $kw) {
            if (empty($kw['keyword'])) {
                continue;
            }

            $created = Keyword::firstOrCreate(
                ['user_id' => $userId, 'keyword' => strtolower(trim($kw['keyword']))],
                [
                    'search_volume' => $kw['volume'] ?? null,
                    'difficulty' => $kw['difficulty'] ?? null,
                    'status' => 'tracking',
                ]
            );

            if ($created->wasRecentlyCreated) {
                $seeded++;
            }
        }

        return $seeded;
    }

    private function resolveAutopilotTopic(int $userId, ?string $seedKeyword = null): string
    {
        if (filled($seedKeyword)) {
            return trim((string) $seedKeyword);
        }

        $topKeyword = Keyword::where('user_id', $userId)
            ->orderByDesc('search_volume')
            ->value('keyword');

        return $topKeyword ?: 'digital marketing agency india';
    }

    // =============================================
    // LOG HELPERS
    // =============================================

    private function makeStep(string $action, string $label, string $status, string $details): array
    {
        return [
            'action' => $action,
            'label' => $label,
            'status' => $status,
            'details' => $details,
        ];
    }

    private function log(int $userId, string $phase, string $action, string $status, string $details, array $meta = []): void
    {
        try {
            SeoAutopilotLog::create([
                'user_id' => $userId,
                'phase' => $phase,
                'action' => $action,
                'status' => $status,
                'details' => $details,
                'meta' => !empty($meta) ? $meta : null,
            ]);
        } catch (\Throwable $e) {
            Log::warning("[SeoAutopilot] Could not write log entry: " . $e->getMessage());
        }
    }
}
