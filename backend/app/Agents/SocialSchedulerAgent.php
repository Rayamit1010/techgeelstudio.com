<?php

namespace App\Agents;

use App\Models\Blog;
use App\Services\AiProviderService;
use App\Services\SocialMediaAiService;
use Illuminate\Support\Facades\Log;

/**
 * SocialSchedulerAgent — AGENT-09
 *
 * Runs every 6 hours. Picks up approved social drafts stored in blog
 * schema_markup['_social_drafts'] and schedules/posts them.
 * Without platform API credentials it saves them as SocialPost records
 * (status = 'scheduled') for manual posting — a clean hand-off to the team.
 *
 * Config keys:
 *   platforms        — comma-separated (default: instagram,linkedin,twitter)
 *   posts_per_run    — max posts to process (default: 10)
 *   auto_generate    — also generate drafts for published blogs that have none (default: true)
 */
class SocialSchedulerAgent extends BaseAgent
{
    protected function key(): string { return 'social_scheduler'; }

    /**
     * Woken by events rather than polling for them.
     *
     * The event only says "there may be work"; run() decides what the work
     * is, exactly as the scheduled sweep does. See BaseAgent::wakesOnEvents().
     */
    protected function wakesOnEvents(): bool
    {
        return true;
    }

    protected function run(): AgentResult
    {
        $platforms    = explode(',', $this->cfg('platforms', 'instagram,linkedin,twitter'));
        $maxPerRun    = (int)  $this->cfg('posts_per_run', 10);
        $autoGenerate = (bool) $this->cfg('auto_generate', true);

        $ai          = app(AiProviderService::class);
        $processed   = $generated = $failed = 0;

        // 1. Process approved drafts from existing blog schema_markup['_social_drafts']
        $blogsWithDrafts = Blog::where('status', 'published')
            ->whereNotNull('schema_markup')
            ->whereRaw("JSON_EXTRACT(schema_markup, '$._social_drafts') IS NOT NULL")
            ->whereRaw("JSON_EXTRACT(schema_markup, '$._social_scheduled') IS NULL")
            ->limit($maxPerRun)
            ->get();

        foreach ($blogsWithDrafts as $blog) {
            try {
                $drafts    = $blog->schema_markup['_social_drafts'] ?? [];
                $approved  = array_filter($drafts, fn($d) => ($d['status'] ?? '') === 'approved');

                if (empty($approved)) continue;

                $this->scheduleSocialPosts($blog, $approved, $platforms);

                // Mark as scheduled in schema_markup
                $markup                      = $blog->schema_markup ?? [];
                $markup['_social_scheduled'] = now()->toIso8601String();
                $markup['_social_platforms'] = $platforms;
                $markup['_social_drafts'] = array_map(function (array $draft): array {
                    if (($draft['status'] ?? null) === 'approved') {
                        $draft['status'] = 'scheduled';
                        $draft['scheduled_at'] = now()->toIso8601String();
                    }
                    return $draft;
                }, array_values($markup['_social_drafts'] ?? []));
                $markup['_social_metadata'] = array_merge($markup['_social_metadata'] ?? [], [
                    'approval_status' => 'scheduled',
                    'scheduled_at' => now()->toIso8601String(),
                    'scheduled_by' => $this->key(),
                ]);
                $blog->update(['schema_markup' => $markup]);

                $this->info('Social posts scheduled', [
                    'blog_id'   => $blog->id,
                    'slug'      => $blog->slug,
                    'platforms' => $platforms,
                    'posts'     => count($approved),
                ]);
                $processed++;

            } catch (\Throwable $e) {
                $this->warning("Social scheduling failed for blog #{$blog->id}: " . $e->getMessage());
                $failed++;
            }
        }

        // 2. Auto-generate drafts for recently published blogs that have none
        if ($autoGenerate) {
            $blogsNeedingDrafts = Blog::where('status', 'published')
                ->where('published_at', '>=', now()->subDays(3))
                ->where(function ($q) {
                    $q->whereNull('schema_markup')
                      ->orWhereRaw("JSON_EXTRACT(schema_markup, '$._social_drafts') IS NULL");
                })
                ->limit(5)
                ->get();

            foreach ($blogsNeedingDrafts as $blog) {
                try {
                    $this->generateAndSaveDrafts($ai, $blog, $platforms);
                    $generated++;
                    $this->info('Social drafts auto-generated', ['blog_id' => $blog->id]);
                } catch (\Throwable $e) {
                    $this->warning("Draft generation failed for blog #{$blog->id}: " . $e->getMessage());
                }
            }
        }

        $summary = "Social — scheduled:{$processed} drafts_generated:{$generated} failed:{$failed}";
        return ($processed + $generated) > 0
            ? AgentResult::success($summary, compact('processed', 'generated', 'failed'))
            : AgentResult::skipped('no social posts to schedule');
    }

