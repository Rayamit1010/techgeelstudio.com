<?php

namespace App\Services;

use App\Models\Blog;
use App\Support\KeywordSimilarity;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Evidence-based blog topic selection.
 *
 * Topics used to come from a static keyword table, which is how the corpus ended
 * up with 27 posts chasing one query. This picks them from signals that can
 * actually be measured:
 *
 *   1. COMPETITOR MOMENTUM — what the competition published recently, read from
 *      their own RSS/sitemaps. Two independent competitors on the same theme in
 *      the last few weeks is a real signal.
 *   2. TREND PRESENCE      — Google Trends (IN), Hacker News, Reddit.
 *   3. COVERAGE GAP        — themes we have not written about, judged with the
 *      same KeywordSimilarity used by the cannibalisation guard, so research can
 *      never propose a rephrase of something we already rank for.
 *
 * DELIBERATELY NOT PRODUCED: search volume, keyword difficulty, CPC, traffic or
 * CTR estimates. There is no free source for those, and inventing them would be
 * the same fabrication problem we removed from the site. Wire a SERP/keyword API
 * in later and they can be added as real inputs.
 */
class TopicResearchService
{
    /** Competitor feeds. Sitemaps work too — anything with dated <item>/<url>. */
    public const COMPETITORS = [
        'webfx'         => 'https://www.webfx.com/blog/feed/',
        'webkul'        => 'https://webkul.com/blog/feed/',
        'seodiscovery'  => 'https://www.seodiscovery.com/blog/feed/',
        'searchengineland' => 'https://searchengineland.com/feed',
        'semrush'       => 'https://www.semrush.com/blog/feed/',
        'ahrefs'        => 'https://ahrefs.com/blog/feed/',
    ];

    private const UA = 'Mozilla/5.0 (compatible; TechGeekStudioResearch/1.0; +https://techgeekstudio.com)';

    /** Words that carry no topical signal when mining titles. */
    private const NOISE = [
        'the','a','an','and','or','for','to','of','in','on','with','your','you','how','what','why',
        'is','are','best','top','guide','complete','vs','from','at','by','it','this','that','can',
        'will','do','does','new','you','we','our','their','its','use','using','need','know','about',
        'get','make','made','more','most','less','than','into','out','up','down','when','where',
        'who','which','should','could','would','has','have','been','was','were','be','been','2026',
        'user','explained','tool','tools','way','ways','tips','tip','things','thing',
    ];

    /* ------------------------------------------------------------ sources -- */

    /** Recent competitor posts: [['title'=>, 'date'=>, 'source'=>], ...] */
    public function competitorPosts(int $perFeed = 20): array
    {
        $out = [];

        foreach (self::COMPETITORS as $name => $url) {
            try {
                $res = Http::withHeaders(['User-Agent' => self::UA])->timeout(25)->get($url);
                if (! $res->successful()) {
                    Log::info("[Research] {$name} feed HTTP {$res->status()}");
                    continue;
                }

                $xml = $res->body();
                // RSS <item><title>..</title><pubDate>..</pubDate>
                preg_match_all('#<item\b.*?</item>#si', $xml, $items);
                $count = 0;
                foreach ($items[0] as $item) {
                    if ($count >= $perFeed) break;
                    if (! preg_match('#<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</title>#si', $item, $t)) continue;
                    preg_match('#<pubDate>(.*?)</pubDate>#si', $item, $d);

                    $title = html_entity_decode(strip_tags(trim($t[1])), ENT_QUOTES | ENT_HTML5, 'UTF-8');
                    if ($title === '') continue;

                    $out[] = [
                        'title'  => $title,
                        'date'   => isset($d[1]) ? trim($d[1]) : null,
                        'source' => $name,
                    ];
                    $count++;
                }
            } catch (\Throwable $e) {
                Log::info("[Research] {$name} feed failed: " . $e->getMessage());
            }
        }

        return $out;
    }

    /** Trending terms from Google Trends (IN) + Hacker News. */
    public function trendTerms(): array
    {
        $terms = [];

        try {
            $res = Http::withHeaders(['User-Agent' => self::UA])->timeout(20)
                ->get('https://trends.google.com/trending/rss?geo=IN');
            if ($res->successful()) {
                preg_match_all('#<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</title>#si', $res->body(), $m);
                foreach (array_slice($m[1] ?? [], 1) as $t) {   // first title is the feed name
                    $t = trim(html_entity_decode($t, ENT_QUOTES | ENT_HTML5, 'UTF-8'));
                    if ($t !== '') $terms[] = $t;
                }
            }
        } catch (\Throwable $e) {
            Log::info('[Research] Google Trends failed: ' . $e->getMessage());
        }

        try {
            $res = Http::timeout(20)->get('https://hn.algolia.com/api/v1/search_by_date', [
                'tags' => 'story', 'hitsPerPage' => 40,
            ]);
            if ($res->successful()) {
                foreach ($res->json('hits', []) as $hit) {
                    if (! empty($hit['title'])) $terms[] = $hit['title'];
                }
            }
        } catch (\Throwable $e) {
            Log::info('[Research] Hacker News failed: ' . $e->getMessage());
        }

        return $terms;
    }

    /* ------------------------------------------------------------ scoring -- */

    /** Meaningful tokens from a title. */
    private function tokens(string $text): array
    {
        $clean = strtolower(preg_replace('/[^a-z0-9\s]/i', ' ', $text));
        $words = array_filter(preg_split('/\s+/', trim($clean)), fn ($w) => mb_strlen($w) > 2);

        return array_values(array_diff($words, self::NOISE));
    }

