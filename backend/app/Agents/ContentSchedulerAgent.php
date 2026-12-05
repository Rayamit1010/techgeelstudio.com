<?php

namespace App\Agents;

use App\Models\Blog;
use Illuminate\Support\Facades\Log;

/**
 * ContentSchedulerAgent
 *
 * Runs every 5 minutes — finds blog posts with status='scheduled'
 * whose scheduled_at has passed, publishes them, and queues them
 * for social-post generation by appending [needs_social_post] to notes.
 *
 * This is intentionally lightweight and fast — no AI calls, just DB work.
 */
class ContentSchedulerAgent extends BaseAgent
{
    protected function key(): string { return 'content_scheduler'; }

    protected function run(): AgentResult
    {
        $maxRun = (int) $this->cfg('max_per_run', 10);

        $posts = Blog::where('status', 'scheduled')
            ->where('scheduled_at', '<=', now())
            ->limit($maxRun)
            ->get();

        if ($posts->isEmpty()) {
            return AgentResult::skipped('no scheduled posts due');
        }

        $published = $skipped = 0;

        foreach ($posts as $post) {
            try {
                $post->update([
                    'status'       => 'published',
                    'published_at' => $post->scheduled_at ?? now(), // honour original schedule time
                ]);

                // Flag for SocialAutoPublishAgent to pick up
                $this->flagForSocialQueue($post);

                $this->info('Post published', [
                    'blog_id' => $post->id,
                    'slug'    => $post->slug,
                    'was_due' => $post->scheduled_at?->toDateTimeString(),
                ]);
                $published++;

            } catch (\Throwable $e) {
                $this->warning("Failed to publish post #{$post->id}: " . $e->getMessage());
                $skipped++;
            }
        }

        $summary = "Published {$published} scheduled post(s)" . ($skipped ? ", {$skipped} failed" : '');
        return $skipped === 0 && $published > 0
            ? AgentResult::success($summary, ['published' => $published, 'skipped' => $skipped])
            : AgentResult::failure($summary, ['skipped' => $skipped]);
    }

    /**
     * Append a flag so SocialAutoPublishAgent can find newly published posts
     * without an expensive full-table scan.
     */
    private function flagForSocialQueue(Blog $post): void
    {
        // Read fresh to avoid overwriting the status we just set
        $current = Blog::find($post->id);
        if (!$current) return;

        $meta = is_array($current->schema_markup) ? $current->schema_markup : [];
        if (!isset($meta['_needs_social'])) {
            $meta['_needs_social'] = true;
            $meta['_published_by_agent'] = now()->toDateTimeString();
            $current->update(['schema_markup' => $meta]);
        }
    }
}
