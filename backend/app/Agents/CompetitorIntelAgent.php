<?php

namespace App\Agents;

use App\Models\AgentMemory;
use App\Models\Blog;
use App\Services\AiProviderService;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;

/**
 * CompetitorIntelAgent — AGENT-08
 *
 * Runs weekly. Fetches competitor content via Jina.ai reader API, analyzes
 * what new topics they're covering, identifies keyword gaps, and generates
 * a competitive intelligence brief with actionable content opportunities.
 *
 * Config keys:
 *   competitors       — comma-separated competitor URLs (required)
 *   report_email      — recipient for the weekly brief (default: internal)
 *   max_competitors   — max competitors to analyze per run (default: 5)
 *   jina_api_key      — Jina.ai API key for better rate limits (optional)
 */
class CompetitorIntelAgent extends BaseAgent
{
    protected function key(): string { return 'competitor_intel'; }

    protected function run(): AgentResult
    {
        $competitorUrls = array_filter(
            array_map('trim', explode(',', $this->cfg('competitors', '')))
        );

        if (empty($competitorUrls)) {
            // Every URL here was verified to return 200 on 2026-09-11. The
            // previous defaults had rotted: webchutney.com no longer resolves
            // at all (the agency was folded into Dentsu) and the iProspect
            // India blog path 404s. Two of three targets were dead, and
            // nothing reported it because the fetch failure was swallowed.
            $competitorUrls = [
                'https://www.socialbeat.in/blog',
                'https://www.pagetraffic.in/blog',
                'https://www.orangemantra.com/blog/',
                'https://www.techmagnate.com/blog/',
                'https://www.webhopers.com/blog',
            ];
        }

        $maxCompetitors = (int) $this->cfg('max_competitors', 5);
        $reportEmail    = $this->cfg('report_email', config('mail.from.address', 'hello@techgeekstudio.com'));
        // Cast, do not trust the default. config('services.jina.key', '')
        // returns NULL here, not '': Laravel only applies a config default when
        // the key is ABSENT, and services.jina.key exists with a null value.
        // That null was passed into a `string $jinaKey` parameter, so every
        // fetch died with a TypeError before it made a single request — caught
        // by a bare `catch` and reported as "Jina may be blocked or
        // rate-limited". The reader was never contacted. This agent had never
        // succeeded once.
        $jinaKey        = (string) ($this->cfg('jina_api_key') ?? config('services.jina.key') ?? '');

        $competitorUrls = array_slice($competitorUrls, 0, $maxCompetitors);
        $ai             = app(AiProviderService::class);
        $intelligenceData = [];
        $changed = 0;

        foreach ($competitorUrls as $url) {
            try {
                $content = $this->fetchCompetitorContent($url, $jinaKey);
                if (!$content) continue;

                // This agent used 60% of all agent-attributed AI tokens,
                // re-analysing the same five blog index pages every week whether
                // or not anything on them had changed. Analyse a page only when
                // its content has; otherwise reuse last week's analysis.
                $memoryKey   = 'competitor:' . (parse_url($url, PHP_URL_HOST) ?: $url);
                $fingerprint = self::fingerprint($content);
                $previous    = AgentMemory::recall('agent', $memoryKey, null, $this->key());

                if (is_array($previous) && ($previous['fingerprint'] ?? null) === $fingerprint && ! empty($previous['analysis'])) {
                    $intelligenceData[] = ['url' => $url, 'analysis' => $previous['analysis'], 'changed' => false];
                    continue;
                }

                $analysis = $this->analyzeCompetitorContent($ai, $url, $content);
                $intelligenceData[] = ['url' => $url, 'analysis' => $analysis, 'changed' => true];
                $changed++;

                AgentMemory::remember('agent', $memoryKey, [
                    'fingerprint' => $fingerprint,
                    'analysis'    => $analysis,
                    'analysed_at' => now()->toDateTimeString(),
                ], null, $this->key(), "Latest analysis of {$url}");

                $this->info('Competitor analyzed', ['url' => $url, 'chars' => strlen($content)]);

            } catch (\Throwable $e) {
                $this->warning("Competitor fetch failed for {$url}: " . $e->getMessage());
            }
        }

        // Nothing moved, so last week's brief still stands: no brief call, no
        // email saying the same thing again.
        if ($intelligenceData && $changed === 0) {
            return AgentResult::success(sprintf(
                'No competitor changes since the last brief — %d competitor page(s) unchanged, no brief sent',
                count($intelligenceData),
            ), ['competitors' => count($intelligenceData), 'changed' => 0]);
        }

        if (empty($intelligenceData)) {
            // Say which URLs failed and why. The old message guessed at a cause
            // ("Jina may be blocked") that was never checked, and that guess
            // sent readers looking for a missing API key for weeks while the
            // real fault was a TypeError and two dead competitor URLs.
            $this->warning(sprintf(
                'No competitor data from %d URL(s): %s',
                count($competitorUrls),
                implode(', ', $competitorUrls),
            ));

            return AgentResult::skipped(sprintf(
                'No competitor data — all %d source(s) failed. See the warnings above for the '
                . 'per-URL reason; check those first before assuming a credential problem.',
                count($competitorUrls),
            ));
        }

        // Get our own published content for gap comparison
        $ourKeywords = Blog::where('status', 'published')
            ->whereNotNull('target_keyword')
            ->pluck('target_keyword')
            ->take(50)
            ->toArray();

        $brief = $this->generateCompetitiveBrief($ai, $intelligenceData, $ourKeywords);
        $html  = $this->buildBriefEmail($brief, $intelligenceData, now()->format('d M Y'));

        try {
            Mail::html($html, function ($mail) use ($reportEmail) {
                $mail->to($reportEmail)
                     ->subject('Weekly Competitor Intelligence Brief — ' . now()->format('d M Y'))
                     ->from(config('mail.from.address', 'hello@techgeekstudio.com'), 'TechGeekStudio Agents');
            });

            return AgentResult::success(
                'Competitor intel brief sent — analyzed ' . count($intelligenceData) . ' competitors',
                ['competitors' => count($intelligenceData), 'our_keywords' => count($ourKeywords)]
            );
        } catch (\Throwable $e) {
            return AgentResult::failure('Brief email failed: ' . $e->getMessage());
        }
    }

