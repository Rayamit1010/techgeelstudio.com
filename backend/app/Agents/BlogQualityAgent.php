<?php

namespace App\Agents;

use App\Models\AgentTask;
use App\Models\Blog;
use App\Services\AiProviderService;

/**
 * BlogQualityAgent — AGENT-13
 *
 * Runs hourly. Acts as a pre-publish quality gate for all blogs in "review"
 * status. Scores each blog across 8 dimensions and either clears it for
 * publishing or blocks it with specific improvement notes.
 *
 * Score dimensions (each 0–12.5 points, total 100):
 *   1. Word count (min 800 for pass)
 *   2. Target keyword presence in title
 *   3. Keyword density (0.5–2%)
 *   4. Heading structure (H2/H3 via markdown)
 *   5. Excerpt quality (present and > 80 chars)
 *   6. SEO title (present, 50–60 chars ideal)
 *   7. Meta description (120–160 chars)
 *   8. AI readability + quality score
 *
 * Config keys:
 *   pass_threshold  — minimum score to allow publishing (default: 60)
 *   auto_fix        — use AI to patch minor issues (excerpt, SEO title) (default: true)
 *   max_per_run     — blogs to score per run (default: 10)
 */
class BlogQualityAgent extends BaseAgent
{
    protected function key(): string { return 'blog_quality'; }

    protected function handlesTasks(): bool
    {
        return true;
    }

    /**
     * QA the specific post a CONTENT_READY event names.
     *
     * Returns success with a verdict rather than failing a low score: "this
     * post scores 41 and here is why" is the QA result, not a broken task.
     * Failing it would trigger the retry ladder and re-score identical content
     * three times before escalating.
     */
    protected function runTask(AgentTask $task): AgentResult
    {
        $this->requirePermission('db.read');

        $inputs = $task->inputs ?: [];
        $id     = $inputs['blog_id'] ?? null;
        $slug   = $inputs['slug'] ?? null;

        $blog = $id ? Blog::find($id) : ($slug ? Blog::where('slug', $slug)->first() : null);

        if (! $blog) {
            return AgentResult::success('No matching post named by the task', [
                'blog_id' => $id, 'slug' => $slug, 'matched' => 0,
            ]);
        }

        [$score, $breakdown, $issues] = $this->scoreBlog($blog);

        $threshold = (int) $this->cfg('min_score', 60);
        $passed    = $score >= $threshold;

        return AgentResult::success(
            sprintf('%s scored %d/100 — %s', $blog->slug, $score, $passed ? 'PASS' : 'BELOW THRESHOLD'),
            [
                'blog_id'   => $blog->id,
                'slug'      => $blog->slug,
                'score'     => $score,
                'threshold' => $threshold,
                'verdict'   => $passed ? 'pass' : 'below_threshold',
                'issues'    => $issues,
                'breakdown' => $breakdown,
            ],
        );
    }

