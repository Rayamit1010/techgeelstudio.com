<?php

namespace App\Agents;

use App\Services\AiProviderService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * ImageSeoAgent — AGENT-14
 *
 * Runs hourly. Scans blogs that have a featured_image but no SEO alt-text
 * stored in schema_markup. Uses AI to generate optimized alt text, a
 * recommended filename, and ImageObject schema markup.
 *
 * Config keys:
 *   max_per_run   — blogs to process per execution (default: 20)
 *   use_vision    — use vision model for actual image analysis (default: false)
 *                   When false, uses title + keyword context to write alt text.
 */
class ImageSeoAgent extends BaseAgent
{
    protected function key(): string { return 'image_seo'; }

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

    protected function run(): AgentResult
    {
        $maxPerRun  = (int)  $this->cfg('max_per_run', 20);

        $blogs = \App\Models\Blog::whereNotNull('featured_image')
            ->where('status', 'published')
            ->where(function ($q) {
                $q->whereNull('schema_markup')
                  ->orWhereRaw("JSON_EXTRACT(schema_markup, '$.imageAlt') IS NULL")
                  // Junk written before the reply was validated would otherwise
                  // count as done and never be retried.
                  ->orWhereRaw("CHAR_LENGTH(JSON_UNQUOTE(JSON_EXTRACT(schema_markup, '$.imageAlt'))) < 20");
            })
            ->limit($maxPerRun)
            ->get();

        if ($blogs->isEmpty()) {
            return AgentResult::skipped('no published blogs missing image alt text');
        }

        $ai         = app(AiProviderService::class);
        $processed  = $failed = 0;
        $providerUnavailable = false;

        foreach ($blogs as $blog) {
            try {
                $altText      = $this->generateAltText($ai, $blog);
                $filename     = $this->generateFilename($blog);
                $imageSchema  = $this->buildImageSchema($blog, $altText);

                $markup = $blog->schema_markup ?? [];
                $markup['imageAlt']            = $altText;
                $markup['imageSuggestedName']  = $filename;
                $markup['ImageObject']         = $imageSchema;
                $markup['imageSeoAt']          = now()->toIso8601String();

                $blog->update(['schema_markup' => $markup]);

                $this->info('Image SEO applied', [
                    'blog_id'  => $blog->id,
                    'alt_text' => $altText,
                    'filename' => $filename,
                ]);
                $processed++;

            } catch (\Throwable $e) {
                $this->warning("Image SEO failed for blog #{$blog->id}: " . $e->getMessage());
                $providerUnavailable = $providerUnavailable || $this->isAiProviderUnavailable($e);
                $failed++;
            }
        }

        $summary = "Image SEO — processed:{$processed} failed:{$failed}";
        if ($processed === 0 && $failed > 0 && $providerUnavailable) {
            return AgentResult::skipped('AI provider unavailable — image SEO will retry automatically');
        }

        return $processed > 0
            ? AgentResult::success($summary, compact('processed', 'failed'))
            : AgentResult::skipped('no images processed');
    }

    private function generateAltText(AiProviderService $ai, \App\Models\Blog $blog): string
    {
        // Scraped/editor content occasionally contains a stray non-UTF-8 byte.
        // Avoid cutting a multibyte character in half and scrub invalid input
        // before it reaches AiProviderService's JSON cache key.
        $scrub = static function ($value): string {
            $value = (string) ($value ?? '');
            $clean = @iconv('UTF-8', 'UTF-8//IGNORE', $value);
            return $clean === false ? '' : $clean;
        };
        $title   = $scrub($blog->title ?? '');
        $keyword = $scrub($blog->target_keyword ?? '');
        $excerpt = mb_substr($scrub(strip_tags($blog->excerpt ?? $blog->content ?? '')), 0, 200);

        $prompt = <<<PROMPT
Write an SEO-optimized image alt text for a blog featured image.

Blog title: {$title}
Target keyword: {$keyword}
Blog summary: {$excerpt}

Requirements:
- 8–15 words maximum
- Describe what the image likely shows for this topic (e.g., "digital marketing team analyzing SEO data on a laptop")
- Include the target keyword naturally if it fits
- Do NOT start with "image of" or "photo of"
- Plain text output only
PROMPT;

        $raw     = $ai->generate($prompt, 'You write concise, descriptive, keyword-optimized alt text.', 200);
        $altText = $this->cleanAltText($raw);

        // Nothing used to check the reply before writing it. Blog #2 ended up
        // with an alt text of " (" - a model answer cut off by the token cap -
        // and it stayed that way, because a junk value still counts as "has one".
        if (! $this->isUsableAltText($altText)) {
            throw new \RuntimeException('AI returned unusable alt text: "' . mb_substr(trim($raw), 0, 80) . '"');
        }

        return $altText;
    }

    /** Strip the wrappers models put around a one-line answer. */
    private function cleanAltText(string $raw): string
    {
        $text = str_replace(['"', "'", "\n", "\r"], ['', '', ' ', ' '], trim($raw));

        // "Alt text:", "Here is the alt text:", "Sure! ..." and friends.
        $text = preg_replace('/^(sure[!,.]?\s*)?(here(s| is)[^:]{0,40}:)\s*/i', '', $text);
        $text = preg_replace('/^alt(\s|-)?text\s*:\s*/i', '', $text);

        $text = preg_replace('/\s+/', ' ', trim($text));
        $text = trim($text, " -\xe2\x80\x93\xe2\x80\x94:;,.()[]");

        if (mb_strlen($text) > 125) {
            $text = mb_substr($text, 0, 125);
            // Cut at a word boundary so we never store half a word.
            $cut = mb_strrpos($text, ' ');
            if ($cut !== false && $cut > 60) {
                $text = mb_substr($text, 0, $cut);
            }
        }

        return trim($text);
    }

    /** Alt text has to actually describe something to be worth storing. */
    private function isUsableAltText(string $text): bool
    {
        return mb_strlen($text) >= 20
            && str_word_count($text) >= 4
            && preg_match('/[a-z]{3}/i', $text) === 1;
    }

    private function generateFilename(\App\Models\Blog $blog): string
    {
        $keyword = $blog->target_keyword ?? $blog->title ?? 'blog-image';
        // Convert to slug format
        $slug = strtolower(preg_replace('/[^a-zA-Z0-9\s-]/', '', $keyword));
        $slug = preg_replace('/\s+/', '-', trim($slug));
        $slug = trim($slug, '-');
        return substr($slug, 0, 60) . '-featured.webp';
    }

    private function buildImageSchema(\App\Models\Blog $blog, string $altText): array
    {
        $imageUrl = $blog->featured_image ?? '';
        // Ensure absolute URL
        if ($imageUrl && !str_starts_with($imageUrl, 'http')) {
            $imageUrl = 'https://techgeekstudio.com' . (str_starts_with($imageUrl, '/') ? '' : '/') . $imageUrl;
        }

        return [
            '@type'           => 'ImageObject',
            'url'             => $imageUrl,
            'description'     => $altText,
            'name'            => $blog->title ?? '',
            'contentUrl'      => $imageUrl,
            'encodingFormat'  => 'image/webp',
            'caption'         => $altText,
        ];
    }
}
