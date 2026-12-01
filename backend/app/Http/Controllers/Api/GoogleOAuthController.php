<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\EnvironmentManager;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * GoogleOAuthController
 *
 * Manages the full OAuth 2.0 Authorization Code flow for Google Search Console.
 *
 * ── Flow ─────────────────────────────────────────────────────────────────────
 * 1.  Dashboard calls  GET /api/dashboard/gsc/auth-url  → receives auth URL
 * 2.  User opens the URL in browser → Google auth screen
 * 3.  Google redirects to  GET /api/gsc/callback?code=…&state=…  (public route)
 * 4.  Controller exchanges code for refresh_token, stores it in .env via EnvironmentManager
 * 5.  User is redirected to dashboard with ?gsc=connected  (or error details)
 *
 * Endpoint summary:
 *   GET  /api/dashboard/gsc/auth-url    — (protected) returns the Google auth URL to open
 *   GET  /api/gsc/callback              — (PUBLIC) Google redirects here; stores token
 *   GET  /api/dashboard/gsc/status      — (protected) connection status + site
 *   DELETE /api/dashboard/gsc/disconnect — (protected) clears the refresh token
 */
class GoogleOAuthController extends Controller
{
    private const OAUTH_SCOPE    = 'https://www.googleapis.com/auth/webmasters.readonly';
    private const OAUTH_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
    private const OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
    private const STATE_CACHE_TTL = 600; // 10 minutes

    public function __construct(
        private EnvironmentManager $envManager
    ) {}

    // ── 1. Generate and return the Google OAuth Authorization URL ─────────────

    /**
     * GET /api/dashboard/gsc/auth-url
     * Returns the Google OAuth URL. The client should open it in the browser.
     */
    public function getAuthUrl(): JsonResponse
    {
        $clientId    = config('services.google.client_id');
        $redirectUri = $this->redirectUri();

        if (blank($clientId)) {
            return response()->json([
                'success' => false,
                'message' => 'GOOGLE_CLIENT_ID is not configured. Add it in Settings → API Keys.',
            ], 400);
        }

        // Generate a cryptographic state token to prevent CSRF in the OAuth callback
        $state = Str::random(40);
        Cache::put("gsc_oauth_state:{$state}", true, self::STATE_CACHE_TTL);

        $params = http_build_query([
            'client_id'     => $clientId,
            'redirect_uri'  => $redirectUri,
            'response_type' => 'code',
            'scope'         => self::OAUTH_SCOPE,
            'access_type'   => 'offline',   // required to get a refresh token
            'prompt'        => 'select_account consent',   // force consent screen so refresh token is always issued
            'state'         => $state,
        ]);

        return response()->json([
            'success'      => true,
            'auth_url'     => self::OAUTH_AUTH_URL . '?' . $params,
            'redirect_uri' => $redirectUri,
            'scope'        => self::OAUTH_SCOPE,
        ]);
    }

    // ── 2. Handle the OAuth callback from Google ──────────────────────────────

