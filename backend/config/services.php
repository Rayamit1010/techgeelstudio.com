<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    // Google Places — powers the live Google reviews block on the site.
    // key: Google Cloud key with "Places API" enabled (server-side only).
    // place_id: the Google Business Profile's Place ID.
    'google_places' => [
        'key'      => env('GOOGLE_PLACES_API_KEY'),
        'place_id' => env('GOOGLE_PLACE_ID'),
    ],

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    // =============================================
    // AI PROVIDER — Default: Groq, auto-falls back
    // Failover: the provider named by AI_PROVIDER is tried first, then every
    // other provider below that has a key set (see AiProviderService::chain()).
    // This comment used to claim a fallback order that the code never implemented.
    // =============================================
    'ai' => [
        'provider'           => env('AI_PROVIDER', 'groq'),     // "groq", "claude", "openai", "gemini", "grok", "openrouter"
        'litellm_key'        => env('LITELLM_API_KEY'),
        'litellm_base_url'   => env('LITELLM_BASE_URL', 'http://127.0.0.1:4000/v1'),
        'litellm_model'      => env('LITELLM_MODEL', 'techgeek-reasoning'),
        'groq_key'           => env('GROQ_API_KEY'),             // Groq (fast Llama inference) — groq.com
        // llama-3.3-70b-versatile was decommissioned by Groq — the API answers
        // "model does not exist or you do not have access to it", which reads
        // like a permissions problem and is not. Verified against the live
        // /v1/models list for this key: the llama models are gone entirely.
        'groq_model'         => env('GROQ_MODEL', 'openai/gpt-oss-120b'),
        'groq_small_model'   => env('GROQ_SMALL_MODEL', 'openai/gpt-oss-20b'),
        'claude_key'         => env('CLAUDE_API_KEY'),
        'claude_model'       => env('CLAUDE_MODEL', 'claude-sonnet-4-6'),
        'openai_key'         => env('OPENAI_API_KEY'),
        'openai_model'       => env('OPENAI_MODEL', 'gpt-4o'),
        'gemini_key'         => env('GEMINI_API_KEY'),
        'gemini_model'       => env('GEMINI_MODEL', 'gemini-2.0-flash'),
        'grok_key'           => env('GROK_API_KEY'),             // xAI Grok — x.ai
        'grok_model'         => env('GROK_MODEL', 'grok-3'),
        'openrouter_key'     => env('OPENROUTER_API_KEY'),       // OpenRouter — openrouter.ai
        'openrouter_model'   => env('OPENROUTER_MODEL', 'openai/gpt-4o'),
    ],

    'admin' => [
        'email'    => env('ADMIN_EMAIL', 'hello@techgeekstudio.com'),
        // Accept either name: the config only ever read LEAD_CC_EMAIL while the
        // .env defined ADMIN_CC_EMAIL, so the CC silently never applied.
        'cc_email' => env('LEAD_CC_EMAIL', env('ADMIN_CC_EMAIL')),
    ],

    // =============================================
    // IMAGE GENERATION — For blog featured images
    // Priority: DALL-E 3 → Unsplash → Pexels
    // =============================================
    'images' => [
        'unsplash_key' => env('UNSPLASH_ACCESS_KEY'),   // Free: unsplash.com/developers
        'pexels_key'   => env('PEXELS_API_KEY'),         // Free: pexels.com/api
    ],

    /*
    | WhatsApp Business (Meta Cloud API)
    |
    | These MUST be read through config(), not env(). Production runs
    | `php artisan config:cache`, after which env() returns null outside config
    | files — WhatsappService read its token with env() and was silently
    | unauthenticated in production while the credentials sat correctly in
    | .env.production.
    */
    'whatsapp' => [
        'token'        => env('WHATSAPP_TOKEN'),
        'phone_id'     => env('WHATSAPP_PHONE_ID'),
        'verify_token' => env('WHATSAPP_VERIFY_TOKEN'),
        'app_secret'   => env('WHATSAPP_APP_SECRET'),
        'alert_number' => env('WHATSAPP_ALERT_NUMBER'),
    ],

    'jina' => [
        'key' => env('JINA_API_KEY'),
    ],

    'pagespeed' => [
        'key' => env('PAGESPEED_API_KEY'),
    ],

    // Serper — Google SERP results. The discovery surface for off-page SEO:
    // backlink_prospector can qualify and verify prospects on its own, but it
    // cannot FIND them without a search index. 2,500 queries/month free.
    // Must be read via config('services.serper.key'), never env() — env()
    // returns null once the config cache is built, which is how this looked
    // like an unset key on the first attempt despite being present in both
    // env files.
    // Bing Webmaster Tools — the only free source for this site's own inbound
    // links. Google's Search Console exposes its Links report in the UI only,
    // never through the API, so without this the site's actual backlink
    // profile is unreadable programmatically.
    //
    // Bing's index is not Google's; treat it as a strong proxy, not a mirror.
    'bing' => [
        'key'      => env('BING_WEBMASTER_API_KEY'),
        'endpoint' => env('BING_WEBMASTER_ENDPOINT', 'https://ssl.bing.com/webmaster/api.svc/json'),
        // Bing wants the site exactly as verified there, including scheme.
        'site'     => env('BING_WEBMASTER_SITE', 'https://techgeekstudio.com'),
    ],

    'serper' => [
        'key'      => env('SERPER_API_KEY'),
        'endpoint' => env('SERPER_ENDPOINT', 'https://google.serper.dev/search'),
        // India-first business; SERPs are location-sensitive and a US-default
        // result set would misrepresent who actually competes here.
        'gl'       => env('SERPER_COUNTRY', 'in'),
        'hl'       => env('SERPER_LANG', 'en'),
    ],

    'dataforseo' => [
        'login'    => env('DATAFORSEO_LOGIN'),
        'password' => env('DATAFORSEO_PASSWORD'),
    ],

    'serp' => [
        'key' => env('SERP_API_KEY'),
    ],

    'google' => [
        'client_id'          => env('GOOGLE_CLIENT_ID'),
        'client_secret'      => env('GOOGLE_CLIENT_SECRET'),
        'gsc_refresh'        => env('GSC_REFRESH_TOKEN'),
        'gsc_site'           => env('GOOGLE_SEARCH_CONSOLE_SITE'),
        'gsc_refresh_token'  => env('GSC_REFRESH_TOKEN'), // alias used by config map
        'ga4_refresh_token'  => env('GA4_REFRESH_TOKEN'),
    ],

    'frontend' => [
        'url'              => env('FRONTEND_URL', 'http://localhost:3001'),
        'revalidate_secret' => env('ISR_REVALIDATE_SECRET'),
    ],

    // =============================================
    // CAPTCHA — Cloudflare Turnstile (free)
    // =============================================
    'turnstile' => [
        'secret' => env('TURNSTILE_SECRET_KEY'),
    ],

    // =============================================
    // GOOGLE ANALYTICS
    // =============================================
    // =============================================
    // GOOGLE ANALYTICS
    // ga_id      — Measurement ID (G-XXXXXXX) used in the tracking script
    // stream_id  — Web data stream ID (from GA4 Data Streams settings)
    // property_id — Numeric GA4 property ID (optional; auto-discovered if blank)
    //               Find it: GA4 Admin → Property Settings → Property ID
    // =============================================
    'analytics' => [
        'ga_id'       => env('GOOGLE_ANALYTICS_ID'),
        'stream_id'   => env('GOOGLE_ANALYTICS_STREAM_ID'),
        'property_id' => env('GOOGLE_ANALYTICS_PROPERTY_ID', ''),
    ],

    // =============================================
    // PAYMENTS — one-time. Razorpay for INR, Stripe for international.
    // Keys are managed from the dashboard API-keys settings.
    // =============================================
    'razorpay' => [
        'key_id'         => env('RAZORPAY_KEY_ID'),
        'key_secret'     => env('RAZORPAY_KEY_SECRET'),
        'webhook_secret' => env('RAZORPAY_WEBHOOK_SECRET'),
    ],

    'stripe' => [
        'secret'         => env('STRIPE_SECRET_KEY'),
        'webhook_secret' => env('STRIPE_WEBHOOK_SECRET'),
    ],

    // =============================================
    // META — Conversions API (server-side events). pixel_id matches the
    // browser NEXT_PUBLIC_META_PIXEL_ID; capi_token from Events Manager.
    // =============================================
    'meta' => [
        'pixel_id'   => env('META_PIXEL_ID'),
        'capi_token' => env('META_CAPI_TOKEN'),
        'graph_url'  => env('META_GRAPH_URL', 'https://graph.facebook.com/v21.0'),
        'app_id'     => env('META_APP_ID'),
        'app_secret' => env('META_APP_SECRET'),
    ],

    /*
    | Social publishing. The dashboard's API-keys screen already collects these
    | names; without this block a pasted token was stored and never resolved by
    | anything, so the save appeared to work and publishing stayed dead.
    */
    'facebook' => [
        'page_token' => env('FACEBOOK_PAGE_ACCESS_TOKEN'),
        'page_id'    => env('FACEBOOK_PAGE_ID'),
    ],

    'instagram' => [
        'token'       => env('INSTAGRAM_ACCESS_TOKEN'),
        'business_id' => env('INSTAGRAM_BUSINESS_ID'),
    ],

    'linkedin' => [
        'token'  => env('LINKEDIN_ACCESS_TOKEN'),
        'org_id' => env('LINKEDIN_ORG_ID'),
    ],

    'gmb' => [
        'location_id' => env('GMB_LOCATION_ID'),
    ],

    // =============================================
    // INDEXNOW — instant "I just published" notification to Bing, Yandex,
    // Naver and Seznam (one submission is shared between them). Free and
    // self-serve: no account or OAuth, the only requirement is that the key
    // is also readable at https://<host>/<key>.txt — that file lives in
    // frontend/public/ so it ships with the static export.
    // NOTE: Google has no equivalent ping (its sitemap ping was retired in
    // 2023); Google discovery relies on the sitemap + Search Console.
    // =============================================
    'indexnow' => [
        'key' => env('INDEXNOW_KEY'),
    ],

    // Aggregated lead KPIs as CSV for Looker Studio (/api/reports/kpi.csv).
    // Unset = endpoint returns 404.
    'kpi_export' => [
        'token' => env('KPI_EXPORT_TOKEN'),
    ],

];
