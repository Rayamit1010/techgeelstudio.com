<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Search Console access, shared by the dashboard controller's needs and the
 * agent fleet.
 *
 * Distinguishes three states that matter and are easy to conflate:
 *
 *   NOT_CONFIGURED — no credentials were ever supplied
 *   UNAUTHORISED   — credentials exist but Google rejects them
 *   OK             — data available
 *
 * The middle one is the reason this class exists. On 2026-08-23 the stored
 * refresh token answered "invalid_grant": every credential was present, so any
 * check for emptiness would have reported the integration as healthy while it
 * returned nothing. An agent built on that would have reported "no ranking
 * drops" forever, which is indistinguishable from good news.
 */
class SearchConsoleService
{
    public const NOT_CONFIGURED = 'not_configured';
    public const UNAUTHORISED   = 'unauthorised';
    public const OK             = 'ok';

    private const CACHE_KEY = 'gsc_access_token';

    private ?string $lastError = null;

    public function siteUrl(): string
    {
        return (string) config('services.google.gsc_site', '');
    }

    public function lastError(): ?string
    {
        return $this->lastError;
    }

    /** One of the three state constants. Never throws. */
    public function status(): string
    {
        if (! $this->hasCredentials()) {
            return self::NOT_CONFIGURED;
        }

        return $this->accessToken() ? self::OK : self::UNAUTHORISED;
    }

    public function hasCredentials(): bool
    {
        return filled(config('services.google.client_id'))
            && filled(config('services.google.client_secret'))
            && filled(config('services.google.gsc_refresh'))
            && filled($this->siteUrl());
    }

    public function accessToken(): ?string
    {
        if (! $this->hasCredentials()) {
            $this->lastError = 'credentials missing';

            return null;
        }

        if ($cached = Cache::get(self::CACHE_KEY)) {
            return $cached;
        }

        try {
            $resp = Http::asForm()->timeout(20)->post('https://oauth2.googleapis.com/token', [
                'client_id'     => config('services.google.client_id'),
                'client_secret' => config('services.google.client_secret'),
                'refresh_token' => config('services.google.gsc_refresh'),
                'grant_type'    => 'refresh_token',
            ]);

            if (! $resp->successful()) {
                // invalid_grant means the token was revoked, expired, or the
                // Google account's password changed. Only a human can fix it.
                $this->lastError = (string) $resp->json('error', 'http ' . $resp->status())
                    . ': ' . (string) $resp->json('error_description', '');
                Log::warning('[GSC] token refresh failed', ['error' => $this->lastError]);

                return null;
            }

            $token   = $resp->json('access_token');
            $expires = (int) ($resp->json('expires_in') ?? 3600);
            Cache::put(self::CACHE_KEY, $token, now()->addSeconds(max(60, $expires - 60)));

            return $token;
        } catch (\Throwable $e) {
            $this->lastError = $e->getMessage();

            return null;
        }
    }


    /**
     * Whole-site totals for a period.
     *
     * Use this, not the sum of a dimensioned query, for any headline number.
     * Google withholds rare queries for privacy, so summing the ['query'] rows
     * undercounts: measured 2026-08-23 over 90 days, ['query'] reported 0
     * clicks and 1,247 impressions while the site actually had 7 clicks and
     * 1,601 impressions. A report built on the dimensioned sum announces that
     * nothing works when something, barely, does.
     *
     * @return array{clicks:int, impressions:int, ctr:float, position:float}|null
     */
    public function totals(string $from, string $to): ?array
    {
        $rows = $this->searchAnalytics($from, $to, [], 1);

        if ($rows === null) {
            return null;
        }

        $r = $rows[0] ?? null;

        return [
            'clicks'      => (int) ($r['clicks'] ?? 0),
            'impressions' => (int) ($r['impressions'] ?? 0),
            'ctr'         => (float) ($r['ctr'] ?? 0),
            'position'    => (float) ($r['position'] ?? 0),
        ];
    }

    /**
     * Search analytics rows, or null when unavailable.
     *
     * Null and an empty array mean different things — no access versus no
     * data — and the caller must be able to tell them apart.
     */
    public function searchAnalytics(
        string $from,
        string $to,
        array $dimensions,
        int $limit = 250,
    ): ?array {
        $token = $this->accessToken();

        if (! $token) {
            return null;
        }

        try {
            $resp = Http::withToken($token)->timeout(30)->acceptJson()->post(
                'https://www.googleapis.com/webmasters/v3/sites/'
                    . urlencode($this->siteUrl()) . '/searchAnalytics/query',
                [
                    'startDate'  => $from,
                    'endDate'    => $to,
                    'dimensions' => $dimensions,
                    'rowLimit'   => $limit,
                ],
            );

            if (! $resp->successful()) {
                $this->lastError = $resp->status() === 403
                    ? 'HTTP 403. Check that the connected Google account can read the configured Search Console property.'
                    : 'Search Console request failed with HTTP ' . $resp->status() . '.';

                return null;
            }

            return $resp->json('rows') ?? [];
        } catch (\Throwable $e) {
            $this->lastError = $e->getMessage();

            return null;
        }
    }
}