    /**
     * Identity of a page's topics, ignoring what changes on every fetch.
     *
     * The set of words, not the text. Two fetches of techmagnate.com and
     * pagetraffic.in two seconds apart differed in URLs and ordering while
     * containing exactly the same words, so a hash of the raw text changed on
     * every run and the reuse never happened. URLs (cache-busters, image
     * hashes) and digits (dates, "3 min read") are dropped for the same reason.
     */
    public static function fingerprint(string $content): string
    {
        $text  = (string) preg_replace(['/\(\s*https?:\/\/[^)]*\)/i', '/https?:\/\/\S+/i', '/\d+/'], ' ', mb_strtolower($content));
        $words = array_unique(preg_split('/[^\p{L}]+/u', $text, -1, PREG_SPLIT_NO_EMPTY) ?: []);
        sort($words);

        return sha1(implode(' ', $words));
    }

    private function fetchCompetitorContent(string $url, string $jinaKey): ?string
    {
        // Try Jina.ai reader first (converts any page to clean text)
        try {
            $jinaUrl = 'https://r.jina.ai/' . $url;
            $headers = ['Accept' => 'text/plain', 'User-Agent' => 'TechGeekStudio-CompetitorBot/1.0'];
            if ($jinaKey) {
                $headers['Authorization'] = 'Bearer ' . $jinaKey;
            }
            $response = Http::withHeaders($headers)->timeout(15)->get($jinaUrl);
            if ($response->successful() && strlen($response->body()) > 200) {
                return substr($response->body(), 0, 8000);
            }
        } catch (\Throwable) {}

        // Fallback: direct HTTP fetch and basic text extraction
        try {
            $response = Http::withHeaders([
                'User-Agent' => 'Mozilla/5.0 (compatible; TechGeekStudioBot/1.0)',
                'Accept' => 'text/html',
            ])->timeout(15)->get($url);

            if (!$response->successful()) return null;

            $html = $response->body();
            // Strip scripts, styles, nav, header, footer — keep article/main content
            $html = preg_replace('/<(script|style|nav|header|footer)[^>]*>.*?<\/\1>/si', '', $html);
            // Strip remaining tags
            $text = strip_tags($html);
            // Collapse whitespace
            $text = preg_replace('/\s+/', ' ', $text);
            $text = trim($text);

            return strlen($text) > 100 ? substr($text, 0, 8000) : null;
        } catch (\Throwable) {
            return null;
        }
    }

