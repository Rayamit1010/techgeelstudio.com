<?php

namespace App\Services;

use App\Models\Blog;
use App\Models\Keyword;
use App\Support\KeywordSimilarity;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;

/**
 * The autopilot's supply of topics it has not written about yet.
 *
 * For weeks every tracked keyword was rejected by the cannibalisation guard,
 * so the autopilot published nothing new and rewrote old posts instead - and
 * nothing noticed, because a refresh looks like work. This measures the
 * supply, and refills it from real search queries before it runs out.
 */
class KeywordPoolService
{
    /** Below this many eligible keywords, the pool is reported low. */
    public const LOW_WATER = 5;

    /** How many new keywords one refill aims to add. */
    public const REFILL_TARGET = 15;

    /** Seed topics explored per refill; rotated daily so refills cover different ground. */
    public const SEEDS_PER_REFILL = 4;

    /** The agency's services, phrased the way a searcher would. */
    public const SEEDS = [
        'seo services india',
        'digital marketing agency india',
        'ppc management services',
        'social media marketing agency',
        'website development company india',
        'mobile app development company india',
        'ai automation for small business',
        'ecommerce seo services',
        'local seo services',
        'content marketing services',
        'google ads agency',
        'lead generation services india',
    ];

    /** Queries from people who are not buyers or readers of an agency blog. */
    private const JUNK = [
        'near me', 'job', 'jobs', 'salary', 'course', 'courses', 'free', 'pdf', 'ppt',
        'meaning', 'definition', 'wikipedia', 'login', 'internship', 'certification',
        'udemy', 'reddit', 'quora', 'youtube', 'full form', 'syllabus',
    ];

    /**
     * Blog-shaped intent: a question, a comparison, a price, a "best of".
     *
     * The first live refill (2026-09-13) accepted "ecommerce seo services in
     * mumbai" and "website development company india" - searches for a
     * provider, which belong to the service and city pages. A blog post aimed
     * at them competes with those pages instead of feeding them.
     */
    private const INFORMATIONAL = '/^(how|what|why|when|which|who|is|are|can|should|do|does|best|top)\b|\b(vs|versus|cost|costs|price|prices|pricing|guide|checklist|template|examples|tips|ideas|benefits|mistakes|trends|comparison|alternatives)\b/';

    /** Words that make a query a search for a provider... */
    private const PROVIDER = '/\b(company|companies|agency|agencies|service|services|consultant|consultants|consultancy|firm|firms|freelancer|freelancers)\b/';

    /**
     * ...unless it is phrased as a question. Not "best"/"top": "best google ads
     * agency in india" is still a search for a provider, and an agency blog
     * post answering it is a self-ranking listicle competing with its own
     * service page. The third live refill added four of them.
     */
    private const LEADING_INTENT = '/^(how|what|why|when|which|who|is|are|can|should|do|does)\b/';

    /**
     * Indian cities. A provider search naming one ("best ppc management
     * services in noida") is exactly what the /services/{service}/{city} pages
     * target. The second live refill still added seven "best social media
     * marketing agency in <city>" topics - seven posts competing with seven
     * city pages, and with each other.
     */
    private const CITIES = [
        'mumbai', 'delhi', 'bangalore', 'bengaluru', 'hyderabad', 'chennai', 'kolkata', 'pune',
        'ahmedabad', 'noida', 'gurgaon', 'gurugram', 'jaipur', 'lucknow', 'chandigarh', 'indore',
        'surat', 'kochi', 'nagpur', 'bhopal', 'patna', 'vadodara', 'coimbatore', 'ghaziabad', 'faridabad',
    ];

    /**
     * Markets the site does not serve. The overseas city pages were retired
     * for 652 impressions and zero clicks, and the same first refill still
     * produced "singapore" and "dubai" topics.
     */
    private const FOREIGN = [
        'dubai', 'london', 'singapore', 'sydney', 'toronto', 'frankfurt', 'york', 'usa', 'america',
        'american', 'uk', 'britain', 'british', 'uae', 'emirates', 'canada', 'canadian', 'australia',
        'australian', 'indianapolis', 'california', 'texas', 'florida', 'germany', 'europe', 'malaysia',
        'philippines', 'pakistan', 'bangladesh', 'nepal', 'nigeria', 'kenya', 'qatar', 'saudi', 'oman', 'kuwait',
    ];

    public function __construct(private KeywordExpansionService $expansion)
    {
    }

    /** Tracked keywords that no existing post already covers. */
    public function eligible(int $userId, ?Collection $keywords = null): Collection
    {
        $keywords ??= Keyword::where('user_id', $userId)
            ->where('status', 'tracking')
            ->orderByDesc('search_volume')
            ->get();

        $written = $this->writtenKeywords($userId);

        // Calendar topics first, in calendar order; the rest keep their order
        // (sortBy is stable, so the caller's search_volume ordering survives).
        return $keywords
            ->filter(fn ($k) => ! $this->coveredBy((string) $k->keyword, $written))
            ->sortBy(fn ($k) => $k->calendar_rank ?? PHP_INT_MAX)
            ->values();
    }