    /** Two/three-word phrases — a topic is rarely a single word. */
    private function phrases(string $text): array
    {
        $t = $this->tokens($text);
        $out = [];
        for ($i = 0; $i < count($t) - 1; $i++) {
            $out[] = $t[$i] . ' ' . $t[$i + 1];
            if (isset($t[$i + 2])) $out[] = $t[$i] . ' ' . $t[$i + 1] . ' ' . $t[$i + 2];
        }

        return $out;
    }

    /**
     * Rank candidate topics with the evidence behind each one.
     *
     * @return array<int, array{phrase:string,score:int,competitors:array,trend_hits:int,evidence:array,covered:bool}>
     */
    public function rankTopics(int $limit = 10): array
    {
        $posts  = $this->competitorPosts();
        $trends = $this->trendTerms();

        // What we already cover — used to reject rephrasings, not just exact dupes.
        $ourKeywords = Blog::whereIn('status', ['published', 'scheduled', 'ai_review', 'draft'])
            ->whereNotNull('target_keyword')
            ->pluck('target_keyword')
            ->map(fn ($k) => strtolower(trim((string) $k)))
            ->all();

        // Count each phrase, tracking WHICH competitors used it (breadth beats
        // one competitor repeating itself).
        $agg = [];
        foreach ($posts as $p) {
            foreach (array_unique($this->phrases($p['title'])) as $phrase) {
                $agg[$phrase]['sources'][$p['source']] = true;
                $agg[$phrase]['titles'][] = $p['title'];
            }
        }

        $trendBlob = strtolower(implode(' | ', $trends));

        $ranked = [];
        foreach ($agg as $phrase => $data) {
            $sources = array_keys($data['sources']);
            if (count($sources) < 2) continue;          // needs corroboration

            // Coverage uses topicOverlap (geo-blind, containment-based), NOT
            // score(). score() is geo-aware for cannibalisation, which made a
            // bare "google ads" look uncovered simply because every post we own
            // is city-qualified.
            $covered = false;
            foreach ($ourKeywords as $k) {
                if (KeywordSimilarity::topicOverlap($phrase, $k) >= 0.7) {
                    $covered = true;
                    break;
                }
            }

            $trendHits = substr_count($trendBlob, $phrase);

            // Breadth of competitor coverage dominates; trends add urgency; an
            // uncovered gap is the whole point of the exercise. Specificity is
            // rewarded because a broad head term ("seo strategy") is brutally
            // contested, while a precise emerging one ("generative engine
            // optimization") is winnable — which is what we actually want.
            $score = (count($sources) * 10)
                + ($trendHits * 6)
                + ($covered ? 0 : 15)
                + (str_word_count($phrase) >= 3 ? 8 : 0);

            $ranked[] = [
                'phrase'      => $phrase,
                'score'       => $score,
                'competitors' => $sources,
                'trend_hits'  => $trendHits,
                'covered'     => $covered,
                'evidence'    => array_slice(array_unique($data['titles']), 0, 3),
            ];
        }

        usort($ranked, fn ($a, $b) => $b['score'] <=> $a['score']);

        // Collapse candidates that describe the SAME topic. Phrase similarity
        // alone isn't enough: "generative engine", "engine optimization" and
        // "optimization geo" are all Generative Engine Optimization but share
        // too few words to match, so they ate three of the top slots. If two
        // candidates were mined from the same article titles, they're one topic
        // — keep the more specific (longer) phrase and merge the evidence.
        $final = [];
        foreach ($ranked as $cand) {
            $mergedInto = null;

            foreach ($final as $idx => $kept) {
                $sharedEvidence = array_intersect($cand['evidence'], $kept['evidence']);
                $samePhrase = KeywordSimilarity::score($cand['phrase'], $kept['phrase']) >= 0.5;

                if ($sharedEvidence || $samePhrase) {
                    $mergedInto = $idx;
                    break;
                }
            }

            if ($mergedInto === null) {
                $final[] = $cand;
            } else {
                $kept = $final[$mergedInto];
                // Prefer the longer phrase — "generative engine optimization"
                // is a usable topic, "engine optimization" is a fragment.
                if (str_word_count($cand['phrase']) > str_word_count($kept['phrase'])) {
                    $kept['phrase'] = $cand['phrase'];
                    $kept['covered'] = $cand['covered'];
                }
                $kept['competitors'] = array_values(array_unique(array_merge($kept['competitors'], $cand['competitors'])));
                $kept['evidence']    = array_slice(array_values(array_unique(array_merge($kept['evidence'], $cand['evidence']))), 0, 3);
                $kept['trend_hits']  = max($kept['trend_hits'], $cand['trend_hits']);
                $kept['score']       = (count($kept['competitors']) * 10)
                    + ($kept['trend_hits'] * 6)
                    + ($kept['covered'] ? 0 : 15)
                    + (str_word_count($kept['phrase']) >= 3 ? 8 : 0);
                $final[$mergedInto]  = $kept;
            }
        }

        usort($final, fn ($a, $b) => $b['score'] <=> $a['score']);

        return array_slice($final, 0, $limit);
    }

    /** Best uncovered opportunity, or null when everything is already covered. */
    public function bestOpportunity(): ?array
    {
        foreach ($this->rankTopics(20) as $c) {
            if (! $c['covered']) return $c;
        }

        return null;
    }
}