    private function analyzeCompetitorContent(AiProviderService $ai, string $url, string $content): string
    {
        $domain = parse_url($url, PHP_URL_HOST) ?? $url;

        $prompt = <<<PROMPT
Analyze this competitor digital marketing website content and extract intelligence:

Competitor: {$domain}
Content preview:
{$content}

Extract and list:
1. Top 5 content topics they're currently focusing on
2. Keywords they seem to be targeting (list 5–8)
3. Any service gaps or topics we could cover better
4. Their content quality assessment (1–10)

Be specific. Output as plain text with numbered points.
PROMPT;

        return $ai->generate($prompt, 'You are a competitive intelligence analyst for a digital marketing agency.', 400);
    }

    private function generateCompetitiveBrief(AiProviderService $ai, array $data, array $ourKeywords): string
    {
        $competitorCount = count($data);
        $ourKwList       = implode(', ', array_slice($ourKeywords, 0, 20));

        $analysisText = '';
        foreach ($data as $d) {
            $domain        = parse_url($d['url'], PHP_URL_HOST) ?? $d['url'];
            $analysisText .= "\n\nCompetitor: {$domain}\n" . $d['analysis'];
        }

        $prompt = <<<PROMPT
Based on analysis of {$competitorCount} competitor websites, generate a strategic content opportunity brief.

Our current keyword coverage: {$ourKwList}

Competitor analyses:
{$analysisText}

Generate a brief with:
1. Top 3 immediate content opportunities (topics competitors cover that we don't)
2. Top 2 keywords to target next (high opportunity, low competition signals)
3. One strategic positioning insight
4. Recommended action for this week

Keep it concise and actionable. Output plain text.
PROMPT;

        try {
            return $ai->generate($prompt, 'You are a senior SEO strategist providing competitive intelligence.', 500);
        } catch (\Throwable) {
            return 'AI brief generation failed — raw competitor data available in logs.';
        }
    }

    private function buildBriefEmail(string $brief, array $data, string $date): string
    {
        $competitorRows = '';
        foreach ($data as $d) {
            $domain = parse_url($d['url'], PHP_URL_HOST) ?? $d['url'];
            $analysis = nl2br(htmlspecialchars(substr($d['analysis'], 0, 300))) . '...';
            $competitorRows .= <<<ROW
<div style="background:#0D0D25;border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:16px;margin-bottom:12px;">
  <p style="color:#0AFF9D;font-weight:700;font-size:.82rem;margin:0 0 8px">{$domain}</p>
  <p style="color:#8888AA;font-size:.83rem;line-height:1.6;margin:0">{$analysis}</p>
</div>
ROW;
        }

        $briefHtml = nl2br(htmlspecialchars($brief));

        return <<<HTML
<!DOCTYPE html><html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#07071A;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:640px;margin:0 auto;padding:40px 16px;">
  <div style="text-align:center;margin-bottom:24px;">
    <span style="color:#7B2FFF;font-family:monospace;font-size:1.2rem">&lt;</span>
    <span style="color:#F0F0FF;font-weight:800;font-size:1.2rem">TechGeek</span>
    <span style="color:#7B2FFF;font-family:monospace;font-size:1.2rem">/&gt;</span>
    <span style="color:#0AFF9D;font-family:monospace"> Studio</span>
    <p style="color:#8888AA;font-size:.78rem;margin:6px 0 0">🔍 Weekly Competitor Intelligence — {$date}</p>
  </div>
  <div style="background:linear-gradient(135deg,rgba(123,47,255,.15),rgba(10,255,157,.08));border:1px solid rgba(10,255,157,.25);border-radius:12px;padding:20px 24px;margin-bottom:20px;">
    <p style="color:#0AFF9D;font-weight:700;font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;margin:0 0 10px">Strategic Opportunity Brief</p>
    <p style="color:#D0D0E8;line-height:1.7;font-size:.9rem;margin:0">{$briefHtml}</p>
  </div>
  <p style="color:#7B2FFF;font-weight:700;font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;margin:0 0 12px">Competitor Analyses</p>
  {$competitorRows}
  <div style="text-align:center;margin-top:20px;">
    <a href="https://techgeekstudio.com/dashboard/seo"
       style="display:inline-block;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;text-decoration:none;padding:11px 22px;border-radius:8px;font-weight:700;font-size:.87rem;">
      SEO Dashboard →
    </a>
  </div>
  <p style="text-align:center;color:#333;font-size:.72rem;margin-top:16px;">
    Auto-generated by TechGeekStudio Competitor Intel Agent ·
    <a href="https://techgeekstudio.com" style="color:#0AFF9D">techgeekstudio.com</a>
  </p>
</div></body></html>
HTML;
    }
}
