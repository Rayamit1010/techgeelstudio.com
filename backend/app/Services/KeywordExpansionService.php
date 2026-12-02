<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Expands a topic into real keyword variations using Google Autocomplete.
 *
 * Autocomplete is free and, unlike an invented "search volume" figure, it is
 * genuine evidence: Google only suggests a completion because people actually
 * type it. That gives long-tail, question and commercial variants — a real slice
 * of keyword research — without pretending to know numbers we cannot measure.
 *
 * What this does NOT provide: absolute search volume, keyword difficulty, CPC.
 * No free source exposes those. They stay absent rather than guessed.
 */
class KeywordExpansionService
{
    private const ENDPOINT = 'https://suggestqueries.google.com/complete/search';

    /** Prefixes that surface informational intent. */
    private const QUESTION_PREFIXES = ['how to', 'what is', 'why', 'when to', 'which'];

    /** Prefixes/suffixes that surface buying intent. */
    private const COMMERCIAL_MODIFIERS = ['best', 'top', 'cost of', 'pricing', 'services', 'agency', 'vs'];

    /** Raw suggestions for one query (empty on any failure — never fatal). */
    public function suggest(string $query, string $country = 'in'): array
    {
        try {
            $res = Http::timeout(15)->get(self::ENDPOINT, [
                'client' => 'firefox',
                'hl'     => 'en',
                'gl'     => $country,
                'q'      => $query,
            ]);
            if (! $res->successful()) return [];

            $data = json_decode($res->body(), true);

            return is_array($data[1] ?? null) ? array_values(array_filter($data[1])) : [];
        } catch (\Throwable $e) {
            Log::info('[KeywordExpansion] suggest failed: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Full expansion for a topic, grouped by intent.
     *
     * Uses the "alphabet soup" technique (append a-z) because Google returns
     * only ~10 completions per query; seeding each letter surfaces the long tail
     * that a single call hides.
     *
     * @return array{seed:string,long_tail:array,questions:array,commercial:array,all:array}
     */
    public function expand(string $topic, bool $deep = true): array
    {
        $topic = trim(mb_strtolower($topic));
        $all   = $this->suggest($topic);

        if ($deep) {
            foreach (range('a', 'z') as $letter) {
                foreach ($this->suggest("{$topic} {$letter}") as $s) {
                    $all[] = $s;
                }
                usleep(120000);   // be a considerate client
            }
        }

        foreach (self::QUESTION_PREFIXES as $p) {
            foreach ($this->suggest("{$p} {$topic}") as $s) $all[] = $s;
            usleep(120000);
        }

        foreach (self::COMMERCIAL_MODIFIERS as $m) {
            foreach ($this->suggest("{$m} {$topic}") as $s) $all[] = $s;
            usleep(120000);
        }

        // Keep only suggestions genuinely about this topic — seeding with
        // letters otherwise drags in unrelated completions.
        $core = array_filter(explode(' ', $topic), fn ($w) => mb_strlen($w) > 3);
        $all = array_values(array_unique(array_map(
            fn ($s) => trim(mb_strtolower($s)),
            $all
        )));
        $all = array_values(array_filter($all, function ($s) use ($core) {
            foreach ($core as $w) {
                // Whole words, allowing a plural. A substring match let "india"
                // keep "mobile app development company in indianapolis".
                $stem = preg_quote(rtrim($w, 's'), '/');
                if (! preg_match('/\b' . $stem . 's?\b/u', $s)) return false;
            }
            return true;
        }));

        $isQuestion = fn ($s) => (bool) preg_match('/^(how|what|why|when|which|who|is|are|can|do|does|should)\b/', $s);
        $isCommercial = fn ($s) => (bool) preg_match('/\b(best|top|cost|price|pricing|cheap|agency|company|services|vs|versus|near me|hire)\b/', $s);

        $questions  = array_values(array_filter($all, $isQuestion));
        $commercial = array_values(array_filter($all, fn ($s) => ! $isQuestion($s) && $isCommercial($s)));
        $longTail   = array_values(array_filter(
            $all,
            fn ($s) => ! $isQuestion($s) && ! $isCommercial($s) && str_word_count($s) >= 3 && $s !== $topic
        ));

        return [
            'seed'       => $topic,
            'long_tail'  => $longTail,
            'questions'  => $questions,
            'commercial' => $commercial,
            'all'        => $all,
        ];
    }
}
