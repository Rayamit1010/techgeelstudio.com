<?php

namespace App\Agents;

use App\Models\LinkOpportunity;
use App\Services\SearchConsoleService;
use Illuminate\Support\Facades\Http;

/**
 * SEO department — off-page pipeline.
 *
 * Backlinks are this site's measured root blocker: 6 external referring links,
 * none editorial, against 291 queries sitting at an average position of 74.
 * Content volume cannot fix that; referring domains can.
 *
 * ── What this agent deliberately does NOT do ─────────────────────────────────
 * It does not discover prospects. Discovery needs a search index, and this
 * server has no search API of any kind — checked: SerpAPI, Serper, Google CSE,
 * Bing, Brave, DataForSEO, Ahrefs, Semrush, Moz are all absent. The Ahrefs
 * account answers "Insufficient plan" and Semrush "not enough API units", so
 * competitor backlink gaps (brief §6A/§18) have no source either. Google's own
 * Links report is Search Console UI-only and absent from the API, so the agent
 * cannot read the site's current backlink profile.
 *
 * A link-building agent that cannot search could easily be written to *look*
 * busy — inventing plausible prospect domains costs nothing and is impossible
 * to distinguish from research at a glance. That is precisely the fabrication
 * the brief forbids, and it would poison the pipeline with domains nobody ever
 * verified. So this agent reports its blind spots on every run, as findings,
 * and works only the parts it can actually evidence:
 *
 *   - choosing which URLs deserve links, from real Search Console positions;
 *   - qualifying and scoring prospects that have been entered into the
 *     pipeline, by fetching and reading them;
 *   - verifying claimed links by fetching the page and finding the anchor;
 *   - re-checking live links and reporting losses.
 *
 * Feed it prospects (owner, or an in-session research pass) and it maintains
 * them. Fund a search API and discovery can be added behind the same pipeline.
 */
class BacklinkProspectorAgent extends BaseAgent
{
    protected function key(): string { return 'backlink_prospector'; }

    private const SITE = 'techgeekstudio.com';

    /** Positions where a page is close enough that authority would move it. */
    private const REACH_MIN = 5.0;
    private const REACH_MAX = 30.0;

    /** Below this a prospect is not worth outreach (brief §7). */
    private const REJECT_BELOW = 50;

    /** Bound the per-run fetch budget; this runs daily, not once. */
    private const MAX_QUALIFY = 10;
    private const MAX_VERIFY  = 15;

    protected function run(): AgentResult
    {
        $blind    = $this->reportBlindSpots();
        $targets  = $this->chooseLinkTargets();
        $qualified = $this->qualifyPending();
        $verified  = $this->verifyClaimed();
        $lost      = $this->remonitorLive();

        $pipeline = $this->pipelineSummary();
        foreach ($pipeline as $label => $count) {
            $this->info("pipeline {$label}: {$count}");
        }

        return AgentResult::success(
            sprintf(
                '%d link target(s) prioritised, %d prospect(s) qualified, %d link(s) verified, %d lost; %d capability gap(s)',
                count($targets), $qualified, $verified, $lost, count($blind),
            ),
            [
                'link_targets'    => $targets,
                'qualified'       => $qualified,
                'verified'        => $verified,
                'lost'            => $lost,
                'pipeline'        => $pipeline,
                'unavailable'     => $blind,
            ],
        );
    }

    /**
     * Say plainly, every run, what this agent cannot see.
     *
     * A quiet zero from a blind check is indistinguishable from good news —
     * the failure mode that let the whole fleet sit dead for 96 days while
     * reporting "skipped".
     */
    private function reportBlindSpots(): array
    {
        $gaps = [
            'competitor_backlink_gaps' => 'no backlink index available (Ahrefs: insufficient plan; Semrush: out of API units)',
            'own_backlink_profile'     => "Google's Links report is Search Console UI-only, not exposed by the API",
            'prospect_discovery'       => 'no search API configured (SerpAPI/Serper/Google CSE/Bing/Brave/DataForSEO all absent)',
            'ai_citation_tracking'     => 'no programmatic access to ChatGPT/Perplexity/Gemini answer sources',
        ];

        foreach ($gaps as $what => $why) {
            $this->warning("UNAVAILABLE {$what}: {$why}");
        }

        return $gaps;
    }

