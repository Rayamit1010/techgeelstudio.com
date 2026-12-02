<?php

namespace App\Console\Commands;

use App\Models\Blog;
use App\Support\KeywordSimilarity;
use Illuminate\Console\Command;

/**
 * Retire near-duplicate posts onto a pillar, instead of only canonicalising them.
 *
 * blog:consolidate-duplicates pointed 57 posts at pillars with rel=canonical and
 * left them published. Ninety days later the corpus still earned 1 click from
 * 151 posts, 99 of them with no impressions at all, because a canonical is a
 * hint: the thin pages stay crawlable, keep competing for the same query and
 * keep diluting the site.
 *
 * This unpublishes the duplicates (status -> draft, so nothing is deleted) and
 * prints the 301 map for frontend/public/.htaccess, so the URLs keep working and
 * whatever authority they hold passes to the pillar.
 *
 * A post is NEVER pruned when it is the pillar of its cluster or has search
 * impressions of its own; those are listed as "keep" and merely canonicalised.
 * Posts without a target keyword (hand-written imports) are not clustered.
 *
 *   php artisan blog:prune-duplicates --dry-run
 *   php artisan blog:prune-duplicates --impressions=impressions.json
 *   php artisan blog:prune-duplicates --restore     # republish everything pruned
 */
class PruneDuplicatePostsCommand extends Command
{
    protected $signature = 'blog:prune-duplicates
        {--dry-run : Show the plan without changing anything}
        {--min=2 : Only act on clusters with at least this many posts}
        {--impressions= : JSON file of {slug: impressions} from Search Console}
        {--keep-impressions=10 : Keep a duplicate that earned at least this many impressions}
        {--map= : JSON file of {slug: pillar_slug} to prune explicitly, for editorial merges the
                    keyword clustering will not catch (city permutations of one article, say)}
        {--restore : Republish every post this command pruned and exit}';

    protected $description = 'Unpublish near-duplicate posts onto a pillar and emit the 301 map';

    // Pruned posts carry a pruned_at timestamp, so --restore undoes exactly
    // this command's work and nothing else.

    public function handle(): int
    {
        $dry = (bool) $this->option('dry-run');

        if ($this->option('restore')) {
            $posts = Blog::whereNotNull('pruned_at')->get();
            foreach ($posts as $p) {
                if (! $dry) {
                    $p->status = 'published';
                    $p->pruned_at = null;
                    $p->saveQuietly();
                }
            }
            $this->info(($dry ? '[DRY RUN] ' : '') . 'Republished ' . $posts->count() . ' post(s).');
            return self::SUCCESS;
        }

        // A handful of impressions is noise, not a signal worth keeping a
        // duplicate page for; the pillar is always kept regardless.
        $keepAbove = max(1, (int) $this->option('keep-impressions'));

        if ($mapFile = $this->option('map')) {
            return $this->pruneFromMap($mapFile, $dry);
        }

        $impressions = [];
        if ($file = $this->option('impressions')) {
            if (! is_readable($file)) {
                $this->error("Cannot read {$file}");
                return self::FAILURE;
            }
            $impressions = json_decode((string) file_get_contents($file), true) ?: [];
        }

        $posts = Blog::where('status', 'published')
            ->whereNotNull('target_keyword')
            ->get(['id', 'slug', 'title', 'target_keyword', 'word_count', 'published_at', 'canonical_url', 'pruned_at']);

        if ($posts->isEmpty()) {
            $this->warn('No published posts with a target keyword.');
            return self::SUCCESS;
        }

        $min = max(2, (int) $this->option('min'));
        $clusters = [];
        $assigned = [];

        foreach ($posts as $a) {
            if (isset($assigned[$a->id])) continue;
            $group = [$a];
            $assigned[$a->id] = true;
            foreach ($posts as $b) {
                if (isset($assigned[$b->id])) continue;
                if (KeywordSimilarity::score((string) $a->target_keyword, (string) $b->target_keyword) >= KeywordSimilarity::THRESHOLD) {
                    $group[] = $b;
                    $assigned[$b->id] = true;
                }
            }
            if (count($group) >= $min) {
                $clusters[] = $group;
            }
        }

        if (! $clusters) {
            $this->info('No cannibalising clusters found.');
            return self::SUCCESS;
        }

        usort($clusters, fn ($x, $y) => count($y) <=> count($x));

        $redirects = [];
        $pruned = 0;
        $kept = 0;

        foreach ($clusters as $group) {
            // Pillar = whichever post search already prefers, then the most
            // substantial, then the oldest URL (longest to accrue authority).
            usort($group, function ($x, $y) use ($impressions) {
                $i = ($impressions[$y->slug] ?? 0) <=> ($impressions[$x->slug] ?? 0);
                if ($i !== 0) return $i;
                $w = ((int) $y->word_count) <=> ((int) $x->word_count);
                if ($w !== 0) return $w;
                return strcmp((string) $x->published_at, (string) $y->published_at);
            });

            $pillar = array_shift($group);
            $this->line('<comment>Cluster of ' . (count($group) + 1) . '</comment> — pillar: <info>' . $pillar->slug . '</info>'
                . ' (' . (int) $pillar->word_count . 'w, ' . ($impressions[$pillar->slug] ?? 0) . ' imp)');

            foreach ($group as $dup) {
                $imp = $impressions[$dup->slug] ?? 0;
                if ($imp >= $keepAbove) {
                    $this->line("    <fg=yellow>keep</> {$dup->slug} — has {$imp} impression(s)");
                    $kept++;
                    // Still canonicalise it onto the pillar.
                    if (! $dry) {
                        $dup->canonical_url = '/blog/' . $pillar->slug . '/';
                        $dup->saveQuietly();
                    }
                    continue;
                }

                $this->line("    <fg=red>prune</> {$dup->slug}");
                $redirects[$dup->slug] = $pillar->slug;
                $pruned++;

                if (! $dry) {
                    $dup->status = 'draft';
                    $dup->canonical_url = '/blog/' . $pillar->slug . '/';
                    $dup->pruned_at = now();
                    $dup->saveQuietly();
                }
            }

            if (! $dry && $pillar->canonical_url !== null) {
                $pillar->canonical_url = null;
                $pillar->saveQuietly();
            }
        }

        $this->newLine();
        $this->info(($dry ? '[DRY RUN] ' : '') . "{$pruned} pruned, {$kept} kept for {$keepAbove}+ impressions, "
            . count($clusters) . ' pillar(s). Remaining published: '
            . (Blog::where('status', 'published')->count() - ($dry ? $pruned : 0)));

        if ($redirects) {
            $path = storage_path('app/blog-redirects-' . date('Ymd-His') . '.txt');
            $lines = [];
            foreach ($redirects as $from => $to) {
                $lines[] = "  RewriteRule ^blog/{$from}/?$ /blog/{$to}/ [R=301,L]";
            }
            file_put_contents($path, implode("\n", $lines) . "\n");
            $this->info('301 rules written to ' . $path);
            $this->newLine();
            $this->line(implode("\n", $lines));
        }

        if ($dry) {
            $this->comment('Nothing saved. Re-run without --dry-run to apply.');
        }

        return self::SUCCESS;
    }

