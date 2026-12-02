<?php

namespace App\Services;

use App\Models\Blog;
use App\Models\Keyword;
use App\Models\KeywordRanking;
use App\Models\SeoAlert;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SeoTelemetryService
{
    private const RANKING_SYNC_COOLDOWN_HOURS = 18;
    private const DEFAULT_RANKING_LIMIT = 15;
    private const INDIA_LOCATION_CODE = 2840;

    public function syncRankingsForUser(int $userId, bool $force = false, ?int $limit = null): array
    {
        $provider = $this->resolveRankingProvider();

        if ($provider === null) {
            return [
                'status' => 'skipped',
                'provider' => null,
                'checked_keywords' => 0,
                'synced_keywords' => 0,
                'unmatched_keywords' => 0,
                'alerts_created' => 0,
                'open_alerts' => SeoAlert::where('user_id', $userId)->where('resolved', false)->count(),
                'details' => 'Live ranking sync is unavailable because no SERP provider is configured. Add SERPAPI or DataForSEO credentials to enable automated rank tracking.',
            ];
        }

        $latestCheck = KeywordRanking::whereHas('keyword', fn($query) => $query->where('user_id', $userId))
            ->max('checked_at');

        // abs() for the same Carbon 3 reason as AgentRun::isDue(): the diff is
        // signed, so for a past timestamp it is negative and "< 18" was always
        // true — this cooldown has been silently allowing every sync through
        // rather than throttling to one per 18h.
        if (!$force && $latestCheck && abs(now()->diffInHours($latestCheck)) < self::RANKING_SYNC_COOLDOWN_HOURS) {
            return [
                'status' => 'skipped',
                'provider' => $provider,
                'checked_keywords' => 0,
                'synced_keywords' => 0,
                'unmatched_keywords' => 0,
                'alerts_created' => 0,
                'open_alerts' => SeoAlert::where('user_id', $userId)->where('resolved', false)->count(),
                'details' => 'Live ranking sync was skipped because rankings were refreshed recently.',
            ];
        }

        $keywords = Keyword::where('user_id', $userId)
            ->where('status', 'tracking')
            ->orderByRaw("CASE WHEN target_url IS NULL OR target_url = '' THEN 1 ELSE 0 END")
            ->orderByDesc('search_volume')
            ->limit($limit ?? self::DEFAULT_RANKING_LIMIT)
            ->get();

        if ($keywords->isEmpty()) {
            return [
                'status' => 'skipped',
                'provider' => $provider,
                'checked_keywords' => 0,
                'synced_keywords' => 0,
                'unmatched_keywords' => 0,
                'alerts_created' => 0,
                'open_alerts' => 0,
                'details' => 'No tracked keywords are available for live rank sync.',
            ];
        }

        $checked = 0;
        $synced = 0;
        $unmatched = 0;
        $failures = [];

        foreach ($keywords as $keyword) {
            $targetUrl = $this->resolveTargetUrl($keyword);

            if (blank($targetUrl)) {
                $unmatched++;
                continue;
            }

            try {
                $rank = $provider === 'serpapi'
                    ? $this->fetchSerpApiRank($keyword->keyword, $targetUrl)
                    : $this->fetchDataForSeoRank($keyword->keyword, $targetUrl);

                KeywordRanking::create([
                    'keyword_id' => $keyword->id,
                    'position' => $rank['position'],
                    'checked_at' => now(),
                ]);

                $checked++;

                if ($rank['position'] !== null) {
                    $synced++;
                } else {
                    $unmatched++;
                }
            } catch (\Throwable $e) {
                $checked++;
                $failures[] = "{$keyword->keyword}: {$e->getMessage()}";
                Log::warning('[SEO Telemetry] Ranking sync failed', [
                    'user_id' => $userId,
                    'keyword_id' => $keyword->id,
                    'keyword' => $keyword->keyword,
                    'provider' => $provider,
                    'message' => $e->getMessage(),
                ]);
            }
        }

        $alerts = $this->syncRankingAlertsForUser($userId);
        Cache::forget("seo_audit_{$userId}");
        Cache::forget("seo_audit_v2_{$userId}");
        Cache::forget("seo_audit_v3_{$userId}");

        if ($checked === 0) {
            return [
                'status' => 'skipped',
                'provider' => $provider,
                'checked_keywords' => 0,
                'synced_keywords' => 0,
                'unmatched_keywords' => $unmatched,
                'alerts_created' => $alerts['created'],
                'open_alerts' => $alerts['open'],
                'details' => 'Live ranking sync skipped because none of the tracked keywords had a resolvable target URL.',
            ];
        }

        $status = count($failures) === $checked ? 'failed' : 'success';
        $details = "Live ranking sync checked {$checked} keyword(s) via {$provider}, matched {$synced}, left {$unmatched} outside the tracked SERP window, and currently has {$alerts['open']} open alert(s).";

        if (!empty($failures)) {
            $details .= ' Some keywords failed to sync: ' . implode(' | ', array_slice($failures, 0, 3));
        }

        return [
            'status' => $status,
            'provider' => $provider,
            'checked_keywords' => $checked,
            'synced_keywords' => $synced,
            'unmatched_keywords' => $unmatched,
            'alerts_created' => $alerts['created'],
            'open_alerts' => $alerts['open'],
            'details' => $details,
        ];
    }

    public function getPageSpeedSnapshot(?string $url = null): array
    {
        // PageSpeed makes two sequential HTTP calls (mobile + desktop).
        // A cold Lighthouse audit can take 70–110s per call on a real site.
        // Raise the PHP time limit so the default 30s max_execution_time
        // cannot fire a non-catchable FatalError before both calls complete.
        // 2 calls × 110s + buffer = 270s limit.
        @set_time_limit(270);

        $siteUrl = $this->normalizeSiteUrl($url ?? config('services.frontend.url'));

        if (blank($siteUrl)) {
            return [[
                'url' => null,
                'status' => 'failed',
                'message' => 'Frontend URL is not configured, so live PageSpeed checks cannot run.',
                'mobile_score' => null,
                'desktop_score' => null,
                'lcp' => null,
                'fid' => null,
                'inp' => null,
                'cls' => null,
                'ttfb' => null,
                'audited_at' => now()->toIso8601String(),
            ]];
        }

        $cacheKey = 'seo_pagespeed_' . md5($siteUrl);

        return Cache::remember($cacheKey, 3600, function () use ($siteUrl) {
            $apiKey = config('services.pagespeed.key');

            if (blank($apiKey)) {
                return [[
                    'url' => $siteUrl,
                    'status' => 'not_configured',
                    'message' => 'PageSpeed Insights API key is not configured, so live Core Web Vitals data is unavailable.',
                    'mobile_score' => null,
                    'desktop_score' => null,
                    'lcp' => null,
                    'fid' => null,
                    'inp' => null,
                    'cls' => null,
                    'ttfb' => null,
                    'audited_at' => now()->toIso8601String(),
                ]];
            }

            try {
                $mobile = $this->fetchPageSpeedStrategy($siteUrl, 'mobile', $apiKey);
                $desktop = $this->fetchPageSpeedStrategy($siteUrl, 'desktop', $apiKey);

                return [[
                    'url' => $siteUrl,
                    'status' => 'success',
                    'message' => 'Live PageSpeed data fetched successfully.',
                    'mobile_score' => $mobile['performance_score'],
                    'desktop_score' => $desktop['performance_score'],
                    'lcp' => $mobile['lcp'],
                    'fid' => $mobile['fid'],
                    'inp' => $mobile['inp'],
                    'cls' => $mobile['cls'],
                    'ttfb' => $mobile['ttfb'],
                    'seo_score' => $mobile['seo_score'],
                    'best_practices_score' => $mobile['best_practices_score'],
                    'audited_at' => now()->toIso8601String(),
                ]];
            } catch (\Throwable $e) {
                Log::warning('[SEO Telemetry] PageSpeed fetch failed', [
                    'url' => $siteUrl,
                    'message' => $e->getMessage(),
                ]);

                return [[
                    'url' => $siteUrl,
                    'status' => 'failed',
                    'message' => 'PageSpeed Insights request failed: ' . $e->getMessage(),
                    'mobile_score' => null,
                    'desktop_score' => null,
                    'lcp' => null,
                    'fid' => null,
                    'inp' => null,
                    'cls' => null,
                    'ttfb' => null,
                    'audited_at' => now()->toIso8601String(),
                ]];
            }
        });
    }

    public function getAuditSnapshotForUser(int $userId): array
    {
        return Cache::remember("seo_audit_v3_{$userId}", 3600, function () use ($userId) {
            // The dashboard health view must stay fast. A fresh Lighthouse
            // run can take 30–90 seconds per strategy, so never block the
            // normal audit request on two external calls. The explicit
            // PageSpeed endpoint (or the technical audit action) remains the
            // place that refreshes this cache; this view reports the latest
            // measured snapshot and clearly says when none exists yet.
            $siteUrl = $this->normalizeSiteUrl(config('services.frontend.url'));
            $cachedPageSpeed = $siteUrl
                ? Cache::get('seo_pagespeed_' . md5($siteUrl))
                : null;
            $pageSpeed = is_array($cachedPageSpeed) && isset($cachedPageSpeed[0])
                ? $cachedPageSpeed[0]
                : [
                    'status' => 'not_run',
                    'message' => config('services.pagespeed.key')
                        ? 'Live PageSpeed has not been run yet. Use Run Technical Audit or PageSpeed refresh to measure it.'
                        : 'PageSpeed Insights API key is not configured, so live Core Web Vitals data is unavailable.',
                    'mobile_score' => null,
                    'desktop_score' => null,
                    'lcp' => null,
                    'fid' => null,
                    'inp' => null,
                    'cls' => null,
                    'ttfb' => null,
                ];
            $publishedBlogs = Blog::where('author_id', $userId)->where('status', 'published');

            $publishedCount = (clone $publishedBlogs)->count();
            $missingMeta = (clone $publishedBlogs)
                ->where(function ($query) {
                    $query->whereNull('seo_title')
                        ->orWhere('seo_title', '')
                        ->orWhereNull('seo_description')
                        ->orWhere('seo_description', '');
                })
                ->count();
            $missingSchema = (clone $publishedBlogs)
                ->where(function ($query) {
                    $query->whereNull('schema_markup')
                        ->orWhereJsonLength('schema_markup', 0);
                })
                ->count();
            $missingCanonical = (clone $publishedBlogs)
                ->where(function ($query) {
                    $query->whereNull('canonical_url')
                        ->orWhere('canonical_url', '');
                })
                ->count();
            $thinContent = (clone $publishedBlogs)->where('word_count', '<', 800)->count();
            $openAlerts = SeoAlert::where('user_id', $userId)->where('resolved', false)->count();

            $issues = [];

            if (($pageSpeed['status'] ?? null) !== 'success') {
                $issues[] = [
                    'type' => 'info',
                    'message' => $pageSpeed['message'] ?? 'Live PageSpeed data is unavailable.',
                    'fix' => 'Add a valid PageSpeed Insights API key to enable real performance monitoring.',
                    'action' => 'pagespeed',
                    'priority' => 'medium',
                    'impact' => 'Performance visibility',
                ];
            } else {
                if (($pageSpeed['mobile_score'] ?? 0) < 90) {
                    $issues[] = [
                        'type' => 'warning',
                        'message' => "Mobile performance score is {$pageSpeed['mobile_score']}, which is below the healthy 90+ threshold.",
                        'fix' => 'Reduce JavaScript work, optimize images, and remove layout-shifting elements above the fold.',
                        'action' => 'technical',
                        'priority' => 'high',
                        'impact' => 'Mobile rankings',
                    ];
                }

                if (($pageSpeed['lcp'] ?? 0) > 2.5) {
                    $issues[] = [
                        'type' => 'warning',
                        'message' => 'Largest Contentful Paint is slower than Google’s recommended 2.5 second threshold.',
                        'fix' => 'Optimize hero media, preload critical assets, and cut backend response time.',
                        'action' => 'technical',
                        'priority' => 'high',
                        'impact' => 'User experience',
                    ];
                }

                if (($pageSpeed['cls'] ?? 0) > 0.1) {
                    $issues[] = [
                        'type' => 'warning',
                        'message' => 'Cumulative Layout Shift is above the recommended 0.1 threshold.',
                        'fix' => 'Reserve space for media and embeds, and avoid late-loading UI that moves content.',
                        'action' => 'technical',
                        'priority' => 'medium',
                        'impact' => 'Page experience',
                    ];
                }
            }

            if ($missingMeta > 0) {
                $issues[] = [
                    'type' => 'warning',
                    'message' => "{$missingMeta} published page(s) are missing a complete SEO title or description.",
                    'fix' => 'Complete the SEO title and meta description on every published page or blog post.',
                    'action' => 'on_page',
                    'priority' => 'high',
                    'impact' => 'Search visibility',
                ];
            }

            if ($missingSchema > 0) {
                $issues[] = [
                    'type' => 'warning',
                    'message' => "{$missingSchema} published page(s) are missing schema markup.",
                    'fix' => 'Add structured data to every published page so search engines understand page intent.',
                    'action' => 'on_page',
                    'priority' => 'high',
                    'impact' => 'Rich results',
                ];
            }

            if ($missingCanonical > 0) {
                $issues[] = [
                    'type' => 'info',
                    'message' => "{$missingCanonical} published page(s) do not have canonical URLs.",
                    'fix' => 'Set canonical URLs for published content to reduce duplicate-content ambiguity.',
                    'action' => 'technical',
                    'priority' => 'medium',
                    'impact' => 'Indexation quality',
                ];
            }

            if ($thinContent > 0) {
                $issues[] = [
                    'type' => 'info',
                    'message' => "{$thinContent} published blog post(s) are under 800 words.",
                    'fix' => 'Expand thin content with missing search intent, internal links, FAQs, and proof points.',
                    'action' => 'content_plan',
                    'priority' => 'medium',
                    'impact' => 'Topical authority',
                ];
            }

            if ($openAlerts > 0) {
                $issues[] = [
                    'type' => 'warning',
                    'message' => "{$openAlerts} live SEO alert(s) still need attention.",
                    'fix' => 'Review unresolved ranking drops and decide whether the affected URLs need updates or link support.',
                    'action' => 'technical',
                    'priority' => 'high',
                    'impact' => 'Ranking stability',
                ];
            }

            $technicalPenalty = min($missingMeta * 6, 24)
                + min($missingSchema * 7, 28)
                + min($missingCanonical * 3, 12)
                + min($thinContent * 2, 10)
                + min($openAlerts * 4, 20);

            if (($pageSpeed['status'] ?? null) === 'success' && ($pageSpeed['mobile_score'] ?? null) !== null) {
                $technicalPenalty += max(0, (90 - (int) $pageSpeed['mobile_score']) / 2);
            }

            return [
                'core_web_vitals' => [
                    'lcp' => $pageSpeed['lcp'] !== null ? number_format((float) $pageSpeed['lcp'], 1) . 's' : null,
                    'fid' => $pageSpeed['fid'] !== null ? (int) round((float) $pageSpeed['fid']) . 'ms' : null,
                    'inp' => $pageSpeed['inp'] !== null ? (int) round((float) $pageSpeed['inp']) . 'ms' : null,
                    'cls' => $pageSpeed['cls'] !== null ? number_format((float) $pageSpeed['cls'], 2) : null,
                    'score' => $this->scoreCoreWebVitals(
                        $pageSpeed['lcp'] ?? null,
                        $pageSpeed['inp'] ?? ($pageSpeed['fid'] ?? null),
                        $pageSpeed['cls'] ?? null
                    ),
                ],
                'mobile_score' => $pageSpeed['mobile_score'] ?? null,
                'technical_score' => max(0, (int) round(100 - $technicalPenalty)),
                'pagespeed_score' => $pageSpeed['mobile_score'] ?? null,
                'issues' => $issues,
                'published_pages' => $publishedCount,
                'open_alerts' => $openAlerts,
                'last_checked' => now()->toIso8601String(),
            ];
        });
    }

    public function getAlertsForUser(int $userId): array
    {
        return SeoAlert::where('user_id', $userId)
            ->where('resolved', false)
            ->latest()
            ->get()
            ->map(fn(SeoAlert $alert) => [
                'id' => $alert->id,
                'type' => $alert->type,
                'severity' => $alert->severity,
                'message' => $alert->message,
                'page_url' => $alert->page_url,
                'data' => $alert->data,
                'created_at' => $alert->created_at?->toIso8601String(),
            ])
            ->all();
    }

    public function resolveAlertForUser(int $userId, int $alertId): SeoAlert
    {
        $alert = SeoAlert::where('user_id', $userId)->where('id', $alertId)->firstOrFail();
        $alert->forceFill(['resolved' => true])->save();

        Cache::forget("seo_audit_{$userId}");
        Cache::forget("seo_audit_v2_{$userId}");
        Cache::forget("seo_audit_v3_{$userId}");

        return $alert->refresh();
    }

    private function syncRankingAlertsForUser(int $userId): array
    {
        $created = 0;

        $keywords = Keyword::where('user_id', $userId)
            ->with(['rankings' => fn($query) => $query->latest('checked_at')->take(2)])
            ->get();

        foreach ($keywords as $keyword) {
            $rankings = $keyword->rankings->values();

            if ($rankings->count() < 2) {
                continue;
            }

            $latest = $rankings[0];
            $previous = $rankings[1];

            if ($latest->position === null || $previous->position === null) {
                continue;
            }

            $drop = $latest->position - $previous->position;

            if ($drop < 5) {
                continue;
            }

            $message = "Ranking dropped for \"{$keyword->keyword}\" from #{$previous->position} to #{$latest->position}.";
            $alreadyExists = SeoAlert::where('user_id', $userId)
                ->where('resolved', false)
                ->where('type', 'ranking_drop')
                ->get()
                ->contains(function (SeoAlert $alert) use ($keyword, $latest, $previous) {
                    return (int) ($alert->data['keyword_id'] ?? 0) === $keyword->id
                        && (int) ($alert->data['current_position'] ?? -1) === (int) $latest->position
                        && (int) ($alert->data['previous_position'] ?? -1) === (int) $previous->position;
                });

            if ($alreadyExists) {
                continue;
            }

            SeoAlert::create([
                'user_id' => $userId,
                'type' => 'ranking_drop',
                'severity' => $drop >= 15 ? 'critical' : ($drop >= 10 ? 'high' : 'medium'),
                'page_url' => $this->resolveTargetUrl($keyword),
                'message' => $message,
                'data' => [
                    'keyword_id' => $keyword->id,
                    'keyword' => $keyword->keyword,
                    'previous_position' => $previous->position,
                    'current_position' => $latest->position,
                    'checked_at' => $latest->checked_at?->toIso8601String(),
                ],
                'resolved' => false,
            ]);

            $created++;
        }

        return [
            'created' => $created,
            'open' => SeoAlert::where('user_id', $userId)->where('resolved', false)->count(),
        ];
    }

    private function fetchSerpApiRank(string $keyword, string $targetUrl): array
    {
        $response = Http::timeout(30)
            ->acceptJson()
            ->get('https://serpapi.com/search.json', [
                'engine' => 'google',
                'q' => $keyword,
                'google_domain' => 'google.co.in',
                'gl' => 'in',
                'hl' => 'en',
                'num' => 20,
                'api_key' => config('services.serp.key'),
            ]);

        $response->throw();

        $match = collect($response->json('organic_results') ?? [])
            ->first(fn(array $result) => $this->urlsMatch($result['link'] ?? null, $targetUrl));

        return [
            'position' => isset($match['position']) ? (int) $match['position'] : null,
            'matched_url' => $match['link'] ?? null,
        ];
    }

    private function fetchDataForSeoRank(string $keyword, string $targetUrl): array
    {
        $login = config('services.dataforseo.login');
        $password = config('services.dataforseo.password');

        $response = Http::withBasicAuth((string) $login, (string) $password)
            ->timeout(40)
            ->acceptJson()
            ->post('https://api.dataforseo.com/v3/serp/google/organic/live/advanced', [[
                'keyword' => $keyword,
                'location_code' => self::INDIA_LOCATION_CODE,
                'language_code' => 'en',
                'device' => 'desktop',
                'depth' => 20,
            ]]);

        $response->throw();

        $items = collect(data_get($response->json(), 'tasks.0.result.0.items', []))
            ->filter(fn(array $item) => ($item['type'] ?? null) === 'organic');

        $match = $items->first(fn(array $item) => $this->urlsMatch($item['url'] ?? null, $targetUrl));

        return [
            'position' => isset($match['rank_absolute']) ? (int) $match['rank_absolute'] : null,
            'matched_url' => $match['url'] ?? null,
        ];
    }

    private function fetchPageSpeedStrategy(string $url, string $strategy, string $apiKey): array
    {
        // The PageSpeed API requires repeated `category` params (not indexed arrays),
        // and a full Lighthouse audit on a real site can take 30–90 seconds.
        // We use raw cURL here because Guzzle's timeout can misbehave on some PHP
        // builds — raw cURL correctly honours CURLOPT_TIMEOUT.
        $query = http_build_query([
            'url'      => $url,
            'strategy' => $strategy,
            'key'      => $apiKey,
        ]) . '&category=PERFORMANCE&category=SEO&category=BEST_PRACTICES';

        $endpoint = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?' . $query;

        $ch = curl_init();
        curl_setopt_array($ch, [
            CURLOPT_URL            => $endpoint,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 110,       // single-call ceiling: 110 s (cold Lighthouse audits can take 70–90 s)
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_HTTPHEADER     => ['Accept: application/json'],
        ]);

        $body  = curl_exec($ch);
        $errno = curl_errno($ch);
        $error = curl_error($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($errno !== 0) {
            throw new \RuntimeException("cURL error {$errno}: {$error}");
        }

        if ($httpCode < 200 || $httpCode >= 300) {
            throw new \RuntimeException("PageSpeed API returned HTTP {$httpCode}: " . substr((string) $body, 0, 200));
        }

        $json = json_decode((string) $body, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new \RuntimeException('Invalid JSON from PageSpeed API: ' . json_last_error_msg());
        }
        $audits = data_get($json, 'lighthouseResult.audits', []);

        return [
            'performance_score' => $this->normalizeCategoryScore(data_get($json, 'lighthouseResult.categories.performance.score')),
            'seo_score' => $this->normalizeCategoryScore(data_get($json, 'lighthouseResult.categories.seo.score')),
            'best_practices_score' => $this->normalizeCategoryScore(data_get($json, 'lighthouseResult.categories.best-practices.score')),
            'lcp' => $this->metricFromAudit($audits, 'largest-contentful-paint', 1000),
            'fid' => $this->metricFromLoadingExperience($json, 'FIRST_INPUT_DELAY_MS'),
            'inp' => $this->metricFromAudit($audits, 'interaction-to-next-paint'),
            'cls' => $this->metricFromAudit($audits, 'cumulative-layout-shift'),
            'ttfb' => $this->metricFromAudit($audits, 'server-response-time', 1000),
        ];
    }

    private function resolveRankingProvider(): ?string
    {
        if (filled(config('services.serp.key'))) {
            return 'serpapi';
        }

        if (filled(config('services.dataforseo.login')) && filled(config('services.dataforseo.password'))) {
            return 'dataforseo';
        }

        return null;
    }

    private function resolveTargetUrl(Keyword $keyword): ?string
    {
        if (filled($keyword->target_url)) {
            return $this->normalizeSiteUrl($keyword->target_url);
        }

        $blog = Blog::where('author_id', $keyword->user_id)
            ->where('status', 'published')
            ->whereRaw('LOWER(target_keyword) = ?', [strtolower(trim($keyword->keyword))])
            ->latest('published_at')
            ->first(['slug']);

        if ($blog) {
            return rtrim((string) config('services.frontend.url'), '/') . '/blog/' . $blog->slug;
        }

        return $this->normalizeSiteUrl(config('services.frontend.url'));
    }

    private function urlsMatch(?string $candidateUrl, ?string $targetUrl): bool
    {
        $candidate = $this->normalizeComparableUrl($candidateUrl);
        $target = $this->normalizeComparableUrl($targetUrl);

        if ($candidate === null || $target === null) {
            return false;
        }

        if ($candidate === $target) {
            return true;
        }

        [$candidateHost, $candidatePath] = $candidate;
        [$targetHost, $targetPath] = $target;

        if ($candidateHost !== $targetHost) {
            return false;
        }

        if ($targetPath === '/' || $targetPath === '') {
            return true;
        }

        return $candidatePath === $targetPath
            || str_starts_with($candidatePath, $targetPath)
            || str_starts_with($targetPath, $candidatePath);
    }

    private function normalizeComparableUrl(?string $url): ?array
    {
        $normalized = $this->normalizeSiteUrl($url);

        if ($normalized === null) {
            return null;
        }

        $parts = parse_url($normalized);
        $host = strtolower((string) ($parts['host'] ?? ''));
        $host = preg_replace('/^www\./', '', $host);
        $path = '/' . trim((string) ($parts['path'] ?? ''), '/');
        $path = $path === '/' ? '/' : rtrim($path, '/');

        return [$host, $path];
    }

    private function normalizeSiteUrl(?string $url): ?string
    {
        if (blank($url)) {
            return null;
        }

        $candidate = trim((string) $url);

        if (!preg_match('#^https?://#i', $candidate)) {
            $candidate = 'https://' . ltrim($candidate, '/');
        }

        $parts = parse_url($candidate);

        if (empty($parts['host'])) {
            return null;
        }

        $scheme = $parts['scheme'] ?? 'https';
        $host = strtolower((string) $parts['host']);
        $path = isset($parts['path']) ? '/' . trim((string) $parts['path'], '/') : '';
        $path = $path === '/' ? '' : $path;

        return "{$scheme}://{$host}{$path}";
    }

    private function scoreCoreWebVitals(?float $lcp, ?float $inp, ?float $cls): ?int
    {
        if ($lcp === null && $inp === null && $cls === null) {
            return null;
        }

        $scores = [];

        if ($lcp !== null) {
            $scores[] = $lcp <= 2.5 ? 100 : ($lcp <= 4.0 ? 75 : 40);
        }

        if ($inp !== null) {
            $scores[] = $inp <= 200 ? 100 : ($inp <= 500 ? 75 : 40);
        }

        if ($cls !== null) {
            $scores[] = $cls <= 0.1 ? 100 : ($cls <= 0.25 ? 75 : 40);
        }

        if (empty($scores)) {
            return null;
        }

        return (int) round(array_sum($scores) / count($scores));
    }

    private function normalizeCategoryScore(mixed $score): ?int
    {
        if (!is_numeric($score)) {
            return null;
        }

        return (int) round(((float) $score) * 100);
    }

    private function metricFromAudit(array $audits, string $key, float $divisor = 1): ?float
    {
        $value = data_get($audits, "{$key}.numericValue");

        if (!is_numeric($value)) {
            return null;
        }

        return round(((float) $value) / $divisor, $divisor === 1 ? 2 : 3);
    }

    private function metricFromLoadingExperience(array $payload, string $metricKey): ?float
    {
        $value = data_get($payload, "loadingExperience.metrics.{$metricKey}.percentile")
            ?? data_get($payload, "originLoadingExperience.metrics.{$metricKey}.percentile");

        if (!is_numeric($value)) {
            return null;
        }

        return round((float) $value, 2);
    }
}
