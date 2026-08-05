<?php

namespace App\Console\Commands;

use App\Models\Blog;
use App\Services\BlogSectionImageService;
use Illuminate\Console\Command;

/**
 * Backfill contextual section images into published posts.
 *
 * Every article had one image (featured) and zero inline images — a 1,500-word
 * wall of text. Images come from Unsplash/Pexels with the photographer credited,
 * as their API terms require.
 *
 *   php artisan blog:section-images --dry-run --limit=3
 *   php artisan blog:section-images --limit=25
 */
class BlogSectionImagesCommand extends Command
{
    protected $signature = 'blog:section-images
        {--dry-run : Show what would be added without saving}
        {--limit=0 : Only process the first N posts needing images (0 = all)}
        {--max=2 : Images to add per post}';

    protected $description = 'Insert contextual, credited section images into published blog posts';

    public function handle(BlogSectionImageService $images): int
    {
        $dry   = (bool) $this->option('dry-run');
        $limit = (int) $this->option('limit');
        $max   = max(1, (int) $this->option('max'));

        $query = Blog::where('status', 'published')->orderBy('id');
        $posts = $query->get();

        // Skip anything already illustrated so re-runs are cheap and idempotent.
        $posts = $posts->filter(fn ($p) => ! str_contains((string) $p->content, '!['));
        if ($limit > 0) {
            $posts = $posts->take($limit);
        }

        if ($posts->isEmpty()) {
            $this->info('All published posts already have inline images.');
            return self::SUCCESS;
        }

        $this->info(($dry ? '[DRY RUN] ' : '') . "Processing {$posts->count()} post(s), up to {$max} image(s) each...");

        $totalImages = 0;
        $changed     = 0;

        foreach ($posts as $post) {
            $result = $images->addToPost($post, $max);
            if (empty($result['added'])) {
                $this->line("  <comment>skip</comment> {$post->slug} (no suitable section/image)");
                continue;
            }

            $changed++;
            $totalImages += count($result['added']);
            $this->line("  <info>{$post->slug}</info> (+" . count($result['added']) . ')');
            foreach ($result['added'] as $a) {
                $this->line("      [{$a['provider']}] under \"{$a['heading']}\"");
            }

            if (! $dry) {
                $post->content = $result['content'];
                $post->saveQuietly();   // an edit, not a republish
            }

            usleep(300000);   // be polite to the free image APIs
        }

        $this->newLine();
        $this->info(($dry ? '[DRY RUN] ' : '') . "{$totalImages} image(s) added across {$changed} post(s).");
        if ($dry) {
            $this->comment('Nothing saved. Re-run without --dry-run to apply.');
        }

        return self::SUCCESS;
    }
}
