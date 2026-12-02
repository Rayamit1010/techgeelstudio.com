<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Model pricing — USD per 1,000,000 tokens
    |--------------------------------------------------------------------------
    |
    | ESTIMATES, not a billing source of truth. Vendors change prices and this
    | table will drift; treat the totals as "roughly what we are spending", not
    | as an invoice. A model missing from this table is still recorded, with
    | cost_known = false, so reports can say how much they could not price
    | rather than silently reporting a low number.
    |
    | Keys are matched by prefix, longest first, so "anthropic/claude-haiku-4.5"
    | matches before a bare "claude".
    |
    */
    'pricing' => [
        'anthropic/claude-haiku-4.5' => ['in' => 1.00, 'out' => 5.00],
        'anthropic/claude-sonnet'    => ['in' => 3.00, 'out' => 15.00],
        'claude-haiku'               => ['in' => 1.00, 'out' => 5.00],
        'claude-sonnet'              => ['in' => 3.00, 'out' => 15.00],
        'claude-opus'                => ['in' => 15.00, 'out' => 75.00],
        'gpt-4o-mini'                => ['in' => 0.15, 'out' => 0.60],
        'gpt-4o'                     => ['in' => 2.50, 'out' => 10.00],
        'gemini-2.0-flash'           => ['in' => 0.10, 'out' => 0.40],
        'gemini-1.5-flash'           => ['in' => 0.075, 'out' => 0.30],
        'gemini'                     => ['in' => 0.10, 'out' => 0.40],
        'openai/gpt-oss-120b'        => ['in' => 0.15, 'out' => 0.75],
        'openai/gpt-oss-20b'         => ['in' => 0.10, 'out' => 0.50],
        'qwen/qwen3.6-27b'           => ['in' => 0.15, 'out' => 0.60],
        'gemini-flash-latest'        => ['in' => 0.10, 'out' => 0.40],
        'llama-3.3-70b'              => ['in' => 0.59, 'out' => 0.79],
        'grok-3'                     => ['in' => 3.00, 'out' => 15.00],
    ],

    /*
    |--------------------------------------------------------------------------
    | Budget ceilings
    |--------------------------------------------------------------------------
    |
    | When a ceiling is reached, AI calls are refused until the window rolls
    | over. This is a brake, not a budget forecast: it exists so a runaway loop
    | or a mispriced model cannot quietly run up a bill overnight.
    |
    | Set either to 0 to disable that ceiling.
    |
    */
    'budget' => [
        'daily_usd'   => (float) env('AI_BUDGET_DAILY_USD', 5.00),
        'monthly_usd' => (float) env('AI_BUDGET_MONTHLY_USD', 50.00),

        // Warn by email once the window passes this fraction of its ceiling,
        // so the first signal is a warning rather than agents failing.
        'warn_at' => 0.8,

        // Per-agent daily ceilings, so one looping agent cannot spend the
        // fleet's allowance. Override per agent with agent_runs.cost_limit_usd
        // or an "ai_daily_calls" key in its config. 0 disables.
        'per_agent_daily_calls' => (int) env('AI_BUDGET_AGENT_DAILY_CALLS', 200),
        'per_agent_daily_usd'   => (float) env('AI_BUDGET_AGENT_DAILY_USD', 0.50),
    ],

    /*
    |--------------------------------------------------------------------------
    | Groq per-minute token bucket
    |--------------------------------------------------------------------------
    |
    | Free tier is 8,000 tokens per minute per model. Raise if the plan changes.
    |
    */
    'groq_tpm' => (int) env('GROQ_TPM', 8000),

    /*
    |--------------------------------------------------------------------------
    | Model tier per caller
    |--------------------------------------------------------------------------
    |
    | "small" uses the cheaper model (GROQ_SMALL_MODEL), which also has its own
    | rate-limit bucket, leaving the large model's bucket to the work that needs
    | it. The rule: small for internal reports, classification and short
    | machine-checked fields (alt text, meta titles); standard for prose a
    | person reads - articles, emails, social posts, the chatbot.
    |
    | Keys are agent keys, or the snake_case class name for non-agent callers.
    |
    */
    'tiers' => [
        'image_seo'          => 'small',
        'on_page_seo_fix'    => 'small',
        'blog_quality'       => 'small',
        'support_classifier' => 'small',
        'anomaly_detector'   => 'small',
        'invoice_intel'      => 'small',
        'weekly_analytics'   => 'small',
        'seo_content_gap'    => 'small',
        'client_report'      => 'small',
        'audit_controller'   => 'small',
    ],

    /*
    |--------------------------------------------------------------------------
    | Reply cache, in seconds, per caller
    |--------------------------------------------------------------------------
    |
    | An identical prompt returns the stored reply instead of a new call. Only
    | for callers whose prompts genuinely repeat and where the same answer is
    | the right answer - never for writing that should vary (social posts,
    | emails, articles), and not for one-shot fixers, whose prompts rarely
    | repeat and whose rejected output would stick.
    |
    */
    'cache_ttl' => [
        'invoice_intel'      => 86400,
        'weekly_analytics'   => 86400,
        'seo_content_gap'    => 86400,
        'anomaly_detector'   => 6 * 3600,
        'competitor_intel'   => 6 * 86400,
        'knowledge_base'     => 7 * 86400,
        'lead_qualifier'     => 7 * 86400,
        'support_classifier' => 7 * 86400,
        'audit_controller'   => 86400,
    ],

    /*
    |--------------------------------------------------------------------------
    | Emergency stop
    |--------------------------------------------------------------------------
    |
    | Set AGENTS_ENABLED=false in .env.production to halt the entire fleet
    | without touching the cron or editing 21 database rows. Checked on every
    | agent execution.
    |
    */
    'agents_enabled' => filter_var(env('AGENTS_ENABLED', true), FILTER_VALIDATE_BOOLEAN),

];
