<?php

return [

    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => [
        'https://techgeekstudio.com',
        'https://www.techgeekstudio.com',
        'https://techgeekstudio.in',
        'https://www.techgeekstudio.in',
        'http://localhost:3001',    // local dev
        'http://localhost:3000',    // local dev
        'http://127.0.0.1:3001',   // local dev (127.0.0.1 variant)
        'http://127.0.0.1:3000',   // local dev (127.0.0.1 variant)
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true,

];