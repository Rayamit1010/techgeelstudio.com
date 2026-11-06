<?php

namespace App\Agents;

use App\Models\Blog;
use App\Services\AiProviderService;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * SocialAutoPublishAgent
 *
 * Runs daily — finds recently published blogs flagged with _needs_social,
 * generates platform-optimised social copy for each, logs the output, and
 * clears the flag.
 *
 * Platforms: LinkedIn caption · Twitter/X thread (3 tweets) · Instagram caption
 *
 * NOTE: This agent generates the copy and stores it in the blog's schema_markup
 * under the key _social_drafts. A human can then review and publish — or you can
 * wire a platform API here directly when credentials are available.
 */
class SocialAutoPublishAgent extends BaseAgent
{
    protected function key(): string { return 'social_auto_publish'; }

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
        $maxRun = (int) $this->cfg('max_per_run', 10);

        // Blogs flagged by ContentSchedulerAgent + any manually published in last 48h
        $posts = Blog::where('status', 'published')
            ->where(function ($q) {
                $q->whereJsonContains('schema_markup->_needs_social', true)
                  ->orWhere('published_at', '>=', now()->subHours(48));
            })
            ->limit($maxRun)
            ->get();

        // De-duplicate — skip posts that already have social drafts
        $posts = $posts->filter(function ($post) {
            $meta = is_array($post->schema_markup) ? $post->schema_markup : [];
            return empty($meta['_social_drafts']);
        });

        if ($posts->isEmpty()) {
            return AgentResult::skipped('no new posts need social copy');
        }

        $ai        = app(AiProviderService::class);
        $generated = $failed = 0;
        $failureReasons = [];
        $failedBlogIds = [];

        foreach ($posts as $post) {
            try {
                $drafts = $this->generateSocialDrafts($ai, $post);

                $meta = is_array($post->schema_markup) ? $post->schema_markup : [];
                $meta['_social_drafts']     = $drafts;
                $meta['_social_generated_at'] = now()->toDateTimeString();
                // Phase 1 visibility gate: every generated asset carries
                // provenance and an explicit approval state. Drafts must not
                // be mistaken for published social content.
                $meta['_social_metadata'] = [
                    'source_type'   => 'blog',
                    'source_id'     => $post->id,
                    'source_url'    => 'https://techgeekstudio.com/blog/' . $post->slug,
                    'generated_by'  => $this->key(),
                    'approval_status' => 'draft',
                    'generated_at'  => now()->toIso8601String(),
                ];
                unset($meta['_needs_social'], $meta['_published_by_agent']);

                $post->update(['schema_markup' => $meta]);

                $this->info('Social drafts generated', [
                    'blog_id'   => $post->id,
                    'slug'      => $post->slug,
                    'platforms' => array_keys($drafts),
                ]);
                $generated++;

            } catch (\Throwable $e) {
                // Summaries flow into task escalation and email alerts. Keep
                // provider response bodies/credentials out of those summaries,
                // while preserving enough information to triage the failure.
                $reason = $this->failureReason($e);
                $failureReasons[$reason] = ($failureReasons[$reason] ?? 0) + 1;
                $failedBlogIds[] = $post->id;
                $this->warning("Social copy failed #{$post->id}: " . $e->getMessage(), [
                    'blog_id' => $post->id,
                    'failure_reason' => $reason,
                    'exception' => get_class($e),
                ]);
                $failed++;
            }
        }

        $summary = "Generated social copy for {$generated} post(s)" . ($failed ? ", {$failed} failed" : '');
        $metrics = compact('generated', 'failed');

        if ($failed > 0) {
            ksort($failureReasons);
            $reasons = [];
            foreach ($failureReasons as $reason => $count) {
                $reasons[] = "{$reason}={$count}";
            }
            $summary .= '; failure reasons: ' . implode(', ', $reasons);

            // A partially successful sweep still has pending work. Returning
            // success here completed event tasks despite failed blogs; a retry
            // safely skips the drafts that were already stored above.
            return AgentResult::failure($summary, $metrics + [
                'failure_reasons' => $failureReasons,
                'failed_blog_ids' => $failedBlogIds,
            ]);
        }

        return AgentResult::success($summary, $metrics);
    }

    private function failureReason(\Throwable $error): string
    {
        if ($error instanceof \Illuminate\Database\QueryException) {
            return 'database_error';
        }

        if ($this->isAiProviderUnavailable($error)
            || str_contains(strtolower($error->getMessage()), 'no ai provider has an api key configured')) {
            return 'provider_unavailable';
        }

        return 'application_error';
    }

    private function generateSocialDrafts(AiProviderService $ai, Blog $post): array
    {
        $title   = $post->title;
        $excerpt = $post->excerpt ?? '';
        $keyword = $post->target_keyword ?? '';
        $url     = 'https://techgeekstudio.com/blog/' . $post->slug;

        $prompt = <<<PROMPT
You are a social media strategist for TechGeekStudio — an AI-powered digital marketing agency.

Blog post details:
- Title: {$title}
- Excerpt: {$excerpt}
- Target keyword: {$keyword}
- URL: {$url}

Generate social media copy for THREE platforms. Output STRICT JSON with these exact keys:
{
  "linkedin": "<150-200 word professional post with 3-5 relevant hashtags at the end>",
  "twitter": ["tweet 1 (max 240 chars, hook)", "tweet 2 (insight)", "tweet 3 (CTA with URL)"],
  "instagram": "<120-150 word engaging caption with 10-15 hashtags on a new line>"
}

Guidelines:
- LinkedIn: Professional, data-driven, starts with a bold insight or stat
- Twitter: Thread format, first tweet is scroll-stopping, last tweet has the link
- Instagram: Energetic, ends with a question to drive comments, hashtags include #TechGeekStudio #DigitalMarketing #AIMarketing and niche-specific tags
- All copy should feel human, not AI-generated
- Do NOT wrap in markdown fences, return pure JSON only
PROMPT;

        try {
            $result = $ai->chatJson($prompt, 'You are an expert social media content strategist.', 800, null, $raw);

            // Store one consistent, schedulable asset shape regardless of the
            // provider's platform-keyed JSON response. This prevents approval
            // and scheduling code from accidentally treating copy strings as
            // draft records.
            $drafts = [];
            foreach (['linkedin', 'twitter', 'instagram'] as $platform) {
                if (!array_key_exists($platform, $result)) {
                    continue;
                }

                $copy = $result[$platform];
                if (is_array($copy)) {
                    $copy = implode("\n\n", array_map('strval', $copy));
                }

                $drafts[] = [
                    'platform' => $platform,
                    'copy' => (string) $copy,
                    'url' => $url,
                    'status' => 'pending',
                    'created' => now()->toIso8601String(),
                ];
            }

            return $drafts ?: ['raw' => (string) json_encode($result)];
        } catch (\UnexpectedValueException) {
            // Still not JSON after a repair pass: keep the text for a human.
            return [[
                'platform' => 'linkedin',
                'copy' => (string) $raw,
                'url' => $url,
                'status' => 'pending',
                'created' => now()->toIso8601String(),
                'parse_warning' => true,
            ]];
        }
    }
}

