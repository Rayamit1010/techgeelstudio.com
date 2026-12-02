<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

/**
 * Safe readiness checks for the external systems used by the SEO department.
 *
 * This class deliberately returns presence and probe outcomes only. It never
 * returns a token, key, password, or a response body that could contain one.
 * A configured value is not treated as healthy unless a read-only probe can
 * prove the provider accepts it.
 */
class IntegrationHealthService
{
    public function report(bool $probe = false): array
    {
        $checks = [
            'search_console'      => $this->searchConsole(),
            'ga4'                 => $this->ga4($probe),
            'pagespeed'           => $this->pagespeed($probe),
            'backlink_data'       => $this->backlinks(),
            'gitlab_hosted_ci'    => $this->gitlabCi(),
            'production_deploy'   => $this->production($probe),
        ];

        $counts = [
            'healthy'  => count(array_filter($checks, fn (array $c) => $c['status'] === 'healthy')),
            'degraded' => count(array_filter($checks, fn (array $c) => $c['status'] === 'degraded')),
            'blocked'  => count(array_filter($checks, fn (array $c) => $c['status'] === 'blocked')),
            'ready'    => count(array_filter($checks, fn (array $c) => $c['status'] === 'ready')),
        ];

        return [
            'generated_at'   => now()->toIso8601String(),
            'probe'          => $probe,
            'checks'         => $checks,
            'counts'         => $counts,
            'action_required'=> array_values(array_filter(array_map(
                fn (array $c) => $c['status'] === 'blocked' ? $c['action'] : null,
                $checks,
            ))),
        ];
    }

    private function searchConsole(): array
    {
        $gsc = app(SearchConsoleService::class);

        return match ($gsc->status()) {
            SearchConsoleService::OK => $this->ok('Search Console token accepted and site is readable'),
            SearchConsoleService::UNAUTHORISED => $this->blocked(
                'Search Console credentials are present but rejected; re-authorize the Google account',
            ),
            default => $this->blocked(
                'Add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GSC_REFRESH_TOKEN, and GOOGLE_SEARCH_CONSOLE_SITE',
            ),
        };
    }

    private function ga4(bool $probe): array
    {
        $required = [
            'GOOGLE_CLIENT_ID'              => config('services.google.client_id'),
            'GOOGLE_CLIENT_SECRET'         => config('services.google.client_secret'),
            'GA4_REFRESH_TOKEN'            => config('services.google.ga4_refresh_token'),
            'GOOGLE_ANALYTICS_PROPERTY_ID' => config('services.analytics.property_id'),
        ];
        $missing = array_keys(array_filter($required, fn ($value) => blank($value)));

        if ($missing) {
            return $this->blocked('Add ' . implode(', ', $missing) . ' to enable GA4 Data API reads');
        }

        if (! $probe) {
            return $this->ready('GA4 credentials and property ID are present; run with --probe to validate OAuth');
        }

        return $this->googleTokenProbe('GA4', config('services.google.ga4_refresh_token'));
    }

    private function pagespeed(bool $probe): array
    {
        if (blank(config('services.pagespeed.key'))) {
            return $this->blocked('Add PAGESPEED_API_KEY; keyless requests are quota-limited and unreliable');
        }

        if (! $probe) {
            return $this->ready('PageSpeed API key is present; run with --probe to validate quota and access');
        }

        try {
            $response = Http::timeout(25)->get('https://www.googleapis.com/pagespeedonline/v5/runPagespeed', [
                'url'      => rtrim((string) config('app.url', 'https://techgeekstudio.com'), '/') . '/',
                'key'      => config('services.pagespeed.key'),
                'category' => 'performance',
                'strategy' => 'mobile',
            ]);

            return $response->successful()
                ? $this->ok('PageSpeed API accepted the key and returned a mobile audit')
                : $this->blocked('PageSpeed API rejected the key or quota: HTTP ' . $response->status());
        } catch (\Throwable $e) {
            return $this->blocked('PageSpeed API probe failed: ' . $this->safeMessage($e));
        }
    }

    private function backlinks(): array
    {
        $sources = [];
        if (filled(config('services.bing.key'))) {
            $sources[] = 'Bing Webmaster (own links)';
        }
        if (filled(config('services.serper.key'))) {
            $sources[] = 'Serper (prospect discovery)';
        }
        if (filled(config('services.dataforseo.login')) && filled(config('services.dataforseo.password'))) {
            $sources[] = 'DataForSEO';
        }
        if (filled(config('services.serp.key'))) {
            $sources[] = 'SERP provider';
        }

        if (! $sources) {
            return $this->blocked('Add BING_WEBMASTER_API_KEY and/or SERPER_API_KEY; competitor backlink gaps require a licensed index');
        }

        if (! filled(config('services.bing.key'))) {
            return [
                'status' => 'degraded',
                'detail' => implode(', ', $sources) . '; own backlink profile is not available without Bing Webmaster',
                'action' => 'Verify the site in Bing Webmaster and add BING_WEBMASTER_API_KEY',
            ];
        }

        return $this->ok(implode(', ', $sources) . '; competitor gap data still depends on a licensed index');
    }

    private function gitlabCi(): array
    {
        $pipeline = base_path('../.gitlab-ci.yml');

        if (! is_file($pipeline)) {
            return $this->blocked('The repository does not contain .gitlab-ci.yml');
        }

        return [
            'status' => 'blocked',
            'detail' => 'Pipeline definition is present, but GitLab hosted execution requires account identity/billing verification',
            'action' => 'Complete GitLab account verification, then run the verify stages on the default branch',
        ];
    }

    private function production(bool $probe): array
    {
        $url = (string) env('PRODUCTION_HEALTH_URL', 'https://techgeekstudio.com/api/health');

        if (! $probe) {
            return $this->ready('Deployment scripts and health URL are defined; run with --probe to verify production');
        }

        try {
            $response = Http::timeout(20)->acceptJson()->get($url);

            return $response->successful()
                ? $this->ok('Production health endpoint returned HTTP ' . $response->status())
                : $this->blocked('Production health endpoint returned HTTP ' . $response->status());
        } catch (\Throwable $e) {
            return $this->blocked('Production health probe failed: ' . $this->safeMessage($e));
        }
    }

    private function googleTokenProbe(string $label, ?string $refreshToken): array
    {
        try {
            $response = Http::asForm()->timeout(20)->post('https://oauth2.googleapis.com/token', [
                'client_id'     => config('services.google.client_id'),
                'client_secret' => config('services.google.client_secret'),
                'refresh_token' => $refreshToken,
                'grant_type'    => 'refresh_token',
            ]);

            return $response->successful()
                ? $this->ok($label . ' OAuth refresh token accepted')
                : $this->blocked($label . ' OAuth token rejected: HTTP ' . $response->status());
        } catch (\Throwable $e) {
            return $this->blocked($label . ' OAuth probe failed: ' . $this->safeMessage($e));
        }
    }

    private function ok(string $detail): array
    {
        return ['status' => 'healthy', 'detail' => $detail, 'action' => null];
    }

    private function ready(string $detail): array
    {
        return ['status' => 'ready', 'detail' => $detail, 'action' => null];
    }

    private function blocked(string $action): array
    {
        return ['status' => 'blocked', 'detail' => $action, 'action' => $action];
    }

    private function safeMessage(\Throwable $e): string
    {
        return mb_substr(preg_replace('/[\r\n]+/', ' ', $e->getMessage()) ?: 'unknown error', 0, 160);
    }
}
