<?php

namespace App\Services;

use App\Models\Blog;
use Illuminate\Support\Collection;

/**
 * InternalLinkService — builds the internal link mesh across the blog corpus.
 *
 * The corpus had ZERO internal links (126 posts, all orphaned), so no link
 * equity flowed between articles and nothing pointed at the commercial pages.
 * This adds contextual links in two directions:
 *
 *   1. FORWARD  — a post links out to the most topically-related other posts
 *                 and to the service/tool page its keyword implies.
 *   2. BACKWARD — when a new post is published, a few older related posts are
 *                 updated to link *to* it, so new content is discoverable and
 *                 doesn't sit at the bottom of the link graph.
 *
 * Matching is deterministic (keyword/tag/category overlap), not AI — it is free,
 * repeatable, and cannot hallucinate a link target that doesn't exist.
 *
 * Content is Markdown. Links are inserted as [anchor](/path/) on the FIRST
 * natural occurrence of an anchor phrase, and never inside headings, code
 * fences, or an existing link.
 */
class InternalLinkService
{
    /** Hard ceiling so posts read naturally and don't look spammy. */
    public const MAX_LINKS_PER_POST = 6;

    /** Commercial destinations, matched on the phrases buyers actually use. */
    private const MONEY_PAGES = [
        '/services/seo/'                      => ['seo services', 'search engine optimization', 'seo agency', 'seo company'],
        '/services/ppc/'                      => ['ppc', 'pay per click', 'paid ads', 'ppc management'],
        '/services/google-ads/'               => ['google ads', 'adwords', 'google advertising'],
        '/services/social-media/'             => ['social media marketing', 'social media management'],
        '/services/web-design/'               => ['web design', 'website design', 'website development'],
        '/services/content-marketing/'        => ['content marketing', 'content strategy'],
        '/services/local-seo/'                => ['local seo', 'google business profile', 'map pack'],
        '/services/shopify/'                  => ['shopify development', 'shopify store'],
        '/services/app-development/'          => ['app development', 'mobile app development'],
        '/services/ai-agents/'                => ['ai agent', 'ai agents', 'ai chatbot'],
        '/services/ai-automation/'            => ['ai automation', 'marketing automation'],
        '/services/email-marketing/'          => ['email marketing', 'email campaigns'],
        '/services/whatsapp-marketing/'       => ['whatsapp marketing', 'whatsapp automation'],
        '/tools/seo-roi-calculator/'          => ['seo roi', 'roi of seo', 'seo return on investment'],
        '/tools/cost-per-lead-calculator/'    => ['cost per lead', 'cpl'],
        '/tools/ad-budget-calculator/'        => ['ad budget', 'advertising budget'],
        '/tools/ai-agent-savings-calculator/' => ['automation savings', 'ai roi'],
        '/free-audit/'                        => ['free audit', 'website audit'],
    ];

    /** Published posts, minimally hydrated, cached for the run. */
    private ?Collection $index = null;

    public function index(): Collection
    {
        return $this->index ??= Blog::query()
            ->where('status', 'published')
            ->get(['id', 'slug', 'title', 'target_keyword', 'tags', 'category_id']);
    }

    public function forget(): void
    {
        $this->index = null;
    }

    /** Normalise for comparison: lowercase, strip punctuation, collapse spaces. */
    private function norm(string $s): string
    {
        return trim(preg_replace('/\s+/', ' ', strtolower(preg_replace('/[^a-z0-9\s]/i', ' ', $s))));
    }

    /** Meaningful words only — stopwords would match everything. */
    private function tokens(string $s): array
    {
        $stop = ['the','a','an','and','or','for','to','of','in','on','with','your','you','how','what','why','is','are','best','guide','complete','2026','2025','india','indian','vs','from','at','by','it','this','that','can','will','do','does'];
        return array_values(array_diff(array_filter(explode(' ', $this->norm($s))), $stop));
    }