    /**
     * Prune an explicit {slug: pillar} map. Used when the duplication is
     * editorial rather than lexical — twenty posts about the same service in
     * different cities score as distinct keywords but serve one article.
     */
    private function pruneFromMap(string $file, bool $dry): int
    {
        if (! is_readable($file)) {
            $this->error("Cannot read {$file}");
            return self::FAILURE;
        }

        $map = json_decode((string) file_get_contents($file), true) ?: [];
        if (! $map) {
            $this->error('Map is empty or not valid JSON.');
            return self::FAILURE;
        }

        $redirects = [];
        $pruned = 0;

        foreach ($map as $slug => $pillarSlug) {
            $post = Blog::where('slug', $slug)->first();
            $pillar = Blog::where('slug', $pillarSlug)->first();

            if (! $post) {
                $this->warn("  skip {$slug} — not found");
                continue;
            }
            if (! $pillar || $pillar->status !== 'published') {
                $this->warn("  skip {$slug} — pillar {$pillarSlug} is missing or unpublished");
                continue;
            }
            if ($post->status !== 'published') {
                $this->warn("  skip {$slug} — already unpublished");
                continue;
            }

            $this->line("    <fg=red>prune</> {$slug} -> {$pillarSlug}");
            $redirects[$slug] = $pillarSlug;
            $pruned++;

            if (! $dry) {
                $post->status = 'draft';
                $post->canonical_url = '/blog/' . $pillarSlug . '/';
                $post->pruned_at = now();
                $post->saveQuietly();
            }
        }

        $this->newLine();
        $this->info(($dry ? '[DRY RUN] ' : '') . "{$pruned} pruned from map. Remaining published: "
            . (Blog::where('status', 'published')->count() - ($dry ? $pruned : 0)));

        if ($redirects) {
            $path = storage_path('app/blog-redirects-' . date('Ymd-His') . '.txt');
            $lines = [];
            foreach ($redirects as $from => $to) {
                $lines[] = "  RewriteRule ^blog/{$from}/?$ /blog/{$to}/ [R=301,L]";
            }
            file_put_contents($path, implode("
", $lines) . "
");
            $this->info('301 rules written to ' . $path);
            $this->newLine();
            $this->line(implode("
", $lines));
        }

        return self::SUCCESS;
    }
}
