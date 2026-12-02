<?php

namespace App\Services;

use App\Models\SocialPost;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * Social Media AI Manager — generates platform-optimized content.
 *
 * Each platform has its own tone, length, formatting rules, and CTA style.
 * The service produces 3 A/B variations per platform so the user can test which
 * angle resonates best with their audience.
 */
class SocialMediaAiService
{
    public function __construct(private AiProviderService $ai) {}

    /** Per-platform configuration: tone, length budget, format hints */
    private function platformSpec(string $platform): array
    {
        return match ($platform) {
            'whatsapp' => [
                'name' => 'WhatsApp',
                'tone' => 'Personal, conversational, direct. Use line breaks, emoji sparingly.',
                'length' => '50-120 words. Short paragraphs. Use *bold* for emphasis.',
                'cta' => 'Single clear next step (reply, click, book). Use action verb.',
                'format' => 'Plain text broadcast/DM. No hashtags.',
                'best_time' => 'Tue-Thu 10:00-11:00 AM IST or 7:00-8:00 PM IST',
                'extra_rules' => 'Use line breaks for scannability. Personalize with placeholder like {{name}}. End with a question or CTA.',
            ],
            'instagram' => [
                'name' => 'Instagram',
                'tone' => 'Visual, aspirational, story-driven. Hook in first line.',
                'length' => '150-300 words. Use line breaks every 1-2 sentences. Emoji-rich.',
                'cta' => 'Tell users to comment, save, share, or DM a keyword.',
                'format' => 'Caption + 15-30 niche-specific hashtags. Hook → Story → Value → CTA → Hashtags.',
                'best_time' => 'Wed-Fri 11:00 AM-1:00 PM IST or 7:00-9:00 PM IST',
                'extra_rules' => 'First 125 chars are critical (preview). Mix big + small hashtags. Use emoji as visual breaks.',
            ],
            'facebook' => [
                'name' => 'Facebook',
                'tone' => 'Friendly, community-driven, slightly informal.',
                'length' => '80-200 words. 1-2 short paragraphs.',
                'cta' => 'Encourage comments, shares, or clicks. Ask questions to drive comments.',
                'format' => 'Caption + 3-5 broad hashtags. Often includes a question.',
                'best_time' => 'Wed-Fri 1:00-3:00 PM IST or 8:00-9:00 PM IST',
                'extra_rules' => 'Algorithm rewards comments and shares. Lead with a hook or question.',
            ],
            'linkedin' => [
                'name' => 'LinkedIn',
                'tone' => 'Professional, authoritative, insight-driven. Speak to decision-makers.',
                'length' => '150-300 words. Use whitespace generously. Bullet points OK.',
                'cta' => 'Invite professional engagement (comment your view, repost, follow).',
                'format' => 'Hook → Insight → Story/Data → Lesson → CTA. 3-5 niche hashtags at end.',
                'best_time' => 'Tue-Thu 8:00-10:00 AM IST or 5:00-7:00 PM IST',
                'extra_rules' => 'No emojis (or very sparingly). First line MUST stop scroll. Use line breaks for rhythm.',
            ],
            'youtube' => [
                'name' => 'YouTube Shorts',
                'tone' => 'Clear, useful, specific. One problem and one practical lesson.',
                'length' => 'A 30-60 second spoken script, approximately 75-130 words.',
                'cta' => 'One relevant next step. No guaranteed outcomes.',
                'format' => 'Opening hook, three short scenes, closing takeaway. Include a concise title and description in the post body.',
                'best_time' => 'Use channel analytics when available; otherwise test a consistent slot.',
                'extra_rules' => 'No fabricated statistics, testimonials or client results. Identify unverified claims as suggestions.',
            ],
            'threads' => [
                'name' => 'Threads',
                'tone' => 'Conversational and specific.',
                'length' => 'Under 450 characters, including links.',
                'cta' => 'Ask one useful question.',
                'format' => 'Short text post. No hashtag stuffing.',
                'best_time' => 'Use measured account results when available.',
                'extra_rules' => 'No invented statistics or client outcomes.',
            ],
            'gmb' => [
                'name' => 'Google My Business',
                'tone' => 'Local, helpful, factual. SEO-friendly.',
                'length' => '100-200 words. Single paragraph or 2 short ones.',
                'cta' => 'Phone call, directions, book, or learn more (use action button).',
                'format' => 'Local SEO post. Include city/area, service keywords, business hours mention.',
                'best_time' => 'Mon-Fri 9:00-11:00 AM IST',
                'extra_rules' => 'Use local keywords (e.g., "in [city]"). NO hashtags. Title under 58 chars.',
            ],
            'reddit' => [
                'name' => 'Reddit',
                'tone' => 'Authentic, value-first, NEVER promotional. Share insights, not pitches.',
                'length' => '300-600 words for value posts. 100-200 for replies.',
                'cta' => 'Subtle — reference resource only if directly relevant. Mostly no CTA.',
                'format' => 'Long-form. Use markdown (## headers, **bold**, lists). TL;DR at top.',
                'best_time' => 'Mon-Wed 9:00 AM-12:00 PM IST or 7:00-9:00 PM IST',
                'extra_rules' => 'Reddit hates self-promotion. Focus on lessons learned, data, controversial takes. NO hashtags.',
            ],
            'twitter' => [
                'name' => 'Twitter/X',
                'tone' => 'Punchy, witty, opinionated. High signal-to-noise.',
                'length' => '180-260 chars for single tweet, OR a 5-8 tweet thread.',
                'cta' => 'Implicit (like/RT/follow) or explicit ("share if you agree").',
                'format' => 'Either single tweet OR thread. Numbered threads work well. 1-3 hashtags max.',
                'best_time' => 'Mon-Fri 9:00-10:00 AM IST or 6:00-7:00 PM IST',
                'extra_rules' => 'Hook must be in tweet 1. Use stats, surprise, or contrarian takes. Threads end with summary tweet.',
            ],
            default => [
                'name' => ucfirst($platform),
                'tone' => 'Engaging and clear.',
                'length' => '100-200 words.',
                'cta' => 'Clear next step.',
                'format' => 'Caption + relevant hashtags.',
                'best_time' => 'Mid-week, mid-day.',
                'extra_rules' => '',
            ],
        };
    }

