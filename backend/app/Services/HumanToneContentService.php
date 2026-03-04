<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * HumanToneContentService
 *
 * Generates blog posts and content with <5% AI tone detection score.
 * Works with either Claude or OpenAI (controlled by AI_PROVIDER in .env).
 *
 * Process:
 *  1. Generate outline
 *  2. Write each section separately
 *  3. Humanize pass (remove AI patterns)
 *  4. SEO optimization pass
 *  5. Quality scoring
 */
class HumanToneContentService
{
    private const BANNED_PHRASES = [
        'In conclusion', 'It is important to note', 'Furthermore', 'Leverage',
        'Utilize', "In today's digital landscape", 'Delve into', 'It is worth noting',
        'Game-changing', 'Synergy', 'Paradigm shift', 'Best practices', 'Cutting-edge',
        'Holistic', 'Robust', 'Seamless', 'Streamline', 'Moving forward',
        'At the end of the day', 'In terms of', 'With that being said',
        'It goes without saying', 'To put it simply', 'On the other hand',
        'In light of', 'Needless to say', 'As a matter of fact',
    ];

    private const WRITER_SYSTEM_PROMPT = <<<'PROMPT'
Write like a senior digital marketer with 10+ years of hands-on experience.

STYLE RULES:
- Use contractions naturally (don't, you'll, it's, we've)
- Vary sentence length dramatically — short punchy sentences. Then longer ones that build on the point with real nuance and specific detail.
- Use conversational transitions: "Here's the thing...", "In our experience...", "The truth is...", "What most people miss is..."
- Include rhetorical questions that readers actually wonder about
- Reference specific numbers, percentages, timeframes — make it concrete
- Share opinions confidently: "We think...", "Our take:", "Honestly,"
- Include real-world scenarios: "Imagine you're a Mumbai bakery competing with 200 other bakeries..."
- Natural keyword placement — if it sounds forced, don't use it

BANNED (never use these phrases):
In conclusion, It is important to note, Furthermore, Leverage, Utilize,
In today's digital landscape, Delve into, Game-changing, Synergy,
Paradigm shift, Best practices, Cutting-edge, Holistic, Robust,
Seamless, Streamline, Moving forward, At the end of the day

FORMAT: Write in clean markdown. Use H2 (##) and H3 (###) for structure.
PROMPT;

    public function __construct(private AiProviderService $ai) {}

    /**
     * Generate a complete, humanized blog article.
     *
     * @param  string  $keyword  Target keyword to rank for
     * @param  array   $competitorInsights  Optional competitor analysis data
     * @return array  {title, content, meta_title, meta_description, schema_markup, tags, reading_time, word_count, ai_tone_score, target_keyword}
     */
    public function generateArticle(string $keyword, array $competitorInsights = []): array
    {
        Log::info("HumanToneContentService: Starting article generation for '{$keyword}'");

        // Step 1: Generate outline
        $outline = $this->generateOutline($keyword, $competitorInsights);
        Log::info("Step 1 complete: Outline generated");

        // Step 2: Write sections
        $sections = $this->writeSections($keyword, $outline);
        Log::info("Step 2 complete: " . count($sections) . " sections written");

        // Step 3: Assemble full content
        $rawContent = $this->assembleContent($outline, $sections);

        // Step 4: Humanize pass
        $humanizedContent = $this->humanizeContent($rawContent);
        Log::info("Step 3 complete: Humanization pass done");

        // Step 5: SEO pass
        $seoContent = $this->seoOptimizeContent($humanizedContent, $keyword);
        Log::info("Step 4 complete: SEO pass done");

        // Step 6: Generate meta
        $meta = $this->generateMeta($keyword, $seoContent);

        // Step 7: Quality scoring
        $aiToneScore = $this->calculateAiToneScore($seoContent);
        Log::info("AI tone score: {$aiToneScore}%");

        // Step 8: Schema markup
        $schema = $this->generateSchema($keyword, $meta, $outline);

        // Step 9: Calculate stats
        $wordCount   = str_word_count(strip_tags($seoContent));
        $readingTime = (int) ceil($wordCount / 200);

        return [
            'title'            => $meta['title'],
            'content'          => $seoContent,
            'meta_title'       => $meta['meta_title'],
            'meta_description' => $meta['meta_description'],
            'schema_markup'    => $schema,
            'tags'             => $meta['tags'],
            'reading_time'     => $readingTime,
            'word_count'       => $wordCount,
            'ai_tone_score'    => $aiToneScore,
            'target_keyword'   => $keyword,
        ];
    }

    // =============================================
    // STEP 1: OUTLINE
    // =============================================

    private function generateOutline(string $keyword, array $competitorInsights): array
    {
        $competitorContext = !empty($competitorInsights)
            ? "Top competitor topics: " . implode(', ', $competitorInsights['topics'] ?? [])
            : '';

        $prompt = <<<PROMPT
Create a comprehensive blog post outline to rank #1 for: "{$keyword}"

{$competitorContext}

Requirements:
- One H1 title (compelling, includes keyword naturally)
- 6-8 H2 sections covering all angles
- 2-3 H3 subsections under key H2s
- Include a "Common Questions" or FAQ section (5 questions people actually ask)
- Cover unique angles competitors miss
- Make the outline genuinely useful — not generic

Return as JSON:
{
  "title": "H1 title",
  "sections": [
    {
      "h2": "Section title",
      "subsections": ["h3 title", "h3 title"],
      "key_points": ["point 1", "point 2"]
    }
  ],
  "faq": [
    {"question": "...", "answer_hint": "..."}
  ]
}
PROMPT;

        $response = $this->ai->generate($prompt, '', 1500);

        // Extract JSON
        preg_match('/\{[\s\S]*\}/m', $response, $matches);
        if (empty($matches[0])) {
            // Fallback outline
            return $this->fallbackOutline($keyword);
        }

        try {
            return json_decode($matches[0], true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException $e) {
            return $this->fallbackOutline($keyword);
        }
    }

    // =============================================
    // STEP 2: WRITE SECTIONS INDIVIDUALLY
    // =============================================

    private function writeSections(string $keyword, array $outline): array
    {
        $sections = [];

        foreach (($outline['sections'] ?? []) as $section) {
            $h2 = $section['h2'] ?? 'Section';
            $keyPoints = implode(', ', $section['key_points'] ?? []);
            $subsections = implode(', ', $section['subsections'] ?? []);

            $prompt = <<<PROMPT
Write the "{$h2}" section for an article about "{$keyword}".

Cover these key points: {$keyPoints}
Include subsections on: {$subsections}

Make it 250-400 words. Sound like a real expert sharing genuine experience.
Start directly with the content — no meta-commentary about what you're writing.
PROMPT;

            try {
                $sections[$h2] = $this->ai->generate($prompt, self::WRITER_SYSTEM_PROMPT, 600);
                usleep(300000); // 300ms delay between sections to avoid rate limiting
            } catch (\Throwable $e) {
                Log::warning("Failed to write section '{$h2}': " . $e->getMessage());
                $sections[$h2] = "## {$h2}\n\n[Content generation failed for this section]";
            }
        }

        // Write FAQ section
        if (!empty($outline['faq'])) {
            $faqText = "## Frequently Asked Questions\n\n";
            foreach ($outline['faq'] as $faq) {
                $q = $faq['question'] ?? '';
                $hint = $faq['answer_hint'] ?? '';
                if ($q) {
                    try {
                        $answer = $this->ai->generate(
                            "Answer this question concisely (2-3 sentences, expert tone): \"{$q}\"\nContext hint: {$hint}",
                            self::WRITER_SYSTEM_PROMPT,
                            200
                        );
                        $faqText .= "### {$q}\n\n{$answer}\n\n";
                    } catch (\Throwable $e) {
                        $faqText .= "### {$q}\n\n{$hint}\n\n";
                    }
                }
            }
            $sections['faq'] = $faqText;
        }

        return $sections;
    }

    // =============================================
    // STEP 3: ASSEMBLE
    // =============================================

    private function assembleContent(array $outline, array $sections): string
    {
        $content = "# " . ($outline['title'] ?? 'Article') . "\n\n";

        foreach (($outline['sections'] ?? []) as $section) {
            $h2 = $section['h2'] ?? '';
            if (isset($sections[$h2])) {
                $content .= $sections[$h2] . "\n\n";
            }
        }

        if (isset($sections['faq'])) {
            $content .= $sections['faq'];
        }

        return $content;
    }

    // =============================================
    // STEP 4: HUMANIZE PASS
    // =============================================

    private function humanizeContent(string $content): string
    {
        $prompt = <<<PROMPT
Review this article and rewrite any parts that sound AI-generated, robotic, or overly formal.

Replace formal transitions with natural ones.
Add light imperfections where natural — real writers don't always structure perfectly.
Make it sound like a real expert who's opinionated and has lived experience.

Return ONLY the improved article, nothing else. Keep all markdown headings intact.

ARTICLE:
{$content}
PROMPT;

        try {
            return $this->ai->generate($prompt, '', 6000);
        } catch (\Throwable $e) {
            Log::warning('Humanize pass failed: ' . $e->getMessage());
            return $content; // Return original if humanization fails
        }
    }

    // =============================================
    // STEP 5: SEO PASS
    // =============================================

    private function seoOptimizeContent(string $content, string $keyword): string
    {
        $prompt = <<<PROMPT
Optimize this article for the keyword: "{$keyword}"

Requirements:
- Ensure keyword appears in: H1, first 100 words, 2-3 times naturally throughout, one H2
- Add 5-8 LSI/related keywords naturally (variations, synonyms, related terms)
- Do NOT keyword stuff — if placement sounds forced, don't add it
- Keep all existing content — just optimize, don't rewrite sections

Return ONLY the optimized article. No commentary.

ARTICLE:
{$content}
PROMPT;

        try {
            return $this->ai->generate($prompt, '', 6000);
        } catch (\Throwable $e) {
            Log::warning('SEO pass failed: ' . $e->getMessage());
            return $content;
        }
    }

    // =============================================
    // META & SCHEMA
    // =============================================

    private function generateMeta(string $keyword, string $content): array
    {
        $excerpt = Str::limit(strip_tags($content), 200);

        $prompt = <<<PROMPT
For an article about "{$keyword}", generate:
1. A compelling H1 title (includes keyword, max 60 chars, not clickbait)
2. Meta title (50-60 chars, includes keyword)
3. Meta description (140-155 chars, includes keyword, has call to action)
4. 5-8 relevant tags (single words or short phrases)

Return as JSON:
{"title": "...", "meta_title": "...", "meta_description": "...", "tags": ["tag1", "tag2"]}
PROMPT;

        try {
            $response = $this->ai->generate($prompt, '', 400);
            preg_match('/\{[\s\S]*\}/m', $response, $matches);
            if (!empty($matches[0])) {
                return json_decode($matches[0], true) ?? $this->fallbackMeta($keyword);
            }
        } catch (\Throwable $e) {
            Log::warning('Meta generation failed: ' . $e->getMessage());
        }

        return $this->fallbackMeta($keyword);
    }

    private function generateSchema(string $keyword, array $meta, array $outline): array
    {
        $schema = [];

        // Article schema
        $schema['article'] = [
            '@context'      => 'https://schema.org',
            '@type'         => 'Article',
            'headline'      => $meta['title'] ?? $keyword,
            'description'   => $meta['meta_description'] ?? '',
            'author'        => ['@type' => 'Organization', 'name' => 'TechGeekStudio'],
            'publisher'     => [
                '@type' => 'Organization',
                'name'  => 'TechGeekStudio',
                'logo'  => ['@type' => 'ImageObject', 'url' => 'https://techgeekstudio.com/logo.png'],
            ],
            'datePublished' => now()->toISOString(),
            'dateModified'  => now()->toISOString(),
        ];

        // FAQ schema (if FAQ section exists)
        if (!empty($outline['faq'])) {
            $schema['faq'] = [
                '@context'   => 'https://schema.org',
                '@type'      => 'FAQPage',
                'mainEntity' => array_map(fn($faq) => [
                    '@type'          => 'Question',
                    'name'           => $faq['question'],
                    'acceptedAnswer' => ['@type' => 'Answer', 'text' => $faq['answer_hint']],
                ], $outline['faq']),
            ];
        }

        return $schema;
    }

    // =============================================
    // QUALITY SCORING
    // =============================================

    private function calculateAiToneScore(string $content): float
    {
        $score = 0;

        // Check banned phrases (+2% each)
        foreach (self::BANNED_PHRASES as $phrase) {
            $count = substr_count(strtolower($content), strtolower($phrase));
            $score += $count * 2;
        }

        // Check sentence length variance (low variance = more AI-like)
        $sentences = preg_split('/[.!?]+/', $content, -1, PREG_SPLIT_NO_EMPTY);
        if (count($sentences) > 5) {
            $lengths = array_map('str_word_count', $sentences);
            $avg = array_sum($lengths) / count($lengths);
            $variance = array_sum(array_map(fn($l) => pow($l - $avg, 2), $lengths)) / count($lengths);
            if ($variance < 20) $score += 3; // Low variance = AI-like
            if ($variance < 10) $score += 3;
        }

        // Passive voice check (simple heuristic)
        $passiveCount = preg_match_all('/\b(is|are|was|were|been|being)\s+\w+ed\b/i', $content);
        if ($passiveCount > 5) $score += 2;

        return min(round($score, 1), 100);
    }

    // =============================================
    // FALLBACKS
    // =============================================

    private function fallbackOutline(string $keyword): array
    {
        return [
            'title'    => "Complete Guide to {$keyword} in 2025",
            'sections' => [
                ['h2' => "What is {$keyword}?", 'subsections' => [], 'key_points' => ['definition', 'importance']],
                ['h2' => "Why {$keyword} Matters", 'subsections' => [], 'key_points' => ['benefits', 'ROI']],
                ['h2' => "How to Get Started", 'subsections' => [], 'key_points' => ['steps', 'tools']],
                ['h2' => "Best Strategies", 'subsections' => [], 'key_points' => ['tactics', 'tips']],
                ['h2' => "Common Mistakes to Avoid", 'subsections' => [], 'key_points' => ['pitfalls']],
            ],
            'faq' => [
                ['question' => "How long does {$keyword} take to show results?", 'answer_hint' => 'Depends on competition and budget'],
                ['question' => "What is the cost of {$keyword}?", 'answer_hint' => 'Varies by scope and agency'],
                ['question' => "Do I need an expert for {$keyword}?", 'answer_hint' => 'Recommended for best results'],
            ],
        ];
    }

    private function fallbackMeta(string $keyword): array
    {
        return [
            'title'            => Str::title($keyword) . ' — Complete Guide 2025',
            'meta_title'       => Str::limit(Str::title($keyword) . ' Guide | TechGeekStudio', 60),
            'meta_description' => Str::limit("Expert guide to {$keyword}. Data-driven strategies from TechGeekStudio, India's top digital marketing agency.", 155),
            'tags'             => array_filter(explode(' ', $keyword)),
        ];
    }
}
