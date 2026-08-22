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
