<?php

namespace App\Agents;

use App\Models\AgentTask;
use App\Models\Blog;
use App\Models\Page;
use App\Services\RenderedPageMetadataService;
use Illuminate\Support\Facades\Mail;

/**
 * SeoContentGapAgent
 *
 * Runs weekly — audits the entire content library for SEO gaps and
 * emails a prioritised fix list to the content team.
 *
 * Checks performed:
 *  1. Missing or short SEO title/description on blogs & pages
 *  2. Blog posts with no target keyword
 *  3. Very short posts (< 300 words) that may be thin content
 *  4. Published pages missing OG image
 *  5. AI-generated content with low tone score (< 0.6) → needs humanising
 *  6. Blogs with no tags → harder to cross-link
 *  7. Content published > 6 months ago with no keyword set → stale
 */
class SeoContentGapAgent extends BaseAgent
{
    protected function key(): string { return 'seo_content_gap'; }

    protected function handlesTasks(): bool
    {
        return true;
    }

    /**
     * Answer a content-decay question about specific pages.
     *
     * findGaps() scans every published post; this filters that to the pages the
     * task actually names. The scan is a database read, not a crawl, so
     * filtering afterwards is cheaper than a second traversal and keeps one
     * definition of what a "gap" is.
     *
     * Reports honestly when it finds nothing: "no decay signals" is a real
     * answer to "is this content decay?", not a failure.
     */
    /**
     * Top the autopilot's keyword pool back up.
     *
     * Fails (and so retries, then escalates to a person) when nothing distinct
     * can be found: an empty pool means the autopilot goes back to rewriting
     * old posts, which is worth a human's attention.
     */
    private function refillKeywordPool(AgentTask $task): AgentResult
    {
        $this->requirePermission('db.write.content');

        $userId = (int) ($task->inputs['user_id'] ?? 0);
        if ($userId <= 0) {
            return AgentResult::success('No autopilot user named by the task', ['matched' => 0]);
        }

        $pool   = app(\App\Services\KeywordPoolService::class);
        $before = $pool->eligible($userId)->count();

        if ($before >= \App\Services\KeywordPoolService::LOW_WATER) {
            return AgentResult::success("Keyword pool already has {$before} eligible keyword(s)", ['eligible' => $before]);
        }

        $out   = $pool->refill($userId);
        $after = $pool->eligible($userId)->count();

        if (! $out['added']) {
            return AgentResult::failure(sprintf(
                'Keyword pool still low (%d eligible): %d real queries considered, none distinct from existing posts',
                $after, $out['considered'],
            ));
        }

        return AgentResult::success(
            sprintf('Keyword pool refilled: +%d keyword(s), %d -> %d eligible', count($out['added']), $before, $after),
            ['added' => $out['added'], 'eligible_before' => $before, 'eligible_after' => $after, 'sources' => $out['sources']],
        );
    }

    protected function runTask(AgentTask $task): AgentResult
    {
        $this->requirePermission('db.read');

        if (($task->context['event'] ?? null) === 'KEYWORD_POOL_LOW') {
            return $this->refillKeywordPool($task);
        }

        $inputs = $task->inputs ?: [];

        $wanted = array_filter(array_map(
            fn ($v) => trim(basename(rtrim((string) $v, '/'))),
            (array) ($inputs['slugs'] ?? $inputs['slug'] ?? $inputs['urls'] ?? $inputs['url'] ?? []),
        ));

        // Signals that speak to decay specifically, rather than every gap type.
        $decaySignals = ['thin_content', 'stale_no_keyword', 'no_target_keyword', 'low_tone_score'];

        $all   = $this->findGaps();
        $found = [];

        foreach ($decaySignals as $signal) {
            foreach ($all[$signal] ?? [] as $row) {
                if ($wanted && ! in_array($row['slug'] ?? '', $wanted, true)) {
                    continue;
                }

                $found[$signal][] = ['slug' => $row['slug'] ?? null, 'id' => $row['id'] ?? null];
            }
        }

        $count = array_sum(array_map('count', $found));

        return AgentResult::success(
            $wanted
                ? sprintf('Checked %d named page(s); %d decay signal(s)', count($wanted), $count)
                : sprintf('Checked all published posts; %d decay signal(s)', $count),
            [
                'scope'          => $wanted ? array_values($wanted) : 'all_published',
                'signals_found'  => $count,
                'by_signal'      => array_map('count', $found),
                'pages'          => $found,
            ],
        );
    }

    protected function run(): AgentResult
    {
        $recipient = $this->cfg('report_email', config('mail.from.address', 'hello@techgeekstudio.com'));

        $gaps = $this->findGaps();
        $total = array_sum(array_map('count', $gaps));

        if ($total === 0) {
            $this->info('SEO audit: no gaps found');
            return AgentResult::success('No stored-content gaps found in this scan', ['total_gaps' => 0]);
        }

        $html    = $this->buildReport($gaps, $total);

        try {
            Mail::html($html, function ($mail) use ($recipient, $total) {
                $mail->to($recipient)
                     ->subject("SEO Content Gap Report — {$total} items need attention")
                     ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio SEO Agent');
            });

            $this->info('SEO gap report sent', ['recipient' => $recipient, 'total_gaps' => $total]);
            return AgentResult::success("SEO report sent — {$total} finding(s) and verification gap(s)", ['total_gaps' => $total, 'breakdown' => array_map('count', $gaps), 'findings' => $gaps]);

        } catch (\Throwable $e) {
            return AgentResult::failure('Report email failed: ' . $e->getMessage());
        }
    }

