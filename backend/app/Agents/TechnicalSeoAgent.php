<?php

namespace App\Agents;

use App\Models\Blog;
use App\Models\AgentTask;
use App\Models\SeoAlert;
use App\Models\SeoFix;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

/**
 * TechnicalSeoAgent
 *
 * Runs daily. Crawls all live URLs on the site and performs a technical
 * SEO health check. Auto-creates seo_alerts for critical issues and
 * records findings in seo_fixes (status='pending' for issues that need
 * a deploy to fix, status='applied' for issues fixed in DB).
 *
 * Checks performed:
 *  1. HTTP status of all blog + known static URLs (404, 5xx, slow)
 *  2. Sitemap accessibility & freshness
 *  3. Robots.txt validity
 *  4. Canonical tag presence (via HTML parse of live pages)
 *  5. Missing OG image on live pages
 *  6. Duplicate title detection across blog posts
 *  7. Response time (> 3s = warning, > 6s = critical)
 *
 * For 404s that were previously live: creates a redirect record in
 * seo_fixes (status='pending') that the admin can review and deploy.
 */
class TechnicalSeoAgent extends BaseAgent
{
    protected function key(): string { return 'technical_seo'; }

    private const BASE_URL  = 'https://techgeekstudio.com';
    private const TIMEOUT   = 10; // seconds per request

    private array $stats = [
        'urls_checked'  => 0,
        'issues_found'  => 0,
        'alerts_created' => 0,
    ];

    private array $fetchFailures = [];

    private function beginAudit(): void
    {
        $this->stats = ['urls_checked' => 0, 'issues_found' => 0, 'alerts_created' => 0];
        $this->fetchFailures = [];
    }

    private function isPublicUrl(string $url): bool
    {
        $parts = parse_url($url);
        $path = rawurldecode($parts['path'] ?? '/');

        return ($parts['scheme'] ?? '') === 'https'
            && ($parts['host'] ?? '') === 'techgeekstudio.com'
            && ! isset($parts['user']) && ! isset($parts['pass']) && ! isset($parts['port'])
            && ! preg_match('~(?:^|/)(?:\.{1,2}|api|dashboard|portal|login|forgot-password|reset-password)(?:/|$)~i', $path)
            && ! str_contains($path, '\\');
    }

    // Static service URLs to always check
    private const STATIC_PAGES = [
        '/', '/about', '/contact', '/pricing', '/portfolio', '/blog',
        '/services/seo', '/services/ppc', '/services/social-media',
        '/services/web-design', '/services/content-marketing',
        '/services/graphic-design', '/services/shopify',
        '/services/app-development', '/services/crm',
        '/services/cms-development', '/services/ui-ux',
        '/services/ai-agents', '/services/ai-automation', '/services/ai-marketing',
        '/sitemap.xml', '/robots.txt',
    ];

    protected function handlesTasks(): bool
    {
        return true;
    }

