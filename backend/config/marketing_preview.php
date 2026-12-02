<?php

return [
    'enabled' => (bool) env('MARKETING_PREVIEW_ENABLED', false),
    'python' => env('MARKETING_PREVIEW_PYTHON', 'python3'),
];