    /**
     * GET /api/gsc/callback    (PUBLIC — no auth middleware)
     * Google redirects here with ?code=…&state=…  (or ?error=…)
     */
    public function callback(Request $request): RedirectResponse
    {
        $frontendBase = rtrim(config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:3001')), '/');
        $dashboardUrl = $frontendBase . '/dashboard/gsc?oauth=1';

        // ── Handle user-declined authorization ────────────────────────────────
        if ($request->has('error')) {
            $error = $request->get('error', 'access_denied');
            Log::warning('[GSC OAuth] User denied authorization', ['error' => $error]);
            return redirect($dashboardUrl . '&gsc=error&reason=' . urlencode($error));
        }

        $code  = $request->get('code', '');
        $state = $request->get('state', '');

        // ── Validate state token (CSRF protection) ────────────────────────────
        $stateKey = "gsc_oauth_state:{$state}";
        if (!$state || !Cache::has($stateKey)) {
            Log::warning('[GSC OAuth] Invalid or expired state token');
            return redirect($dashboardUrl . '&gsc=error&reason=invalid_state');
        }
        Cache::forget($stateKey); // one-time use

        if (blank($code)) {
            return redirect($dashboardUrl . '&gsc=error&reason=missing_code');
        }

        // ── Exchange authorization code for access + refresh tokens ───────────
        try {
            $response = Http::asForm()
                ->timeout(20)
                ->post(self::OAUTH_TOKEN_URL, [
                    'code'          => $code,
                    'client_id'     => config('services.google.client_id'),
                    'client_secret' => config('services.google.client_secret'),
                    'redirect_uri'  => $this->redirectUri(),
                    'grant_type'    => 'authorization_code',
                ]);

            if (!$response->successful()) {
                $errBody = $response->json('error_description') ?? $response->body();
                Log::error('[GSC OAuth] Token exchange failed', ['status' => $response->status(), 'body' => $errBody]);
                return redirect($dashboardUrl . '&gsc=error&reason=' . urlencode($errBody));
            }

            $refreshToken = $response->json('refresh_token');
            $accessToken  = $response->json('access_token');

            if (blank($refreshToken)) {
                // No refresh token returned — usually means consent was already granted and prompt=consent wasn't used
                Log::warning('[GSC OAuth] No refresh token in response — re-auth required');
                return redirect($dashboardUrl . '&gsc=error&reason=no_refresh_token');
            }

            $site = (string) config('services.google.gsc_site');
            $sites = Http::withToken($accessToken)
                ->acceptJson()
                ->timeout(15)
                ->get('https://www.googleapis.com/webmasters/v3/sites');

            $canReadProperty = $sites->successful()
                && collect($sites->json('siteEntry', []))->contains(
                    fn ($entry) => ($entry['siteUrl'] ?? null) === $site
                        && in_array($entry['permissionLevel'] ?? null, ['siteOwner', 'siteFullUser', 'siteRestrictedUser'], true),
                );

            if (! $canReadProperty) {
                return redirect($dashboardUrl . '&gsc=error&reason=property_access');
            }

            // ── Persist the refresh token via EnvironmentManager ──────────────
            $this->envManager->update(
                ['GSC_REFRESH_TOKEN' => $refreshToken],
                ['GSC_REFRESH_TOKEN'],
                ['GSC_REFRESH_TOKEN' => 'services.google.gsc_refresh']
            );

            // Cache the access token immediately so the next API call doesn't have to refresh
            $expiresIn = (int) ($response->json('expires_in') ?? 3600);
            Cache::put('gsc_access_token', $accessToken, now()->addSeconds($expiresIn - 60));

            Log::info('[GSC OAuth] ✅ Refresh token stored successfully');

            return redirect($dashboardUrl . '&gsc=connected');

        } catch (\Throwable $e) {
            Log::error('[GSC OAuth] Exception during token exchange', ['error' => $e->getMessage()]);
            return redirect($dashboardUrl . '&gsc=error&reason=' . urlencode($e->getMessage()));
        }
    }

    // ── 3. Connection status ──────────────────────────────────────────────────

    /**
     * GET /api/dashboard/gsc/status
     * Returns configuration and live connectivity status.
     */
    public function status(): JsonResponse
    {
        $clientId     = config('services.google.client_id');
        $clientSecret = config('services.google.client_secret');
        $refreshToken = config('services.google.gsc_refresh');
        $siteUrl      = config('services.google.gsc_site');

        $configured = !blank($clientId) && !blank($clientSecret) && !blank($refreshToken) && !blank($siteUrl);

        if (!$configured) {
            return response()->json([
                'connected'       => false,
                'configured'      => false,
                'client_id_set'   => !blank($clientId),
                'secret_set'      => !blank($clientSecret),
                'token_set'       => !blank($refreshToken),
                'site_url'        => $siteUrl ?: null,
                'message'         => 'Google Search Console is not fully configured.',
                'auth_url_endpoint' => '/api/dashboard/gsc/auth-url',
            ]);
        }

        // Test by obtaining a live access token
        try {
            $tokenResponse = Http::asForm()
                ->timeout(15)
                ->post(self::OAUTH_TOKEN_URL, [
                    'client_id'     => $clientId,
                    'client_secret' => $clientSecret,
                    'refresh_token' => $refreshToken,
                    'grant_type'    => 'refresh_token',
                ]);

            if (!$tokenResponse->successful()) {
                $err = $tokenResponse->json('error_description') ?? $tokenResponse->json('error') ?? 'unknown';
                return response()->json([
                    'connected' => false,
                    'configured' => true,
                    'site_url'   => $siteUrl,
                    'error'      => $err,
                    'message'    => 'Token refresh failed — refresh token may be revoked. Re-authorize to fix.',
                ], 200);
            }

            $accessToken = $tokenResponse->json('access_token');
            $expiresIn   = (int) ($tokenResponse->json('expires_in') ?? 3600);
            Cache::put('gsc_access_token', $accessToken, now()->addSeconds($expiresIn - 60));

            // Verify by listing sites
            $sitesResponse = Http::withToken($accessToken)
                ->timeout(15)
                ->get('https://www.googleapis.com/webmasters/v3/sites');

            $sites = collect($sitesResponse->json('siteEntry') ?? [])
                ->pluck('siteUrl')
                ->values()
                ->all();

            $siteVerified = in_array($siteUrl, $sites, true)
                || in_array(rtrim($siteUrl, '/'), array_map(fn($s) => rtrim($s, '/'), $sites), true);

            return response()->json([
                'connected'     => true,
                'configured'    => true,
                'site_url'      => $siteUrl,
                'site_verified' => $siteVerified,
                'sites_in_gsc'  => $sites,
                'token_expires' => now()->addSeconds($expiresIn)->toIso8601String(),
                'message'       => $siteVerified
                    ? '✅ Connected and site verified in Google Search Console.'
                    : '⚠️ Token valid but site not found in your GSC account — check GOOGLE_SEARCH_CONSOLE_SITE.',
            ]);

        } catch (\Throwable $e) {
            Log::warning('[GSC] Status check failed', ['error' => $e->getMessage()]);
            return response()->json([
                'connected' => false,
                'configured' => true,
                'error'     => $e->getMessage(),
                'message'   => 'Could not reach Google API: ' . $e->getMessage(),
            ], 200);
        }
    }

    // ── 4. Disconnect ─────────────────────────────────────────────────────────

    /**
     * DELETE /api/dashboard/gsc/disconnect
     * Clears the stored refresh token so GSC goes back to "not connected" state.
     */
    public function disconnect(): JsonResponse
    {
        $refreshToken = config('services.google.gsc_refresh');

        // Best-effort: revoke the token at Google so it can't be replayed
        if (!blank($refreshToken)) {
            try {
                Http::timeout(10)->get('https://oauth2.googleapis.com/revoke', [
                    'token' => $refreshToken,
                ]);
            } catch (\Throwable) {
                // Revocation failure is non-fatal — we clear it locally regardless
            }
        }

        // Remove the token everywhere it is readable.
        //
        // This replaces two attempts that between them did not disconnect
        // anything. The update([... => ' ']) call could not work: update()
        // trims first, so the space became '' and hit the empty-value skip.
        // The raw preg_replace that followed did blank .env, but left
        // .env.production untouched — and production runs cached, so the next
        // config:cache rebuilt the token straight back from that file. It also
        // never refreshed the cache, so the revoked token kept being served for
        // the life of the cached config, and it wrote back whatever
        // file_get_contents returned: had that read failed, .env would have
        // been truncated to nothing.
        $this->envManager->clear(
            'GSC_REFRESH_TOKEN',
            ['GSC_REFRESH_TOKEN'],
            // The path every consumer actually reads (SearchConsoleService,
            // GscController, AnalyticsController) — not the gsc_refresh_token
            // alias.
            ['GSC_REFRESH_TOKEN' => 'services.google.gsc_refresh'],
        );

        Cache::forget('gsc_access_token');

        return response()->json([
            'success' => true,
            'message' => 'Google Search Console disconnected. Refresh token revoked.',
        ]);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /** Build the OAuth redirect URI from APP_URL */
    private function redirectUri(): string
    {
        return rtrim(config('app.url', 'http://localhost:8000'), '/') . '/api/gsc/callback';
    }
}