    protected function run(): AgentResult
    {
        $passThreshold = (int)  $this->cfg('pass_threshold', 60);
        $autoFix       = (bool) $this->cfg('auto_fix', true);
        $maxPerRun     = (int)  $this->cfg('max_per_run', 10);

        // 'ai_review', not 'review'. The blogs.status enum has no 'review'
        // value, so this sweep matched nothing from the day it was written and
        // the quality gate never ran on a single post.
        $blogs = Blog::where('status', 'ai_review')
            ->where(function ($q) {
                $q->whereNull('schema_markup')
                  ->orWhereRaw("JSON_EXTRACT(schema_markup, '$.quality_revision') IS NULL");
            })
            ->limit($maxPerRun)
            ->get();

        if ($blogs->isEmpty()) {
            return AgentResult::skipped('no blogs in review status');
        }

        $ai      = app(AiProviderService::class);
        $passed  = $blocked = $failed = 0;

        foreach ($blogs as $blog) {
            try {
                [$score, $breakdown, $issues] = $this->scoreBlog($blog);

                // Auto-fix minor issues
                $updates = [];
                if ($autoFix) {
                    $updates = $this->autoFixIssues($ai, $blog, $issues);
                    $blog->fill($updates);
                    [$score, $breakdown, $issues] = $this->scoreBlog($blog);
                }

                // Store quality report in schema_markup
                $markup                      = $blog->schema_markup ?? [];
                $markup['quality_score']     = $score;
                $markup['quality_breakdown'] = $breakdown;
                $markup['quality_issues']    = $issues;
                $markup['quality_checked_at']= now()->toIso8601String();
                $markup['quality_passed']    = $score >= $passThreshold;
                $markup['quality_revision']  = $blog->editorialRevision();

                $updates['schema_markup'] = $markup;

                // Clear for publishing or flag as blocked
                if ($score >= $passThreshold) {
                    // Deliberately does NOT touch ai_tone_score. That column
                    // holds AI-tell PENALTY points from HumanToneContentService
                    // where higher is worse; this wrote quality/10 where higher
                    // is better, and only on a pass — so passing quality made a
                    // post look machine-written. quality_score already lives in
                    // schema_markup above.
                    // Keep status as 'ai_review' — human still publishes
                    $passed++;
                    $this->info("Blog passed quality gate (score:{$score})", ['blog_id' => $blog->id, 'title' => $blog->title]);
                } else {
                    // Add 'quality-blocked' tag to status notes
                    $updates['status'] = 'draft'; // push back to draft
                    $blocked++;
                    $this->warning("Blog blocked (score:{$score}, threshold:{$passThreshold})", [
                        'blog_id' => $blog->id,
                        'issues'  => $issues,
                    ]);
                }

                $blog->update($updates);

            } catch (\Throwable $e) {
                $this->warning("Quality check failed for blog #{$blog->id}: " . $e->getMessage());
                $failed++;
            }
        }

        $summary = "Blog quality — passed:{$passed} blocked:{$blocked} failed:{$failed}";
        return $failed > 0 ? AgentResult::failure($summary, compact('passed', 'blocked', 'failed')) : AgentResult::success($summary, compact('passed', 'blocked', 'failed'));
    }

    /**
     * @return array [score, breakdown, issues]
     */
    private function scoreBlog(Blog $blog): array
    {
        $content  = strip_tags($blog->content ?? '');
        $wordCount = str_word_count($content);
        $title    = $blog->title ?? '';
        $keyword  = strtolower($blog->target_keyword ?? '');
        $seoTitle = $blog->seo_title ?? '';
        $seoDesc  = $blog->seo_description ?? '';
        $excerpt  = $blog->excerpt ?? '';

        $breakdown = [];
        $issues    = [];

        // 1. Word count (0–12.5)
        if ($wordCount >= 1500)      { $wScore = 12.5; }
        elseif ($wordCount >= 1000)  { $wScore = 10; }
        elseif ($wordCount >= 800)   { $wScore = 7.5; }
        elseif ($wordCount >= 500)   { $wScore = 4; }
        else                         { $wScore = 0; $issues[] = "Word count too low ({$wordCount} words — min 800 required)"; }
        $breakdown['word_count'] = $wScore;

        // 2. Keyword in title (0–12.5)
        $kwInTitle = $keyword && str_contains(strtolower($title), $keyword);
        $kScore    = $kwInTitle ? 12.5 : 0;
        if (!$kwInTitle && $keyword) $issues[] = "Target keyword '{$keyword}' not found in title";
        $breakdown['keyword_in_title'] = $kScore;

        // 3. Keyword density (0–12.5)
        $density = $wordCount > 0 && $keyword
            ? (substr_count(strtolower($content), $keyword) / $wordCount) * 100
            : 0;
        if ($density >= 0.5 && $density <= 2.5)     { $dScore = 12.5; }
        elseif ($density > 2.5 && $density <= 4)    { $dScore = 6; $issues[] = "Keyword density too high ({$density}% — aim for 0.5–2.5%)"; }
        elseif ($density > 0 && $density < 0.5)     { $dScore = 6; $issues[] = "Keyword density too low ({$density}% — increase keyword usage)"; }
        else                                         { $dScore = 0; $issues[] = "Target keyword not found in content"; }
        $breakdown['keyword_density'] = $dScore;

        // 4. Heading structure (0–12.5) — look for ## or ### in content
        $h2Count = preg_match_all('/^#{2}\s/m', $blog->content ?? '');
        $h3Count = preg_match_all('/^#{3}\s/m', $blog->content ?? '');
        $hScore  = ($h2Count >= 2) ? 12.5 : ($h2Count >= 1 ? 7 : 0);
        if ($h2Count < 2) $issues[] = "Need at least 2 H2 subheadings (found: {$h2Count})";
        $breakdown['heading_structure'] = $hScore;

        // 5. Excerpt quality (0–12.5)
        $excerptLen = strlen($excerpt);
        $eScore     = $excerptLen >= 120 ? 12.5 : ($excerptLen >= 80 ? 8 : ($excerptLen > 0 ? 4 : 0));
        if ($excerptLen < 80) $issues[] = "Excerpt too short or missing ({$excerptLen} chars — aim for 120–160)";
        $breakdown['excerpt'] = $eScore;

        // 6. SEO title (0–12.5)
        $seoTitleLen = strlen($seoTitle);
        $stScore     = ($seoTitleLen >= 50 && $seoTitleLen <= 65) ? 12.5 : ($seoTitleLen > 0 ? 6 : 0);
        if ($seoTitleLen < 50 || $seoTitleLen > 65) $issues[] = "SEO title length is {$seoTitleLen} chars (ideal: 50–65)";
        $breakdown['seo_title'] = $stScore;

        // 7. Meta description (0–12.5)
        $seoDescLen = strlen($seoDesc);
        $sdScore    = ($seoDescLen >= 120 && $seoDescLen <= 160) ? 12.5 : ($seoDescLen > 0 ? 6 : 0);
        if ($seoDescLen < 120) $issues[] = "Meta description too short ({$seoDescLen} chars — aim for 120–160)";
        $breakdown['meta_description'] = $sdScore;

        // 8. Reading time / content depth (0–12.5)
        $readingTime = $blog->reading_time ?? round($wordCount / 200);
        $rtScore     = $readingTime >= 7 ? 12.5 : ($readingTime >= 5 ? 10 : ($readingTime >= 3 ? 6 : 3));
        $breakdown['reading_depth'] = $rtScore;

        $total = array_sum(array_values($breakdown));
        return [(int) round($total), $breakdown, $issues];
    }

