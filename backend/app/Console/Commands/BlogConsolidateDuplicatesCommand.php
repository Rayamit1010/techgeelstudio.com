<?php

namespace App\Console\Commands;

use App\Models\Blog;
use App\Support\KeywordSimilarity;
use Illuminate\Console\Command;

/**
 * Consolidate cannibalising posts onto a pillar article via rel=canonical.
 *
 * The corpus grew 13 clusters of near-duplicate posts (one of 27 all chasing
 * "mobile app development company india") because the autopilot's duplicate
 * check was an exact string match. Pages competing for one query split their
 * signals and none of them ranks.
 *
 * For each cluster this picks the strongest post as the pillar and points the
 * rest at it with canonical_url. Nothing is deleted or redirected — the posts
 * stay live and readable, Google just consolidates ranking signals onto the
 * pillar. Reversible: it is one nullable column.
 *
 *   php artisan blog:consolidate-duplicates --dry-run
 *   php artisan blog:consolidate-duplicates
 *   php artisan blog:consolidate-duplicates --reset   # clear all canonicals
 */
class BlogConsolidateDuplicatesCommand extends Command
{
    protected $signature = 'blog:consolidate-duplicates
        {--dry-run : Show the clusters and chosen pillars without saving}
        {--reset : Clear canonical_url on every post and exit}
        {--min=2 : Only act on clusters with at least this many posts}';

    protected $description = 'Point cannibalising near-duplicate posts at a pillar article via canonical_url';

    public function handle(): int
    {
        $dry = (bool) $this->option('dry-run');

        if ($this->option('reset')) {
            $n = Blog::whereNotNull('canonical_url')->count();
            if (! $dry) {
                Blog::whereNotNull('canonical_url')->update(['canonical_url' => null]);
            }
            $this->info(($dry ? '[DRY RUN] ' : '') . "Cleared canonical_url on {$n} post(s).");
            return self::SUCCESS;
        }

        $posts = Blog::where('status', 'published')
            ->whereNotNull('target_keyword')
            ->get(['id', 'slug', 'title', 'target_keyword', 'word_count', 'published_at', 'canonical_url']);

        if ($posts->isEmpty()) {
            $this->warn('No published posts with a target keyword.');
            return self::SUCCESS;
        }

        // Greedy clustering on topical similarity.
        $min       = max(2, (int) $this->option('min'));
        $clusters  = [];
        $assigned  = [];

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

        $this->info(($dry ? '[DRY RUN] ' : '') . 'Found ' . count($clusters) . ' cluster(s).');
        $this->newLine();

        $updated = 0;

        foreach ($clusters as $group) {
            // Pillar = the most substantial article; ties go to the oldest URL
            // because it has had longest to accrue authority.
            usort($group, function ($x, $y) {
                $w = ((int) $y->word_count) <=> ((int) $x->word_count);
                if ($w !== 0) return $w;
                return strcmp((string) $x->published_at, (string) $y->published_at);
            });

            $pillar    = $group[0];
            $canonical = '/blog/' . $pillar->slug . '/';

            $this->line('<comment>Cluster of ' . count($group) . '</comment> — pillar: <info>' . $pillar->slug . '</info> (' . (int) $pillar->word_count . ' words)');

            foreach (array_slice($group, 1) as $dup) {
                $this->line("    canonical -> {$dup->slug}");
                if (! $dry) {
                    $dup->canonical_url = $canonical;
                    $dup->saveQuietly();
                }
                $updated++;
            }

            // The pillar must self-canonicalise, in case a previous run pointed
            // it somewhere else.
            if (! $dry && $pillar->canonical_url !== null) {
                $pillar->canonical_url = null;
                $pillar->saveQuietly();
            }
        }

        $this->newLine();
        $this->info(($dry ? '[DRY RUN] ' : '') . "{$updated} post(s) canonicalised onto " . count($clusters) . ' pillar(s).');
        if ($dry) {
            $this->comment('Nothing saved. Re-run without --dry-run to apply.');
        }

        return self::SUCCESS;
    }
}
