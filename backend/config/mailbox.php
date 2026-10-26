<?php

return [
    // Provider-controlled endpoints, never arbitrary hosts supplied by the browser.
    // This first adapter supports Hostinger Email, not Titan/Microsoft/Google OAuth.
    'imap_host' => 'imap.hostinger.com',
    'smtp_host' => 'smtp.hostinger.com',
    'timeout' => 15,
    'max_body_bytes' => 2 * 1024 * 1024,
    'max_attachment_bytes' => 10 * 1024 * 1024,
];