    private function autoFixIssues(AiProviderService $ai, Blog $blog, array $issues): array
    {
        $updates = [];
        $content = strip_tags($blog->content ?? '');

        // Auto-fix missing/short excerpt
        if (empty($blog->excerpt) || strlen($blog->excerpt) < 80) {
            try {
                $excerpt = $ai->generate(
                    "Write a compelling 140–160 character meta excerpt for this blog: \"{$blog->title}\"\nContent intro: " . substr($content, 0, 400),
                    'Write concise, keyword-rich blog excerpts.',
                    80
                );
                if (strlen($excerpt) >= 80) {
                    $updates['excerpt'] = trim($excerpt);
                }
            } catch (\Throwable) {}
        }

        // Auto-fix missing SEO title
        if (empty($blog->seo_title) || strlen($blog->seo_title) < 50) {
            try {
                $keyword  = $blog->target_keyword ?? '';
                $seoTitle = $ai->generate(
                    "Write an SEO title (50–60 chars) for a blog titled \"{$blog->title}\"" .
                    ($keyword ? " targeting keyword '{$keyword}'" : '') .
                    ". Include the keyword naturally. No quotes.",
                    'Write optimized SEO titles.',
                    40
                );
                if (strlen($seoTitle) >= 50 && strlen($seoTitle) <= 65) {
                    $updates['seo_title'] = trim($seoTitle);
                }
            } catch (\Throwable) {}
        }

        // Auto-fix missing meta description
        if (empty($blog->seo_description) || strlen($blog->seo_description) < 120) {
            try {
                $keyword = $blog->target_keyword ?? '';
                $seoDesc = $ai->generate(
                    "Write a meta description (130–155 chars) for blog titled \"{$blog->title}\"" .
                    ($keyword ? " targeting keyword '{$keyword}'" : '') .
                    ". Include a clear benefit and subtle CTA. No quotes.",
                    'Write compelling meta descriptions.',
                    80
                );
                if (strlen($seoDesc) >= 120) {
                    $updates['seo_description'] = trim($seoDesc);
                }
            } catch (\Throwable) {}
        }

        return $updates;
    }
}