    /**
     * Investigate specific URLs on request, rather than crawling all 137.
     *
     * A RANKING_DROP event names the pages that moved. Re-crawling the whole
     * site to answer a question about three URLs would take minutes and bury
     * the answer among unrelated findings.
     */
    protected function runTask(AgentTask $task): AgentResult
    {
        $this->beginAudit();
        $this->requirePermission('http.read');

        $inputs = $task->inputs ?: [];

        // Accept a few shapes: events come from different producers and this
        // should not fail because one of them said "page" instead of "url".
        $targets = array_filter(array_map('strval', (array) (
            $inputs['urls'] ?? $inputs['url'] ?? $inputs['page'] ?? $inputs['pages'] ?? []
        )));

        if (! $targets && ! empty($inputs['slug'])) {
            $targets = [self::BASE_URL . '/blog/' . trim((string) $inputs['slug'], '/') . '/'];
        }

        // Nothing specific named: check the pages a ranking or traffic problem
        // would most likely show up on, not the entire site.
        if (! $targets) {
            $targets = [self::BASE_URL . '/', self::BASE_URL . '/sitemap.xml'];
        }

        $before = SeoAlert::max('id') ?? 0;
        $checkedTargets = [];

        foreach ($targets as $url) {
            if (! str_starts_with($url, 'http')) {
                $url = self::BASE_URL . '/' . ltrim($url, '/');
            }

            if (! $this->isPublicUrl($url)) {
                $this->fetchFailures[] = ['reason' => 'task target is outside the public site'];
                continue;
            }
            $checkedTargets = array_merge($checkedTargets, $this->urlAliases($url));

            $this->checkUrl(
                ['url' => $url, 'type' => 'task', 'id' => null],
                (bool) $this->cfg('check_canonical', true),
                (bool) $this->cfg('check_og', true),
            );
        }

        $new = SeoAlert::where('id', '>', $before)->whereIn('page_url', $checkedTargets)->get(['id', 'type', 'severity', 'page_url']);

        $summary = sprintf('Checked %d URL(s); %d new issue(s); %d unavailable target(s)', $this->stats['urls_checked'], $new->count(), count($this->fetchFailures));
        $metrics = [
                'urls_checked' => $this->stats['urls_checked'],
                'targets'      => array_values(array_unique($checkedTargets)),
                'verification_status' => $this->fetchFailures ? 'partial' : 'verified',
                'unavailable' => $this->fetchFailures,
                'new_alerts'   => $new->map(fn ($a) => [
                    'id' => $a->id, 'type' => $a->type, 'severity' => $a->severity, 'url' => $a->page_url,
                ])->all(),
        ];

        return $this->fetchFailures ? AgentResult::failure($summary, $metrics) : AgentResult::success($summary, $metrics);
    }

