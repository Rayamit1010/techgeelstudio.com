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

    protected function run(): AgentResult
    {
        $sample = Blog::where('status', 'published')
            ->whereNotNull('slug')
            ->inRandomOrder()->limit(self::SAMPLE)
            ->get(['id', 'slug', 'title']);

        if ($sample->isEmpty()) {
            return AgentResult::skipped('no published posts to verify');
        }

        $failures = [];

        foreach ($sample as $post) {
            $url = self::SITE . '/blog/' . $post->slug . '/';

            try {
                $res = Http::timeout(20)->withHeaders(['Cache-Control' => 'no-cache'])->get($url);
            } catch (\Throwable $e) {
                $failures[] = ['slug' => $post->slug, 'problem' => 'unreachable: ' . mb_substr($e->getMessage(), 0, 80)];
                continue;
            }

            if (! $res->successful()) {
                $failures[] = ['slug' => $post->slug, 'problem' => 'HTTP ' . $res->status()];
                continue;
            }

            $html = $res->body();

            // The three symptoms actually observed in production, in order of
            // how badly each misleads a crawler.
            if (str_contains($html, 'Loading Article')) {
                $failures[] = ['slug' => $post->slug, 'problem' => 'serving the empty SPA shell'];
            } elseif (str_contains($html, 'Page Not Found')) {
                $failures[] = ['slug' => $post->slug, 'problem' => 'soft 404 under HTTP 200'];
            } elseif (! preg_match('/<h1[\s>]/i', $html)) {
                $failures[] = ['slug' => $post->slug, 'problem' => 'no H1'];
            } elseif (! str_contains($html, 'rel="canonical"')) {
                $failures[] = ['slug' => $post->slug, 'problem' => 'no canonical'];
            }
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
            'in review'            => Blog::where('status', 'review')->count(),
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
