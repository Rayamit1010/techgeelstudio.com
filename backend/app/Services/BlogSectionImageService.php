<?php

namespace App\Services;

use App\Models\Blog;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Adds contextual section images inside blog articles.
 *
 * Every post had exactly one image (the featured image) and zero inline images,
 * so a 1,500-word article was an unbroken wall of text — bad for dwell time,
 * scannability and image search.
 *
 * Images are sourced from Unsplash, falling back to Pexels (both free; the
 * DALL-E key on this account is dead). Crucially this ALSO does the two things
 * the existing featured-image code omits, which Unsplash's API Guidelines
 * require:
 *   1. credit the photographer with a link back to their profile (UTM-tagged),
 *   2. ping the photo's download_location endpoint when the photo is used.
 * Photos are hot-linked from the provider CDN, which is what Unsplash prefers.
 */
class BlogSectionImageService
{
    private const UTM = '?utm_source=techgeekstudio&utm_medium=referral';

    /** Locality words that aren't in the shared geo list but pull travel photos. */
    private const PLACE_WORDS = [
        'nagar','laxmi','vihar','puram','colony','sector','city','area','region','local',
        'near','me','district','market','road','east','west','north','south','central',
    ];

    /** Words that make a poor stock-photo query. */
    private const NOISE = [
        'the','a','an','and','or','for','to','of','in','on','with','your','you','how','what','why',
        'is','are','best','top','guide','complete','2026','2025','vs','india','indian','common',
        'mistakes','avoid','pricing','investment','questions','about','faq','conclusion','summary',
    ];

    /**
     * Turn a heading into a 2-3 word visual search query.
     *
     * Place names are stripped: a heading like "Why Laxmi Nagar needs a
     * local-first approach" otherwise searches the place and returns tourist
     * photography (a Udaipur palace, in testing) instead of anything to do with
     * marketing. A business context term is appended so thin queries still land
     * on workplace imagery rather than something random.
     */
    public function queryFromHeading(string $heading, string $fallback = 'business team office'): string
    {
        $clean = strtolower(preg_replace('/[^a-z0-9\s]/i', ' ', $heading));
        $drop  = array_merge(self::NOISE, \App\Support\KeywordSimilarity::TARGET_GEOS, self::PLACE_WORDS);
        $words = array_values(array_diff(array_filter(preg_split('/\s+/', trim($clean))), $drop));
        $words = array_slice($words, 0, 3);

        if (! $words) {
            return $fallback;
        }

        // Keep results in a business/office register rather than literal
        // interpretations of an abstract heading.
        return implode(' ', $words) . ' business';
    }

    /**
     * Find one image for a topic.
     * @return array{url:string,alt:string,credit_name:string,credit_url:string,provider:string}|null
     */
    public function find(string $topic): ?array
    {
        return $this->fromUnsplash($topic) ?? $this->fromPexels($topic);
    }

    private function fromUnsplash(string $topic): ?array
    {
        $key = config('services.images.unsplash_key');
        if (! $key) return null;

        try {
            $res = Http::timeout(15)->get('https://api.unsplash.com/search/photos', [
                'query' => $topic, 'per_page' => 5, 'orientation' => 'landscape', 'client_id' => $key,
            ]);
            if (! $res->successful()) return null;

            $results = $res->json('results', []);
            if (! $results) return null;

            $photo = $results[array_rand($results)];
            $url   = $photo['urls']['regular'] ?? null;
            if (! $url) return null;

            // Required by the Unsplash API Guidelines whenever a photo is used.
            if ($dl = ($photo['links']['download_location'] ?? null)) {
                try {
                    Http::timeout(8)->get($dl, ['client_id' => $key]);
                } catch (\Throwable) {
                    // tracking only — never block publishing
                }
            }

            return [
                'url'         => $url,
                'alt'         => $photo['alt_description'] ?: $topic,
                'credit_name' => $photo['user']['name'] ?? 'Unsplash',
                'credit_url'  => ($photo['user']['links']['html'] ?? 'https://unsplash.com') . self::UTM,
                'provider'    => 'Unsplash',
            ];
        } catch (\Throwable $e) {
            Log::warning('[SectionImage] Unsplash failed: ' . $e->getMessage());
            return null;
        }
    }

    private function fromPexels(string $topic): ?array
    {
        $key = config('services.images.pexels_key');
        if (! $key) return null;

        try {
            $res = Http::withHeaders(['Authorization' => $key])->timeout(15)
                ->get('https://api.pexels.com/v1/search', [
                    'query' => $topic, 'per_page' => 5, 'orientation' => 'landscape',
                ]);
            if (! $res->successful()) return null;

            $photos = $res->json('photos', []);
            if (! $photos) return null;

            $photo = $photos[array_rand($photos)];
            $url   = $photo['src']['large'] ?? null;
            if (! $url) return null;

            return [
                'url'         => $url,
                'alt'         => $photo['alt'] ?: $topic,
                'credit_name' => $photo['photographer'] ?? 'Pexels',
                'credit_url'  => $photo['photographer_url'] ?? 'https://pexels.com',
                'provider'    => 'Pexels',
            ];
        } catch (\Throwable $e) {
            Log::warning('[SectionImage] Pexels failed: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Insert up to $max images beneath H2 headings, spaced through the article.
     * Idempotent: a post that already has inline images is left alone.
     *
     * @return array{content:string,added:array}
     */
    public function addToPost(Blog $blog, int $max = 2): array
    {
        $content = (string) $blog->content;
        $added   = [];

        if (str_contains($content, '![')) {
            return ['content' => $content, 'added' => []];   // already illustrated
        }

        $lines = explode("\n", $content);

        // Candidate H2s, skipping the first (too close to the featured image)
        // and our own generated blocks.
        $idx = [];
        foreach ($lines as $i => $line) {
            if (preg_match('/^##\s+(.+)$/', $line, $m) && ! preg_match('/^(Related reading|FAQ|Frequently)/i', trim($m[1]))) {
                $idx[] = ['i' => $i, 'h' => trim($m[1])];
            }
        }
        if (count($idx) < 2) {
            return ['content' => $content, 'added' => []];
        }
        array_shift($idx);

        // Spread the picks across the body rather than clustering them at the top.
        $picks = [];
        $step  = max(1, (int) floor(count($idx) / $max));
        for ($k = 0; $k < $max && ($k * $step) < count($idx); $k++) {
            $picks[] = $idx[$k * $step];
        }

        $offset = 0;
        foreach ($picks as $pick) {
            $img = $this->find($this->queryFromHeading($pick['h'], (string) $blog->target_keyword));
            if (! $img) continue;

            // Alt text describes the section it illustrates — useful for image
            // search and for screen readers, not keyword stuffing.
            $alt     = trim($pick['h']) . ' — ' . trim($img['alt']);
            $alt     = str_replace(['[', ']', '"'], '', mb_substr($alt, 0, 120));
            $credit  = "*Photo by [{$img['credit_name']}]({$img['credit_url']}) on {$img['provider']}*";
            $block   = "\n![{$alt}]({$img['url']})\n{$credit}\n";

            array_splice($lines, $pick['i'] + 1 + $offset, 0, [$block]);
            $offset++;

            $added[] = ['heading' => $pick['h'], 'provider' => $img['provider'], 'alt' => $alt];
        }

        return ['content' => implode("\n", $lines), 'added' => $added];
    }
}