    /**
     * Relevance between two posts: shared keyword/title tokens + tag and
     * category overlap. Higher is more related.
     */
    private function score(object $a, object $b): int
    {
        $at = array_merge($this->tokens((string) $a->title), $this->tokens((string) ($a->target_keyword ?? '')));
        $bt = array_merge($this->tokens((string) $b->title), $this->tokens((string) ($b->target_keyword ?? '')));
        $score = count(array_intersect(array_unique($at), array_unique($bt))) * 2;

        $atags = collect((array) ($a->tags ?? []))->map(fn ($t) => $this->norm((string) $t))->all();
        $btags = collect((array) ($b->tags ?? []))->map(fn ($t) => $this->norm((string) $t))->all();
        $score += count(array_intersect($atags, $btags)) * 3;

        if (($a->category_id ?? null) && $a->category_id === ($b->category_id ?? null)) {
            $score += 2;
        }

        return $score;
    }

    /** The N most related OTHER published posts. */
    public function relatedTo(Blog $blog, int $limit = 4): Collection
    {
        return $this->index()
            ->reject(fn ($p) => $p->id === $blog->id)
            ->map(fn ($p) => tap($p, fn ($x) => $x->_score = $this->score($blog, $p)))
            ->filter(fn ($p) => $p->_score >= 4)      // require real overlap, not one stray word
            ->sortByDesc('_score')
            ->take($limit)
            ->values();
    }

    /**
     * Insert a Markdown link on the first safe occurrence of $phrase.
     * Returns null when no safe slot exists (already linked, only in a heading,
     * inside code, etc.) so the caller can try the next candidate.
     */
    private function injectLink(string $content, string $phrase, string $url): ?string
    {
        $phrase = trim($phrase);
        // Very long anchors read as keyword stuffing; very short ones are ambiguous.
        if (mb_strlen($phrase) < 7 || mb_strlen($phrase) > 55) return null;
        if (stripos($content, $phrase) === false) return null;
        if (str_contains($content, "]({$url})")) return null;   // already links there

        $lines = explode("\n", $content);
        $inFence = false;

        foreach ($lines as $i => $line) {
            if (preg_match('/^\s*```/', $line)) { $inFence = !$inFence; continue; }
            if ($inFence) continue;
            if (preg_match('/^\s{0,3}#/', $line)) continue;      // never link a heading
            if (preg_match('/^\s*[>|]/', $line)) continue;       // skip quotes/tables
            if (stripos($line, $phrase) === false) continue;
            if (preg_match('/\[[^\]]*\]\([^)]*\)/', $line)) continue; // line already has a link

            // Whole-phrase, case-insensitive, first occurrence on this line.
            $replaced = preg_replace(
                '/\b(' . preg_quote($phrase, '/') . ')\b/i',
                '[$1](' . $url . ')',
                $line,
                1,
                $count
            );
            if ($count > 0) {
                $lines[$i] = $replaced;
                return implode("\n", $lines);
            }
        }

        return null;
    }

