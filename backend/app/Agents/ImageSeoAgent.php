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

    protected function run(): AgentResult
    {
        $maxPerRun  = (int)  $this->cfg('max_per_run', 20);

        $blogs = \App\Models\Blog::whereNotNull('featured_image')
            ->where('status', 'published')
            ->where(function ($q) {
                $q->whereNull('schema_markup')
                  ->orWhereRaw("JSON_EXTRACT(schema_markup, '$.imageAlt') IS NULL");
            })
            ->limit($maxPerRun)
            ->get();

        if ($blogs->isEmpty()) {
            return AgentResult::skipped('no published blogs missing image alt text');
        }

        $ai         = app(AiProviderService::class);
        $processed  = $failed = 0;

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
                $failed++;
            }
        }

        $summary = "Image SEO — processed:{$processed} failed:{$failed}";
        return $processed > 0
            ? AgentResult::success($summary, compact('processed', 'failed'))
            : AgentResult::skipped('no images processed');
    }

    private function generateAltText(AiProviderService $ai, \App\Models\Blog $blog): string
    {
        $title   = $blog->title ?? '';
        $keyword = $blog->target_keyword ?? '';
        $excerpt = substr(strip_tags($blog->excerpt ?? $blog->content ?? ''), 0, 200);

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

        $altText = $ai->generate($prompt, 'You write concise, descriptive, keyword-optimized alt text.', 60);

        // Sanitize — remove quotes, trim, ensure not too long
        $altText = str_replace(['"', "'", "\n"], ['', '', ' '], trim($altText));
        return substr($altText, 0, 125);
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