    /**
     * Which URLs deserve links, from real Search Console positions.
     *
     * Pages already in striking distance are where a referring domain converts
     * into a ranking; a page at position 90 needs more than one link.
     */
    private function chooseLinkTargets(): array
    {
        $gsc = app(SearchConsoleService::class);

        if ($gsc->status() !== SearchConsoleService::OK) {
            $this->error('Search Console unavailable (' . $gsc->status() . '): cannot prioritise link targets — '
                . ($gsc->lastError() ?? 'no detail'));

            return [];
        }

        $from = now()->subDays(90)->toDateString();
        $to   = now()->subDays(3)->toDateString();

        $rows = $gsc->searchAnalytics($from, $to, ['page'], 500) ?? [];

        if (! $rows) {
            $this->warning('Search Console returned no page rows for the window');

            return [];
        }

        $targets = [];

        foreach ($rows as $r) {
            $pos = (float) ($r['position'] ?? 999);
            $imp = (int) ($r['impressions'] ?? 0);

            if ($pos < self::REACH_MIN || $pos > self::REACH_MAX || $imp < 5) {
                continue;
            }

            $targets[] = [
                'url'         => $r['keys'][0] ?? '',
                'position'    => round($pos, 1),
                'impressions' => $imp,
                'clicks'      => (int) ($r['clicks'] ?? 0),
            ];
        }

        usort($targets, fn ($a, $b) => $b['impressions'] <=> $a['impressions']);
        $targets = array_slice($targets, 0, 10);

        foreach ($targets as $t) {
            $this->info(sprintf('link target: %s (position %.1f, %d impressions)',
                $t['url'], $t['position'], $t['impressions']));
        }

        if (! $targets) {
            $this->warning('No page sits between positions ' . self::REACH_MIN . '-' . self::REACH_MAX
                . '; nothing is close enough for a link to convert. Authority is the constraint, not targeting.');
        }

        return $targets;
    }

    /**
     * Score prospects sitting at DISCOVERED by actually fetching them.
     *
     * The brief's 100-point model allocates 30 points to domain authority and
     * organic traffic. Both need a backlink index this install does not have,
     * so those points are NOT awarded and NOT guessed — the score is reported
     * out of the 70 that are measurable, and score_breakdown records which
     * components were unavailable so a later run with real data can rescore.
     */
    private function qualifyPending(): int
    {
        $pending = LinkOpportunity::where('status', 'DISCOVERED')
            ->orderBy('last_checked_at')
            ->limit(self::MAX_QUALIFY)
            ->get();

        if ($pending->isEmpty()) {
            $this->info('No prospects awaiting qualification. Discovery is manual until a search API exists.');

            return 0;
        }

        $done = 0;

        foreach ($pending as $opp) {
            $page = $this->fetch($opp->source_url);

            if ($page === null) {
                $opp->increment('verify_failures');
                $opp->update(['last_checked_at' => now(), 'notes' => trim(($opp->notes ?? '') . "\nunreachable at qualification")]);
                $this->warning("prospect unreachable: {$opp->source_url}");
                continue;
            }

            [$score, $breakdown, $reject] = $this->score($page, $opp);

            $opp->update([
                'quality_score'   => $score,
                'score_breakdown' => $breakdown,
                'status'          => $reject ? 'REJECTED' : 'QUALIFIED',
                'reject_reason'   => $reject,
                'link_type'       => $this->guessLinkPolicy($page),
                'last_checked_at' => now(),
            ]);

            $reject
                ? $this->warning("REJECTED {$opp->domain} ({$score}/70): {$reject}")
                : $this->info("qualified {$opp->domain}: {$score}/70 measurable");

            $done++;
        }

        return $done;
    }

