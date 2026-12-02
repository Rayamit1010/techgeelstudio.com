<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * HumanToneContentService — Fast 2-call article generator.
 *
 * Previously used 15–22 sequential AI calls per article (10–20 min).
 * Now uses 2 calls: article body + meta/FAQs (~60–90 seconds total).
 *
 * Call 1: Full article in markdown (2000+ words, human tone, with FAQs)
 * Call 2: JSON meta — title, meta_title, meta_description, tags, 15 FAQs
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

    /**
     * Maps AI-typical phrases to natural human alternatives.
     * Applied as a post-processing step AFTER AI generation.
     */
    private const PHRASE_REPLACEMENTS = [
        'In conclusion,'                           => 'Bottom line:',
        'In conclusion'                            => 'To wrap this up',
        'It is important to note that'            => 'Keep in mind:',
        'It is worth noting that'                 => 'Worth pointing out —',
        'Furthermore,'                             => 'Also,',
        'Furthermore'                              => 'Also',
        'Moreover,'                                => 'And here\'s the thing:',
        'Moreover'                                 => 'Plus',
        'Leverage '                                => 'Use ',
        'Utilize '                                 => 'Use ',
        'Utilizing '                               => 'Using ',
        'Leveraging '                              => 'Using ',
        'In today\'s digital landscape'           => 'Right now in digital marketing',
        'In today\'s fast-paced digital world'    => 'These days',
        'In today\'s competitive landscape'       => 'In a competitive market like India',
        'Delve into'                               => 'Dig into',
        'Delving into'                             => 'Digging into',
        'Dive deep into'                           => 'Get into',
        'Game-changing'                            => 'genuinely useful',
        'Game changer'                             => 'big deal',
        'Synergy'                                  => 'teamwork',
        'Paradigm shift'                           => 'big change',
        'Cutting-edge'                             => 'up-to-date',
        'State-of-the-art'                         => 'modern',
        'Holistic approach'                        => 'full-picture approach',
        'Holistic'                                 => 'well-rounded',
        'Robust '                                  => 'solid ',
        'Seamless'                                 => 'smooth',
        'Streamline '                              => 'simplify ',
        'Streamlines '                             => 'simplifies ',
        'Moving forward,'                          => 'Going ahead,',
        'Going forward,'                           => 'From here,',
        'At the end of the day,'                  => 'Realistically,',
        'At the end of the day'                   => 'Realistically',
        'With that being said,'                   => 'That said,',
        'With that being said'                    => 'That said',
        'It goes without saying that'             => 'Clearly,',
        'It goes without saying'                  => 'Clearly,',
        'Needless to say,'                        => 'Obviously,',
        'Needless to say'                         => 'Obviously',
        'As a matter of fact,'                    => 'Actually,',
        'As a matter of fact'                     => 'Actually',
        'In terms of'                             => 'When it comes to',
        'In order to'                             => 'To',
        'Due to the fact that'                    => 'Because',
        'In the event that'                       => 'If',
        'It should be noted that'                 => 'Note:',
        'Ensuring that'                           => 'Making sure',
        'This comprehensive guide'                => 'This guide',
        'Comprehensive guide'                     => 'complete guide',
        'This in-depth guide'                     => 'This guide',
        'Empower '                                => 'Help ',
        'Empowering '                             => 'Helping ',
        'Transform your '                         => 'Improve your ',
        'Transformative '                         => 'Impactful ',
        'Unlock the potential'                    => 'Get the most',
        'Unlock '                                 => 'Get ',
        'Skyrocket '                              => 'Boost ',
        'Skyrockets '                             => 'Boosts ',
        'Supercharge '                            => 'Speed up ',
        'Elevate your '                           => 'Improve your ',
        'Foster '                                 => 'Build ',
        'Fostering '                              => 'Building ',
    ];

    private const WRITER_SYSTEM = <<<'PROMPT'
