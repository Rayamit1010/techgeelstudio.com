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
 * ── What it does, all on evidence ────────────────────────────────────────────
 *   - chooses which URLs deserve links, from real Search Console positions
 *     (pages at 5-30, where a referring domain actually converts);
 *   - imports the site's existing inbound links from Bing Webmaster Tools —
 *     the only free source, since Google's Links report is UI-only and has no
 *     API endpoint at all;
 *   - discovers prospects via Serper: pages ranking for a query this business
 *     should win that do NOT mention the brand (the brief's §5 workflow);
 *   - qualifies and scores them by fetching and reading the page;
 *   - verifies claimed links by finding the anchor — never from a claim;
 *   - re-checks live links weekly and reports losses.
 *
 * ── What it still cannot see ─────────────────────────────────────────────────
 * Competitor backlink gaps (§6A/§18) need a backlink index: Ahrefs answers
 * "Insufficient plan", Semrush "not enough API units". AI citation tracking
 * (§4/§15) has no programmatic source. Both are reported as warnings on EVERY
 * run rather than passing silently.
 *
 * That reporting is the point. A link-building agent is trivially easy to
 * write so it merely LOOKS busy — inventing plausible prospect domains costs
 * nothing and reads exactly like research, while poisoning the pipeline with
 * domains nobody ever verified. Each capability is therefore gated on its key
 * actually being configured, and says so when it is not.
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

    private array $runtimeUnavailable = [];

    protected function run(): AgentResult
    {
        $this->runtimeUnavailable = [];
        $blind     = $this->reportBlindSpots();
        $targets   = $this->chooseLinkTargets();
        $imported   = $this->importOwnBacklinks();
        $discovered = $this->discover();
        $qualified = $this->qualifyPending();
        $outreach   = $this->findOutreachPaths();
        $verified  = $this->verifyClaimed();
        $lost      = $this->remonitorLive();
        $blind = array_merge($blind, $this->runtimeUnavailable);

        $pipeline = $this->pipelineSummary();
        foreach ($pipeline as $label => $count) {
            $this->info("pipeline {$label}: {$count}");
        }

        return AgentResult::success(
            sprintf(
                '%d target(s), %d imported, %d discovered, %d qualified, %d outreach-ready, %d verified, %d lost; %d unavailable capability(s)',
                count($targets), $imported, $discovered, $qualified, $outreach, $verified, $lost, count($blind),
            ),
            [
                'link_targets' => $targets,
                'imported'     => $imported,
                'discovered'   => $discovered,
                'qualified'    => $qualified,
                'outreach_ready' => $outreach,
                'verified'     => $verified,
                'lost'         => $lost,
                'pipeline'     => $pipeline,
                'unavailable'  => $blind,
                'verification_status' => $blind ? 'partial' : 'verified',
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
            'ai_citation_tracking'     => 'no programmatic access to ChatGPT/Perplexity/Gemini answer sources',
        ];

        // Discovery is only blind when no search key is configured. Report the
        // truth either way rather than carrying a stale warning forever.
        if (! config('services.serper.key')) {
            $gaps['prospect_discovery'] = 'no search API configured (set SERPER_API_KEY)';
        }

        // Google exposes no links API at all; Bing does, free. Without it the
        // site's own backlink profile stays unreadable.
        if (! config('services.bing.key')) {
            $gaps['own_backlink_profile'] = 'Google exposes no links API; set BING_WEBMASTER_API_KEY for the free equivalent';
        }

        foreach ($gaps as $what => $why) {
            $this->warning("UNAVAILABLE {$what}: {$why}");
        }

        return $gaps;
    }

    /**
     * Read the site's OWN inbound links from Bing Webmaster Tools.
     *
     * This is the baseline the whole off-page effort is measured against, and
     * Google will not give it: the Search Console API has no links endpoint at
     * all, so before this the site's real backlink profile was invisible to
     * every agent. Bing's is free and returns referring page, target and anchor.
     *
     * Recorded straight to MONITORING with link_acquired set, because these are
     * links that demonstrably exist — Bing observed them. That is evidence, not
     * a claim, which is the distinction §14 turns on. remonitorLive() re-checks
     * them by fetch afterwards and will mark any that have since gone.
     *
     * Caveat worth keeping in mind when reading the numbers: this is Bing's
     * crawl, not Google's. Good proxy, not a mirror.
     */
    private function importOwnBacklinks(): int
    {
        $key = (string) config('services.bing.key');

        if ($key === '') {
            return 0;
        }

        $site = (string) config('services.bing.site');

        try {
            $res = Http::timeout(45)->acceptJson()->get(
                rtrim((string) config('services.bing.endpoint'), '/') . '/GetUrlLinks',
                ['apikey' => $key, 'siteUrl' => $site, 'link' => $site, 'page' => 0],
            );
        } catch (\Throwable $e) {
            $this->runtimeUnavailable['own_backlink_profile'] = 'Bing Webmaster request failed';
            $this->warning($this->runtimeUnavailable['own_backlink_profile']);

            return 0;
        }

        if (! $res->successful()) {
            $this->runtimeUnavailable['own_backlink_profile'] = 'Bing Webmaster HTTP ' . $res->status();
            $this->error($this->runtimeUnavailable['own_backlink_profile']);

            return 0;
        }

        // Bing wraps results in {"d": {"Links": [...]}} or {"d": [...]}
        $d = $res->json('d');
        if (! is_array($d)) {
            $this->runtimeUnavailable['own_backlink_profile'] = 'Bing Webmaster returned an unrecognised response';
            return 0;
        }
        $links = $d['Links'] ?? (is_array($d) ? $d : []);

        if (! $links) {
            $this->info('Bing Webmaster returned no inbound links yet — data can take a day to populate after import.');

            return 0;
        }

        $seen = 0;

        foreach ($links as $l) {
            $from = $l['Url'] ?? $l['SourceUrl'] ?? null;

            if (! $from) {
                continue;
            }

            $host = parse_url($from, PHP_URL_HOST) ?: '';

            if (! $host || $this->isExcluded($host)) {
                continue;
            }

            LinkOpportunity::record([
                'domain'           => $host,
                'source_url'       => $from,
                'target_url'       => $l['TargetUrl'] ?? $site,
                'opportunity_type' => 'EDITORIAL',
                'status'           => 'MONITORING',
                'link_url'         => $from,
                'observed_anchor'  => mb_substr((string) ($l['AnchorText'] ?? ''), 0, 190),
                'notes'            => 'existing inbound link, observed by Bing Webmaster Tools',
            ]);

            // record() deliberately will not set acquisition flags; this link is
            // evidenced by Bing, so mark it and let the fetch re-check confirm.
            LinkOpportunity::where('dedup_hash', LinkOpportunity::hashFor($host, $from, $l['TargetUrl'] ?? $site))
                ->update(['link_acquired' => true, 'link_verified_at' => now()]);

            $seen++;
        }

        $this->info("Bing Webmaster: {$seen} existing inbound link(s) imported as the baseline");

        return $seen;
    }

    /**
     * Find pages that rank for what this business sells and do NOT mention it.
     *
     * This is the brief's §5 "missing brand" workflow and it is the highest-value
     * thing a search index buys: a listicle already ranking on page one for
     * "best digital marketing agency in delhi" is a page real buyers read, and
     * absence from it is a concrete, addressable gap — unlike a generic domain
     * pulled from a link database.
     *
     * Recorded as DISCOVERED only. Nothing here decides the page is worth
     * outreach; qualifyPending() fetches and scores it on the next pass, and a
     * human approves before anyone is contacted.
     */
    private function discover(): int
    {
        $key = (string) config('services.serper.key');

        if ($key === '') {
            return 0;
        }

        $queries = $this->discoveryQueries();
        $found = 0;
        $spent = 0;

        foreach ($queries as $q) {
            try {
                $res = Http::timeout(30)
                    ->withHeaders(['X-API-KEY' => $key, 'Content-Type' => 'application/json'])
                    ->post(config('services.serper.endpoint'), [
                        'q'   => $q,
                        'gl'  => config('services.serper.gl'),
                        'hl'  => config('services.serper.hl'),
                        'num' => 10,
                    ]);
            } catch (\Throwable $e) {
                $this->runtimeUnavailable['prospect_discovery'] = 'search request failed';
                $this->warning($this->runtimeUnavailable['prospect_discovery']);
                continue;
            }

            $spent++;

            if (! $res->successful()) {
                $this->runtimeUnavailable['prospect_discovery'] = 'search HTTP ' . $res->status();
                $this->warning("search HTTP {$res->status()} for \"{$q}\"");
                continue;
            }

            $body = $res->json();
            if (! is_array($body)) {
                $this->runtimeUnavailable['prospect_discovery'] = 'search returned an unrecognised response';
                continue;
            }

            // Already ranking here? Then this is not a missing-brand gap.
            if (stripos(json_encode($body), self::SITE) !== false) {
                $this->info("already present in SERP for \"{$q}\" — not an opportunity");
                continue;
            }

            foreach (($body['organic'] ?? []) as $o) {
                $url  = $o['link'] ?? '';
                $host = parse_url($url, PHP_URL_HOST) ?: '';

                if (! $host || $this->isExcluded($host)) {
                    continue;
                }

                $type = $this->classify($o['title'] ?? '', $o['snippet'] ?? '', $url);

                // Only rank-and-file listicles/resources are addressable. A
                // competitor's own homepage is not an opportunity, it is a
                // competitor — recording it would just pad the pipeline.
                if ($type === null) {
                    continue;
                }

                LinkOpportunity::record([
                    'domain'           => $host,
                    'source_url'       => $url,
                    'target_url'       => 'https://' . self::SITE . '/',
                    'opportunity_type' => $type,
                    'status'           => 'DISCOVERED',
                    'notes'            => 'found ranking for "' . $q . '" without mentioning the brand',
                ]);

                $found++;
            }
        }

        $this->info("discovery: {$spent} search(es) spent, {$found} missing-brand page(s) recorded");

        return $found;
    }

    /**
     * The queries worth spending a search credit on.
     *
     * Grounded in what the business actually sells and where it is — not a
     * generated list of head terms. Kept small deliberately: the free tier is
     * 2,500/month and this runs daily, so ~8 a day leaves ample headroom.
     */
    private function discoveryQueries(): array
    {
        $city = 'delhi';

        return [
            "best digital marketing agency in {$city}",
            "top seo companies in {$city}",
            "best web design company in {$city}",
            "top ppc agencies in india",
            "best shopify development agency india",
            "best content marketing agency india",
            "top social media marketing agency in {$city}",
            "affordable digital marketing agency for small business india",
        ];
    }

    /**
     * Only listicles and resource pages are addressable; everything else is noise.
     *
     * The URL matters as much as the title. Every agency's homepage is titled
     * something like "Inklik: Best Digital Marketing Agency in Delhi", which
     * matches the same words a genuine roundup uses — and a homepage is not a
     * list you can be added to, it is a competitor. Scoring one as the top
     * opportunity is worse than finding nothing, because it sends a human off
     * to write an email with no possible ask.
     */
    private function classify(string $title, string $snippet, string $url = ''): ?string
    {
        $path = trim((string) parse_url($url, PHP_URL_PATH), '/');

        // A bare domain is somebody's own front page — never a roundup,
        // whatever its title claims. Depth beyond that proves nothing: real
        // listicles are published at one-segment paths all the time.
        if ($path === '' || $path === 'index.html' || $path === 'home') {
            return null;
        }

        // Match the TITLE only. Matching title+snippet classified
        // webhopers.com/seo-services-delhi — an agency's own service page — as
        // a listicle, because Serper's snippet quoted a "top 10" phrase from
        // elsewhere on the page. A page that really is a roundup says so in
        // its title; a snippet is just whatever text surrounded the keyword.
        $t = mb_strtolower($title);

        if (preg_match('/\b(top|best)\s*\d+|\b\d+\s+(best|top)\b/', $t)) return 'EXPERT_ROUNDUP';
        if (preg_match('/\b(top|best)\b.*\b(agencies|companies|firms|services)\b/', $t)) return 'EXPERT_ROUNDUP';
        if (preg_match('/\b(directory|listing|resources|list of)\b/', $t)) return 'RESOURCE_PAGE';

        return null;
    }

    /** Platforms that cannot be earned editorially, and our own domain. */
    private function isExcluded(string $host): bool
    {
        $h = mb_strtolower($host);

        if (str_contains($h, self::SITE)) return true;

        foreach (['google.', 'facebook.', 'instagram.', 'linkedin.', 'youtube.', 'twitter.',
                  'x.com', 'pinterest.', 'reddit.com', 'quora.com', 'wikipedia.org',
                  'indeed.', 'glassdoor.', 'justdial.', 'sulekha.'] as $bad) {
            if (str_contains($h, $bad)) return true;
        }

        return false;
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
            $this->runtimeUnavailable['link_target_prioritisation'] = 'Search Console is unavailable';
            $this->error('Search Console unavailable (' . $gsc->status() . '): cannot prioritise link targets — '
                . ($gsc->lastError() ?? 'no detail'));

            return [];
        }

        $from = now()->subDays(90)->toDateString();
        $to   = now()->subDays(3)->toDateString();

        $rows = $gsc->searchAnalytics($from, $to, ['page'], 500);

        if ($rows === null) {
            $this->runtimeUnavailable['link_target_prioritisation'] = 'Search Console page query failed';
            $this->warning($this->runtimeUnavailable['link_target_prioritisation']);

            return [];
        }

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

        // Sum the components explicitly. Summing "every int in the array" also
        // swallowed the _max_measurable marker below and inflated every score
        // by exactly 70 — scores came out as 131/70.
        $score = $breakdown['relevance'] + $breakdown['editorial'] + $breakdown['topical']
               + $breakdown['referral'] + $breakdown['feasibility'];

        // Not measurable without a backlink index — recorded, never invented.
        $breakdown['_unavailable'] = [
            'domain_authority' => 'needs a backlink index (20 pts not awarded)',
            'organic_traffic'  => 'needs a traffic estimate (10 pts not awarded)',
            'ai_citation'      => 'no programmatic AI-answer source (5 pts not awarded)',
        ];
        $breakdown['_max_measurable'] = 70;

        // Hard rejections (brief §7) — these override the score entirely.
        //
        // Matched against the domain and <title>, not the whole page. A bare
        // body-text match rejected agencies.semrush.com — an agency directory
        // that lists firms SERVING gambling clients — as a casino site. What a
        // page is about lives in its title and host, not in every word on it.
        $reject = null;
        $title = preg_match('/<title[^>]*>(.*?)<\/title>/is', $html, $tm) ? mb_strtolower($tm[1]) : '';
        $where = $title . ' ' . mb_strtolower((string) parse_url($opp->source_url, PHP_URL_HOST));

        foreach (['casino', 'porn', 'viagra', 'payday loan', 'escort', 'replica watch', 'betting'] as $bad) {
            // In the title/host, or saturating the body — one passing mention is neither.
            if (str_contains($where, $bad) || substr_count($text, $bad) >= 8) {
                $reject = "spam vertical: '{$bad}'" . (str_contains($where, $bad) ? ' in title/host' : ' saturates the page');
                break;
            }
        }
        if (! $reject && $out > 400)                    $reject = "link farm signal: {$out} outbound links";
        if (! $reject && $breakdown['relevance'] === 0) $reject = 'no topical overlap with the business';
        if (! $reject && $score < self::REJECT_BELOW)   $reject = "below the quality floor ({$score}/70)";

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
     * Find a legitimate way to contact each qualified prospect (brief §10).
     *
     * Without this the pipeline stops at "this page is worth a link" and a
     * human still has to open every one to find out who to write to — which is
     * most of the actual work.
     *
     * Deliberately narrow about what counts as a contact. §10 forbids scraping
     * or exposing private personal information, so this only records:
     *   - a submission or editorial-guidelines page ("write for us");
     *   - a generic contact page;
     *   - role-based addresses (editor@, info@, hello@) — never a personal one.
     * A named individual's address is skipped even when it is sitting in the
     * page source, because "publicly visible" and "fair to harvest" are not
     * the same thing.
     *
     * Moves QUALIFIED -> OUTREACH_READY. It does NOT contact anyone: §24 keeps
     * cold outreach behind human approval and the agent holds no mail
     * permission, so this prepares and stops.
     */
    private function findOutreachPaths(): int
    {
        $ready = LinkOpportunity::where('status', 'QUALIFIED')
            ->whereNull('contact')
            ->orderByDesc('quality_score')
            ->limit(self::MAX_QUALIFY)
            ->get();

        $found = 0;

        foreach ($ready as $opp) {
            $html = $this->fetch($opp->source_url);

            if ($html === null) {
                $opp->update(['last_checked_at' => now()]);
                continue;
            }

            [$contact, $method] = $this->extractContact($html, $opp->source_url);

            if (! $contact) {
                $opp->update([
                    'last_checked_at' => now(),
                    'notes' => trim(($opp->notes ?? '') . "\nno public contact path found on the page"),
                ]);
                continue;
            }

            $opp->update([
                'contact'           => mb_substr($contact, 0, 190),
                'contact_method'    => $method,
                'anchor_suggestion' => $this->suggestAnchor(),
                'status'            => 'OUTREACH_READY',
                'last_checked_at'   => now(),
            ]);

            $this->info("outreach path for {$opp->domain}: {$method} — {$contact}");
            $found++;
        }

        if ($ready->isEmpty()) {
            $this->info('No qualified prospects awaiting a contact path.');
        }

        return $found;
    }

    /** Submission page > contact page > role address. Never a personal address. */
    private function extractContact(string $html, string $sourceUrl): array
    {
        $base = parse_url($sourceUrl, PHP_URL_SCHEME) . '://' . parse_url($sourceUrl, PHP_URL_HOST);

        // 1. A stated way to CONTRIBUTE is the strongest signal there is — but
        //    "guest post" alone is not that signal. Half the SEO industry sells
        //    guest posting, and a page titled "Best Guest Posting Services in
        //    India" is a vendor selling links, not a publication inviting
        //    writers. Matching the bare phrase surfaced two such vendors as
        //    top prospects; acting on them would have meant buying links,
        //    which §23 forbids outright.
        //
        //    So: require phrasing that only an inviting publication uses, and
        //    reject anything that reads like a price list.
        if (preg_match('/<a\s[^>]*href="([^"]+)"[^>]*>\s*[^<]{0,60}(write for us|become a contributor|submit (?:an? )?(?:article|post|story|guest post)|editorial guidelines|contributor guidelines)[^<]{0,40}<\/a>/i', $html, $m)) {
            if (! $this->sellsLinks($html)) {
                return [$this->absolute($m[1], $base), 'SUBMISSION_PAGE'];
            }
        }

        // 2. Role-based addresses only.
        if (preg_match_all('/mailto:([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/i', $html, $mm)) {
            foreach (array_unique($mm[1]) as $email) {
                $local = mb_strtolower(explode('@', $email)[0]);
                foreach (['editor', 'editorial', 'info', 'hello', 'contact', 'press', 'media', 'marketing', 'admin'] as $role) {
                    if (str_starts_with($local, $role)) {
                        return [$email, 'ROLE_EMAIL'];
                    }
                }
            }
        }

        // 3. A plain contact page. Must be an actual page link — "contact"
        //    also appears inside tel: and mailto: hrefs, and glueing one of
        //    those onto the base produced a malformed
        //    "https://site.com/tel:contact@site.com".
        if (preg_match_all('/<a\s[^>]*href="([^"]*contact[^"]*)"/i', $html, $mm)) {
            foreach ($mm[1] as $href) {
                if ($this->isPageHref($href)) {
                    return [$this->absolute($href, $base), 'CONTACT_PAGE'];
                }
            }
        }

        return [null, null];
    }

    /**
     * Does this page SELL link placements rather than invite contributions?
     *
     * The distinction is the whole ballgame. An editorial placement earned by
     * writing something useful is the asset; a paid one from a vendor is a link
     * scheme (§23) and a liability. Both describe themselves with the words
     * "guest post", so the tell is commercial framing around it — pricing,
     * packages, "buy", "order", DA-tier menus.
     */
    private function sellsLinks(string $html): bool
    {
        $t = mb_strtolower(strip_tags($html));
        $title = preg_match('/<title[^>]*>(.*?)<\/title>/is', $html, $m) ? mb_strtolower($m[1]) : '';

        // A title that advertises the service settles it on its own.
        if (preg_match('/(guest post|link build|blogger outreach)[a-z ]*(service|packages?|agency)/i', $title)) {
            return true;
        }

        $signals = 0;
        foreach (['buy guest post', 'guest post service', 'paid guest', 'per post', 'packages',
                  'pricing', 'order now', 'da 50', 'da 40', 'price list'] as $s) {
            if (str_contains($t, $s)) $signals++;
        }

        return $signals >= 2;
    }

    /** True only for hrefs that address a page, not a protocol handler. */
    private function isPageHref(string $href): bool
    {
        $h = mb_strtolower(trim($href));

        if ($h === '' || str_starts_with($h, '#')) {
            return false;
        }

        foreach (['tel:', 'mailto:', 'javascript:', 'sms:', 'whatsapp:', 'data:'] as $scheme) {
            if (str_starts_with($h, $scheme)) {
                return false;
            }
        }

        // A scheme-bearing href must be http(s); a relative one is fine.
        return ! preg_match('/^[a-z][a-z0-9+.-]*:/', $h) || str_starts_with($h, 'http');
    }

    private function absolute(string $href, string $base): string
    {
        if (str_starts_with($href, 'http')) return $href;
        if (str_starts_with($href, '//'))   return 'https:' . $href;

        return rtrim($base, '/') . '/' . ltrim($href, '/');
    }

    /**
     * Anchor suggestion (brief §9).
     *
     * Brand and natural phrases only. These are listicle placements where an
     * exact-match commercial anchor would look bought, and the site's anchor
     * profile is nearly empty — the first anchors set the pattern, so they
     * should look like the ones a real editor would write.
     */
    private function suggestAnchor(): string
    {
        return 'TechGeekStudio (brand) — or a natural phrase such as "a Delhi-based digital marketing agency". Avoid exact-match commercial anchors.';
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
        try {
            // Reuse the public audit's DNS checks, body cap and per-hop redirect validation.
            $res = app(\App\Services\WebsiteAuditService::class)->fetch($url);
            if ($res['status'] >= 200 && $res['status'] < 300) {
                return $res['body'];
            }
        } catch (\Throwable) {
            // A failed or blocked fetch cannot establish whether a backlink was lost.
        }

        $this->runtimeUnavailable['link_checks'] = 'one or more candidate pages could not be verified';
        return null;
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