    /**
     * Add real, distinct search queries to the pool.
     *
     * Sources, best first: informational queries Search Console already shows
     * the site for, then Google autocomplete around the agency's services.
     * Nothing is invented by a model - the weekly AI keyword step made up its
     * search volumes, and a pool of plausible topics nobody searches for is
     * how a site gets 1,247 impressions and zero clicks.
     *
     * @return array{added: string[], considered: int, sources: array<string,int>}
     */
    public function refill(int $userId, int $target = self::REFILL_TARGET, ?array $seeds = null): array
    {
        // A candidate may not repeat a written post OR a keyword already
        // tracked, or the pool fills with near-duplicates of itself.
        $taken = array_merge(
            $this->writtenKeywords($userId),
            Keyword::where('user_id', $userId)->pluck('keyword')
                ->map(fn ($k) => mb_strtolower(trim((string) $k)))->all(),
        );

        $added      = [];
        $considered = 0;
        $sources    = ['search_console' => 0, 'autocomplete' => 0];

        $consider = function (string $candidate, string $source) use (&$taken, &$added, &$considered, &$sources, $userId, $target): void {
            if (count($added) >= $target) {
                return;
            }

            $candidate = mb_strtolower(trim((string) preg_replace('/\s+/', ' ', $candidate)));
            $considered++;

            if (! $this->isWorthAPost($candidate) || $this->coveredBy($candidate, $taken)) {
                return;
            }

            Keyword::create(['user_id' => $userId, 'keyword' => $candidate, 'status' => 'tracking']);
            $taken[] = $candidate;
            $added[] = $candidate;
            $sources[$source]++;
        };

        foreach ($this->searchConsoleQueries() as $query) {
            $consider($query, 'search_console');
        }

        if ($seeds === null) {
            $offset = now()->dayOfYear % count(self::SEEDS);
            $seeds  = array_slice(array_merge(array_slice(self::SEEDS, $offset), array_slice(self::SEEDS, 0, $offset)), 0, self::SEEDS_PER_REFILL);
        }

        foreach ($seeds as $seed) {
            if (count($added) >= $target) {
                break;
            }

            $expanded = $this->expansion->expand($seed, false);

            foreach (array_merge($expanded['commercial'] ?? [], $expanded['questions'] ?? [], $expanded['long_tail'] ?? []) as $suggestion) {
                $consider((string) $suggestion, 'autocomplete');
            }
        }

        return ['added' => $added, 'considered' => $considered, 'sources' => $sources];
    }

    /** Queries the site already appears for, most-seen first. isWorthAPost() filters them. */
    private function searchConsoleQueries(): array
    {
        try {
            $rows = app(SearchConsoleService::class)->searchAnalytics(
                now()->subDays(90)->toDateString(),
                now()->subDays(2)->toDateString(),
                ['query'],
                250,
            ) ?? [];
        } catch (\Throwable $e) {
            Log::info('[KeywordPool] Search Console unavailable: ' . $e->getMessage());

            return [];
        }

        usort($rows, fn ($a, $b) => ($b['impressions'] ?? 0) <=> ($a['impressions'] ?? 0));

        return array_map(fn ($r) => mb_strtolower((string) ($r['keys'][0] ?? '')), $rows);
    }

    /** Would a blog post aimed at this query help the site? */
    public function isWorthAPost(string $query): bool
    {
        $query = mb_strtolower(trim($query));
        $words = str_word_count($query);

        if ($words < 3 || $words > 8 || str_contains($query, 'techgeek')) {
            return false;
        }

        if (! preg_match(self::INFORMATIONAL, $query)) {
            return false;
        }

        // Searches by people who want to BE an agency, not hire one: autocomplete
        // around "google ads agency" is mostly "how to start google ads agency".
        if (preg_match('/\b(start|starting|become|becoming|open|opening|sell|selling|create|setup|set up)\b.*\b(agency|agencies|company|business|services|account|freelancer)\b/', $query)) {
            return false;
        }

        $words = preg_split('/[^a-z]+/', $query) ?: [];

        if (array_intersect($words, self::FOREIGN)) {
            return false;
        }

        if (preg_match(self::PROVIDER, $query)
            && (! preg_match(self::LEADING_INTENT, $query) || array_intersect($words, self::CITIES))) {
            return false;
        }

        foreach (self::JUNK as $junk) {
            if (preg_match('/\b' . preg_quote($junk, '/') . '\b/u', $query)) {
                return false;
            }
        }

        return true;
    }

    private function writtenKeywords(int $userId): array
    {
        return Blog::where('author_id', $userId)
            ->whereIn('status', ['published', 'ai_review', 'scheduled', 'draft'])
            ->whereNotNull('target_keyword')
            ->pluck('target_keyword')
            ->map(fn ($k) => mb_strtolower(trim((string) $k)))
            ->all();
    }

    /** The keyword's words with geography removed, order-independent. */
    private function subject(string $keyword): string
    {
        $tokens = array_diff(KeywordSimilarity::tokens($keyword), KeywordSimilarity::TARGET_GEOS);
        sort($tokens);

        return implode(' ', $tokens);
    }

    private function coveredBy(string $candidate, array $existing): bool
    {
        $candidate = mb_strtolower(trim($candidate));

        $subject = $this->subject($candidate);

        foreach ($existing as $other) {
            if ($candidate === $other || KeywordSimilarity::score($candidate, $other) >= KeywordSimilarity::THRESHOLD) {
                return true;
            }

            // score() treats "google ads pricing" and "google ads pricing in
            // india" as different pages, which is right for city pages. For a
            // national blog they are one post: every post already targets India.
            if ($subject !== '' && $subject === $this->subject($other)) {
                return true;
            }
        }

        return false;
    }
}