    /**
     * Measurable-only scoring. Every component here is something the fetched
     * page actually evidences.
     */
    private function score(string $html, LinkOpportunity $opp): array
    {
        $text = mb_strtolower(strip_tags($html));
        $breakdown = [];

        // Relevance (25) — does the page discuss what this business does?
        $terms = ['seo', 'digital marketing', 'ppc', 'google ads', 'web design',
                  'web development', 'content marketing', 'social media', 'agency', 'shopify'];
        $hits = count(array_filter($terms, fn ($t) => str_contains($text, $t)));
        $breakdown['relevance'] = min(25, $hits * 4);

        // Editorial value (15) — prose, bylines, dates; not a link dump.
        $editorial = 0;
        if (preg_match('/<article[\s>]/i', $html))                    $editorial += 5;
        if (preg_match('/(author|byline|written by)/i', $html))       $editorial += 5;
        if (preg_match('/datetime=|published|updated on/i', $html))   $editorial += 5;
        $breakdown['editorial'] = $editorial;

        // Topical authority (10) — depth, crudely: substantive body copy.
        $words = str_word_count($text);
        $breakdown['topical'] = $words > 1500 ? 10 : ($words > 700 ? 6 : ($words > 300 ? 3 : 0));

        // Referral potential (10) — an outbound link is worth more on a page
        // that is not already spraying hundreds of them.
        $out = preg_match_all('/<a\s[^>]*href="https?:\/\//i', $html);
        $breakdown['referral'] = $out < 30 ? 10 : ($out < 80 ? 6 : ($out < 200 ? 2 : 0));

        // Feasibility (5) — is there a stated way in?
        $breakdown['feasibility'] = preg_match('/(write for us|contribute|guest post|submit|editorial guidelines|contact)/i', $html) ? 5 : 2;

        // Not measurable without a backlink index — recorded, never invented.
        $breakdown['_unavailable'] = [
            'domain_authority' => 'needs a backlink index (20 pts not awarded)',
            'organic_traffic'  => 'needs a traffic estimate (10 pts not awarded)',
            'ai_citation'      => 'no programmatic AI-answer source (5 pts not awarded)',
        ];
        $breakdown['_max_measurable'] = 70;

        $score = array_sum(array_filter($breakdown, 'is_int'));

        // Hard rejections (brief §7) — these override the score entirely.
        $reject = null;
        foreach (['casino', 'porn', 'viagra', 'payday loan', 'escort', 'replica watch'] as $bad) {
            if (str_contains($text, $bad)) { $reject = "spam vertical detected: {$bad}"; break; }
        }
        if (! $reject && $out > 400)                 $reject = "link farm signal: {$out} outbound links";
        if (! $reject && $breakdown['relevance'] === 0) $reject = 'no topical overlap with the business';
        if (! $reject && $score < self::REJECT_BELOW)   $reject = "below the {$score}/70 quality floor";

        return [$score, $breakdown, $reject];
    }

    /** Read the page's own nofollow posture — a guess, and labelled as one. */
    private function guessLinkPolicy(string $html): string
    {
        if (preg_match('/rel="[^"]*nofollow/i', $html)) return 'LIKELY_NOFOLLOW';
        if (preg_match('/<a\s[^>]*href="https?:\/\//i', $html)) return 'UNKNOWN';

        return 'UNKNOWN';
    }

