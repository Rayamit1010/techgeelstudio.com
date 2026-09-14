<?php

namespace App\Agents;

use App\Models\Blog;
use App\Services\EventBus;
use Illuminate\Support\Facades\Http;

/**
 * QA department manager.
 *
 * Checks that what the database believes is published is actually being served
 * — the gap where this site's worst failures have all lived.
 *
 * Every one of them looked fine from inside the application: nineteen posts
 * marked published were serving an empty SPA shell, three were serving 404
 * content under HTTP 200, and the sitemap listed all of them throughout. The
 * database was right and the live site was wrong, so nothing that queried the
 * database could see it.
 *
 * So this verifies from the outside, against a random sample rather than the
 * newest post: a check that only ever looks at the most recent item cannot
 * find rot in the other hundred and thirty.
 *
 * Read-only. It fails loudly and escalates; it never republishes or edits.
 */
class QaManagerAgent extends DepartmentManagerAgent
{
    protected function key(): string { return 'qa_manager'; }

    protected function department(): string { return 'qa'; }

    private const SITE = 'https://techgeekstudio.com';

    /** Sampled per run — enough to catch systemic rot without a full crawl. */
    private const SAMPLE = 8;

    private const RECHECK_AFTER_SECONDS = 10;

    /** Longest gap between publishing a post and the rebuild that renders it. */
    private const REBUILD_GRACE_HOURS = 6;

    /** What is wrong with the live post, or null when it serves correctly. */
    private function checkPost(string $slug): ?string
    {
        try {
            $res = Http::timeout(20)->withHeaders(['Cache-Control' => 'no-cache'])
                ->get(self::SITE . '/blog/' . $slug . '/');
        } catch (\Throwable $e) {
            return 'unreachable: ' . mb_substr($e->getMessage(), 0, 80);
        }

        if (! $res->successful()) {
            return 'HTTP ' . $res->status();
        }

        $html = $res->body();

        // The symptoms actually observed in production, in order of how badly
        // each misleads a crawler.
        return match (true) {
            str_contains($html, 'Loading Article')      => 'serving the empty SPA shell',
            str_contains($html, 'Page Not Found')       => 'soft 404 under HTTP 200',
            ! preg_match('/<h1[\s>]/i', $html)          => 'no H1',
            ! str_contains($html, 'rel="canonical"')    => 'no canonical',
            default                                     => null,
        };
    }

    protected function run(): AgentResult
    {
        // Posts published in the last few hours are not in the static build
        // yet: they serve the "Loading Article..." shell until the next
        // scheduled rebuild (07:30 UTC for the 06:00 UTC autopilot post).
        // Sampling one raised a false critical "post not serving" alert.
        $sample = Blog::where('status', 'published')
            ->where('published_at', '<=', now()->subHours(self::REBUILD_GRACE_HOURS))
            ->whereNotNull('slug')
            ->inRandomOrder()->limit(self::SAMPLE)
            ->get(['id', 'slug', 'title']);

        if ($sample->isEmpty()) {
            return AgentResult::skipped('no published posts to verify');
        }

        $failures = [];

        foreach ($sample as $post) {
            if ($problem = $this->checkPost($post->slug)) {
                $failures[] = ['slug' => $post->slug, 'problem' => $problem];
            }
        }

        // Confirm before raising anything. A single dropped connection
        // ("cURL error 56") raised a CRITICAL "published post not serving"
        // escalation on 2026-09-07 for a page that was fine. A real fault is
        // still there a few seconds later; a network blip is not.
        if ($failures) {
            sleep(self::RECHECK_AFTER_SECONDS);

            $failures = array_values(array_filter(
                $failures,
                fn ($f) => $this->checkPost($f['slug']) !== null,
            ));
        }

        foreach ($failures as $f) {
            $this->error("QA fail /blog/{$f['slug']}/ — {$f['problem']}");
        }

        foreach ($this->kpis() as $label => $value) {
            $this->info("KPI {$label}: {$value}");
        }

        if ($failures) {
            $this->raiseOnce($failures);
        }

        return AgentResult::success(
            $failures
                ? sprintf('%d of %d sampled posts FAILED verification', count($failures), $sample->count())
                : sprintf('All %d sampled posts serving correctly', $sample->count()),
            ['sampled' => $sample->count(), 'failures' => $failures],
        );
    }

    protected function kpis(): array
    {
        $published = Blog::where('status', 'published');

        return [
            'published posts'      => (clone $published)->count(),
            'in review'            => Blog::where('status', 'ai_review')->count(),
            'drafts'               => Blog::where('status', 'draft')->count(),
            'tasks completed (7d)' => $this->tasksCompleted(),
        ];
    }

    private function raiseOnce(array $failures): void
    {
        $marker = storage_path('app/qa-failure-alert');

        if (is_file($marker) && date('Y-m-d', filemtime($marker)) === now()->toDateString()) {
            return;
        }

        EventBus::emit('SEO_ISSUE_FOUND', [
            'check'    => 'published_posts_not_serving',
            'severity' => 'critical',
            'title'    => count($failures) . ' published post(s) are not serving correctly',
            'detail'   => implode('; ', array_map(fn ($f) => "/blog/{$f['slug']}/ {$f['problem']}", $failures)),
            'urls'     => array_map(fn ($f) => self::SITE . '/blog/' . $f['slug'] . '/', $failures),
        ], null, 'critical', $this->key());

        @touch($marker);
    }
}
