<?php

namespace App\Agents;

use App\Services\AiProviderService;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;

/**
 * AdCopyGeneratorAgent — AGENT-10
 *
 * Generates A/B-testable Google Ads and Meta Ads copy variants for campaigns.
 * Primarily triggered manually from the dashboard, but can also run weekly
 * to refresh copy for long-running campaigns.
 *
 * Config keys:
 *   landing_page_url    — URL to scrape for messaging context
 *   campaign_objective  — awareness | traffic | leads | conversions (default: leads)
 *   target_industry     — industry for copy tailoring (default: digital marketing)
 *   target_budget       — budget range for audience targeting copy
 *   report_email        — where to send the generated copy pack (default: internal)
 *   google_variants     — number of Google Ads headline variants (default: 5)
 *   meta_variants       — number of Meta Ads copy variants (default: 3)
 */
class AdCopyGeneratorAgent extends BaseAgent
{
    protected function key(): string { return 'ad_copy_generator'; }

    protected function run(): AgentResult
    {
        $landingPageUrl    = $this->cfg('landing_page_url', 'https://techgeekstudio.com');
        $campaignObjective = $this->cfg('campaign_objective', 'leads');
        $targetIndustry    = $this->cfg('target_industry', 'digital marketing');
        $targetBudget      = $this->cfg('target_budget', '');
        $reportEmail       = $this->cfg('report_email', config('mail.from.address', 'hello@techgeekstudio.com'));
        $googleVariants    = (int) $this->cfg('google_variants', 5);
        $metaVariants      = (int) $this->cfg('meta_variants', 3);

        // No availability ping first: it spent an AI call on every run to learn
        // what the real call reports anyway, and provider outages are already
        // handled by AiProviderService's failover and circuit breaker.
        $ai = app(AiProviderService::class);

        // Scrape landing page for messaging context
        $pageContent = $this->fetchPageContent($landingPageUrl);
        $googleFailure = $metaFailure = null;

        // Generate Google Ads copy
        try {
            $googleCopy = $this->generateGoogleAdsCopy($ai, $pageContent, $campaignObjective, $targetIndustry, $googleVariants);
        } catch (\Throwable $e) {
            $this->warning('Google Ads copy generation failed: ' . $e->getMessage());
            $googleFailure = $e->getMessage();
            $googleCopy = [];
        }

        // Generate Meta Ads copy
        try {
            $metaCopy = $this->generateMetaAdsCopy($ai, $pageContent, $campaignObjective, $targetIndustry, $metaVariants);
        } catch (\Throwable $e) {
            $this->warning('Meta Ads copy generation failed: ' . $e->getMessage());
            $metaFailure = $e->getMessage();
            $metaCopy = [];
        }

        // A failure, not a skip. Reported as "Skipped" it counted as a successful
        // run, so the first run on 2026-09-14 - three good AI replies, zero
        // parsed variants - showed as healthy in the control panel.
        if (empty($googleCopy) && empty($metaCopy)) {
            $providerFailure = collect([$googleFailure ?? null, $metaFailure ?? null])
                ->filter()
                ->first(fn ($message) => $this->isAiProviderUnavailable($message));

            if ($providerFailure) {
                return AgentResult::skipped('AI provider unavailable — copy generation will retry automatically');
            }

            return AgentResult::failure('No usable ad copy: the AI replies could not be parsed into variants');
        }

        // Generate ad copy report
        $html = $this->buildCopyReport($googleCopy, $metaCopy, $landingPageUrl, $campaignObjective);

        try {
            Mail::html($html, function ($mail) use ($reportEmail, $campaignObjective) {
                $mail->to($reportEmail)
                     ->subject("Ad Copy Pack — {$campaignObjective} campaign — " . now()->format('d M Y'))
                     ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio Agents');
            });

            return AgentResult::success(
                "Ad copy pack generated — {$googleVariants} Google + {$metaVariants} Meta variants",
                [
                    'google_variants' => $googleVariants,
                    'meta_variants'   => $metaVariants,
                    'objective'       => $campaignObjective,
                    'landing_page'    => $landingPageUrl,
                ]
            );
        } catch (\Throwable $e) {
            return AgentResult::failure('Ad copy email failed: ' . $e->getMessage());
        }
    }

