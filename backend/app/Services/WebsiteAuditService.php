<?php

namespace App\Services;

use App\Services\Audit\SsrfException;
use Illuminate\Support\Facades\Http;

/**
 * The on-page checks behind the public AI Website Audit tool, shared by
 * AuditController and the research:website-audit command so both measure
 * websites the same way.
 *
 * SECURITY: fetch() takes arbitrary URLs, so it is a classic SSRF vector.
 * Every URL (including each redirect hop) must be http(s), on a standard port,
 * and resolve only to PUBLIC IPs — private/reserved/loopback/link-local
 * (incl. cloud metadata 169.254.x) are rejected. Redirects are followed
 * manually so each hop is re-checked.
 */
class WebsiteAuditService
{
    private const TIMEOUT = 12;
    private const MAX_REDIRECTS = 3;
    private const MAX_BYTES = 2_000_000; // 2 MB cap

    /**
     * Fetch and check one page. Throws SsrfException for unsafe URLs and
     * any other Throwable when the site can't be reached.
     */
    public function audit(string $url): array
    {
        $fetch = $this->fetch($url);
        return $this->buildReport($fetch['final_url'], $fetch['body'], $fetch['time_ms'], $fetch['status']);
    }

    // ── Fetch with per-hop SSRF validation ────────────────────────────────────

    public function fetch(string $url): array
    {
        $start = microtime(true);
        for ($hop = 0; $hop <= self::MAX_REDIRECTS; $hop++) {
            $this->assertSafeUrl($url);

            $resp = Http::timeout(self::TIMEOUT)
                ->withHeaders(['User-Agent' => 'TechGeekStudio-Audit/1.0 (+https://techgeekstudio.com)'])
                ->withOptions(['allow_redirects' => false, 'stream' => false])
                ->get($url);

            $status = $resp->status();
            if ($status >= 300 && $status < 400 && $resp->header('Location')) {
                $url = $this->absolutize($url, $resp->header('Location'));
                continue;
            }

            $body = substr($resp->body(), 0, self::MAX_BYTES);
            return [
                'final_url' => $url,
                'status'    => $status,
                'body'      => $body,
                'time_ms'   => (int) round((microtime(true) - $start) * 1000),
            ];
        }
        throw new \RuntimeException('Too many redirects');
    }