    /**
     * Generate platform-optimized content with N variations.
     *
     * @return array{content: string, hashtags: array<string>, keywords: array<string>, cta: string, hook: string, media_prompt: string, best_time: string}
     */
    public function generateForPlatform(string $platform, string $topic, ?string $niche, ?string $audience, int $variation = 0, ?string $tone = null): array
    {
        $spec = $this->platformSpec($platform);
        $variationGuidance = $this->getVariationAngle($variation);
        $toneOverride = $tone ? "Overall tone requested by user: {$tone}. Blend this with platform norms." : '';

        $systemPrompt = <<<SYS
You are an elite Social Media Strategist for an Indian digital marketing agency.
You create high-conversion, platform-optimized content that drives engagement and leads.

Platform: {$spec['name']}
Tone: {$spec['tone']}
Length: {$spec['length']}
CTA Style: {$spec['cta']}
Format: {$spec['format']}
Extra Rules: {$spec['extra_rules']}
{$toneOverride}

You MUST output ONLY valid minified JSON. No prose, no code fences, no commentary.
Use a specific customer problem, a useful example and one clear next step. Never invent statistics, client outcomes, testimonials, quotes, holiday dates or popularity claims. Avoid hype and generic marketing clichés.
SYS;

        $nicheClause = $niche ? "Niche/Industry: {$niche}\n" : '';
        $audienceClause = $audience ? "Target audience: {$audience}\n" : '';

        $userPrompt = <<<USR
{$nicheClause}{$audienceClause}Topic: {$topic}

Variation angle: {$variationGuidance}

Produce a {$spec['name']} post following all rules above. Return ONLY this JSON shape:
{
  "hook": "first line that stops the scroll",
  "content": "the full post body (caption/message)",
  "hashtags": ["#tag1","#tag2"],
  "keywords": ["keyword1","keyword2","keyword3"],
  "cta": "the call-to-action sentence",
  "media_prompt": "detailed AI image prompt — describe colors, composition, style, mood, no text overlay",
  "best_time": "{$spec['best_time']}"
}

Rules:
- For platforms without hashtags (whatsapp, gmb, reddit), return [] for hashtags.
- "content" must include the hook as the first line.
- "media_prompt" should match brand colors: dark neon mint #0AFF9D, violet #7B2FFF, pink #FF3CAC.
- Keep "keywords" to 3-7 SEO terms relevant to the topic.
USR;

        $raw = $this->ai->chat($userPrompt, $systemPrompt, [], 1500);

        return $this->parseAiJson($raw, $spec);
    }

    /** Generate all-platform content in one go (3 variations per platform). */
    public function generateCampaign(string $topic, array $platforms, ?string $niche, ?string $audience, int $variations = 3, ?string $tone = null): array
    {
        $campaignId = (string) Str::uuid();
        $results = [];

        foreach ($platforms as $platform) {
            if (!in_array($platform, SocialPost::PLATFORMS)) continue;
            $platformResults = [];
            for ($v = 0; $v < $variations; $v++) {
                try {
                    $generated = $this->generateForPlatform($platform, $topic, $niche, $audience, $v, $tone);
                    $platformResults[] = array_merge($generated, [
                        'platform'    => $platform,
                        'variation'   => $v,
                        'campaign_id' => $campaignId,
                    ]);
                } catch (\Throwable $e) {
                    Log::warning("Social AI generation failed", [
                        'platform' => $platform, 'variation' => $v, 'error' => $e->getMessage(),
                    ]);
                    // Skip this variation but keep going
                }
            }
            $results[$platform] = $platformResults;
        }

        return [
            'campaign_id' => $campaignId,
            'topic'       => $topic,
            'niche'       => $niche,
            'audience'    => $audience,
            'platforms'   => $results,
        ];
    }