    private function findGaps(): array
    {
        $gaps = [
            'missing_seo_title'       => [],
            'missing_seo_description' => [],
            'no_target_keyword'       => [],
            'thin_content'            => [],
            'no_og_image'             => [],
            'og_verification_unavailable' => [],
            'low_tone_score'          => [],
            'no_tags'                 => [],
            'stale_no_keyword'        => [],
        ];

        // ── Blog audits ────────────────────────────────────────────────────
        Blog::where('status', 'published')->chunk(100, function ($blogs) use (&$gaps) {
            foreach ($blogs as $blog) {
                $ref = ['id' => $blog->id, 'slug' => $blog->slug, 'title' => $blog->title];

                if (empty($blog->seo_title) || strlen($blog->seo_title) < 20) {
                    $gaps['missing_seo_title'][] = $ref + ['type' => 'blog', 'current' => $blog->seo_title ?? '—'];
                }

                if (empty($blog->seo_description) || strlen($blog->seo_description) < 50) {
                    $gaps['missing_seo_description'][] = $ref + ['type' => 'blog', 'current_len' => strlen($blog->seo_description ?? '')];
                }

                if (empty($blog->target_keyword)) {
                    $gaps['no_target_keyword'][] = $ref + ['type' => 'blog'];
                }

                if (($blog->word_count ?? 0) < 300) {
                    $gaps['thin_content'][] = $ref + ['word_count' => $blog->word_count ?? 0];
                }

                // Higher ai_tone_score = MORE AI tells. This previously read
                // "< 0.6", which selected the cleanest posts on the site.
                if ($blog->ai_generated && ($blog->ai_tone_score ?? 0) >= 6) {
                    $gaps['low_tone_score'][] = $ref + ['tone_score' => $blog->ai_tone_score];
                }

                if (empty($blog->tags)) {
                    $gaps['no_tags'][] = $ref + ['type' => 'blog'];
                }

                $isStale = $blog->published_at && $blog->published_at->lt(now()->subMonths(6));
                if ($isStale && empty($blog->target_keyword)) {
                    $gaps['stale_no_keyword'][] = $ref + ['published' => $blog->published_at?->toDateString()];
                }
            }
        });

        // ── Page audits ────────────────────────────────────────────────────
        $rendered = new RenderedPageMetadataService;
        Page::where('is_published', true)->chunk(50, function ($pages) use (&$gaps, $rendered) {
            foreach ($pages as $page) {
                $ref = ['id' => $page->id, 'slug' => $page->slug, 'title' => $page->page_name];

                if (empty($page->seo_title) || strlen($page->seo_title) < 20) {
                    $gaps['missing_seo_title'][] = $ref + ['type' => 'page'];
                }

                if (empty($page->seo_description) || strlen($page->seo_description) < 50) {
                    $gaps['missing_seo_description'][] = $ref + ['type' => 'page'];
                }

                if (empty($page->og_image)) {
                    $evidence = $this->can('http.read')
                        ? $rendered->inspect((string) $page->slug)
                        : ['status' => 'unavailable', 'reason' => 'http.read permission is required'];
                    if ($evidence['status'] !== 'verified') {
                        $category = $evidence['status'] === 'missing' ? 'no_og_image' : 'og_verification_unavailable';
                        $gaps[$category][] = $ref + ['type' => 'page', 'evidence' => $evidence];
                    }
                }
            }
        });

        // Remove empty categories
        return array_filter($gaps, fn($list) => count($list) > 0);
    }

