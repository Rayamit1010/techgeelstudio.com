<?php

namespace App\Agents;

use App\Models\AgentTask;
use App\Models\Blog;
use App\Models\Page;
use App\Models\SeoFix;
use App\Services\AiProviderService;
use Illuminate\Support\Str;

/**
 * OnPageSeoFixAgent
 *
 * Runs every 6 hours. Scans all published blog posts and pages for
 * on-page SEO issues and AUTO-APPLIES fixes using AI — no human needed.
 *
 * Auto-fixes applied:
 *  1. Missing or too-short seo_title      → AI writes 50–60 char title
 *  2. Missing or too-short seo_description → AI writes 140–155 char description
 *  3. Missing target_keyword              → AI detects best keyword from content
 *  4. Missing tags                        → AI generates 3–5 relevant tags
 *  5. Missing schema_markup               → AI generates Article + FAQ JSON-LD
 *  6. <img> tags without alt=""           → AI writes descriptive alt text
 *  7. Missing featured_image              → logged as pending fix (admin must add image)
 *
 * Each fix is logged to the seo_fixes table with before/after values.
 */
class OnPageSeoFixAgent extends BaseAgent
{
    protected function key(): string { return 'on_page_seo_fix'; }

    private AiProviderService $ai;
    private array $stats = ['scanned' => 0, 'fixed' => 0, 'skipped' => 0, 'errors' => 0];

    protected function handlesTasks(): bool
    {
        return true;
    }

    protected function requiresRunLock(): bool
    {
        return true;
    }

    /**
     * Fix the specific pages a task names.
     *
     * The scheduled run works through the 20 worst blogs by gap count. A task
     * arrives because something concrete happened to a particular page, so it
     * fixes that page rather than waiting for it to rise up the backlog.
     */
    protected function runTask(AgentTask $task): AgentResult
    {
        $this->stats = ['scanned' => 0, 'fixed' => 0, 'skipped' => 0, 'errors' => 0];
        $this->requirePermission('db.write.content');

        $this->ai = app(AiProviderService::class);
        $inputs   = $task->inputs ?: [];

        $ids   = array_filter((array) ($inputs['blog_ids'] ?? $inputs['blog_id'] ?? []));
        $slugs = array_filter(array_map(
            fn ($v) => trim(basename(rtrim((string) $v, '/'))),
            (array) ($inputs['slugs'] ?? $inputs['slug'] ?? $inputs['urls'] ?? $inputs['url'] ?? []),
        ));

        // The id/slug conditions must be grouped. Ungrouped, this read
        // "status = published OR id IN (...)", so a task naming one post
        // selected every published post on the site.
        $blogs = Blog::where('status', 'published')
            ->where(function ($q) use ($ids, $slugs) {
                $q->when($ids, fn ($q) => $q->orWhereIn('id', $ids))
                  ->when($slugs, fn ($q) => $q->orWhereIn('slug', $slugs))
                  ->when(! $ids && ! $slugs, fn ($q) => $q->whereRaw('1 = 0'));
            })
            ->get();

        if ($blogs->isEmpty()) {
            // Not a failure to retry — retrying cannot conjure a page that was
            // never named. Say so plainly and let it complete.
            return AgentResult::success('No matching published page named by the task', [
                'requested_ids'   => array_values($ids),
                'requested_slugs' => array_values($slugs),
                'matched'         => 0,
            ]);
        }

        $flags = [
            'fixTitle'       => (bool) $this->cfg('fix_title', true),
            'fixDescription' => (bool) $this->cfg('fix_description', true),
            'fixKeyword'     => (bool) $this->cfg('fix_keyword', true),
            'fixTags'        => (bool) $this->cfg('fix_tags', true),
            'fixSchema'      => (bool) $this->cfg('fix_schema', true),
            'fixAltText'     => (bool) $this->cfg('fix_alt_text', true),
        ];

        foreach ($blogs as $blog) {
            $this->stats['scanned']++;
            $this->processBlog($blog, $flags);
        }

        return $this->outcome(
            sprintf('Processed %d page(s); %d fixed', $blogs->count(), $this->stats['fixed']),
            [
                'pages'   => $blogs->map(fn ($b) => ['id' => $b->id, 'slug' => $b->slug])->all(),
                'scanned' => $this->stats['scanned'],
                'fixed'   => $this->stats['fixed'],
                'skipped' => $this->stats['skipped'],
                'errors'  => $this->stats['errors'],
            ],
        );
    }

