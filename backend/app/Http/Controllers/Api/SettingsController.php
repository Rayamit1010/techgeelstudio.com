<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\EnvironmentManager;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function __construct(
        private EnvironmentManager $environmentManager
    ) {}

    /**
     * Every API key that the dashboard is allowed to read/write/delete.
     * Framework-critical keys (APP_KEY, DB_*, SESSION_*) are intentionally excluded.
     */
    private const ALLOWED_KEYS = [
        // ── AI Providers ──────────────────────────────────────────────────────
        'CLAUDE_API_KEY',
        'CLAUDE_MODEL',
        'OPENAI_API_KEY',
        'OPENAI_MODEL',
        'GEMINI_API_KEY',
        'GEMINI_MODEL',
        'GROK_API_KEY',
        'GROK_MODEL',
        'GROQ_API_KEY',
        'GROQ_MODEL',
        'OPENROUTER_API_KEY',
        'LITELLM_API_KEY',
        'LITELLM_BASE_URL',
        'LITELLM_MODEL',
        'AI_PROVIDER',

        // ── Social Media ──────────────────────────────────────────────────────
        'INSTAGRAM_ACCESS_TOKEN',
        'INSTAGRAM_BUSINESS_ID',
        'FACEBOOK_PAGE_ACCESS_TOKEN',
        'FACEBOOK_PAGE_ID',
        'TWITTER_API_KEY',
        'TWITTER_API_SECRET',
        'TWITTER_ACCESS_TOKEN',
        'TWITTER_ACCESS_SECRET',
        'LINKEDIN_ACCESS_TOKEN',
        'LINKEDIN_ORG_ID',
        'REDDIT_CLIENT_ID',
        'REDDIT_CLIENT_SECRET',
        'REDDIT_USERNAME',
        'REDDIT_PASSWORD',
        'GMB_LOCATION_ID',
        'GOOGLE_PLACES_API_KEY',
        'GOOGLE_PLACE_ID',

        // ── WhatsApp ──────────────────────────────────────────────────────────
        'WHATSAPP_TOKEN',
        'WHATSAPP_PHONE_ID',
        'WHATSAPP_VERIFY_TOKEN',
        'WHATSAPP_APP_SECRET',

        // ── Analytics & SEO ───────────────────────────────────────────────────
        'GOOGLE_SEARCH_CONSOLE_SITE',
        'GOOGLE_CLIENT_ID',
        'GOOGLE_CLIENT_SECRET',
        'GSC_REFRESH_TOKEN',
        'PAGESPEED_API_KEY',
        'GOOGLE_ANALYTICS_ID',
        'SEMRUSH_API_KEY',

        // ── SERP / Rank Tracking ──────────────────────────────────────────────
        'SERP_API_KEY',
        'DATAFORSEO_LOGIN',
        'DATAFORSEO_PASSWORD',

        // ── Email / SMTP ──────────────────────────────────────────────────────
        'MAIL_HOST',
        'MAIL_PORT',
        'MAIL_USERNAME',
        'MAIL_PASSWORD',
        'MAIL_ENCRYPTION',
        'MAIL_FROM_ADDRESS',
        'ADMIN_EMAIL',
        'MAIL_IMAP_HOST',
        'MAIL_IMAP_PORT',
        'MAIL_IMAP_USERNAME',
        'MAIL_IMAP_PASSWORD',
        'MAIL_IMAP_ENCRYPTION',

        // Creative Studio runtime (safe to manage from the admin dashboard)
        'CREATIVE_STUDIO_ENABLED',
        'CREATIVE_DEFAULT_COMPANY',
        'CREATIVE_NODE_BINARY',
        'CREATIVE_RENDER_SCRIPT',
        'CREATIVE_MONTHLY_BUDGET_USD',
        'CREATIVE_RENDER_TIMEOUT_SECONDS',
        'QUEUE_CONNECTION',

        // ── Payments ──────────────────────────────────────────────────────────
        'RAZORPAY_KEY_ID',
        'RAZORPAY_KEY_SECRET',
        'RAZORPAY_WEBHOOK_SECRET',
        'STRIPE_SECRET_KEY',
        'STRIPE_WEBHOOK_SECRET',

        // ── Marketing / Conversions API ───────────────────────────────────────
        'META_PIXEL_ID',
        'META_CAPI_TOKEN',
        'META_GRAPH_URL',
        'META_APP_ID',
        'META_APP_SECRET',

        // ── Security / CAPTCHA ────────────────────────────────────────────────
        'CLOUDFLARE_TURNSTILE_SITE_KEY',
        'CLOUDFLARE_TURNSTILE_SECRET_KEY',
        'RECAPTCHA_SITE_KEY',
        'RECAPTCHA_SECRET_KEY',

        // ── Image Generation ──────────────────────────────────────────────────
        'UNSPLASH_ACCESS_KEY',
        'PEXELS_API_KEY',
        'STABILITY_AI_KEY',
        'IDEOGRAM_API_KEY',

        // ── Cloud Storage (AWS S3 / Cloudflare R2 compatible) ────────────────
        'AWS_ACCESS_KEY_ID',
        'AWS_SECRET_ACCESS_KEY',
        'AWS_DEFAULT_REGION',
        'AWS_BUCKET',
        'AWS_URL',
        'AWS_ENDPOINT',
        'AWS_USE_PATH_STYLE_ENDPOINT',
        'FILESYSTEM_DISK',              // "local", "s3", or "r2" — controls active driver

        // ── App / Admin config ────────────────────────────────────────────────
        'APP_URL',
        'FRONTEND_URL',
    ];

    /** Config paths that need live runtime updates when env values change */
    private const CONFIG_MAP = [
        'AI_PROVIDER'    => 'services.ai.provider',
        'CLAUDE_API_KEY' => 'services.ai.claude_key',
        'OPENAI_API_KEY' => 'services.ai.openai_key',
        'GEMINI_API_KEY' => 'services.ai.gemini_key',
        'GROK_API_KEY'   => 'services.ai.grok_key',
        'GROQ_API_KEY'   => 'services.ai.groq_key',
        'CLAUDE_MODEL'       => 'services.ai.claude_model',
        'OPENAI_MODEL'       => 'services.ai.openai_model',
        'GEMINI_MODEL'       => 'services.ai.gemini_model',
        'GROK_MODEL'         => 'services.ai.grok_model',
        'GROQ_MODEL'         => 'services.ai.groq_model',
        'SERP_API_KEY'            => 'services.serp.key',
        'DATAFORSEO_LOGIN'        => 'services.dataforseo.login',
        'DATAFORSEO_PASSWORD'     => 'services.dataforseo.password',
        'PAGESPEED_API_KEY'       => 'services.pagespeed.key',
        // The path the readers use. It had pointed at the gsc_refresh_token
        // alias, which nothing reads, so a saved token only took effect once
        // config:cache happened to rebuild.
        'GSC_REFRESH_TOKEN'       => 'services.google.gsc_refresh',
        'FILESYSTEM_DISK'         => 'filesystems.default',
        'CREATIVE_STUDIO_ENABLED' => 'creative.enabled',
        'CREATIVE_DEFAULT_COMPANY' => 'creative.default_company',
        'CREATIVE_NODE_BINARY'    => 'creative.node_binary',
        'CREATIVE_RENDER_SCRIPT'  => 'creative.render_script',
        'CREATIVE_MONTHLY_BUDGET_USD' => 'creative.monthly_budget_usd',
        'META_GRAPH_URL' => 'services.meta.graph_url',
        'META_APP_ID' => 'services.meta.app_id',
        'META_APP_SECRET' => 'services.meta.app_secret',
        'CREATIVE_RENDER_TIMEOUT_SECONDS' => 'creative.render_timeout_seconds',
        'QUEUE_CONNECTION'        => 'queue.default',
        'FACEBOOK_PAGE_ACCESS_TOKEN' => 'services.facebook.page_token',
        'FACEBOOK_PAGE_ID' => 'services.facebook.page_id',
        'INSTAGRAM_ACCESS_TOKEN' => 'services.instagram.token',
        'INSTAGRAM_BUSINESS_ID' => 'services.instagram.business_id',
        'GOOGLE_PLACES_API_KEY' => 'services.google_places.key',
        'GOOGLE_PLACE_ID' => 'services.google_places.place_id',
        'WHATSAPP_TOKEN' => 'services.whatsapp.token',
        'WHATSAPP_PHONE_ID' => 'services.whatsapp.phone_id',
        'WHATSAPP_VERIFY_TOKEN' => 'services.whatsapp.verify_token',
        'WHATSAPP_APP_SECRET' => 'services.whatsapp.app_secret',
        'MAIL_IMAP_HOST' => 'mail.imap.host',
        'MAIL_IMAP_PORT' => 'mail.imap.port',
        'MAIL_IMAP_USERNAME' => 'mail.imap.username',
        'MAIL_IMAP_PASSWORD' => 'mail.imap.password',
        'MAIL_IMAP_ENCRYPTION' => 'mail.imap.encryption',
    ];

    /** GET /api/dashboard/settings/api-keys */
    public function getApiKeys(): JsonResponse
    {
        return response()->json([
            'keys' => $this->environmentManager->snapshot(self::ALLOWED_KEYS),
        ]);
    }

    /** PUT /api/dashboard/settings/api-keys — update one or many keys */
    public function updateApiKeys(Request $request): JsonResponse
    {
        $data = $request->validate([
            'keys' => 'required|array',
        ]);

        // Reject any key not in the allowlist
        $disallowed = array_diff(array_keys($data['keys']), self::ALLOWED_KEYS);
        if (!empty($disallowed)) {
            return response()->json([
                'message' => 'Some keys are not allowed: ' . implode(', ', $disallowed),
            ], 403);
        }

        // Filter out empty-string values — an empty string means "don't change this key"
        $toUpdate = array_filter($data['keys'], fn($v) => $v !== '' && $v !== null);

        if (empty($toUpdate)) {
            return response()->json(['message' => 'No changes to save.']);
        }

        $updated = $this->environmentManager->update(
            $toUpdate,
            self::ALLOWED_KEYS,
            self::CONFIG_MAP
        );

        return response()->json([
            'message' => 'Saved successfully. Changes are live.',
            'updated' => $updated,
        ]);
    }

    /**
     * DELETE /api/dashboard/settings/api-keys/{key} — revoke a single credential.
     *
     * This used to call update([$key => '']) and report success. update()
     * deliberately skips empty values — that is what lets the dashboard PUT a
     * masked value back without clobbering the real one — so the delete wrote
     * nothing. The endpoint answered "Key cleared" while the secret sat
     * untouched in .env, which meant a leaked credential could not be revoked
     * from the dashboard at all.
     *
     * clear() removes the key from every environment file, purges it from the
     * running process, and rebuilds the config cache the app serves from.
     */
    public function deleteApiKey(string $key): JsonResponse
    {
        $key = strtoupper(trim($key));

        if (!in_array($key, self::ALLOWED_KEYS, true)) {
            return response()->json(['message' => 'Key not in allowlist.'], 403);
        }

        $removed = $this->environmentManager->clear(
            $key,
            self::ALLOWED_KEYS,
            self::CONFIG_MAP,
        );

        // Report what actually happened. "Cleared" for a key that was never set
        // reads as a successful revocation of something that was still live.
        return response()->json([
            'message' => $removed
                ? "{$key} removed from every environment file and the config cache rebuilt."
                : "{$key} was not set — nothing to remove.",
            'removed' => $removed,
        ]);
    }

    /** GET /api/dashboard/settings/api-keys/list — list all allowed key names (no values) */
    public function listAllowedKeys(): JsonResponse
    {
        return response()->json(['allowed' => self::ALLOWED_KEYS]);
    }
}
