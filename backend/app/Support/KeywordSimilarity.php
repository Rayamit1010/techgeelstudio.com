<?php

namespace App\Support;

/**
 * Topical similarity between two target keywords.
 *
 * Shared by the autopilot's cannibalisation guard (don't publish a rephrase of
 * something we already cover) and the consolidation command (find the existing
 * clusters). Kept in one place so the two can never disagree about what counts
 * as a duplicate.
 */
final class KeywordSimilarity
{
    /**
     * Words with no topical signal here. "company"/"services"/"india" appear in
     * nearly every keyword, so leaving them in makes everything look similar to
     * everything else.
     */
    public const STOPWORDS = [
        'the','a','an','and','or','for','to','of','in','on','with','your','you','how','what','why',
        'is','are','best','top','guide','complete','2026','2025','vs','from','at',
        'by','it','this','that','can','will','do','does','services','service','company','companies',
        // Synonyms of "company". Treating only some as noise made
        // "seo company mumbai" vs "seo agency mumbai" look like different
        // topics purely because "agency" survived tokenisation.
        'agency','agencies','firm','firms','consultant','consultants','consultancy',
        'expert','experts','specialist','specialists','provider','providers','solutions',
    ];

    /**
     * Places we target separately on purpose — cities (see lib/location-data.ts)
     * AND countries. Geography is a differentiator, never a duplicate.
     *
     * "india"/"indian" deliberately are NOT stopwords: treating them as noise
     * while "usa" stayed meaningful made an India post look like a duplicate of
     * a USA post and it was nearly canonicalised onto the wrong pillar.
     */
    public const TARGET_GEOS = [
        // cities
        'mumbai','delhi','bangalore','bengaluru','hyderabad','chennai','kolkata','pune','ahmedabad',
        'noida','gurgaon','gurugram','jaipur','dubai','london','singapore','sydney','toronto',
        'frankfurt','york',
        // countries / regions
        'india','indian','usa','us','america','american','uk','britain','british','uae','emirates',
        'canada','canadian','australia','australian',
    ];

    /**
     * Qualifiers that make a page a DIFFERENT page on the same subject.
     *
     * Same reasoning as TARGET_GEOS, one axis over. Jaccard treats every token
     * equally, so a candidate that merely ADDS a qualifier to a covered head
     * term scores high on the shared head alone:
     *
     *   "mobile app development case studies india"
     *   "mobile app development company india"      -> 3/5 = 0.60
     *
     * which is exactly THRESHOLD, so it was rejected as a duplicate. But a case
     * study, a pricing calculator and a company listing are three different
     * pages serving three different searches. Blocking them is not preventing
     * cannibalisation, it is refusing to write.
     *
     * Three axes, all genuine differentiators:
     *  - FORMAT / INTENT: what kind of page is this
     *  - TECHNOLOGY: which stack the reader is searching for
     *  - SEGMENT: who it is for
     */
    public const DIFFERENTIATORS = [
        // format / intent
        'case','study','studies','pricing','price','cost','costs','calculator','checklist',
        'template','templates','example','examples','tutorial','comparison','compare','review',
        'reviews','alternative','alternatives','mistake','mistakes','trend','trends','statistic',
        'statistics','choose','choosing','checklist','process','timeline','requirements',
        // technology
        'flutter','react','native','swift','kotlin','android','ios','wordpress','shopify',
        'magento','laravel','nodejs','node','python','php','saas','ecommerce',
        // segment
        'enterprise','startup','startups','smb','freelance','agency-side','b2b','b2c',
    ];

    /** Treat >= this as "the same topic". */
    public const THRESHOLD = 0.6;

    /** Meaningful token set for a keyword. */
    public static function tokens(string $keyword): array
    {
        $clean = strtolower(preg_replace('/[^a-z0-9\s]/i', ' ', $keyword));
        $words = array_filter(preg_split('/\s+/', trim($clean)));

        return array_values(array_unique(array_diff($words, self::STOPWORDS)));
    }

    /**
     * Jaccard similarity of the meaningful tokens, 0.0-1.0.
     *
     * City-aware: differing city tokens force 0.0, because a city-targeted page
     * is a deliberate variant, not a duplicate. Without that,
     * "digital marketing agency india" vs "...mumbai" scores 0.75 and would be
     * wrongly treated as the same topic.
     */
    public static function score(string $a, string $b): float
    {
        $ta = self::tokens($a);
        $tb = self::tokens($b);
        if (! $ta || ! $tb) return 0.0;

        // Compare place tokens as sets — "india" vs "indian" must not count as
        // a difference, but "india" vs "usa" must.
        $norm = static function (array $t): array {
            $g = array_values(array_intersect($t, self::TARGET_GEOS));
            $g = array_map(static fn ($x) => match ($x) {
                'indian' => 'india', 'american', 'us' => 'usa', 'british' => 'uk',
                'canadian' => 'canada', 'australian' => 'australia', 'emirates' => 'uae',
                'bengaluru' => 'bangalore',
                default => $x,
            }, $g);
            sort($g);
            return array_values(array_unique($g));
        };
        if ($norm($ta) !== $norm($tb)) return 0.0;

        // Differing qualifiers mean different pages, same as differing cities.
        // "flutter app development india" is not a duplicate of
        // "app development india", and a "pricing calculator" page is not a
        // duplicate of a "company" page.
        $quals = static function (array $t): array {
            $q = array_values(array_intersect($t, self::DIFFERENTIATORS));
            sort($q);
            return $q;
        };
        if ($quals($ta) !== $quals($tb)) return 0.0;

        // Places already matched, so drop them from the topical comparison —
        // otherwise "india" inflates similarity between unrelated India posts.
        $ta = array_values(array_diff($ta, self::TARGET_GEOS));
        $tb = array_values(array_diff($tb, self::TARGET_GEOS));
        if (! $ta || ! $tb) return 0.0;

        $union = count(array_unique(array_merge($ta, $tb)));

        return $union ? count(array_intersect($ta, $tb)) / $union : 0.0;
    }

    /** True when the two keywords target effectively the same query. */
    public static function isDuplicate(string $a, string $b): bool
    {
        return strtolower(trim($a)) === strtolower(trim($b))
            || self::score($a, $b) >= self::THRESHOLD;
    }

    /**
     * Subject overlap, IGNORING geography — "do we write about this at all?"
     *
     * Distinct from score(), which is deliberately geo-aware because
     * "seo agency mumbai" and "seo agency delhi" are separate pages that must
     * not be merged. For topic RESEARCH the opposite is true: every Google Ads
     * post we own is city-qualified, so a geo-aware comparison scored a bare
     * "google ads" at 0.0 against all of them and reported it as an uncovered
     * gap — despite a shelf full of Google Ads content.
     */
    public static function topicOverlap(string $a, string $b): float
    {
        $ta = array_values(array_diff(self::tokens($a), self::TARGET_GEOS));
        $tb = array_values(array_diff(self::tokens($b), self::TARGET_GEOS));
        if (! $ta || ! $tb) return 0.0;

        // Containment, not Jaccard: "google ads" is fully contained in
        // "google ads management cost", which means the subject IS covered even
        // though the longer phrase dilutes a symmetric overlap score.
        $shared = count(array_intersect($ta, $tb));

        return $shared / min(count($ta), count($tb));
    }
}