    /**
     * Add forward links to one post. Returns ['content' => string, 'added' => array].
     * Does NOT save — the caller decides (so it can be dry-run).
     */
    public function linkify(Blog $blog, int $max = self::MAX_LINKS_PER_POST): array
    {
        $content = (string) $blog->content;
        $added   = [];

        // 1) Commercial pages — RANKED BY TOPICAL RELEVANCE, not array order.
        // A phrase appearing in the title/target keyword means the post is
        // actually about that service; a passing mention in the body is weak.
        // Without this an app-development post links to PPC and Local SEO
        // simply because those words appear in a boilerplate paragraph.
        $subject = $this->norm($blog->title . ' ' . ($blog->target_keyword ?? ''));
        $ranked  = [];
        foreach (self::MONEY_PAGES as $url => $phrases) {
            $best = 0;
            foreach ($phrases as $phrase) {
                $p = $this->norm($phrase);
                if ($p !== '' && str_contains($subject, $p)) {
                    $best = max($best, 10 + mb_strlen($p));   // longer match = more specific
                } elseif (stripos($content, $phrase) !== false) {
                    $best = max($best, 1);
                }
            }
            if ($best > 0) {
                $ranked[$url] = $best;
            }
        }
        arsort($ranked);

        // Count commercial links ALREADY in the body toward the cap. Without
        // this the cap only limits links added in the current pass, so every
        // re-run would bolt another weak money link on and they'd accumulate.
        $existingMoney = 0;
        foreach (array_keys(self::MONEY_PAGES) as $mUrl) {
            if (str_contains($content, "]({$mUrl})")) {
                $existingMoney++;
            }
        }

        foreach ($ranked as $url => $rank) {
            if ($existingMoney + count($added) >= 2) break;   // at most 2 money links total
            // The SECOND commercial link must be genuinely on-topic (matched in
            // the title/keyword, score >= 10). Otherwise a passing body mention
            // would bolt the same "paid ads -> /services/ppc/" onto every post,
            // which is both irrelevant and an obvious automated footprint.
            if (($existingMoney + count($added)) >= 1 && $rank < 10) break;
            // Try the most specific phrase first so the anchor reads naturally.
            $phrases = self::MONEY_PAGES[$url];
            usort($phrases, fn ($a, $b) => mb_strlen($b) <=> mb_strlen($a));
            foreach ($phrases as $phrase) {
                $next = $this->injectLink($content, $phrase, $url);
                if ($next !== null) {
                    $content = $next;
                    $added[] = ['url' => $url, 'anchor' => $phrase, 'type' => 'money'];
                    break;
                }
            }
        }

        // 2) Related posts — anchor on their target keyword, else their title.
        foreach ($this->relatedTo($blog, 8) as $rel) {
            if (count($added) >= $max) break;
            $url = '/blog/' . $rel->slug . '/';
            foreach (array_filter([$rel->target_keyword, $rel->title]) as $candidate) {
                $next = $this->injectLink($content, (string) $candidate, $url);
                if ($next !== null) {
                    $content = $next;
                    $added[] = ['url' => $url, 'anchor' => (string) $candidate, 'type' => 'post'];
                    break;
                }
            }
        }

        return ['content' => $content, 'added' => $added];
    }

    /** Marker so the related block is only ever added/replaced, never duplicated. */
    private const RELATED_HEADING = '## Related reading';

    /**
     * Append a "Related reading" list of the most related posts.
     *
     * Inline linking only fires when one post happens to contain another's
     * exact title, which is rare — so on its own it produces almost no
     * post-to-post links and no topic clusters. This guarantees every article
     * connects to its cluster siblings, which is what actually signals topical
     * authority. Idempotent: an existing block is replaced, not stacked.
     *
     * Returns ['content' => string, 'added' => array].
     */
    public function appendRelatedSection(Blog $blog, int $count = 3): array
    {
        $related = $this->relatedTo($blog, $count);
        if ($related->isEmpty()) {
            return ['content' => (string) $blog->content, 'added' => []];
        }

        // Strip a previously generated block so re-runs stay clean.
        $content = preg_replace(
            '/\n*' . preg_quote(self::RELATED_HEADING, '/') . '.*$/s',
            '',
            (string) $blog->content
        );

        $lines = [];
        foreach ($related as $rel) {
            $lines[] = '- [' . trim((string) $rel->title) . '](/blog/' . $rel->slug . '/)';
        }

        $content = rtrim($content) . "\n\n" . self::RELATED_HEADING . "\n\n" . implode("\n", $lines) . "\n";

        return [
            'content' => $content,
            'added'   => $related->map(fn ($r) => ['url' => '/blog/' . $r->slug . '/', 'anchor' => $r->title, 'type' => 'related'])->all(),
        ];
    }

    /**
     * Point a few older related posts AT $new, so fresh content is reachable
     * from established pages instead of being an orphan.
     */
    public function addBacklinks(Blog $new, int $max = 3): array
    {
        $done = [];
        $url  = '/blog/' . $new->slug . '/';

        foreach ($this->relatedTo($new, 10) as $rel) {
            if (count($done) >= $max) break;

            $older = Blog::find($rel->id);
            if (! $older || $older->id === $new->id) continue;

            foreach (array_filter([$new->target_keyword, $new->title]) as $candidate) {
                $next = $this->injectLink((string) $older->content, (string) $candidate, $url);
                if ($next !== null) {
                    $older->content = $next;
                    $older->saveQuietly();               // no touch of published_at
                    $done[] = ['from' => $older->slug, 'anchor' => (string) $candidate];
                    break;
                }
            }
        }

        return $done;
    }
}
