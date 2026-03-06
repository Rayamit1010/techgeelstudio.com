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
    // AI PROVIDER — Switch between Claude & OpenAI
    // Change AI_PROVIDER in .env: "claude" or "openai"
    // =============================================
    'ai' => [
        'provider'      => env('AI_PROVIDER', 'claude'),   // "claude" or "openai"
        'claude_key'    => env('CLAUDE_API_KEY'),
        'claude_model'  => env('CLAUDE_MODEL', 'claude-sonnet-4-6'),
        'openai_key'    => env('OPENAI_API_KEY'),
        'openai_model'  => env('OPENAI_MODEL', 'gpt-4o'),
    ],

    'admin' => [
        'email' => env('ADMIN_EMAIL', 'admin@techgeekstudio.com'),
    ],

    // =============================================
    // IMAGE GENERATION — For blog featured images
    // Priority: DALL-E 3 → Unsplash → Pexels
    // =============================================
    'images' => [
        'unsplash_key' => env('UNSPLASH_ACCESS_KEY'),   // Free: unsplash.com/developers
        'pexels_key'   => env('PEXELS_API_KEY'),         // Free: pexels.com/api
    ],

    'pagespeed' => [
        'key' => env('PAGESPEED_API_KEY'),
    ],

    'dataforseo' => [
        'login'    => env('DATAFORSEO_LOGIN'),
        'password' => env('DATAFORSEO_PASSWORD'),
    ],

    'serp' => [
        'key' => env('SERP_API_KEY'),
    ],

    'google' => [
        'client_id'     => env('GOOGLE_CLIENT_ID'),
        'client_secret' => env('GOOGLE_CLIENT_SECRET'),
        'gsc_refresh'   => env('GSC_REFRESH_TOKEN'),
    ],

    'frontend' => [
        'url'              => env('FRONTEND_URL', 'http://localhost:3000'),
        'revalidate_secret' => env('ISR_REVALIDATE_SECRET'),
    ],

];