    /**
     * Verify claimed links by fetching the page and finding the anchor.
     *
     * Nothing here trusts an email or a status change: a link is acquired when
     * a fetch has seen it, and never before (brief §14).
     */
    private function verifyClaimed(): int
    {
        $claims = LinkOpportunity::whereIn('status', ['WON', 'MONITORING'])
            ->whereNotNull('link_url')
            ->orderBy('last_checked_at')
            ->limit(self::MAX_VERIFY)
            ->get();

        $verified = 0;

        foreach ($claims as $opp) {
            $html = $this->fetch($opp->link_url);

            if ($html === null) {
                $opp->increment('verify_failures');
                $opp->update(['last_checked_at' => now()]);
                $this->warning("could not fetch claimed link page: {$opp->link_url}");
                continue;
            }

            $found = $this->findLink($html);

            if (! $found) {
                $opp->update([
                    'link_acquired'   => false,
                    'last_checked_at' => now(),
                    'notes'           => trim(($opp->notes ?? '') . "\n" . now()->toDateString()
                        . ': page fetched but no link to ' . self::SITE . ' present'),
                ]);
                $this->error("CLAIM UNVERIFIED — no link to " . self::SITE . " on {$opp->link_url}");
                continue;
            }

            $opp->update([
                'link_acquired'    => true,
                'observed_anchor'  => mb_substr($found['anchor'], 0, 190),
                'observed_rel'     => mb_substr($found['rel'], 0, 60),
                'link_type'        => str_contains(mb_strtolower($found['rel']), 'nofollow')
                                        ? 'LIKELY_NOFOLLOW' : 'LIKELY_FOLLOWED',
                'link_verified_at' => now(),
                'link_lost_at'     => null,
                'status'           => 'MONITORING',
                'verify_failures'  => 0,
                'last_checked_at'  => now(),
            ]);

            $this->info(sprintf('verified: %s -> anchor "%s"%s', $opp->domain,
                mb_substr($found['anchor'], 0, 60), $found['rel'] ? " (rel={$found['rel']})" : ''));
            $verified++;
        }

        return $verified;
    }

    /** Re-check links already verified; a lost link is worth knowing about. */
    private function remonitorLive(): int
    {
        $live = LinkOpportunity::live()
            ->where(function ($q) {
                $q->whereNull('last_checked_at')->orWhere('last_checked_at', '<', now()->subDays(7));
            })
            ->limit(self::MAX_VERIFY)
            ->get();

        $lost = 0;

        foreach ($live as $opp) {
            $html = $this->fetch($opp->link_url);

            if ($html === null) {
                $opp->increment('verify_failures');
                $opp->update(['last_checked_at' => now()]);
                continue;
            }

            if (! $this->findLink($html)) {
                $opp->update(['link_acquired' => false, 'link_lost_at' => now(), 'last_checked_at' => now()]);
                $this->error("LINK LOST: {$opp->domain} no longer links to " . self::SITE . " ({$opp->link_url})");
                $lost++;
                continue;
            }

            $opp->update(['last_checked_at' => now()]);
        }

        return $lost;
    }

    /** Find a link to this site and report its anchor and rel exactly as found. */
    private function findLink(string $html): ?array
    {
        if (! preg_match_all('/<a\s([^>]*)>(.*?)<\/a>/is', $html, $m, PREG_SET_ORDER)) {
            return null;
        }

        foreach ($m as $a) {
            $attrs = $a[1];

            if (! preg_match('/href="([^"]*)"/i', $attrs, $h)) continue;
            if (! str_contains(mb_strtolower($h[1]), self::SITE)) continue;

            $rel = preg_match('/rel="([^"]*)"/i', $attrs, $r) ? $r[1] : '';

            return [
                'href'   => $h[1],
                'anchor' => trim(preg_replace('/\s+/', ' ', strip_tags($a[2]))),
                'rel'    => $rel,
            ];
        }

        return null;
    }

    /** Fetch a public page. Returns null on anything that is not usable HTML. */
    private function fetch(string $url): ?string
    {
        $host = parse_url($url, PHP_URL_HOST);
        $scheme = parse_url($url, PHP_URL_SCHEME);

        // Only ever fetch public http(s). Nothing here should be able to reach
        // the host's own network.
        if (! $host || ! in_array($scheme, ['http', 'https'], true)) {
            return null;
        }
        if (preg_match('/^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/i', $host)) {
            return null;
        }

        try {
            $res = Http::timeout(20)
                ->withHeaders(['User-Agent' => 'TechGeekStudio-LinkCheck/1.0 (+https://techgeekstudio.com)'])
                ->get($url);
        } catch (\Throwable $e) {
            return null;
        }

        return $res->successful() ? $res->body() : null;
    }

    private function pipelineSummary(): array
    {
        $out = [];

        foreach (LinkOpportunity::selectRaw('status, COUNT(*) c')->groupBy('status')->pluck('c', 'status') as $s => $c) {
            $out[$s] = (int) $c;
        }

        $out['live_verified_links'] = LinkOpportunity::live()->count();

        return $out;
    }
}
