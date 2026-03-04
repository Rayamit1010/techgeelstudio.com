<?php

return [

    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => [
        'https://techgeekstudio.com',
        'https://www.techgeekstudio.com',
        'http://localhost:3001',   // local dev
        'http://localhost:3000',   // local dev
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true,

];