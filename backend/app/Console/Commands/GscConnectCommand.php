<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

/**
 * GscConnectCommand — php artisan gsc:connect
 *
 * Interactive CLI wizard to authorize Google Search Console via OAuth 2.0.
 * Generates an authorization URL, waits for the user to visit it and paste
 * the resulting redirect URL (or code), exchanges it for a refresh token, and
 * stores it as GSC_REFRESH_TOKEN in .env.
 *
 * Prerequisites:
 *   • GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set in .env
 *   • Add the redirect URI printed by this command to your Google Cloud Console
 *     → APIs & Services → Credentials → OAuth 2.0 Client → Authorized redirect URIs
 *
 * Usage:
 *   php artisan gsc:connect
 */
class GscConnectCommand extends Command
{
    protected $signature   = 'gsc:connect';
    protected $description = 'Authorize Google Search Console via OAuth and store the refresh token';

    private const SCOPE     = 'https://www.googleapis.com/auth/webmasters.readonly';
    private const AUTH_URL  = 'https://accounts.google.com/o/oauth2/v2/auth';
    private const TOKEN_URL = 'https://oauth2.googleapis.com/token';

    public function handle(): int
    {
        $this->newLine();
        $this->line('  <fg=cyan;options=bold>🔍 Google Search Console — OAuth Setup Wizard</>');
        $this->line('  ' . str_repeat('─', 50));
        $this->newLine();

        $clientId     = config('services.google.client_id');
        $clientSecret = config('services.google.client_secret');
        $appUrl       = rtrim(config('app.url', 'http://localhost:8000'), '/');
        $redirectUri  = $appUrl . '/api/gsc/callback';

        // ── Validate pre-conditions ───────────────────────────────────────────
        if (blank($clientId) || blank($clientSecret)) {
            $this->error('GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is not set in .env');
            $this->line('  Add them via: Settings → API Keys in the dashboard, or edit .env manually.');
            return self::FAILURE;
        }

        $this->info('✅ Client credentials found.');
        $this->line("  Client ID : <fg=yellow>{$clientId}</>");
        $this->line("  Redirect URI : <fg=yellow>{$redirectUri}</>");
        $this->newLine();

        // ── Check if already connected ────────────────────────────────────────
        $existingToken = config('services.google.gsc_refresh');
        if (!blank($existingToken)) {
            if (!$this->confirm('GSC_REFRESH_TOKEN is already set. Re-authorize and replace it?', false)) {
                $this->line('  Aborted — existing token kept.');
                return self::SUCCESS;
            }
        }

        // ── Step 1: Generate auth URL ─────────────────────────────────────────
        $state = Str::random(20);
        $params = http_build_query([
            'client_id'     => $clientId,
            'redirect_uri'  => $redirectUri,
            'response_type' => 'code',
            'scope'         => self::SCOPE,
            'access_type'   => 'offline',
            'prompt'        => 'consent',
            'state'         => $state,
        ]);
        $authUrl = self::AUTH_URL . '?' . $params;

        $this->line('  <options=bold>STEP 1 — Add the redirect URI to Google Cloud Console</>');
        $this->newLine();
        $this->line('  Go to: <fg=blue>https://console.cloud.google.com/apis/credentials</>');
        $this->line('  → Edit your OAuth 2.0 Client');
        $this->line('  → Add this to "Authorized redirect URIs":');
        $this->line("  <fg=cyan;options=bold>  {$redirectUri}</>");
        $this->newLine();
        $this->confirm('Press ENTER when you have added the redirect URI', true);

        $this->newLine();
        $this->line('  <options=bold>STEP 2 — Open this URL in your browser and authorize:</>');
        $this->newLine();
        $this->line("  <fg=cyan>{$authUrl}</>");
        $this->newLine();

        $this->line('  After authorizing, Google will redirect your browser to:');
        $this->line("  <fg=yellow>  {$redirectUri}?code=...&state=...</>");
        $this->newLine();

        // ── Step 2: Get the authorization code ───────────────────────────────
        $this->line('  <options=bold>STEP 3 — Paste the FULL redirect URL from your browser address bar:</>');
        $this->line('  (It starts with ' . $redirectUri . ')');
        $this->newLine();

        $pastedUrl = $this->ask('  Paste the full redirect URL here');

        if (blank($pastedUrl)) {
            $this->error('No URL provided. Aborted.');
            return self::FAILURE;
        }

        // Parse the code from the pasted URL (accept either full URL or just the code)
        $code = '';
        if (str_starts_with($pastedUrl, 'http')) {
            $parsed = parse_url($pastedUrl);
            parse_str($parsed['query'] ?? '', $queryParams);
            $code = $queryParams['code'] ?? '';
        } else {
            // User pasted only the code
            $code = trim($pastedUrl);
        }

        if (blank($code)) {
            $this->error('Could not extract authorization code from the URL. Make sure you copied the full browser URL.');
            return self::FAILURE;
        }

        $this->line("  <fg=green>✓ Authorization code extracted.</>");
        $this->newLine();

        // ── Step 3: Exchange code for tokens ──────────────────────────────────
        $this->line('  Exchanging code for refresh token…');

        try {
            $response = Http::asForm()
                ->timeout(20)
                ->post(self::TOKEN_URL, [
                    'code'          => $code,
                    'client_id'     => $clientId,
                    'client_secret' => $clientSecret,
                    'redirect_uri'  => $redirectUri,
                    'grant_type'    => 'authorization_code',
                ]);

            if (!$response->successful()) {
                $err = $response->json('error_description') ?? $response->json('error') ?? $response->body();
                $this->error("Token exchange failed: {$err}");
                $this->line('  Common causes:');
                $this->line('  • The redirect URI is not registered in Google Cloud Console');
                $this->line('  • The code has already been used (codes are single-use)');
                $this->line('  • The code expired (they expire in ~10 minutes)');
                return self::FAILURE;
            }

            $refreshToken = $response->json('refresh_token');
            $accessToken  = $response->json('access_token');
            $expiresIn    = (int) ($response->json('expires_in') ?? 3600);

            if (blank($refreshToken)) {
                $this->error('No refresh token returned by Google.');
                $this->line('  This usually means consent was already given. Try re-authorizing with ?prompt=consent (already in the URL above).');
                return self::FAILURE;
            }

            // ── Store refresh token via EnvironmentManager ────────────────────
            //
            // Writing base_path('.env') directly leaves the token shadowed:
            // production loads BOTH .env and .env.production, and the latter
            // WINS for any key present in both. That is precisely how GSC sat
            // broken with "invalid_grant" for months while a perfectly good
            // token sat in .env. EnvironmentManager mirrors into
            // .env.{APP_ENV} and rebuilds the config cache.
            app(\App\Services\EnvironmentManager::class)->update(
                ['GSC_REFRESH_TOKEN' => $refreshToken],
                ['GSC_REFRESH_TOKEN'],
                ['GSC_REFRESH_TOKEN' => 'services.google.gsc_refresh'],
            );

            // Sync to runtime
            putenv("GSC_REFRESH_TOKEN={$refreshToken}");
            $_ENV['GSC_REFRESH_TOKEN']    = $refreshToken;
            $_SERVER['GSC_REFRESH_TOKEN'] = $refreshToken;
            config(['services.google.gsc_refresh' => $refreshToken]);

            // Cache the access token
            Cache::put('gsc_access_token', $accessToken, now()->addSeconds($expiresIn - 60));

            $this->newLine();
            $this->line('  <fg=green;options=bold>✅ SUCCESS — Google Search Console connected!</>');
            $this->newLine();
            $this->line('  Refresh token stored in .env as <fg=yellow>GSC_REFRESH_TOKEN</>');
            $this->line("  Token preview : <fg=yellow>" . substr($refreshToken, 0, 20) . '…</>');

            // ── Verify: list sites ─────────────────────────────────────────────
            $this->newLine();
            $this->line('  Verifying access by listing your GSC properties…');

            try {
                $sitesResp = Http::withToken($accessToken)
                    ->timeout(15)
                    ->get('https://www.googleapis.com/webmasters/v3/sites');

                $sites = collect($sitesResp->json('siteEntry') ?? [])->pluck('siteUrl')->values();

                if ($sites->isEmpty()) {
                    $this->warn('  No sites found in your Search Console account.');
                    $this->line('  Make sure the Google account you authorized owns the site in GSC.');
                } else {
                    $this->line('  <fg=green>Sites in your Google Search Console:</>');
                    foreach ($sites as $s) {
                        $this->line("    • {$s}");
                    }

                    $configuredSite = config('services.google.gsc_site', '');
                    $found = $sites->contains(fn($s) => rtrim($s, '/') === rtrim($configuredSite, '/'));
                    if ($found) {
                        $this->newLine();
                        $this->info("  ✅ Configured site '{$configuredSite}' is verified in your GSC account.");
                    } else {
                        $this->newLine();
                        $this->warn("  ⚠️  Configured site '{$configuredSite}' not found above.");
                        $this->line('  Update GOOGLE_SEARCH_CONSOLE_SITE in .env to match one of the sites listed.');
                    }
                }
            } catch (\Throwable $e) {
                $this->warn('  Could not list sites: ' . $e->getMessage());
            }

            $this->newLine();
            $this->line('  Test via API: <fg=cyan>GET /api/dashboard/gsc/status</>');
            $this->line('  Data stream:  <fg=cyan>GET /api/dashboard/analytics/gsc</>');
            $this->newLine();

            return self::SUCCESS;

        } catch (\Throwable $e) {
            $this->error('Exception: ' . $e->getMessage());
            return self::FAILURE;
        }
    }
}