    private function fetchPageContent(string $url): string
    {
        try {
            $jinaUrl  = 'https://r.jina.ai/' . $url;
            $response = Http::withHeaders(['Accept' => 'text/plain'])->timeout(15)->get($jinaUrl);
            if ($response->successful()) {
                return substr($response->body(), 0, 3000);
            }
        } catch (\Throwable) {}
        return "TechGeekStudio — AI-powered digital marketing agency based in Delhi, India. Services: SEO, PPC, Social Media, Web Design, AI Automation. 20+ projects across 16 cities.";
    }

    private function generateGoogleAdsCopy(AiProviderService $ai, string $pageContent, string $objective, string $industry, int $variants): array
    {
        $prompt = <<<PROMPT
Generate {$variants} Google Ads Responsive Search Ad copy variants for a digital marketing agency.

Landing page context:
{$pageContent}

Campaign objective: {$objective}
Target industry: {$industry}

For each variant produce:
- 3 headlines (max 30 chars each, no punctuation at end)
- 2 descriptions (max 90 chars each)
- Quality score prediction (1–10) with brief reason

Format exactly as:
VARIANT 1:
H1: [headline]
H2: [headline]
H3: [headline]
D1: [description]
D2: [description]
QUALITY: [score]/10 — [reason]

Generate all {$variants} variants. Use urgency, specificity, and strong CTAs.

Honesty rules (these override persuasion):
- Use ONLY facts present in the landing page context above.
- Never invent awards, years in business, client counts, ratings, rankings, percentages or results.
- The agency is based in Delhi. Do not claim any other location.
PROMPT;

        $raw = $ai->generate($prompt, 'You are a Google Ads copywriting expert with 10+ years experience.', 1500);
        return $this->parseGoogleAdVariants($raw, $variants);
    }

    private function generateMetaAdsCopy(AiProviderService $ai, string $pageContent, string $objective, string $industry, int $variants): array
    {
        $prompt = <<<PROMPT
Generate {$variants} Meta (Facebook/Instagram) ad copy variants for a digital marketing agency.

Landing page context:
{$pageContent}

Campaign objective: {$objective}
Target industry: {$industry}

For each variant produce:
- Hook (first line, 10–15 words, scroll-stopping)
- Body copy (50–80 words, problem-agitate-solution or story format)
- CTA text (5 words max)
- Headline (under 40 chars)

Format exactly as:
VARIANT 1:
HOOK: [text]
BODY: [text]
CTA: [text]
HEADLINE: [text]

Generate all {$variants} variants with different angles (urgency, curiosity, a specific service benefit).

Honesty rules (these override persuasion):
- Use ONLY facts present in the landing page context above.
- Never invent awards, years in business, client counts, ratings, rankings, percentages or results.
- The agency is based in Delhi. Do not claim any other location.
PROMPT;

        $raw = $ai->generate($prompt, 'You are a Meta Ads copywriting expert specializing in high-converting direct response ads.', 1200);
        return $this->parseMetaAdVariants($raw, $variants);
    }

    private function parseGoogleAdVariants(string $raw, int $count): array
    {
        $raw = self::plain($raw);
        if ($structured = $this->structuredVariants($raw, 'google', $count)) {
            return $structured;
        }
        $variants = [];
        $blocks = $this->variantBlocks($raw, $count);
        foreach ($blocks as $block) {
            $variants[] = [
                'h1'      => $this->extractLine($block, 'H1'),
                'h2'      => $this->extractLine($block, 'H2'),
                'h3'      => $this->extractLine($block, 'H3'),
                'd1'      => $this->extractLine($block, 'D1'),
                'd2'      => $this->extractLine($block, 'D2'),
                'quality' => $this->extractLine($block, 'QUALITY'),
            ];
        }
        return array_filter($variants, fn($v) => !empty($v['h1']));
    }

    private function parseMetaAdVariants(string $raw, int $count): array
    {
        $raw = self::plain($raw);
        if ($structured = $this->structuredVariants($raw, 'meta', $count)) {
            return $structured;
        }
        $variants = [];
        $blocks = $this->variantBlocks($raw, $count);
        foreach ($blocks as $block) {
            $variants[] = [
                'hook'     => $this->extractLine($block, 'HOOK'),
                'body'     => $this->extractLine($block, 'BODY'),
                'cta'      => $this->extractLine($block, 'CTA'),
                'headline' => $this->extractLine($block, 'HEADLINE'),
            ];
        }
        return array_filter($variants, fn($v) => !empty($v['hook']));
    }