    protected function run(): AgentResult
    {
        $this->stats = ['scanned' => 0, 'fixed' => 0, 'skipped' => 0, 'errors' => 0];
        $this->ai = app(AiProviderService::class);

        $maxBlogsPerRun = $this->cfg('max_blogs_per_run', 20);
        $fixTitle       = $this->cfg('fix_title', true);
        $fixDescription = $this->cfg('fix_description', true);
        $fixKeyword     = $this->cfg('fix_keyword', true);
        $fixTags        = $this->cfg('fix_tags', true);
        $fixSchema      = $this->cfg('fix_schema', true);
        $fixAltText     = $this->cfg('fix_alt_text', true);

        // ── Prioritise blogs with the most SEO gaps ─────────────────────────
        // Order: blogs missing most fields come first (oldest first as tiebreaker)
        $blogs = Blog::where('status', 'published')
            // Never-scored posts first. Without this the gap ranking below is
            // identical for every healthy post, the tiebreaker hands back the
            // SAME 20 rows every run, and with 140 published posts at
            // max_blogs_per_run=20 the other 120 would never be scored at all.
            ->orderByRaw('CASE WHEN seo_score IS NULL THEN 0 ELSE 1 END ASC')
            ->orderByRaw('(CASE WHEN seo_title IS NULL OR seo_title = \'\' THEN 1 ELSE 0 END
                         + CASE WHEN seo_description IS NULL OR seo_description = \'\' THEN 1 ELSE 0 END
                         + CASE WHEN target_keyword IS NULL OR target_keyword = \'\' THEN 1 ELSE 0 END
                         + CASE WHEN schema_markup IS NULL OR schema_markup = \'\' THEN 1 ELSE 0 END) DESC')
            // Then least-recently-touched, so coverage rotates rather than
            // re-examining the same posts forever.
            ->orderBy('updated_at', 'asc')
            ->take($maxBlogsPerRun)
            ->get();

        $this->info("Scanning {$blogs->count()} blogs for on-page SEO issues");

        foreach ($blogs as $blog) {
            $this->stats['scanned']++;
            $this->processBlog($blog, compact('fixTitle', 'fixDescription', 'fixKeyword', 'fixTags', 'fixSchema', 'fixAltText'));
        }

        // ── Also fix pages table ─────────────────────────────────────────────
        $pages = Page::where('is_published', true)->take(20)->get();
        foreach ($pages as $page) {
            $this->stats['scanned']++;
            $this->processPage($page, compact('fixTitle', 'fixDescription'));
        }

        $summary = "Scanned {$this->stats['scanned']} resources. Fixed {$this->stats['fixed']} issues. {$this->stats['errors']} errors.";
        $this->info($summary, $this->stats);

        return $this->outcome($summary, $this->stats);
    }