    protected function run(): AgentResult
    {
        $this->beginAudit();
        $crawlBlogs    = $this->cfg('crawl_blogs', true);
        $crawlStatic   = $this->cfg('crawl_static', true);
        $checkCanonical = $this->cfg('check_canonical', true);
        $checkOg        = $this->cfg('check_og', true);
        $checkDupes     = $this->cfg('check_duplicate_titles', true);

        $urls = [];

        // Build URL list
        if ($crawlStatic) {
            foreach (self::STATIC_PAGES as $path) {
                $urls[] = ['url' => self::BASE_URL . $path, 'type' => 'static', 'id' => null];
            }
        }

        if ($crawlBlogs) {
            Blog::where('status', 'published')
                ->select(['id', 'slug', 'seo_title'])
                ->get()
                ->each(function ($blog) use (&$urls) {
                    // Trailing slash is the canonical form (next.config trailingSlash:
                    // true). Without it every one of these 135 checks spent a 301
                    // before reaching the page it was grading.
                    $urls[] = ['url' => self::BASE_URL . '/blog/' . $blog->slug . '/', 'type' => 'blog', 'id' => $blog->id, 'title' => $blog->seo_title ?? $blog->slug];
                });
        }

        // Retired pages vanish from the published-blog query. Recheck their
        // open findings too, rather than preserving historical faults forever.
        $known = array_column($urls, 'url');
        foreach (SeoAlert::where('resolved', false)->whereIn('type', [
            '404_error', 'server_error', 'timeout', 'slow_page', 'missing_title_tag',
            'missing_canonical', 'missing_h1', 'multiple_h1', 'missing_og_image',
        ])->select('page_url')->distinct()->limit(200)->pluck('page_url') as $url) {
            $parts = parse_url((string) $url);
            if (($parts['scheme'] ?? '') !== 'https' || ($parts['host'] ?? '') !== 'techgeekstudio.com'
                || isset($parts['user']) || isset($parts['pass']) || isset($parts['port'])
                || str_starts_with($parts['path'] ?? '/', '/api/')
                || str_starts_with($parts['path'] ?? '/', '/dashboard/')) {
                continue;
            }
            if (! in_array($url, $known, true)) {
                $urls[] = ['url' => $url, 'type' => 'historical', 'id' => null];
                $known[] = $url;
            }
        }

        $this->info("Checking " . count($urls) . " URLs for technical SEO issues");

        // ── HTTP checks ──────────────────────────────────────────────────────
        foreach ($urls as $item) {
            $this->checkUrl($item, $checkCanonical, $checkOg);
        }

        // ── Duplicate title detection ────────────────────────────────────────
        if ($checkDupes) {
            $this->checkDuplicateTitles();
        }

        if ($this->cfg('check_core_web_vitals', true)) {
            $this->checkCoreWebVitals();
        }

        // ── Sitemap freshness ────────────────────────────────────────────────
        $this->checkSitemapFreshness();

        $summary = "Technical audit: {$this->stats['urls_checked']} URLs checked, {$this->stats['issues_found']} issues found, {$this->stats['alerts_created']} alerts created.";
        $this->info($summary, $this->stats);

        $metrics = $this->stats + ['verification_status' => $this->fetchFailures ? 'partial' : 'verified', 'unavailable' => $this->fetchFailures];

        return $this->fetchFailures
            ? AgentResult::failure($summary . ' Some targets could not be verified.', $metrics)
            : AgentResult::success($summary, $metrics);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // URL CHECKS
    // ─────────────────────────────────────────────────────────────────────────

    private function checkUrl(array $item, bool $checkCanonical, bool $checkOg): void
    {
        $url  = $item['url'];
        $type = $item['type'];
        $resourceType = in_array($type, ['blog', 'page'], true) ? $type : 'technical';
        $id   = $item['id'] ?? null;

        try {
            $start    = microtime(true);
            // Cache-Control: no-cache is load-bearing, not politeness.
            // LiteSpeed page-caches this site, so a scan run soon after a
            // deploy is served the PREVIOUS copy of a page. On 2026-08-22 that
            // produced 40 alerts ("no H1", "no canonical") against 21 blog
            // posts whose files on disk were correct and 195KB in size —
            // re-fetching the same URLs minutes later showed 0 of 12 actually
            // broken. An audit tool that reports 40 phantom faults after every
            // deploy trains its owner to ignore it, which is worse than having
            // no audit at all.
            $response = Http::timeout(self::TIMEOUT)
                ->withOptions(['allow_redirects' => [
                    'max' => 5,
                    'on_redirect' => function ($request, $response, $uri) {
                        if (! $this->isPublicUrl((string) $uri)) {
                            throw new \RuntimeException('Redirect leaves the public site');
                        }
                    },
                ]])
                ->withHeaders([
                    'User-Agent'    => 'TechGeekStudio-SEO-Bot/1.0',
                    'Cache-Control' => 'no-cache',
                    'Pragma'        => 'no-cache',
                ])
                ->get($url);
            $elapsed  = round((microtime(true) - $start) * 1000); // ms

            $this->stats['urls_checked']++;
            $status = $response->status();

            if (in_array($status, [401, 403, 429], true)) {
                $this->fetchFailures[] = ['url' => $url, 'http_status' => $status];
                return;
            }

            // A successful re-check is authoritative. Clear historical
            // outages/timeouts for this URL so the dashboard reflects the
            // current production state instead of accumulating stale alerts.
            if ($status >= 200 && $status < 300) {
                $this->resolveAlertsForUrl($url, ['404_error', 'server_error', 'timeout', 'unexpected_redirect']);
            }

            // ── 404 / 5xx ────────────────────────────────────────────────────
            if ($status === 404) {
                $this->createAlert('404_error', 'critical', $url,
                    "Page returned 404 Not Found. If this page existed before, add a 301 redirect.", ['status' => 404]);
                SeoFix::record($resourceType, $id, $url, 'redirect', null,
                    'Redirect needed: ' . $url . ' → (please set target)',
                    'pending', 'technical_seo');
                $this->stats['issues_found']++;
                return;
            }

            if ($status >= 500) {
                $this->createAlert('server_error', 'critical', $url,
                    "Server error ({$status}) on this URL — check PHP logs immediately.", ['status' => $status]);
                $this->stats['issues_found']++;
                return;
            }

            if ($status >= 300 && $status < 400) {
                // Redirect — not necessarily an issue, but note it
                $location = $response->header('Location') ?? '?';
                if ($type === 'blog') {
                    $this->createAlert('unexpected_redirect', 'medium', $url,
                        "Blog post redirecting to: {$location}. Ensure it's a permanent 301, not a 302.", ['redirect_to' => $location]);
                    $this->stats['issues_found']++;
                }
                return;
            }

            // ── Response time ─────────────────────────────────────────────────
            if ($elapsed > 6000) {
                $this->createAlert('slow_page', 'critical', $url,
                    "Very slow response: {$elapsed}ms. Exceeds Core Web Vitals threshold. Check server resources.", ['response_ms' => $elapsed]);
                $this->stats['issues_found']++;
            } elseif ($elapsed > 3000) {
                $this->createAlert('slow_page', 'medium', $url,
                    "Slow response: {$elapsed}ms. Google prefers under 2s TTFB.", ['response_ms' => $elapsed]);
                $this->stats['issues_found']++;
            } else {
                $this->resolveAlertsForUrl($url, ['slow_page']);
            }

            // ── HTML checks (only on 200 HTML pages) ─────────────────────────
            $contentType = $response->header('Content-Type') ?? '';
            if (str_contains($contentType, 'html')) {
                $html = $response->body();
                $this->checkHtmlIssues($html, $url, $type, $id, $checkCanonical, $checkOg);
            }

        } catch (\Throwable $e) {
            $this->fetchFailures[] = ['url' => $url, 'reason' => 'request failed'];
            if (str_contains($e->getMessage(), 'timed out') || str_contains($e->getMessage(), 'timeout')) {
                $this->createAlert('timeout', 'high', $url,
                    "URL timed out after " . self::TIMEOUT . "s. May not be indexed by Google.", []);
                $this->stats['issues_found']++;
            } else {
                $this->warning("Could not fetch {$url}: " . $e->getMessage());
            }
        }
    }

    private function checkHtmlIssues(string $html, string $url, string $type, ?int $id, bool $checkCanonical, bool $checkOg): void
    {
        $resourceType = in_array($type, ['blog', 'page'], true) ? $type : 'technical';
        // ── Canonical tag ─────────────────────────────────────────────────────
        if ($checkCanonical) {
            $hasCanonical = (bool) preg_match('/<link[^>]+rel=["\']canonical["\'][^>]*>/i', $html);
            if (!$hasCanonical) {
                $this->createAlert('missing_canonical', 'high', $url,
                    "No canonical tag found. Duplicate content risk. Add <link rel='canonical'> to this page.", []);
                SeoFix::record($resourceType, $id, $url, 'canonical',
                    null, "Add canonical: <link rel=\"canonical\" href=\"{$url}\"/>",
                    'pending', 'technical_seo');
                $this->stats['issues_found']++;
            } else {
                $this->resolveAlertsForUrl($url, ['missing_canonical']);
            }
        }

        // ── OG Image ─────────────────────────────────────────────────────────
        if ($checkOg) {
            $hasOgImage = (bool) preg_match('/<meta[^>]+property=["\']og:image["\'][^>]*>/i', $html);
            if (!$hasOgImage) {
                $this->createAlert('missing_og_image', 'medium', $url,
                    "No og:image meta tag. Social shares will show no preview image.", []);
                $this->stats['issues_found']++;
            } else {
                $this->resolveAlertsForUrl($url, ['missing_og_image']);
            }
        }

        // ── Missing H1 ────────────────────────────────────────────────────────
        $h1Count = preg_match_all('/<h1[^>]*>.*?<\/h1>/is', $html);
        if ($h1Count === 0) {
            $this->createAlert('missing_h1', 'high', $url,
                "No H1 tag found on this page. Every page must have exactly one H1.", []);
            $this->stats['issues_found']++;
        } elseif ($h1Count > 1) {
            $this->createAlert('multiple_h1', 'medium', $url,
                "Multiple H1 tags ({$h1Count}) found. Should have exactly one H1.", ['h1_count' => $h1Count]);
            $this->stats['issues_found']++;
        } else {
            $this->resolveAlertsForUrl($url, ['missing_h1', 'multiple_h1']);
        }

        // ── Missing title tag ─────────────────────────────────────────────────
        $hasTitle = (bool) preg_match('/<title>[^<]{10,}<\/title>/i', $html);
        if (!$hasTitle) {
            $this->createAlert('missing_title_tag', 'critical', $url,
                "Missing or empty <title> tag. This is critical for SEO.", []);
            $this->stats['issues_found']++;
        } else {
            $this->resolveAlertsForUrl($url, ['missing_title_tag']);
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // DUPLICATE TITLE DETECTION
    // ─────────────────────────────────────────────────────────────────────────


    /**
     * Core Web Vitals for the homepage, via PageSpeed Insights.
     *
     * Reuses SeoTelemetryService, which already caches for an hour and
     * degrades cleanly — this agent runs hourly and Google rate-limits hard.
     *
     * Requires PAGESPEED_API_KEY. Keyless requests from this host answer 429,
     * verified 2026-08-23, so without a key the check says so once rather than
     * silently reporting healthy vitals it never measured.
     *
     * Thresholds are Google's own "poor" boundaries, not invented ones:
     * LCP over 4s, CLS over 0.25, performance score under 50.
     */
    private function checkCoreWebVitals(): void
    {
        $snapshot = app(\App\Services\SeoTelemetryService::class)
            ->getPageSpeedSnapshot(self::BASE_URL . '/')[0] ?? null;

        if (! $snapshot) {
            return;
        }

        if (($snapshot['status'] ?? '') !== 'success') {
            // Not an alert: an unmeasured page is not a slow page, and raising
            // one would be a finding about our own configuration dressed up as
            // a finding about the site.
            $this->info('Core Web Vitals unavailable: ' . ($snapshot['message'] ?? 'unknown'));

            return;
        }

        $url    = self::BASE_URL . '/';
        $score  = $snapshot['mobile_score'] ?? null;
        $lcp    = $snapshot['lcp'] ?? null;
        $cls    = $snapshot['cls'] ?? null;

        $this->info(sprintf(
            'Core Web Vitals — mobile %s, LCP %ss, CLS %s',
            $score ?? '?', $lcp ?? '?', $cls ?? '?',
        ));

        if ($score !== null && $score < 50) {
            $this->createAlert('poor_performance', 'high', $url,
                "Mobile performance score is {$score}/100 — Google treats under 50 as poor.",
                ['mobile_score' => $score, 'desktop_score' => $snapshot['desktop_score'] ?? null]);
        } elseif ($score !== null) {
            $this->resolveAlertsForUrl($url, ['poor_performance']);
        }

        if ($lcp !== null && (float) $lcp > 4.0) {
            $this->createAlert('poor_lcp', 'high', $url,
                "Largest Contentful Paint is {$lcp}s — over Google's 4s 'poor' threshold.",
                ['lcp' => $lcp]);
        } elseif ($lcp !== null) {
            $this->resolveAlertsForUrl($url, ['poor_lcp']);
        }

        if ($cls !== null && (float) $cls > 0.25) {
            $this->createAlert('poor_cls', 'medium', $url,
                "Cumulative Layout Shift is {$cls} — over Google's 0.25 'poor' threshold.",
                ['cls' => $cls]);
        } elseif ($cls !== null) {
            $this->resolveAlertsForUrl($url, ['poor_cls']);
        }
    }

    private function checkDuplicateTitles(): void
    {
        // Find blog posts with duplicate seo_title or title
        $dupes = Blog::where('status', 'published')
            ->whereNotNull('seo_title')
            ->select('seo_title')
            ->groupBy('seo_title')
            ->havingRaw('COUNT(*) > 1')
            ->pluck('seo_title');

        foreach ($dupes as $title) {
            $blogs = Blog::where('seo_title', $title)->where('status', 'published')->pluck('slug')->toArray();
            $this->createAlert('duplicate_title', 'high', self::BASE_URL . '/blog',
                "Duplicate SEO title: \"{$title}\" used on " . count($blogs) . " pages: " . implode(', ', $blogs),
                ['duplicate_title' => $title, 'slugs' => $blogs]);
            $this->stats['issues_found']++;
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // SITEMAP FRESHNESS
    // ─────────────────────────────────────────────────────────────────────────

    private function checkSitemapFreshness(): void
    {
        try {
            $response = Http::timeout(10)->get(self::BASE_URL . '/sitemap.xml');

            if ($response->status() !== 200) {
                $this->createAlert('sitemap_error', 'critical', self::BASE_URL . '/sitemap.xml',
                    "Sitemap returned HTTP {$response->status()}. Google cannot crawl your pages efficiently.", []);
                $this->stats['issues_found']++;
                return;
            }

            $xml = $response->body();

            // Count URLs in sitemap
            $urlCount = substr_count($xml, '<url>');
            if ($urlCount < 5) {
                $this->createAlert('sitemap_thin', 'medium', self::BASE_URL . '/sitemap.xml',
                    "Sitemap has very few URLs ({$urlCount}). Ensure all important pages are included.", ['url_count' => $urlCount]);
                $this->stats['issues_found']++;
            }

            // Check for lastmod dates
            $hasLastmod = str_contains($xml, '<lastmod>');
            if (!$hasLastmod) {
                $this->createAlert('sitemap_no_lastmod', 'low', self::BASE_URL . '/sitemap.xml',
                    "Sitemap has no <lastmod> dates. Adding them helps Google prioritise fresh content.", []);
            }

        } catch (\Throwable $e) {
            $this->warning("Sitemap check failed: " . $e->getMessage());
            $this->fetchFailures[] = ['url' => self::BASE_URL . '/sitemap.xml', 'reason' => 'sitemap verification failed'];
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // ALERT HELPER
    // ─────────────────────────────────────────────────────────────────────────


    /**
     * Turn a severe alert into a company event.
     *
     * Only unreachable pages and critical on-page faults raise events. Every
     * alert type doing so would put roughly a hundred tasks on the queue after
     * one bad crawl, and a queue nobody can drain is worse than no queue —
     * the medium and low findings already live in seo_alerts for the report.
     *
     * createAlert() already de-duplicates against unresolved alerts from the
     * last 7 days, so this cannot fire repeatedly for the same page.
     */
    private function raiseEventFor(string $type, string $severity, string $url, string $message): void
    {
        // Unreachable beats everything: no on-page fix helps a page that 404s.
        $down = in_array($type, ['404_error', 'server_error', 'timeout'], true);

        if (! $down && $severity !== 'critical') {
            return;
        }

        try {
            \App\Services\EventBus::emit(
                $down ? 'PAGE_DOWN' : 'SEO_ISSUE_FOUND',
                [
                    'url'      => $url,
                    'urls'     => [$url],
                    'slug'     => basename(rtrim($url, '/')),
                    'type'     => $type,
                    'severity' => $severity,
                    'message'  => $message,
                ],
                null,
                $down ? 'critical' : 'warning',
                $this->key(),
            );
        } catch (\Throwable $e) {
            // Detecting the problem is the job; failing to announce it must not
            // abort the rest of the crawl.
            $this->warning('could not emit event for ' . $type . ': ' . $e->getMessage());
        }
    }

    private function createAlert(string $type, string $severity, string $url, string $message, array $data): void
    {
        // Update an open finding instead of creating another copy each week.
        // This also downgrades a formerly critical response that is now medium.
        $existing = SeoAlert::where('type', $type)
            ->whereIn('page_url', $this->urlAliases($url))
            ->where('resolved', false)
            ->oldest('id')->first();

        if ($existing) {
            $existing->update(compact('severity', 'message', 'data'));
            SeoAlert::where('type', $type)->whereIn('page_url', $this->urlAliases($url))
                ->where('resolved', false)->where('id', '!=', $existing->id)->update(['resolved' => true]);
            return;
        }

        if (! $existing) {
            SeoAlert::create([
                'user_id'   => auth()->id(),
                'type'      => $type,
                'severity'  => $severity,
                'page_url'  => $url,
                'message'   => $message,
                'data'      => $data,
                'resolved'  => false,
            ]);
            $this->stats['alerts_created']++;
            $this->info("Alert: [{$severity}] {$type} — {$url}");
            $this->raiseEventFor($type, $severity, $url, $message);
        }
    }

    /** Resolve only alerts proven healthy by the current crawl. */
    private function resolveAlertsForUrl(string $url, array $types): void
    {
        if ($types === []) {
            return;
        }

        SeoAlert::whereIn('page_url', $this->urlAliases($url))
            ->whereIn('type', $types)
            ->where('resolved', false)
            ->update(['resolved' => true]);
    }

    private function urlAliases(string $url): array
    {
        if (parse_url($url, PHP_URL_QUERY) !== null || pathinfo(parse_url($url, PHP_URL_PATH) ?: '/', PATHINFO_EXTENSION)) {
            return [$url];
        }
        $base = rtrim($url, '/');
        return array_unique([$url, $base, $base . '/']);
    }
}