    /**
     * Groq's structured replies are often JSON despite the text format prompt.
     * Accept both a top-level list and {"variants": [...]} so valid copy is
     * not discarded simply because the model chose a safer response format.
     */
    private function structuredVariants(string $raw, string $type, int $count): array
    {
        $candidate = trim(preg_replace('/^```(?:json)?\s*|\s*```$/i', '', $raw));
        $decoded = json_decode($candidate, true);

        if (!is_array($decoded)) {
            $start = min(array_filter([
                strpos($candidate, '['),
                strpos($candidate, '{'),
            ], static fn ($value) => $value !== false) ?: [0]);
            $json = substr($candidate, $start);
            $decoded = json_decode($json, true);
        }

        if (isset($decoded['variants']) && is_array($decoded['variants'])) {
            $decoded = $decoded['variants'];
        }
        if (!is_array($decoded) || !array_is_list($decoded)) {
            return [];
        }

        $variants = [];
        foreach (array_slice($decoded, 0, $count) as $item) {
            if (!is_array($item)) {
                continue;
            }
            if ($type === 'google') {
                $headlines = array_values(array_filter((array) ($item['headlines'] ?? []), 'is_scalar'));
                $descriptions = array_values(array_filter((array) ($item['descriptions'] ?? []), 'is_scalar'));
                $variant = [
                    'h1' => (string) ($item['h1'] ?? $item['headline1'] ?? $headlines[0] ?? ''),
                    'h2' => (string) ($item['h2'] ?? $item['headline2'] ?? $headlines[1] ?? ''),
                    'h3' => (string) ($item['h3'] ?? $item['headline3'] ?? $headlines[2] ?? ''),
                    'd1' => (string) ($item['d1'] ?? $item['description1'] ?? $descriptions[0] ?? ''),
                    'd2' => (string) ($item['d2'] ?? $item['description2'] ?? $descriptions[1] ?? ''),
                    'quality' => (string) ($item['quality'] ?? $item['quality_score'] ?? $item['score'] ?? ''),
                ];
                if ($variant['h1'] !== '') {
                    $variants[] = $variant;
                }
            } else {
                $variant = [
                    'hook' => (string) ($item['hook'] ?? $item['opening'] ?? ''),
                    'body' => (string) ($item['body'] ?? $item['copy'] ?? ''),
                    'cta' => (string) ($item['cta'] ?? $item['call_to_action'] ?? ''),
                    'headline' => (string) ($item['headline'] ?? $item['title'] ?? ''),
                ];
                if ($variant['hook'] !== '') {
                    $variants[] = $variant;
                }
            }
        }

        return $variants;
    }

    /**
     * Split the common model formats: VARIANT 1, Variant #1, and numbered
     * markdown headings. The old parser required the exact uppercase label,
     * so otherwise-valid replies produced zero variants and a false failure.
     */
    private function variantBlocks(string $raw, int $count): array
    {
        $matches = [];
        preg_match_all('/(?:^|\n)\s*(?:#+\s*)?(?:\*\*)?\s*(?:variant\s*#?\s*|(?:\d+)\s*[.)]\s*variant\s*)(\d+)(?:\s*\*\*)?\s*:?(.*?)(?=(?:\n\s*(?:#+\s*)?(?:\*\*)?\s*(?:variant\s*#?\s*|(?:\d+)\s*[.)]\s*variant\s*)\d+)|$)/is', $raw, $matches, PREG_SET_ORDER);

        $blocks = [];
        foreach ($matches as $match) {
            $index = (int) ($match[1] ?? 0);
            if ($index >= 1 && $index <= $count) {
                $blocks[$index] = trim($match[2] ?? '');
            }
        }

        // Preserve requested order and tolerate a model that omitted a number.
        return array_values($blocks);
    }

    private function extractLine(string $block, string $key): string
    {
        preg_match("/^\s*[-*]?\s*{$key}\s*:\s*(.+)$/mi", $block, $m);
        return trim($m[1] ?? '');
    }

    /**
     * Strip the markdown the model adds despite the format instructions.
     *
     * gpt-oss answers "**VARIANT 1:**" and "**H1:** headline"; the labels then
     * came through as "** headline", or not at all.
     */
    public static function plain(string $raw): string
    {
        return (string) preg_replace(['/\*\*|__/', '/^\s*#{1,6}\s*/m'], '', $raw);
    }