    private function buildReport(array $gaps, int $total): string
    {
        $week = now()->format('d M Y');

        $labelsMap = [
            'missing_seo_title'       => ['label' => 'Missing SEO Title',        'color' => '#FF3CAC', 'tip' => 'Add a 50–60 char keyword-rich title'],
            'missing_seo_description' => ['label' => 'Missing Meta Description', 'color' => '#FF3CAC', 'tip' => 'Add 120–160 char description with CTA'],
            'no_target_keyword'       => ['label' => 'No Target Keyword',         'color' => '#FF9D00', 'tip' => 'Set primary keyword to guide internal linking'],
            'thin_content'            => ['label' => 'Thin Content (<300 words)', 'color' => '#FF9D00', 'tip' => 'Expand to 600+ words with examples & FAQs'],
            'no_og_image'             => ['label' => 'No OG / Social Image',      'color' => '#7B2FFF', 'tip' => 'Add 1200×630 image for social sharing'],
            'og_verification_unavailable' => ['label' => 'OG Verification Unavailable', 'color' => '#8888AA', 'tip' => 'Stored image is empty; verify the public page before changing it'],
            'low_tone_score'          => ['label' => 'Low Human Tone Score',      'color' => '#7B2FFF', 'tip' => 'Re-run through HumanTone tool to humanise'],
            'no_tags'                 => ['label' => 'Missing Tags',              'color' => '#0AFF9D', 'tip' => 'Add 3–5 tags to improve cross-linking'],
            'stale_no_keyword'        => ['label' => 'Stale (6m+) No Keyword',   'color' => '#0AFF9D', 'tip' => 'Update + add keyword to recover old rankings'],
        ];

        $firstIssue = array_key_first(array_intersect_key($labelsMap, $gaps));
        $summary = "The audit found {$total} SEO gaps. Review the findings below.";
        if ($firstIssue !== null) {
            $summary .= ' Start with ' . strtolower($labelsMap[$firstIssue]['label']) . '.';
        }


        $tableRows = '';
        foreach ($gaps as $key => $items) {
            $meta   = $labelsMap[$key] ?? ['label' => $key, 'color' => '#888', 'tip' => ''];
            $count  = count($items);
            $sample = e(implode(', ', array_slice(array_column($items, 'slug'), 0, 3)));
            if (count($items) > 3) $sample .= ' …';

            $tableRows .= <<<ROW
<tr>
  <td style="color:{$meta['color']};font-weight:600;padding:10px 8px;border-bottom:1px solid rgba(255,255,255,.06)">{$meta['label']}</td>
  <td style="color:#F0F0FF;text-align:center;padding:10px 8px;border-bottom:1px solid rgba(255,255,255,.06)">{$count}</td>
  <td style="color:#8888AA;font-size:.82rem;padding:10px 8px;border-bottom:1px solid rgba(255,255,255,.06)">{$sample}</td>
  <td style="color:#0AFF9D;font-size:.80rem;padding:10px 8px;border-bottom:1px solid rgba(255,255,255,.06)">{$meta['tip']}</td>
</tr>
ROW;
        }

        return <<<HTML
<!DOCTYPE html><html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0D0D1F;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:700px;margin:0 auto;padding:40px 20px;">

  <div style="text-align:center;margin-bottom:24px;">
    <span style="color:#7B2FFF;font-family:monospace">&lt;</span>
    <span style="color:#F0F0FF;font-weight:900;font-size:1.2rem">TechGeek</span>
    <span style="color:#7B2FFF;font-family:monospace">/&gt;</span>
    <span style="color:#0AFF9D;font-family:monospace"> Studio</span>
    <p style="color:#8888AA;font-size:.82rem;margin:6px 0 0">SEO Content Gap Report · {$week}</p>
  </div>

  <!-- Summary -->
  <div style="background:linear-gradient(135deg,rgba(123,47,255,.15),rgba(10,255,157,.08));border:1px solid rgba(123,47,255,.4);border-radius:12px;padding:20px 24px;margin-bottom:24px;">
    <p style="color:#7B2FFF;font-weight:700;font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;margin:0 0 10px">Audit Summary</p>
    <p style="color:#D0D0E8;line-height:1.7;margin:0">{$summary}</p>
  </div>

  <!-- Score badge -->
  <div style="background:#13132a;border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:18px 24px;margin-bottom:24px;display:flex;align-items:center;">
    <span style="color:#FF3CAC;font-size:2.4rem;font-weight:900;margin-right:16px">{$total}</span>
    <div>
      <p style="color:#F0F0FF;font-weight:700;margin:0">Findings and Verification Gaps</p>
      <p style="color:#8888AA;font-size:.85rem;margin:4px 0 0">Review the evidence and verify unavailable checks before making changes</p>
    </div>
  </div>

  <!-- Gap Table -->
  <div style="background:#13132a;border:1px solid rgba(255,255,255,.08);border-radius:12px;overflow:hidden;margin-bottom:24px;">
    <table style="width:100%;border-collapse:collapse">
      <thead>
        <tr style="background:rgba(123,47,255,.2)">
          <th style="color:#7B2FFF;font-size:.75rem;text-transform:uppercase;letter-spacing:.08em;padding:10px 8px;text-align:left">Issue</th>
          <th style="color:#7B2FFF;font-size:.75rem;text-transform:uppercase;letter-spacing:.08em;padding:10px 8px;text-align:center">Count</th>
          <th style="color:#7B2FFF;font-size:.75rem;text-transform:uppercase;letter-spacing:.08em;padding:10px 8px;text-align:left">Sample Pages</th>
          <th style="color:#7B2FFF;font-size:.75rem;text-transform:uppercase;letter-spacing:.08em;padding:10px 8px;text-align:left">Quick Fix</th>
        </tr>
      </thead>
      <tbody>{$tableRows}</tbody>
    </table>
  </div>

  <div style="text-align:center;margin-bottom:20px;">
    <a href="https://techgeekstudio.com/dashboard/blog"
       style="display:inline-block;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;text-decoration:none;padding:12px 28px;border-radius:8px;font-weight:700;font-size:.9rem">
      Fix in Dashboard →
    </a>
  </div>

  <p style="text-align:center;color:#444;font-size:.75rem">
    Automated SEO audit by TechGeekStudio Agents v3 ·
    <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a>
  </p>
</div>
</body></html>
HTML;
    }
}