    private function outcome(string $summary, array $metrics): AgentResult
    {
        return $this->stats['errors'] > 0
            ? AgentResult::failure($summary, $metrics)
            : AgentResult::success($summary, $metrics);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // BLOG PROCESSING
    // ─────────────────────────────────────────────────────────────────────────

    private function processBlog(Blog $blog, array $flags): void
    {
        $fixes = 0;
        $url   = 'https://techgeekstudio.com/blog/' . $blog->slug;

        // 1. SEO Title
        if ($flags['fixTitle'] && $this->needsTitle($blog)) {
            if ($this->fixBlogTitle($blog, $url)) $fixes++;
        }

        // 2. Meta Description
        if ($flags['fixDescription'] && $this->needsDescription($blog)) {
            if ($this->fixBlogDescription($blog, $url)) $fixes++;
        }

        // 3. Target Keyword
        if ($flags['fixKeyword'] && empty($blog->target_keyword)) {
            if ($this->fixBlogKeyword($blog, $url)) $fixes++;
        }

        // 4. Tags
        if ($flags['fixTags'] && $this->needsTags($blog)) {
            if ($this->fixBlogTags($blog, $url)) $fixes++;
        }

        // 5. Schema Markup
        if ($flags['fixSchema'] && empty($blog->schema_markup)) {
            if ($this->fixBlogSchema($blog, $url)) $fixes++;
        }

        // 6. Alt text in content
        if ($flags['fixAltText'] && $this->hasImagesWithoutAlt($blog->content ?? '')) {
            if ($this->fixBlogAltText($blog, $url)) $fixes++;
        }

        // 7. Missing featured image — cannot auto-generate here; log as pending for admin
        if (empty($blog->featured_image)) {
            SeoFix::record('blog', $blog->id, $url, 'featured_image', null, '', 'pending');
            $this->warning("Blog #{$blog->id} is missing a featured image: {$url}");
        }

        if ($fixes > 0) {
            $this->stats['fixed'] += $fixes;
        } else {
            $this->stats['skipped']++;
        }

        // Score EVERY blog inspected, not only the ones changed.
        //
        // This used to sit inside the `$fixes > 0` branch, so a blog that was
        // already healthy never got a score at all — leaving it NULL and
        // indistinguishable from "never assessed". The number is supposed to
        // answer "how healthy is this post", which is exactly the question you
        // cannot answer if only previously-broken posts carry a value.
        $this->recalculateScore($blog);
    }

    // ── Title ─────────────────────────────────────────────────────────────────

    private function needsTitle(Blog $blog): bool
    {
        return empty($blog->seo_title) || strlen($blog->seo_title) < 30 || strlen($blog->seo_title) > 65;
    }

    private function fixBlogTitle(Blog $blog, string $url): bool
    {
        try {
            $keyword  = $blog->target_keyword ?? '';
            $content  = Str::limit(strip_tags($blog->content ?? $blog->excerpt ?? ''), 500);
            $category = $blog->category?->name ?? '';

            $prompt = <<<PROMPT
Write a perfect SEO title for this blog post.

Post title: {$blog->title}
Target keyword: {$keyword}
Category: {$category}
Content preview: {$content}

Rules:
- 50–60 characters EXACTLY (count carefully)
- Include the target keyword near the start
- Make it compelling and click-worthy
- DO NOT include brand name or pipe (|) — those are added separately
- Return ONLY the title text, nothing else

Examples of good SEO titles:
"AI SEO Tools That Actually Improve Your Rankings"
"Google Ads Strategy for Indian SMBs in 2025"
PROMPT;

            $newTitle = trim($this->ai->generate($prompt, 'You are an expert SEO copywriter.', 80));
            $newTitle = $this->sanitizeSingleLine($newTitle, 60);

            if (strlen($newTitle) < 20) {
                throw new \UnexpectedValueException('Generated title is too short.');
            }

            $old = $blog->seo_title;
            $blog->update(['seo_title' => $newTitle]);

            SeoFix::record('blog', $blog->id, $url, 'seo_title', $old, $newTitle);
            $this->info("Fixed title: blog #{$blog->id} — \"{$newTitle}\"");
            return true;

        } catch (\Throwable $e) {
            $this->warning("Title fix failed for blog #{$blog->id}: " . $e->getMessage());
            $this->stats['errors']++;
            return false;
        }
    }

    // ── Meta Description ──────────────────────────────────────────────────────

    private function needsDescription(Blog $blog): bool
    {
        return empty($blog->seo_description) || strlen($blog->seo_description) < 100 || strlen($blog->seo_description) > 165;
    }

    private function fixBlogDescription(Blog $blog, string $url): bool
    {
        try {
            $keyword = $blog->target_keyword ?? $blog->title;
            $content = Str::limit(strip_tags($blog->content ?? $blog->excerpt ?? ''), 1000);
            $title   = $blog->seo_title ?? $blog->title;

            $prompt = <<<PROMPT
Write a perfect meta description for this blog post.

Title: {$title}
Target keyword: {$keyword}
Content: {$content}

Rules:
- 140–155 characters EXACTLY
- Start with an action verb or the keyword
- Include a clear benefit or outcome
- End with an implicit or explicit call to action ("Learn more", "Find out", "Discover", etc.)
- DO NOT include quotes around the description
- Return ONLY the description text, nothing else
PROMPT;

            $newDesc = trim($this->ai->generate($prompt, 'You are an expert SEO copywriter.', 160));
            $newDesc = $this->sanitizeSingleLine($newDesc, 160);

            if (strlen($newDesc) < 80) {
                throw new \UnexpectedValueException('Generated description is too short.');
            }

            $old = $blog->seo_description;
            $blog->update(['seo_description' => $newDesc]);

            SeoFix::record('blog', $blog->id, $url, 'seo_description', $old, $newDesc);
            $this->info("Fixed description: blog #{$blog->id}");
            return true;

        } catch (\Throwable $e) {
            $this->warning("Description fix failed for blog #{$blog->id}: " . $e->getMessage());
            $this->stats['errors']++;
            return false;
        }
    }

    // ── Target Keyword ────────────────────────────────────────────────────────

    private function fixBlogKeyword(Blog $blog, string $url): bool
    {
        try {
            $content = Str::limit(strip_tags($blog->content ?? ''), 1500);
            $title   = $blog->title;

            $prompt = <<<PROMPT
Identify the single best target keyword for this blog post.

Title: {$title}
Content: {$content}

Rules:
- Pick one keyword phrase (2–5 words) that this post is most likely to rank for
- Prefer commercial or informational intent keywords with decent search volume
- Avoid branded keywords
- Return ONLY the keyword phrase, nothing else, no punctuation

Examples: "SEO services India", "Google Ads management", "digital marketing agency Mumbai"
PROMPT;

            $keyword = trim($this->ai->generate($prompt, 'You are an expert SEO strategist.', 20));
            $keyword = $this->sanitizeSingleLine($keyword, 100);

            if (empty($keyword) || strlen($keyword) < 3) {
                throw new \UnexpectedValueException('Generated keyword is empty or too short.');
            }

            $blog->update(['target_keyword' => $keyword]);
            SeoFix::record('blog', $blog->id, $url, 'target_keyword', null, $keyword);
            $this->info("Fixed keyword: blog #{$blog->id} — \"{$keyword}\"");
            return true;

        } catch (\Throwable $e) {
            $this->warning("Keyword fix failed for blog #{$blog->id}: " . $e->getMessage());
            $this->stats['errors']++;
            return false;
        }
    }

    // ── Tags ─────────────────────────────────────────────────────────────────

    private function needsTags(Blog $blog): bool
    {
        return empty($blog->tags) || (is_array($blog->tags) && count($blog->tags) === 0);
    }

    private function fixBlogTags(Blog $blog, string $url): bool
    {
        try {
            $content = Str::limit(strip_tags($blog->content ?? ''), 800);
            $title   = $blog->title;
            $keyword = $blog->target_keyword ?? '';

            $prompt = <<<PROMPT
Generate 4–5 relevant tags for this blog post.

Title: {$title}
Keyword: {$keyword}
Content: {$content}

Rules:
- Return a JSON array of 4–5 tag strings, e.g. ["SEO", "Google Analytics", "Digital Marketing"]
- Tags should be 1–3 words each, Title Case
- Mix broad and specific tags
- Return ONLY the JSON array, nothing else
PROMPT;

            $raw  = trim($this->ai->generate($prompt, 'You are an SEO content specialist.', 60));
            $tags = json_decode($raw, true);

            if (!is_array($tags) || count($tags) === 0) {
                // Try to parse comma-separated fallback
                $tags = array_map('trim', explode(',', strip_tags($raw)));
                $tags = array_filter($tags, fn($t) => strlen($t) > 1 && strlen($t) < 50);
            }

            $tags = array_values(array_unique(array_slice($tags, 0, 6)));
            if (count($tags) === 0) {
                throw new \UnexpectedValueException('No valid tags were generated.');
            }

            $old = json_encode($blog->tags ?? []);
            $blog->update(['tags' => $tags]);
            SeoFix::record('blog', $blog->id, $url, 'tags', $old, json_encode($tags));
            $this->info("Fixed tags: blog #{$blog->id} — " . implode(', ', $tags));
            return true;

        } catch (\Throwable $e) {
            $this->warning("Tags fix failed for blog #{$blog->id}: " . $e->getMessage());
            $this->stats['errors']++;
            return false;
        }
    }

    // ── Schema Markup ─────────────────────────────────────────────────────────

    private function fixBlogSchema(Blog $blog, string $url): bool
    {
        try {
            $keyword     = $blog->target_keyword ?? $blog->title;
            $description = $blog->seo_description ?? Str::limit(strip_tags($blog->content ?? ''), 200);
            $published   = $blog->published_at?->toIso8601String() ?? now()->toIso8601String();
            $modified    = $blog->updated_at?->toIso8601String() ?? $published;
            $image       = $blog->featured_image
                ? (str_starts_with($blog->featured_image, 'http') ? $blog->featured_image : 'https://techgeekstudio.com/' . ltrim($blog->featured_image, '/'))
                : 'https://techgeekstudio.com/og/blog.png';

            // Generate FAQ schema if content has Q&A patterns
            $hasFaq = (bool) preg_match('/(##?\s*FAQ|##?\s*Frequently Asked|<h[23][^>]*>.*(?:FAQ|Question|Q&A))/i', $blog->content ?? '');
            $faqSchema = '';

            if ($hasFaq) {
                $contentSnippet = Str::limit(strip_tags($blog->content ?? ''), 2000);
                $faqPrompt = <<<PROMPT
Extract 2–4 FAQ pairs from this content and return them as a JSON array:
[{"question": "...", "answer": "..."}]

Content: {$contentSnippet}

Rules:
- Answers should be 1–3 sentences
- Return ONLY valid JSON array, nothing else
PROMPT;
                try {
                    $faqData = $this->ai->chatJson($faqPrompt, 'You are an SEO schema specialist.', 300);
                    if (array_is_list($faqData) && count($faqData) > 0) {
                        $faqItems = array_map(fn($q) => [
                            "@type"          => "Question",
                            "name"           => $q['question'] ?? '',
                            "acceptedAnswer" => ["@type" => "Answer", "text" => $q['answer'] ?? ''],
                        ], array_slice($faqData, 0, 4));

                        $faqSchema = json_encode([
                            "@context"   => "https://schema.org",
                            "@type"      => "FAQPage",
                            "mainEntity" => $faqItems,
                        ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
                    }
                } catch (\Throwable) {}
            }

            // Article schema (always)
            $articleSchema = json_encode([
                "@context"         => "https://schema.org",
                "@type"            => "Article",
                "headline"         => $blog->title,
                "description"      => $description,
                "image"            => $image,
                "url"              => $url,
                "datePublished"    => $published,
                "dateModified"     => $modified,
                "keywords"         => $keyword,
                "author"           => [
                    "@type" => "Organization",
                    "name"  => "TechGeekStudio",
                    "url"   => "https://techgeekstudio.com",
                ],
                "publisher"        => [
                    "@type" => "Organization",
                    "name"  => "TechGeekStudio",
                    "logo"  => ["@type" => "ImageObject", "url" => "https://techgeekstudio.com/logo.png"],
                ],
            ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

            $schemaPayload = ['article' => $articleSchema];
            if ($faqSchema) $schemaPayload['faq'] = $faqSchema;

            // Merge with existing schema_markup (preserve other keys like _social_drafts)
            $existing = is_array($blog->schema_markup) ? $blog->schema_markup : [];
            $merged   = array_merge($existing, $schemaPayload);

            $blog->update(['schema_markup' => $merged]);
            SeoFix::record('blog', $blog->id, $url, 'schema_markup', null,
                'Article' . ($faqSchema ? ' + FAQ' : '') . ' schema added');
            $this->info("Fixed schema: blog #{$blog->id}" . ($faqSchema ? ' (Article + FAQ)' : ' (Article)'));
            return true;

        } catch (\Throwable $e) {
            $this->warning("Schema fix failed for blog #{$blog->id}: " . $e->getMessage());
            $this->stats['errors']++;
            return false;
        }
    }

    // ── Alt Text ──────────────────────────────────────────────────────────────

    private function hasImagesWithoutAlt(string $content): bool
    {
        return (bool) preg_match('/<img(?![^>]*\balt=)[^>]*>/i', $content);
    }

    private function fixBlogAltText(Blog $blog, string $url): bool
    {
        try {
            $content   = $blog->content ?? '';
            $changed   = false;
            $newContent = preg_replace_callback(
                '/<img(?![^>]*\balt=)([^>]*)>/i',
                function ($matches) use ($blog, &$changed) {
                    $attrs = $matches[1];

                    // Extract src for context
                    preg_match('/src=["\']([^"\']+)["\']/i', $attrs, $srcMatch);
                    $src = $srcMatch[1] ?? '';

                    // Generate alt text from filename + blog title
                    $filename = pathinfo(parse_url($src, PHP_URL_PATH) ?? '', PATHINFO_FILENAME);
                    $filename = str_replace(['-', '_'], ' ', $filename);
                    $keyword  = $blog->target_keyword ?? $blog->title;

                    // Simple heuristic alt — avoid API call per image to save cost
                    $alt = trim($filename . ' - ' . $keyword);
                    $alt = Str::limit($alt, 100);
                    $alt = htmlspecialchars($alt, ENT_QUOTES, 'UTF-8');

                    $changed = true;
                    return '<img alt="' . $alt . '"' . $attrs . '>';
                },
                $content
            );

            if (!$changed) return false;

            $blog->update(['content' => $newContent]);
            SeoFix::record('blog', $blog->id, $url, 'alt_text', null, 'Added missing alt attributes');
            $this->info("Fixed alt text: blog #{$blog->id}");
            return true;

        } catch (\Throwable $e) {
            $this->warning("Alt text fix failed for blog #{$blog->id}: " . $e->getMessage());
            $this->stats['errors']++;
            return false;
        }
    }

    // ── Score Recalculation ───────────────────────────────────────────────────

    private function recalculateScore(Blog $blog): void
    {
        $blog->refresh(); // get updated values
        $score = 100;

        if (!$blog->seo_title || strlen($blog->seo_title) < 30)        $score -= 20;
        if (!$blog->seo_description || strlen($blog->seo_description) < 80)  $score -= 15;
        if (!$blog->target_keyword)                                     $score -= 20;
        if ($this->needsTags($blog))                                    $score -= 10;
        if (empty($blog->schema_markup))                                $score -= 10;
        if (($blog->word_count ?? 0) < 500)                             $score -= 20;
        if (empty($blog->featured_image))                               $score -= 5;

        // The column exists now (migration 2026_09_11_000001). This used to be
        // wrapped in a bare `catch (\Throwable) {}` commented "only update if
        // column exists" — and it did not exist, so every write threw and was
        // swallowed silently. The seven-criteria score above was computed and
        // discarded on every blog on every run, and nothing could read one back.
        //
        // No swallow here: a failure to persist is a real fault worth seeing,
        // not something to hide behind a comment.
        $blog->update(['seo_score' => max(0, $score)]);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // PAGE PROCESSING
    // ─────────────────────────────────────────────────────────────────────────

    private function processPage(Page $page, array $flags): void
    {
        $url = 'https://techgeekstudio.com/' . ltrim($page->slug ?? '', '/');

        if ($flags['fixTitle'] && (empty($page->seo_title) || strlen($page->seo_title) < 20)) {
            try {
                $newTitle = $this->generatePageTitle($page);
                if (strlen($newTitle ?? '') < 20) {
                    throw new \UnexpectedValueException('Generated page title is too short.');
                }
                if ($newTitle) {
                    $old = $page->seo_title;
                    $page->update(['seo_title' => $newTitle]);
                    SeoFix::record('page', $page->id, $url, 'seo_title', $old, $newTitle);
                    $this->stats['fixed']++;
                    $this->info("Fixed page title: page #{$page->id}");
                }
            } catch (\Throwable $e) {
                $this->warning("Page title fix failed #{$page->id}: " . $e->getMessage());
                $this->stats['errors']++;
            }
        }

        if ($flags['fixDescription'] && (empty($page->seo_description) || strlen($page->seo_description) < 80)) {
            try {
                $newDesc = $this->generatePageDescription($page);
                if (strlen($newDesc ?? '') < 80) {
                    throw new \UnexpectedValueException('Generated page description is too short.');
                }
                if ($newDesc) {
                    $old = $page->seo_description;
                    $page->update(['seo_description' => $newDesc]);
                    SeoFix::record('page', $page->id, $url, 'seo_description', $old, $newDesc);
                    $this->stats['fixed']++;
                    $this->info("Fixed page description: page #{$page->id}");
                }
            } catch (\Throwable $e) {
                $this->warning("Page description fix failed #{$page->id}: " . $e->getMessage());
                $this->stats['errors']++;
            }
        }
    }

    private function generatePageTitle(Page $page): ?string
    {
        $prompt = "Write a 50–60 character SEO title for a page titled: '{$page->page_name}' on TechGeekStudio (an AI-powered digital marketing agency in India). Return ONLY the title text.";
        $title  = trim($this->ai->generate($prompt, 'You are an expert SEO copywriter.', 80));
        return $this->sanitizeSingleLine($title, 60);
    }

    private function generatePageDescription(Page $page): ?string
    {
        $content = Str::limit(strip_tags($page->content ?? ''), 500);
        $prompt  = "Write a 140–155 character meta description for a page titled: '{$page->page_name}'. Content hint: {$content}. Return ONLY the description, no quotes.";
        $desc    = trim($this->ai->generate($prompt, 'You are an expert SEO copywriter.', 160));
        return $this->sanitizeSingleLine($desc, 160);
    }

    // ── Utilities ─────────────────────────────────────────────────────────────

    private function sanitizeSingleLine(string $text, int $maxLen): string
    {
        // Remove quotes, newlines, markdown
        $text = preg_replace('/["\'\n\r\*\_\#]/', '', $text);
        $text = trim($text);
        return Str::limit($text, $maxLen, '');
    }
}
