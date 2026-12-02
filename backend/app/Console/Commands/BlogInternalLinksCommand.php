<?php

namespace App\Console\Commands;

use App\Models\Blog;
use App\Services\InternalLinkService;
use Illuminate\Console\Command;

/**
 * Backfill the internal link mesh across the existing blog corpus.
 *
 * Every published post was orphaned (zero internal links), so link equity had
 * nowhere to flow and nothing pointed at the service/tool pages. Run with
 * --dry-run first to see exactly what would change.
 *
 *   php artisan blog:internal-links --dry-run
 *   php artisan blog:internal-links --limit=10
 *   php artisan blog:internal-links
 */
class BlogInternalLinksCommand extends Command
{
    protected $signature = 'blog:internal-links
        {--dry-run : Show what would change without saving}
        {--limit=0 : Only process the first N posts (0 = all)}
        {--max=6 : Maximum links to add per post}
        {--related=3 : Append a "Related reading" block with N posts (0 to skip)}';

    protected $description = 'Add contextual internal links across published blog posts';

    public function handle(InternalLinkService $linker): int
    {
        $dry   = (bool) $this->option('dry-run');
        $limit = (int) $this->option('limit');
        $max   = max(1, (int) $this->option('max'));

        $query = Blog::where('status', 'published')->orderBy('id');
        if ($limit > 0) {
            $query->limit($limit);
        }
        $posts = $query->get();

        if ($posts->isEmpty()) {
            $this->warn('No published posts found.');
            return self::SUCCESS;
        }

        $this->info(($dry ? '[DRY RUN] ' : '') . "Processing {$posts->count()} published posts (max {$max} links each)...");

        $totalLinks = 0;
        $changed    = 0;

        $relatedCount = (int) $this->option('related');

        foreach ($posts as $post) {
            $result = $linker->linkify($post, $max);
            $added  = $result['added'];

            // Related-reading block builds the topic cluster. Run it on the
            // already-linkified content so both edits land in one save.
            if ($relatedCount > 0) {
                $post->content = $result['content'];
                $rel = $linker->appendRelatedSection($post, $relatedCount);
                if (! empty($rel['added'])) {
                    $result['content'] = $rel['content'];
                    $added = array_merge($added, $rel['added']);
                }
            }

            if (empty($added)) {
                continue;
            }

            $changed++;
            $totalLinks += count($added);

            $this->line("  <info>{$post->slug}</info> (+" . count($added) . ')');
            foreach ($added as $a) {
                $this->line("      {$a['type']}: \"{$a['anchor']}\" -> {$a['url']}");
            }

            if (! $dry) {
                $post->content = $result['content'];
                // saveQuietly: linking is an edit, not a republish — don't bump
                // published_at or trip model events/observers.
                $post->saveQuietly();
            }
        }

        $this->newLine();
        $this->info(($dry ? '[DRY RUN] ' : '') . "Done: {$totalLinks} links across {$changed} posts.");
        if ($dry) {
            $this->comment('Nothing was saved. Re-run without --dry-run to apply.');
        }

        return self::SUCCESS;
    }
}
