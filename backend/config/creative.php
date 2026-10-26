<?php
return [
    'enabled' => (bool) env('CREATIVE_STUDIO_ENABLED', false),
    'node_binary' => env('CREATIVE_NODE_BINARY', 'node'),
    'render_script' => env('CREATIVE_RENDER_SCRIPT'),
    'monthly_budget_usd' => (float) env('CREATIVE_MONTHLY_BUDGET_USD', 0),
    'render_timeout_seconds' => (int) env('CREATIVE_RENDER_TIMEOUT_SECONDS', 420),
];