    private function generateAndSaveDrafts(AiProviderService $ai, Blog $blog, array $platforms): void
    {
        $title   = $blog->title;
        $excerpt = $blog->excerpt ?? '';
        $keyword = $blog->target_keyword ?? '';
        $url     = 'https://techgeekstudio.com/blog/' . $blog->slug;

        $drafts = [];
        foreach ($platforms as $platform) {
            $platformCtx = match ($platform) {
                'instagram' => "Instagram caption (150–220 chars, 5–8 relevant hashtags, hook first line, emoji-friendly)",
                'linkedin'  => "LinkedIn post (200–300 chars, professional tone, no hashtag overload, thought leadership angle)",
                'twitter'   => "Twitter/X post (under 240 chars, punchy hook, 2–3 hashtags max)",
                default     => "Social media post (100–200 chars, engaging, professional)",
            };

            $prompt = <<<PROMPT
Write a {$platformCtx} for this blog article:
Title: {$title}
Excerpt: {$excerpt}
Target keyword: {$keyword}
URL: {$url}

Requirements:
- Hook: start with a stat, question, or bold statement
- Reference the article naturally
- End with a CTA to read more (include the URL)
- Match the platform tone exactly
Output ONLY the post copy — no labels, no explanation.
PROMPT;

            $copy = $ai->generate($prompt, 'You are a social media copywriter who writes scroll-stopping content.', 300);

            $drafts[] = [
                'platform' => $platform,
                'copy'     => $copy,
                'url'      => $url,
                'status'   => 'pending', // awaiting human approval
                'created'  => now()->toIso8601String(),
            ];
        }

        $markup                    = $blog->schema_markup ?? [];
        $markup['_social_drafts']  = $drafts;
        $markup['_social_metadata'] = [
            'source_type' => 'blog',
            'source_id' => $blog->id,
            'source_url' => $url,
            'generated_by' => $this->key(),
            'approval_status' => 'draft',
            'generated_at' => now()->toIso8601String(),
        ];
        $blog->update(['schema_markup' => $markup]);
    }

    private function scheduleSocialPosts(Blog $blog, array $approvedDrafts, array $platforms): void
    {
        // Create SocialPost records (status=scheduled) for team to manually post
        // or connect to Buffer/Hootsuite API when credentials are available
        foreach ($approvedDrafts as $draft) {
            $platform = $draft['platform'] ?? 'instagram';
            $copy     = $draft['copy']     ?? '';

            try {
                $socialPost = \App\Models\SocialPost::create([
                    'platform'     => $platform,
                    'content'      => $copy,
                    'topic'        => $blog->title,
                    'status'       => 'scheduled',
                    'scheduled_at' => $this->getBestPostingTime($platform),
                    'likes'        => 0,
                    'comments'     => 0,
                    'shares'       => 0,
                    'clicks'       => 0,
                    'impressions'  => 0,
                    'extra'        => [
                        'blog_id'      => $blog->id,
                        'blog_slug'    => $blog->slug,
                        'ai_generated' => true,
                        'source'       => 'social_scheduler_agent',
                        'source_type'  => 'blog',
                        'source_id'    => $blog->id,
                        'source_url'   => 'https://techgeekstudio.com/blog/' . $blog->slug,
                        'approval_status' => 'approved',
                    ],
                ]);
                Log::info('[SocialScheduler] Post queued', ['id' => $socialPost->id, 'platform' => $platform]);
            } catch (\Throwable $e) {
                Log::warning('[SocialScheduler] Could not create SocialPost: ' . $e->getMessage());
            }
        }
    }

    private function getBestPostingTime(string $platform): \Carbon\Carbon
    {
        // Optimal posting times by platform (IST)
        return match ($platform) {
            'instagram' => now()->addDay()->setHour(9)->setMinute(0)->setSecond(0),   // 9 AM
            'linkedin'  => now()->addDay()->setHour(8)->setMinute(30)->setSecond(0),  // 8:30 AM
            'twitter'   => now()->addDay()->setHour(12)->setMinute(0)->setSecond(0),  // 12 PM
            'facebook'  => now()->addDay()->setHour(13)->setMinute(0)->setSecond(0),  // 1 PM
            default     => now()->addDay()->setHour(10)->setMinute(0)->setSecond(0),
        };
    }
}