    /** Generate a reply suggestion for a comment/DM. */
    public function generateReply(string $platform, string $originalMessage, string $intent = 'engage', ?string $tone = null): string
    {
        $spec = $this->platformSpec($platform);
        $toneOverride = $tone ? "User-requested tone: {$tone}. Blend with platform norms." : '';
        $systemPrompt = <<<SYS
You write authentic, helpful replies for {$spec['name']}.
Tone: {$spec['tone']}
{$toneOverride}
Reply must be ≤ 60 words, NOT salesy, and either answer the question or invite conversation.
Output ONLY the reply text, no quotes, no labels.
SYS;
        $userPrompt = "User message: \"{$originalMessage}\"\n\nIntent: {$intent} (engage / convert / acknowledge / redirect).\nWrite the reply.";

        return trim($this->ai->chat($userPrompt, $systemPrompt, [], 200));
    }

    /** Suggest trending topics in a niche/region. */
    public function suggestTrendingTopics(string $niche, string $region = 'India', int $count = 8): array
    {
        $systemPrompt = "You are a trend analyst for Indian businesses. Output ONLY a JSON array of topic strings — no prose, no code fences.";
        $today = now()->timezone('Asia/Kolkata')->toDateString();
        $userPrompt = "Suggest {$count} useful content ideas for the '{$niche}' niche in {$region} as of {$today}. These are AI suggestions, not verified live trends. Do not invent news, holiday dates, statistics or popularity claims. Avoid generic/oversaturated angles. Each topic should be actionable (e.g., 'How to recover abandoned carts in Indian D2C') not vague (e.g., 'Marketing tips'). Return a JSON array of strings only.";

        $raw = $this->ai->chat($userPrompt, $systemPrompt, [], 800);
        $clean = $this->stripCodeFences($raw);

        $decoded = json_decode($clean, true);
        if (is_array($decoded)) {
            return array_values(array_filter(array_map('trim', $decoded), fn($t) => is_string($t) && $t !== ''));
        }

        // Fallback: split by newlines if JSON parse fails
        $lines = preg_split('/\r?\n/', $clean) ?: [];
        return array_values(array_filter(array_map(fn($l) => trim($l, " \t-•*\"'"), $lines)));
    }

    /** Different angle for each variation to drive A/B test diversity. */
    private function getVariationAngle(int $variation): string
    {
        return match ($variation % 3) {
            0 => 'Educational / How-to angle. Lead with a concrete mistake to fix. Build trust through expertise.',
            1 => 'Worked-example angle. Use a clearly hypothetical scenario or supplied verified facts. Never invent client results.',
            2 => 'Contrarian / Bold opinion angle. Challenge a common belief in the niche. Spark debate while staying respectful.',
            default => 'Standard educational angle.',
        };
    }

    /** Parse the AI's JSON output, with fallbacks for malformed responses. */
    private function parseAiJson(string $raw, array $spec): array
    {
        $clean = $this->stripCodeFences($raw);

        $decoded = json_decode($clean, true);
        if (!is_array($decoded)) {
            // Last-ditch: extract first {...} block
            if (preg_match('/\{[\s\S]*\}/', $clean, $m)) {
                $decoded = json_decode($m[0], true);
            }
        }

        if (!is_array($decoded)) {
            // Total failure → return raw text as content
            return [
                'hook'         => '',
                'content'      => trim($raw),
                'hashtags'     => [],
                'keywords'     => [],
                'cta'          => '',
                'media_prompt' => '',
                'best_time'    => $spec['best_time'] ?? '',
            ];
        }

        return [
            'hook'         => (string)($decoded['hook'] ?? ''),
            'content'      => (string)($decoded['content'] ?? ''),
            'hashtags'     => is_array($decoded['hashtags'] ?? null) ? array_values(array_filter(array_map('strval', $decoded['hashtags']))) : [],
            'keywords'     => is_array($decoded['keywords'] ?? null) ? array_values(array_filter(array_map('strval', $decoded['keywords']))) : [],
            'cta'          => (string)($decoded['cta'] ?? ''),
            'media_prompt' => (string)($decoded['media_prompt'] ?? ''),
            'best_time'    => (string)($decoded['best_time'] ?? ($spec['best_time'] ?? '')),
        ];
    }

    private function stripCodeFences(string $text): string
    {
        $text = trim($text);
        $text = preg_replace('/^```(?:json)?\s*/i', '', $text) ?? $text;
        $text = preg_replace('/```\s*$/', '', $text) ?? $text;
        return trim($text);
    }
}

