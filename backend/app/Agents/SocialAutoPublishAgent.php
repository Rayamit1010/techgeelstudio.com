<?php

namespace App\Agents;

use App\Models\Blog;
use App\Services\AiProviderService;
use Illuminate\Support\Facades\DB;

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

    protected function requiresRunLock(): bool
    {
        return true;
    }

    protected function run(): AgentResult
    {
        try {
            return $this->draftSweep();
        } catch (\Throwable $error) {
            // Selection/container failures happen before the per-blog handler.
            // Keep their provider bodies and SQL bindings out of shared alerts.
            $reason = $this->failureReason($error);
            return AgentResult::failure("Social copy sweep could not complete; failure reasons: {$reason}=1", [
                'generated' => 0, 'failed' => 1,
                'failure_reasons' => [$reason => 1],
                'failed_blog_ids' => [],
                'exception' => get_class($error),
            ]);
        }
    }

    private function draftSweep(): AgentResult
    {
        $maxRun = min(20, (int) $this->cfg('max_per_run', 10));
        if ($maxRun <= 0) {
            return AgentResult::skipped('social copy batch is disabled');
        }

        // Blogs flagged by ContentSchedulerAgent + any manually published in last 48h
        $posts = Blog::where('status', 'published')
            ->where(function ($q) {
                $q->whereJsonContains('schema_markup->_needs_social', true)
                  ->orWhere('published_at', '>=', now()->subHours(48));
            })
            ->orderBy('id')
            ->lazyById(100)
            ->filter(function ($post) {
                $meta = is_array($post->schema_markup) ? $post->schema_markup : [];
                return empty($meta['_social_drafts']);
            })
            ->take($maxRun)
            ->collect();

        if ($posts->isEmpty()) {
            return AgentResult::skipped('no new posts need social copy');
        }

        $ai = null;
        $generated = $failed = $superseded = 0;
        $providerUnavailable = false;
        $failureReasons = [];
        $failedBlogIds = [];

        foreach ($posts as $post) {
            try {
                // Persist retry eligibility before any provider call. A failed
                // manually published post must survive the 48-hour window.
                $post = DB::transaction(function () use ($post) {
                    $current = Blog::whereKey($post->id)->lockForUpdate()->first();
                    if (! $current || $current->status !== 'published'
                        || ! empty($current->schema_markup['_social_drafts'])) {
                        return null;
                    }
                    $meta = is_array($current->schema_markup) ? $current->schema_markup : [];
                    $meta['_needs_social'] = true;
                    $current->update(['schema_markup' => $meta]);
                    return $current;
                });
                if (! $post) {
                    $superseded++;
                    continue;
                }
                if ($providerUnavailable) {
                    throw new \RuntimeException('All AI providers unavailable for this sweep.');
                }
                $ai ??= app(AiProviderService::class);
                $drafts = $this->generateSocialDrafts($ai, $post);

                // Do not hold a database lock during network I/O. Re-read
                // under lock afterwards to preserve newer drafts and metadata.
                $stored = DB::transaction(function () use ($post, $drafts) {
                    $current = Blog::whereKey($post->id)->lockForUpdate()->first();
                    if (! $current || $current->status !== 'published'
                        || ! empty($current->schema_markup['_social_drafts'])) {
                        return false;
                    }
                    foreach (['title', 'slug', 'excerpt', 'target_keyword'] as $field) {
                        if ($current->{$field} !== $post->{$field}) {
                            throw new \RuntimeException('Social source changed during generation; retry required.');
                        }
                    }
                    $meta = is_array($current->schema_markup) ? $current->schema_markup : [];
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

                    $current->update(['schema_markup' => $meta]);
                    return true;
                });
                if (! $stored) {
                    $superseded++;
                    continue;
                }

                $this->info('Social drafts generated', [
                    'blog_id'   => $post->id,
                    'slug'      => $post->slug,
                    'platforms' => array_column($drafts, 'platform'),
                ]);
                $generated++;

            } catch (\Throwable $e) {
                // Summaries flow into task escalation and email alerts. Keep
                // provider response bodies/credentials out of those summaries,
                // while preserving enough information to triage the failure.
                $reason = $this->failureReason($e);
                $failureReasons[$reason] = ($failureReasons[$reason] ?? 0) + 1;
                $failedBlogIds[] = $post->id;
                $providerUnavailable = $providerUnavailable || $reason === 'provider_unavailable';
                $this->warning("Social copy failed #{$post->id}: {$reason}", [
                    'blog_id' => $post->id,
                    'failure_reason' => $reason,
                    'exception' => get_class($e),
                ]);
                $failed++;
            }
        }

        $summary = "Generated social copy for {$generated} post(s)" . ($failed ? ", {$failed} failed" : '');
        $metrics = compact('generated', 'failed', 'superseded');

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

        $result = $ai->chatJson($prompt, 'You are an expert social media content strategist.', 800);
        $drafts = [];
        foreach (['linkedin', 'twitter', 'instagram'] as $platform) {
            if (! array_key_exists($platform, $result)) {
                continue;
            }
            $copy = $result[$platform];
            if ($platform === 'twitter' && is_array($copy)) {
                if (! array_is_list($copy) || ! $copy
                    || count(array_filter($copy, fn ($part) => is_string($part) && trim($part) !== '')) !== count($copy)) {
                    throw new \UnexpectedValueException('Invalid social draft content.');
                }
                $copy = implode("\n\n", $copy);
            }
            if (! is_string($copy) || trim($copy) === '') {
                throw new \UnexpectedValueException('Invalid social draft content.');
            }
            $drafts[] = [
                'platform' => $platform,
                'copy' => trim($copy),
                'url' => $url,
                'status' => 'pending',
                'created' => now()->toIso8601String(),
            ];
        }
        if (! $drafts) {
            throw new \UnexpectedValueException('No usable social draft content.');
        }
        return $drafts;
    }
}