    /** Reject anything that isn't http(s) to a public host on a standard port. */
    private function assertSafeUrl(string $url): void
    {
        $p = parse_url($url);
        if (!$p || empty($p['scheme']) || empty($p['host'])) {
            throw new SsrfException('That does not look like a valid URL.');
        }
        if (!in_array(strtolower($p['scheme']), ['http', 'https'], true)) {
            throw new SsrfException('Only http and https URLs can be audited.');
        }
        $port = $p['port'] ?? null;
        if ($port !== null && !in_array((int) $port, [80, 443], true)) {
            throw new SsrfException('Only standard web ports (80/443) are supported.');
        }

        $host = $p['host'];
        if (strtolower($host) === 'localhost') {
            throw new SsrfException('That URL points to a private address.');
        }

        $ips = [];
        if (filter_var($host, FILTER_VALIDATE_IP)) {
            $ips[] = $host;
        } else {
            $v4 = @gethostbynamel($host);
            if ($v4) $ips = array_merge($ips, $v4);
            foreach (@dns_get_record($host, DNS_AAAA) ?: [] as $rec) {
                if (!empty($rec['ipv6'])) $ips[] = $rec['ipv6'];
            }
            if (empty($ips)) {
                throw new SsrfException("We couldn't resolve that domain. Check the URL and try again.");
            }
        }
        foreach ($ips as $ip) {
            // filter_var returns the IP only if it is PUBLIC (not private/reserved).
            if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
                throw new SsrfException('That URL points to a private or reserved address, which cannot be audited.');
            }
        }
    }

    private function absolutize(string $base, string $location): string
    {
        if (preg_match('#^https?://#i', $location)) return $location;
        $p = parse_url($base);
        $scheme = $p['scheme'] ?? 'https';
        $host = $p['host'] ?? '';
        if (str_starts_with($location, '/')) return "{$scheme}://{$host}{$location}";
        $path = $p['path'] ?? '/';
        $dir = rtrim(substr($path, 0, strrpos($path, '/') ?: 0), '/');
        return "{$scheme}://{$host}{$dir}/{$location}";
    }

    public function normalizeUrl(string $input): ?string
    {
        $input = trim($input);
        if ($input === '') return null;
        if (!preg_match('#^https?://#i', $input)) $input = 'https://' . $input;
        $p = parse_url($input);
        if (!$p || empty($p['host']) || !str_contains($p['host'], '.')) return null;
        return $input;
    }

    // ── Rule-based on-page checks ──────────────────────────────────────────────

    public function buildReport(string $url, string $html, int $timeMs, int $status): array
    {
        $checks = [];
        $add = function (string $cat, string $label, string $st, string $detail) use (&$checks) {
            $checks[] = ['category' => $cat, 'label' => $label, 'status' => $st, 'detail' => $detail];
        };

        $isHttps = str_starts_with(strtolower($url), 'https://');
        $add('Security', 'HTTPS', $isHttps ? 'pass' : 'fail',
            $isHttps ? 'Your site is served securely over HTTPS.' : 'Your site is not using HTTPS. This hurts trust and rankings.');

        // Title
        preg_match('/<title[^>]*>(.*?)<\/title>/is', $html, $tm);
        $title = isset($tm[1]) ? trim(html_entity_decode(strip_tags($tm[1]))) : '';
        $tlen = mb_strlen($title);
        $add('On-Page', 'Title tag', $title === '' ? 'fail' : (($tlen < 30 || $tlen > 60) ? 'warn' : 'pass'),
            $title === '' ? 'No <title> tag found — critical for search rankings.'
                : "Title is {$tlen} characters" . ($tlen < 30 ? ' — too short, aim for 30–60.' : ($tlen > 60 ? ' — may be truncated in search, aim for 30–60.' : ' — good length.')));

        // Meta description
        preg_match('/<meta[^>]+name=["\']description["\'][^>]*content=["\']([^"\']*)["\']/i', $html, $dm);
        $desc = isset($dm[1]) ? trim($dm[1]) : '';
        $dlen = mb_strlen($desc);
        $add('On-Page', 'Meta description', $desc === '' ? 'fail' : (($dlen < 70 || $dlen > 160) ? 'warn' : 'pass'),
            $desc === '' ? 'No meta description — search engines will guess your snippet.'
                : "Meta description is {$dlen} characters" . ($dlen < 70 ? ' — too short, aim for 70–160.' : ($dlen > 160 ? ' — too long, aim for 70–160.' : ' — good length.')));

        // H1
        preg_match_all('/<h1[^>]*>/i', $html, $h1m);
        $h1 = count($h1m[0]);
        $add('On-Page', 'H1 heading', $h1 === 0 ? 'fail' : ($h1 > 1 ? 'warn' : 'pass'),
            $h1 === 0 ? 'No H1 heading found — every page should have one clear H1.'
                : ($h1 > 1 ? "Found {$h1} H1 tags — use exactly one per page." : 'Exactly one H1 — perfect.'));

        // Viewport / mobile
        $hasViewport = (bool) preg_match('/<meta[^>]+name=["\']viewport["\']/i', $html);
        $add('Mobile', 'Mobile viewport', $hasViewport ? 'pass' : 'fail',
            $hasViewport ? 'Viewport meta tag present — mobile-friendly.' : 'No viewport meta tag — the site may not render well on mobile.');

        // Canonical
        $hasCanonical = (bool) preg_match('/<link[^>]+rel=["\']canonical["\']/i', $html);
        $add('On-Page', 'Canonical tag', $hasCanonical ? 'pass' : 'warn',
            $hasCanonical ? 'Canonical tag present — avoids duplicate-content issues.' : 'No canonical tag — add one to prevent duplicate-content dilution.');

        // Open Graph
        $hasOg = (bool) preg_match('/<meta[^>]+property=["\']og:(title|image)["\']/i', $html);
        $add('Social', 'Open Graph tags', $hasOg ? 'pass' : 'warn',
            $hasOg ? 'Open Graph tags present — shares look good on social.' : 'No Open Graph tags — social shares will have no preview.');

        // Structured data
        $hasSchema = (bool) preg_match('/application\/ld\+json/i', $html);
        $add('On-Page', 'Structured data', $hasSchema ? 'pass' : 'warn',
            $hasSchema ? 'Schema.org structured data found — helps rich results.' : 'No structured data — add JSON-LD schema for rich results.');

        // Image alt coverage
        preg_match_all('/<img\b[^>]*>/i', $html, $imgs);
        $imgCount = count($imgs[0]);
        $withAlt = 0;
        foreach ($imgs[0] as $img) if (preg_match('/\balt=["\'][^"\']*["\']/i', $img)) $withAlt++;
        if ($imgCount === 0) {
            $add('Accessibility', 'Image alt text', 'warn', 'No images detected on the page.');
        } else {
            $pct = (int) round($withAlt / $imgCount * 100);
            $add('Accessibility', 'Image alt text', $pct >= 90 ? 'pass' : ($pct >= 50 ? 'warn' : 'fail'),
                "{$withAlt} of {$imgCount} images ({$pct}%) have alt text" . ($pct >= 90 ? ' — great.' : ' — add descriptive alt text to the rest.'));
        }

        // lang
        $hasLang = (bool) preg_match('/<html[^>]+lang=/i', $html);
        $add('Accessibility', 'Language attribute', $hasLang ? 'pass' : 'warn',
            $hasLang ? 'The <html> lang attribute is set.' : 'No lang attribute on <html> — add one for accessibility.');

        // Content depth
        $text = trim(preg_replace('/\s+/', ' ', strip_tags(preg_replace('/<(script|style)\b[^>]*>.*?<\/\1>/is', ' ', $html))));
        $words = $text === '' ? 0 : count(explode(' ', $text));
        $add('Content', 'Content depth', $words < 300 ? 'warn' : 'pass',
            "About {$words} words of visible content" . ($words < 300 ? ' — thin content can struggle to rank; aim higher on key pages.' : ' — solid depth.'));

        // Speed (response time proxy)
        $add('Performance', 'Response time', $timeMs > 5000 ? 'fail' : ($timeMs > 2500 ? 'warn' : 'pass'),
            "Server responded in {$timeMs} ms" . ($timeMs > 2500 ? ' — slower than ideal; aim under 2.5s.' : ' — fast.'));

        $fails = count(array_filter($checks, fn ($c) => $c['status'] === 'fail'));
        $warns = count(array_filter($checks, fn ($c) => $c['status'] === 'warn'));
        $passes = count(array_filter($checks, fn ($c) => $c['status'] === 'pass'));
        $score = max(0, 100 - ($fails * 10) - ($warns * 4));

        return [
            'url'      => $url,
            'status'   => $status,
            'metrics'  => [
                'https'         => $isHttps,
                'title_length'  => $tlen,
                'meta_length'   => $dlen,
                'h1_count'      => $h1,
                'viewport'      => $hasViewport,
                'canonical'     => $hasCanonical,
                'open_graph'    => $hasOg,
                'schema'        => $hasSchema,
                'images'        => $imgCount,
                'images_alt'    => $withAlt,
                'lang'          => $hasLang,
                'words'         => $words,
                'time_ms'       => $timeMs,
            ],
            'score'    => $score,
            'grade'    => $score >= 90 ? 'A' : ($score >= 75 ? 'B' : ($score >= 60 ? 'C' : ($score >= 40 ? 'D' : 'F'))),
            'counts'   => ['pass' => $passes, 'warn' => $warns, 'fail' => $fails],
            'checks'   => $checks,
            'title'    => $title,
        ];
    }
}
