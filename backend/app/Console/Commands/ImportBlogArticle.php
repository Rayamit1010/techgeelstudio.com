<?php

namespace App\Console\Commands;

use App\Models\SeoAutopilotConfig;
use App\Services\HumanToneContentService;
use App\Services\SeoAutopilotService;
use Illuminate\Console\Command;

/**
 * Publish an article written outside the autopilot (by a person, or drafted
 * and checked elsewhere) through the same pipeline the autopilot uses:
 * FAQ block and schema, featured and section images, internal links,
 * and backlinks from older posts. Search notification is verified later.
 *
 * The file is JSON: keyword, title, meta_title, meta_description, tags[],
 * faqs[{question, answer}], content (markdown).
 */
class ImportBlogArticle extends Command
{
    protected $signature = 'blog:import-article {file : Path to the article JSON} {--userId= : Author (defaults to the autopilot user)} {--dry-run}';

    protected $description = 'Publish a prepared article through the autopilot publishing pipeline';

    public function handle(HumanToneContentService $content, SeoAutopilotService $autopilot): int
    {
        $path = $this->argument('file');
        if (! is_file($path)) {
            $this->error("No such file: {$path}");
            return self::FAILURE;
        }

        $article = json_decode((string) file_get_contents($path), true);
        foreach (['keyword', 'title', 'content'] as $field) {
            if (empty($article[$field]) || ! is_string($article[$field])) {
                $this->error("The article JSON needs a non-empty '{$field}'.");
                return self::FAILURE;
            }
        }

        $userId = (int) ($this->option('userId') ?: SeoAutopilotConfig::value('user_id'));
        if (! $userId) {
            $this->error('No author: pass --userId or configure the SEO autopilot.');
            return self::FAILURE;
        }

        $result = $content->prepareManualArticle($article);
        $this->info("{$result['title']} — {$result['word_count']} words, " . count($article['faqs'] ?? []) . ' FAQs.');

        if ($this->option('dry-run')) {
            $this->line('Dry run: nothing published.');
            return self::SUCCESS;
        }

        $blog = $autopilot->publishPrepared($result, $userId);
        $this->info("Article result #{$blog->id} ({$blog->status}) /blog/{$blog->slug}/ ({$blog->status}).");

        return self::SUCCESS;
    }
}
