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
}