    /** Parse a model reply into Google Ads variants. Public for tests. */
    public function parseGoogleForTest(string $raw, int $count): array
    {
        return array_values($this->parseGoogleAdVariants($raw, $count));
    }

    private function buildCopyReport(array $googleCopy, array $metaCopy, string $url, string $objective): string
    {
        // Google Ads table
        $googleRows = '';
        foreach ($googleCopy as $i => $v) {
            $n   = $i + 1;
            $q   = htmlspecialchars($v['quality'] ?? '');
            $googleRows .= <<<ROW
<div style="background:#0D0D25;border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:16px;margin-bottom:12px;">
  <p style="color:#0AFF9D;font-weight:700;font-size:.78rem;margin:0 0 10px">Variant {$n} · {$q}</p>
  <table style="width:100%;border-collapse:collapse;font-size:.83rem;">
    <tr><td style="color:#8888AA;padding:3px 0;width:30%">H1</td><td style="color:#F0F0FF">{$v['h1']}</td></tr>
    <tr><td style="color:#8888AA;padding:3px 0">H2</td><td style="color:#F0F0FF">{$v['h2']}</td></tr>
    <tr><td style="color:#8888AA;padding:3px 0">H3</td><td style="color:#F0F0FF">{$v['h3']}</td></tr>
    <tr><td style="color:#8888AA;padding:3px 0">D1</td><td style="color:#C0C0DC">{$v['d1']}</td></tr>
    <tr><td style="color:#8888AA;padding:3px 0">D2</td><td style="color:#C0C0DC">{$v['d2']}</td></tr>
  </table>
</div>
ROW;
        }

        // Meta Ads cards
        $metaCards = '';
        foreach ($metaCopy as $i => $v) {
            $n       = $i + 1;
            $hook    = htmlspecialchars($v['hook'] ?? '');
            $body    = htmlspecialchars($v['body'] ?? '');
            $cta     = htmlspecialchars($v['cta'] ?? '');
            $headline= htmlspecialchars($v['headline'] ?? '');
            $metaCards .= <<<CARD
<div style="background:#0D0D25;border:1px solid rgba(255,60,172,.15);border-radius:10px;padding:16px;margin-bottom:12px;">
  <p style="color:#FF3CAC;font-weight:700;font-size:.78rem;margin:0 0 8px">Variant {$n}</p>
  <p style="color:#F0F0FF;font-weight:700;font-size:.88rem;margin:0 0 6px">🎣 Hook: {$hook}</p>
  <p style="color:#C0C0DC;font-size:.83rem;line-height:1.6;margin:0 0 8px">{$body}</p>
  <p style="color:#8888AA;font-size:.78rem;margin:0">Headline: <strong style="color:#F0F0FF">{$headline}</strong> &nbsp;|&nbsp; CTA: <strong style="color:#0AFF9D">{$cta}</strong></p>
</div>
CARD;
        }

        $date = now()->format('d M Y');
        return <<<HTML
<!DOCTYPE html><html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#07071A;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:660px;margin:0 auto;padding:40px 16px;">
  <div style="text-align:center;margin-bottom:24px;">
    <span style="color:#7B2FFF;font-family:monospace;font-size:1.2rem">&lt;</span>
    <span style="color:#F0F0FF;font-weight:800;font-size:1.2rem">TechGeek</span>
    <span style="color:#7B2FFF;font-family:monospace;font-size:1.2rem">/&gt;</span>
    <span style="color:#0AFF9D;font-family:monospace"> Studio</span>
    <p style="color:#8888AA;font-size:.78rem;margin:6px 0 0">📢 Ad Copy Pack — {$objective} campaign — {$date}</p>
    <p style="color:#555;font-size:.73rem;margin:4px 0 0">Landing Page: {$url}</p>
  </div>

  <p style="color:#7B2FFF;font-weight:700;font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;margin:0 0 12px">🔍 Google Ads — Responsive Search Ads</p>
  {$googleRows}

  <p style="color:#FF3CAC;font-weight:700;font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;margin:20px 0 12px">📱 Meta Ads — Facebook & Instagram</p>
  {$metaCards}

  <p style="text-align:center;color:#333;font-size:.72rem;margin-top:20px;">
    Generated by TechGeekStudio Ad Copy Agent ·
    <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a>
  </p>
</div></body></html>
HTML;
    }
}
