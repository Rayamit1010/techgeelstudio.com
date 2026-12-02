<?php

namespace App\Console\Commands;

use App\Models\Blog;
use Illuminate\Console\Command;

/**
 * Remove the autopilot's fallback template from the live blog.
 *
 * When every AI provider failed, HumanToneContentService returned a canned
 * article with the keyword swapped in, and the autopilot published it. That
 * produced two kinds of damage:
 *
 *  - Posts whose ENTIRE body is the template (48 of 96 in Sept 2026). They are
 *    the same text dozens of times, and they assert things nobody measured:
 *    "hundreds of Indian businesses", "3-5x faster", "conversion rates are 3x
 *    higher", a market price table that contradicts our published prices.
 *    These are unpublished (status -> draft, pruned_at set) and 301'd to the
 *    service page for their topic.
 *
 *  - Real articles whose FAQ call failed, so the canned FAQ block was appended
 *    ("40-120% more organic traffic", "₹10,000 to ₹1,00,000/month"). The block
 *    and its FAQPage schema are removed; the article stays.
 *
 * The originals of every edited post are written to a JSON backup first.
 *
 *   php artisan blog:purge-fallback --dry-run
 *   php artisan blog:purge-fallback
 */
class PurgeFallbackContentCommand extends Command
{
    protected $signature = 'blog:purge-fallback {--dry-run : Show what would change without saving}';

    protected $description = "Unpublish posts that are the autopilot's fallback template and strip its canned FAQs";

    /** Sentences that only the fallback article body contains. Two or more = the whole post is the template. */
    private const BODY_SIGNATURES = [
        'growing at 25% annually',
        'After working with hundreds of Indian businesses',
        "Getting started doesn't have to be complicated",
        'These are ballpark figures',
        'conversion rates are 3x higher',
    ];

    /** Answers that only the canned FAQ list contains. */
    private const FAQ_SIGNATURES = [
        'achieve results 3–5x faster',
        '40–120% increase in organic traffic',
        'Pricing typically ranges from ₹10,000 to ₹1,00,000/month',
    ];

    /** Topic → service page, checked in order (specific before general). */
    private const TOPIC_TARGETS = [
        // Most specific first: a template post about choosing an agency belongs on
        // the real article about choosing one, a budget post on the calculator.
        '/(choos\w*|pick\w*|hir\w*).*agency|agency.*(choos|pick)/i'   => '/blog/how-to-choose-an-seo-agency-12-questions-to-ask-before-you-sign-UuD9/',
        '/(budget|calculator|roi)/i'                                 => '/tools/marketing-roi-calculator/',
        '/(search console|google analytics)/i'                            => '/guides/technical-seo-basics/',
        '/(ai marketing|chatgpt|gemini)/i'                                => '/services/ai-marketing/',
        '/(vibe coding|coding tools)/i'                                   => '/services/web-development/',
        '/(spam update|search strategy|algorithm)/i'                      => '/services/seo/',
        '/(mobile app|app develop|app design|flutter|react native|ios app|android app)/i' => '/services/app-development/',
        '/(shopify|woocommerce|e-?commerce|online store)/i'               => '/services/shopify/',
        '/(google ads|ppc|pay per click|search ads|adwords|paid ads)/i'    => '/services/ppc/',
        '/(whatsapp|email marketing)/i'                                    => '/services/whatsapp-marketing/',
        '/(social media|instagram|facebook|linkedin)/i'                    => '/services/social-media/',
        '/(local seo|near me|google business|gmb)/i'                       => '/services/local-seo/',
        '/(ai agent|chatbot)/i'                                            => '/services/ai-agents/',
        '/(automation|automate)/i'                                         => '/services/ai-automation/',
        '/(crm)/i'                                                         => '/services/crm/',
        '/(ui\/?ux|ux design)/i'                                           => '/services/ui-ux/',
        '/(graphic design|logo|branding)/i'                                => '/services/graphic-design/',
        '/(content marketing|video|copywriting|blog)/i'                    => '/services/content-marketing/',
        '/(web design|website|web development|wordpress|cms|landing page)/i' => '/services/web-design/',
        '/(seo|search engine)/i'                                           => '/services/seo/',
    ];

    public function handle(): int
    {
        $dry = (bool) $this->option('dry-run');
        $posts = Blog::where('status', 'published')->get();

        $backup = [];
        $redirects = [];
        $unpublished = 0;
        $stripped = 0;

        foreach ($posts as $post) {
            $content = (string) $post->content;
            $bodyHits = 0;
            foreach (self::BODY_SIGNATURES as $sig) {
                if (str_contains($content, $sig)) $bodyHits++;
            }

            if ($bodyHits >= 2) {
                $target = $this->targetFor($post);
                $this->line("  <fg=red>unpublish</> {$post->slug} -> {$target}");
                $redirects[$post->slug] = $target;
                $unpublished++;
                $backup[] = ['id' => $post->id, 'slug' => $post->slug, 'action' => 'unpublished', 'status' => $post->status];
                if (! $dry) {
                    $post->status = 'draft';
                    $post->pruned_at = now();
                    $post->saveQuietly();
                }
                continue;
            }

            if (! $this->hasCannedFaqs($content)) {
                continue;
            }

            $clean = preg_replace('#\s*<section class="faq-section">.*?</section>#s', '', $content, -1, $n);
            if (! $n || $clean === null) {
                $this->warn("  canned FAQs found in {$post->slug} but not in the expected section — left alone");
                continue;
            }

            $this->line("  <fg=yellow>strip FAQs</> {$post->slug}");
            $stripped++;
            $backup[] = ['id' => $post->id, 'slug' => $post->slug, 'action' => 'faqs_stripped',
                'content' => $content, 'schema_markup' => $post->schema_markup];

            if (! $dry) {
                $schema = is_array($post->schema_markup) ? $post->schema_markup : (json_decode((string) $post->schema_markup, true) ?: []);
                unset($schema['faq']);
                $post->content = $clean;
                $post->schema_markup = $schema;
                $post->word_count = str_word_count(strip_tags($clean));
                $post->reading_time = max(1, (int) ceil($post->word_count / 200));
                $post->saveQuietly();
            }
        }

        if (! $dry && $backup) {
            $path = storage_path('app/blog-purge-fallback-backup-' . date('Ymd-His') . '.json');
            file_put_contents($path, json_encode($backup, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
            $this->info("Originals backed up to {$path}");
        }

        $this->newLine();
        $this->info(($dry ? '[DRY RUN] ' : '') . "{$unpublished} template post(s) unpublished, {$stripped} article(s) had canned FAQs removed. "
            . 'Remaining published: ' . (Blog::where('status', 'published')->count() - ($dry ? $unpublished : 0)));

        if ($redirects) {
            $path = storage_path('app/blog-redirects-' . date('Ymd-His') . '.txt');
            $lines = [];
            foreach ($redirects as $from => $to) {
                $lines[] = "  RewriteRule ^blog/{$from}/?$ {$to} [R=301,L]";
            }
            file_put_contents($path, implode("\n", $lines) . "\n");
            $this->info('301 rules written to ' . $path);
        }

        return self::SUCCESS;
    }

    private function hasCannedFaqs(string $content): bool
    {
        foreach (self::FAQ_SIGNATURES as $sig) {
            if (str_contains($content, $sig)) return true;
        }
        return false;
    }

    private function targetFor(Blog $post): string
    {
        $hay = $post->target_keyword . ' ' . $post->title;
        foreach (self::TOPIC_TARGETS as $pattern => $target) {
            if (preg_match($pattern, $hay)) return $target;
        }
        return '/blog/';
    }
}