Write like a senior digital marketer with 10+ years of hands-on experience.
Use contractions naturally. Vary sentence length — short punchy sentences, then longer ones.
Use conversational transitions: "Here's the thing...", "In our experience...", "Honestly,".
Include specific numbers and India-focused examples. Share opinions confidently.
Never use: In conclusion, Leverage, Utilize, Synergy, Paradigm shift, Cutting-edge, Seamless, Streamline.
PROMPT;

    public function __construct(private AiProviderService $ai) {}

    /**
     * Generate a complete humanized blog article using 2 AI calls.
     *
     * @param  string  $keyword
     * @param  array   $competitorInsights  (unused — kept for API compatibility)
     * @param  string  $tone
     * @return array   {title, content, meta_title, meta_description, schema_markup, tags, reading_time, word_count, ai_tone_score, target_keyword}
     */
    /**
     * @param array{title?: string, intent?: string, cta?: string, secondary?: string} $brief
     */
    /**
     * True when this generation fell back to canned text because the AI call
     * failed. Callers must not publish such an article (see SeoAutopilotService).
     */
    private bool $usedFallback = false;

    public function generateArticle(string $keyword, array $competitorInsights = [], string $tone = 'professional', array $brief = []): array
    {
        $this->usedFallback = false;
        Log::info("HumanToneContentService: Generating article for '{$keyword}' (2-call mode, tone: {$tone})");

        // ── Call 1: Full article body ──────────────────────────────────────
        $articleMarkdown = $this->generateArticleBody($keyword, $tone, $brief);
        Log::info("Call 1 complete: article body generated (" . str_word_count(strip_tags($articleMarkdown)) . " words)");

        // ── Call 2: Meta + 15 FAQs (JSON) ─────────────────────────────────
        $metaAndFaqs = $this->generateMetaAndFaqs($keyword, $articleMarkdown, $tone);
        Log::info("Call 2 complete: meta + " . count($metaAndFaqs['faqs']) . " FAQs generated");

        $faqs   = $metaAndFaqs['faqs'];
        $meta   = $metaAndFaqs['meta'];
        if (! empty($brief['title'])) {
            $meta['title'] = $brief['title'];
        }

        // ── Append FAQ HTML section to article ─────────────────────────────
        $finalContent = $this->appendFaqHtml($articleMarkdown, $faqs);

        // ── Post-process: replace AI phrases with human alternatives ─────────
        $finalContent = $this->stripAiPhrases($finalContent);

        // ── Schema (no AI needed) ──────────────────────────────────────────
        $schema = $this->buildSchema($keyword, $meta, $faqs);

        // ── Stats ──────────────────────────────────────────────────────────
        $wordCount   = str_word_count(strip_tags($finalContent));
        $readingTime = (int) ceil($wordCount / 200);
        $aiToneScore = $this->calculateAiToneScore($finalContent);

        Log::info("Article complete: {$wordCount} words, {$readingTime} min read, tone score {$aiToneScore}%");

        return [
            'title'            => $meta['title'],
            'content'          => $finalContent,
            'meta_title'       => self::truncateSeoTitle($meta['meta_title'] ?? ''),
            'meta_description' => mb_substr($meta['meta_description'] ?? '', 0, 155), // Hard cap: DB is VARCHAR(160)
            'schema_markup'    => $schema,
            'tags'             => $meta['tags'],
            'reading_time'     => $readingTime,
            'word_count'       => $wordCount,
            'ai_tone_score'    => $aiToneScore,
            'target_keyword'   => $keyword,
            'used_fallback'    => $this->usedFallback,
        ];
    }

    // =============================================
    // CALL 1: Full article in markdown
    // =============================================

    private function generateArticleBody(string $keyword, string $tone, array $brief = []): string
    {
        $year = now()->year;
        $toneInstruction = $this->toneInstruction($tone);
        $briefBlock = $this->briefInstructions($brief);
        $pricingFacts = \App\Support\PublishedPricing::factSheet();

        $prompt = <<<PROMPT
Write a complete, SEO-optimized blog article for the keyword: "{$keyword}"
{$briefBlock}

TARGET: beat the pages currently ranking. Measured across live competitor
articles (WebFX, Semrush, Ahrefs): median ~2,700 words, 4-9 H2 sections with
H3 subsections, 1-3 comparison tables, 4-19 lists, and an FAQ on most. Match or
exceed that — thin content will not outrank them.

REQUIREMENTS:
- 2,500-3,500 words (longer only if the topic genuinely needs it)
- H1 title that includes the keyword naturally
- 7-9 H2 sections covering all important angles
- 2-3 H3 subsections under the key H2s
- AT LEAST ONE markdown comparison table (options, pricing tiers, before/after,
  or approach-vs-approach) — competitors use these and they win featured snippets
- Several bulleted or numbered lists — steps, checklists, mistakes
- One "Common mistakes to avoid" H2
- One short action checklist the reader can follow
- Include "{$keyword}" in the first 100 words, in one H2, and 3-4 times naturally
- Add 5-8 LSI/related keywords naturally
- India-focused examples and pricing where relevant (₹ currency)
- Include a "Common Questions" H2 section with 5 real questions and answers
- Sound like a real expert who's opinionated and practical
- Use contractions (don't, you'll, it's), vary sentence length dramatically
- Include specific timeframes and actionable advice. A statistic must name its
  source (who published it, and the year); if you can't name one, leave it out

HONESTY RULE (non-negotiable): never invent client names, testimonials, case
studies or results for this business. No "one client saw X%". Never state how
many clients, sites, projects or years this business has ("we've worked with
over 500 businesses"). Never describe tests, audits or measurements "we ran".
Never write as an individual author with "10+ years of experience". Teach from
industry knowledge and clearly-generic illustrative scenarios instead.

PRICING RULE (non-negotiable): if you say what TechGeekStudio charges, use ONLY
these published prices, word for word:
{$pricingFacts}
Never give TechGeekStudio a price for anything not listed. When you describe
typical market prices from other providers, present them as rough ranges that
vary widely, explain what moves the price, and never attribute them to a
survey, study, report or "data".

- Tone: {$toneInstruction}
- Year: {$year}

OUTPUT: Return ONLY the complete article in markdown. No commentary, no preamble.
PROMPT;

        // Output length is stochastic: identical prompts produced 1,082 words on
        // one run and 3,272 on the next. Thin drafts can't outrank a ~2,700-word
        // competitor median, so keep the best of a few attempts rather than
        // shipping whatever the first roll gives.
        $minWords = 1800;
        $best = '';
        $bestWords = 0;

        for ($attempt = 1; $attempt <= 3; $attempt++) {
            try {
                $attemptPrompt = $attempt === 1 ? $prompt : $prompt
                    . "\n\nIMPORTANT: the previous draft was too short. Write the FULL depth this time — "
                    . "every H2 needs several substantial paragraphs, concrete examples and specifics, "
                    . "not a summary. Do not stop early.";

                // A 2,500-word article is ~3,300 tokens, and on a thinking model
                // reasoning is billed from the same pool, so ask for headroom.
                // This used to request 16,000, which no longer fits any provider
                // we can actually pay for: Groq's free tier allows 8,000 tokens
                // per MINUTE across prompt and completion, so every attempt
                // 429'd, three times per article, and then failed over to four
                // providers that are out of credit. AiProviderService now clamps
                // this per provider, so ask for a sane figure and let it decide.
                $response = trim($this->ai->generate($attemptPrompt, $this->writerSystemForTone($tone), 6000));
                $words = str_word_count(strip_tags($response));

                if ($words > $bestWords) {
                    $best = $response;
                    $bestWords = $words;
                }

                if ($words >= $minWords) {
                    Log::info("Article body OK on attempt {$attempt} ({$words} words).");
                    return $response;
                }

                Log::info("Article body attempt {$attempt} was thin ({$words} words) — retrying.");
            } catch (\Throwable $e) {
                Log::warning("Article body generation failed (attempt {$attempt}): " . $e->getMessage());
            }
        }

        if (strlen($best) > 500) {
            Log::warning("Article body never reached {$minWords} words; using best draft ({$bestWords} words).");
            return $best;
        }

        // Every attempt failed. Return the canned body only so callers have
        // something to inspect — it is flagged and must never be published.
        $this->usedFallback = true;
        Log::warning("Article body generation failed for '{$keyword}'; returning flagged fallback (not for publishing).");
        return $this->fallbackArticleBody($keyword);
    }

    /** Editorial brief from the content calendar, as prompt text. */
    private function briefInstructions(array $brief): string
    {
        if ($brief === []) {
            return '';
        }

        $stage = match (strtoupper((string) ($brief['intent'] ?? ''))) {
            'BOFU' => 'ready to hire or buy, comparing providers, prices and approaches. Cover decision criteria, pricing models, what is included, red flags and the questions to ask before signing.',
            'MOFU' => 'knows the problem and is weighing solutions. Lay out the options, their trade-offs and how to decide.',
            'TOFU' => 'learning the basics. Explain clearly, with practical examples a small business owner can use.',
            default => '',
        };

        $lines = ['', 'CONTENT BRIEF (from the editorial calendar — follow it):'];
        if (! empty($brief['title'])) {
            $lines[] = "- Use this exact H1 title: \"{$brief['title']}\"";
        }
        if ($stage !== '') {
            $lines[] = "- The reader is {$stage}";
        }
        if (! empty($brief['secondary'])) {
            $lines[] = "- Also cover these related searches naturally: {$brief['secondary']}";
        }
        if (! empty($brief['cta'])) {
            $lines[] = "- End with a short section inviting the reader to \"{$brief['cta']}\" with TechGeekStudio.";
        }

        return implode("\n", $lines);
    }

    /**
     * Turn a finished article (written or checked outside the autopilot) into
     * the same shape generateArticle() returns, so it can be published through
     * the normal pipeline. No AI calls and no phrase rewriting.
     *
     * @param array{keyword: string, title: string, content: string, meta_title?: string, meta_description?: string, tags?: string[], faqs?: array<array{question: string, answer: string}>} $article
     */
    public function prepareManualArticle(array $article): array
    {
        $faqs = array_values(array_filter($article['faqs'] ?? [], fn ($f) => ! empty($f['question']) && ! empty($f['answer'])));
        $meta = [
            'title'            => $article['title'],
            'meta_title'       => $article['meta_title'] ?? $article['title'],
            'meta_description' => $article['meta_description'] ?? '',
            'tags'             => $article['tags'] ?? [],
        ];

        $content   = $this->appendFaqHtml($article['content'], $faqs);
        $wordCount = str_word_count(strip_tags($content));

        return [
            'title'            => $meta['title'],
            'content'          => $content,
            'meta_title'       => self::truncateSeoTitle($meta['meta_title']),
            'meta_description' => mb_substr($meta['meta_description'], 0, 155),
            'schema_markup'    => $this->buildSchema($article['keyword'], $meta, $faqs),
            'tags'             => $meta['tags'],
            'reading_time'     => (int) ceil($wordCount / 200),
            'word_count'       => $wordCount,
            'ai_tone_score'    => $this->calculateAiToneScore($content),
            'target_keyword'   => mb_strtolower(trim($article['keyword'])),
        ];
    }

    // =============================================
    // CALL 2: Meta + 15 FAQs as JSON
    // =============================================

    private function generateMetaAndFaqs(string $keyword, string $articleBody, string $tone): array
    {
        $excerpt = Str::limit(strip_tags($articleBody), 300);
        $toneInstruction = $this->toneInstruction($tone);

        $prompt = <<<PROMPT
For a blog article about "{$keyword}", generate the following as valid JSON:

1. title: Compelling H1 (includes keyword, max 60 chars)
2. meta_title: SEO meta title (50–60 chars, includes keyword)
3. meta_description: Meta description (140–155 chars, includes keyword, has call to action)
4. tags: Array of 5–8 relevant tags (short phrases)
5. faqs: Array of exactly 15 FAQ objects with "question" and "answer" keys
   - Questions must be what real users search (not generic)
   - Answers: 2–3 sentences, {$toneInstruction}, India-focused where relevant
   - Mix: how-to, pricing (₹), comparison, local India, troubleshooting

Article excerpt for context:
{$excerpt}

Return ONLY valid JSON — no markdown fences, no explanation:
{"title":"...","meta_title":"...","meta_description":"...","tags":["..."],"faqs":[{"question":"...","answer":"..."}]}
PROMPT;

        try {
            $response = $this->ai->generate($prompt, '', 2500);
            preg_match('/\{[\s\S]*\}/m', $response, $matches);
            if (!empty($matches[0])) {
                $data = json_decode($matches[0], true);
                if (is_array($data) && !empty($data['title'])) {
                    return [
                        'meta' => [
                            'title'            => $data['title'],
                            'meta_title'       => $data['meta_title'] ?? $data['title'],
                            'meta_description' => $data['meta_description'] ?? '',
                            'tags'             => $data['tags'] ?? [],
                        ],
                        'faqs' => array_slice($data['faqs'] ?? [], 0, 15),
                    ];
                }
            }
        } catch (\Throwable $e) {
            Log::warning("Meta/FAQ generation failed for '{$keyword}': " . $e->getMessage());
        }

        // No FAQs is better than the canned ones: they were identical on every
        // post and made claims nobody measured ("3-5x faster", "40-120% more
        // organic traffic").
        return [
            'meta' => $this->fallbackMeta($keyword),
            'faqs' => [],
        ];
    }

    // =============================================
    // FAQ HTML APPENDER
    // =============================================

    private function appendFaqHtml(string $content, array $faqs): string
    {
        if (empty($faqs)) return $content;

        $html  = "\n\n<section class=\"faq-section\">\n";
        $html .= "<h2>Frequently Asked Questions</h2>\n";
        foreach ($faqs as $faq) {
            $q = htmlspecialchars($faq['question'] ?? '', ENT_QUOTES, 'UTF-8');
            $a = htmlspecialchars($faq['answer']   ?? '', ENT_QUOTES, 'UTF-8');
            $html .= "<div class=\"faq-item\"><h3>{$q}</h3><p>{$a}</p></div>\n";
        }
        $html .= "</section>";

        return $content . $html;
    }

    // =============================================
    // SCHEMA (no AI needed)
    // =============================================

    private function buildSchema(string $keyword, array $meta, array $faqs): array
    {
        $schema = [
            'article' => [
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
            ],
        ];

        if (!empty($faqs)) {
            $schema['faq'] = [
                '@context'   => 'https://schema.org',
                '@type'      => 'FAQPage',
                'mainEntity' => array_map(fn($faq) => [
                    '@type'          => 'Question',
                    'name'           => $faq['question'] ?? '',
                    'acceptedAnswer' => ['@type' => 'Answer', 'text' => $faq['answer'] ?? ''],
                ], $faqs),
            ];
        }

        return $schema;
    }

    // =============================================
    // POST-PROCESSOR: Replace AI phrases
    // =============================================

    /**
     * Replace detected AI-typical phrases with natural human alternatives.
     * Case-sensitive for phrase-preserving (e.g. "Leverage" → "Use" but "leverage" → "use").
     */
    private function stripAiPhrases(string $content): string
    {
        foreach (self::PHRASE_REPLACEMENTS as $ai => $human) {
            // Case-insensitive replacement, preserving markdown/HTML structure
            $content = str_ireplace($ai, $human, $content);
        }

        // Remove common AI meta-commentary that sometimes bleeds through
        $content = preg_replace('/^\s*Sure[!,]?\s*/im', '', $content);
        $content = preg_replace('/^\s*Certainly[!,]?\s*/im', '', $content);
        $content = preg_replace('/^\s*Of course[!,]?\s*/im', '', $content);
        $content = preg_replace('/^\s*Absolutely[!,]?\s*/im', '', $content);
        $content = preg_replace('/^\s*Great[!,]?\s*Here[\'s]?\s+(?:is|are)\s+/im', '', $content);
        $content = preg_replace('/^\s*Here[\'s]?\s+(?:is|are)\s+(?:the|a|your)\s+(?:article|blog|content|guide)[^:]*:\s*/im', '', $content);

        // Remove trailing "In summary" sections (AI loves to add these)
        $content = preg_replace('/\n+#{1,3}\s*(?:Summary|Wrap-?Up|Final Thoughts?|Conclusion)\s*\n.{0,600}$/is', '', $content);

        return trim($content);
    }

    private function writerSystemForTone(string $tone): string
    {
        return self::WRITER_SYSTEM . "\n" . match ($tone) {
            'casual' => "Keep the voice approachable and conversational. Use simpler phrasing, direct examples, and a lighter tone without sounding sloppy.",
            'technical' => "Keep the voice precise and practitioner-grade. Use tighter explanations, implementation detail, and clearer terminology without becoming robotic.",
            default => "Keep the voice polished, authoritative, and client-ready. Sound like an experienced consultant, not a lecturer.",
        };
    }

    private function toneInstruction(string $tone): string
    {
        return match ($tone) {
            'casual' => 'friendly, conversational, and easy to follow',
            'technical' => 'precise, implementation-focused, and expert',
            default => 'professional, clear, and authoritative',
        };
    }

    // =============================================
    // AI TONE SCORE (heuristic — no AI call)
    // =============================================

    /**
     * AI-tell penalty points for a piece of content.
     *
     * IMPORTANT — this is a penalty, not a quality score. **0 is perfect** and
     * higher is worse: banned phrases score 2 each, monotone sentence rhythm
     * up to 6, heavy passive voice 2.
     *
     * The direction has been read backwards by every consumer at some point.
     * Two agents tested `ai_tone_score < 0.6` and so flagged the 97 posts
     * scoring exactly zero — the cleanest writing on the site — as the
     * problem, while a post scoring 62 passed. Roughly 6+ is where a human
     * would notice the machine.
     */
    private function calculateAiToneScore(string $content): float
    {
        $score = 0;

        foreach (self::BANNED_PHRASES as $phrase) {
            $count = substr_count(strtolower($content), strtolower($phrase));
            $score += $count * 2;
        }

        $sentences = preg_split('/[.!?]+/', $content, -1, PREG_SPLIT_NO_EMPTY);
        if (count($sentences) > 5) {
            $lengths  = array_map('str_word_count', $sentences);
            $avg      = array_sum($lengths) / count($lengths);
            $variance = array_sum(array_map(fn($l) => pow($l - $avg, 2), $lengths)) / count($lengths);
            if ($variance < 20) $score += 3;
            if ($variance < 10) $score += 3;
        }

        $passiveCount = preg_match_all('/\b(is|are|was|were|been|being)\s+\w+ed\b/i', $content);
        if ($passiveCount > 5) $score += 2;

        return min(round($score, 1), 100);
    }

    // =============================================
    // FALLBACKS
    // =============================================

    /**
     * Truncate seo_title to fit VARCHAR(60), preferring a natural break at
     * pipe (" | ") separators or word boundaries over a raw character chop.
     */
    public static function truncateSeoTitle(string $title, int $max = 60): string
    {
        if (mb_strlen($title) <= $max) {
            return $title;
        }

        // 1. Try cutting before the brand suffix (e.g. " | TechGeekStudio")
        $head = mb_substr($title, 0, $max);
        $pipePos = mb_strrpos($head, ' | ');
        if ($pipePos !== false && $pipePos > 30) {
            return mb_substr($title, 0, $pipePos);
        }

        // 2. Fall back to last word boundary inside the 60-char window
        $spacePos = mb_strrpos($head, ' ');
        if ($spacePos !== false && $spacePos > 30) {
            return mb_substr($title, 0, $spacePos);
        }

        // 3. Hard cut as last resort
        return $head;
    }

    private function fallbackArticleBody(string $keyword): string
    {
        $k    = Str::title($keyword);
        $year = now()->year;

        return <<<MD
# {$k}: Complete Guide for Indian Businesses in {$year}

{$k} is one of the most effective strategies for growing your business online in India. Whether you're a startup in Bangalore or an established brand in Mumbai, understanding how to implement {$keyword} correctly can transform your digital presence.

## What is {$k}?

{$k} is a digital marketing approach that helps businesses reach their target audience more effectively. Unlike traditional marketing, it provides measurable results and allows you to optimize your campaigns in real-time.

Businesses that implement {$keyword} consistently and measure it properly tend to compound their organic traffic over six to twelve months, while those treating it as a one-off campaign rarely do.

## Why {$k} Matters for Indian Businesses

Many businesses still rely on outdated strategies while their competitors put real effort into {$keyword}.

Key benefits include:
- Higher visibility in Google search results
- More qualified leads at lower cost per acquisition
- Better ROI compared to traditional advertising
- Long-term sustainable growth

## How to Get Started with {$k}

Getting started doesn't have to be complicated. Here are the exact steps we recommend:

### Step 1: Audit Your Current Position
Before implementing anything, understand where you stand. Use Google Search Console to identify your current rankings and traffic sources.

### Step 2: Define Your Target Audience
Who are your ideal customers? In India, buyer personas vary significantly by city, income level, and language preference. Define these clearly before proceeding.

### Step 3: Create Your Strategy
Based on your audit and audience research, develop a 90-day roadmap. Focus on quick wins first — keywords with decent volume and low competition.

## Best Strategies for {$k} in India

The most effective approaches we've seen work consistently:

**1. Local SEO First**
For service businesses, local SEO delivers the fastest ROI. Optimize your Google Business Profile, build local citations, and create city-specific landing pages.

**2. Long-tail Keyword Targeting**
Competition for broad keywords is fierce. Target longer phrases specific to your service and location; they usually attract people closer to buying.

**3. Content Consistency**
Publishing 2–4 quality articles per month builds authority faster than irregular bursts of content. Quality matters more than frequency.

## Common Mistakes to Avoid

These are the mistakes we see most often:

- Targeting keywords that are too competitive for your current authority
- Ignoring technical issues (slow page speed, broken links, missing meta tags)
- Expecting results in 2–4 weeks — realistic timelines are 3–6 months
- Not tracking the right metrics (rankings matter, but leads matter more)

## Pricing and Investment

Costs depend on industry competition, your site's current authority and your goals. Our own plans are published on the [pricing page](/pricing/).

## Common Questions About {$k}

**How long does {$keyword} take to show results?**
Most businesses see initial movement in 8–12 weeks, with significant results in 4–6 months. Competitive industries take longer.

**Do I need a specialist for {$k}?**
You can learn the basics yourself. A specialist mainly saves you time and helps you avoid expensive mistakes.

**What metrics should I track?**
Focus on organic sessions, keyword rankings, conversion rate, and qualified leads — not just traffic volume.

**Is {$k} suitable for small businesses?**
Yes — local targeting reduces competition dramatically, making it highly cost-effective for small businesses.

**How do I choose an agency for {$keyword}?**
Look for case studies in your industry, transparent monthly reporting, and agencies that explain their strategy in plain terms.
MD;
    }

    private function fallbackMeta(string $keyword): array
    {
        $year = now()->year;
        return [
            'title'            => Str::title($keyword) . " — Complete Guide {$year}",
            'meta_title'       => Str::limit(Str::title($keyword) . " Guide | TechGeekStudio", 60),
            'meta_description' => Str::limit("A practical guide to {$keyword} for businesses in India, from TechGeekStudio.", 155),
            'tags'             => array_filter(array_slice(explode(' ', $keyword), 0, 5)),
        ];
    }

    private function fallbackFaqs(string $keyword): array
    {
        $k = strtolower(trim($keyword));
        return [
            ['question' => "What is {$k}?",                                      'answer' => "It's a digital marketing strategy that helps businesses grow their online presence through targeted campaigns and proven techniques."],
            ['question' => "How much does {$k} cost in India?",                   'answer' => "It depends on scope and competition. Our own plans are published on our pricing page."],
            ['question' => "How long does {$k} take to show results?",            'answer' => "Most businesses see meaningful results within 3–6 months. Quick wins often appear in 4–8 weeks for low-competition keywords."],
            ['question' => "Do I need an expert for {$k}?",                       'answer' => "You can learn the basics yourself. A specialist mainly saves time and helps you avoid costly mistakes."],
            ['question' => "What is the difference between {$k} and paid ads?",   'answer' => "Organic strategies build long-term authority and free traffic, while paid ads give immediate visibility with ongoing spend required."],
            ['question' => "How do I measure {$k} success?",                      'answer' => "Track organic traffic, keyword rankings, conversion rate, and lead quality monthly using Google Analytics and Search Console."],
            ['question' => "Which industries benefit most from {$k}?",            'answer' => "E-commerce, service businesses, healthcare, real estate, and local businesses in competitive markets see the highest ROI."],
            ['question' => "What tools are used for {$k}?",                       'answer' => "Common tools include Ahrefs, SEMrush, Google Search Console, Screaming Frog, and Moz depending on the specific strategy."],
            ['question' => "Is {$k} suitable for small businesses?",              'answer' => "Absolutely. Small businesses often benefit most since local targeting reduces competition and cost compared to national campaigns."],
            ['question' => "What are common mistakes with {$k}?",                 'answer' => "The biggest mistakes are targeting too-broad keywords, ignoring technical issues, inconsistent content, and expecting instant results."],
            ['question' => "Can {$k} work for local businesses in India?",        'answer' => "Yes — local strategies with city-specific pages, Google Business Profile optimization, and regional keywords are highly effective."],
            ['question' => "How often should {$k} strategy be reviewed?",         'answer' => "Review performance monthly and make strategic adjustments quarterly based on ranking trends and competitor movements."],
            ['question' => "What content works best for {$k}?",                   'answer' => "Long-form guides (1500+ words), how-to articles, case studies, and FAQ pages consistently perform best for organic rankings."],
            ['question' => "How do I choose the right agency for {$k}?",          'answer' => "Look for case studies in your industry, transparent reporting, clear deliverables, and agencies that explain their strategy honestly."],
            ['question' => "What results can I realistically expect from {$k}?",  'answer' => "It depends on your market, competition and starting point. Judge progress on leads and their sources, not traffic alone."],
        ];
    }
}
