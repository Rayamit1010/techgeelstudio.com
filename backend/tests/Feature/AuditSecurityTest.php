<?php

namespace Tests\Feature;

use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * Locks in the AI-audit tool's SSRF protection: the public /api/audit endpoint
 * fetches a user-supplied URL server-side, so it must reject anything that isn't
 * http(s) on a standard port resolving to a PUBLIC address. These URLs are all
 * rejected BEFORE any network call, so the test needs no network.
 */
class AuditSecurityTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        // We're testing SSRF/validation, not the rate limiter — disable throttling
        // so the several blocked-URL cases don't trip throttle:6,1 (429 vs 422).
        $this->withoutMiddleware(\Illuminate\Routing\Middleware\ThrottleRequests::class);
    }

    public static function blockedUrls(): array
    {
        return [
            'loopback ip'    => ['http://127.0.0.1/'],
            'private 10/8'   => ['http://10.0.0.5/'],
            'private 192'    => ['http://192.168.1.1/'],
            'link-local/meta'=> ['http://169.254.169.254/latest/meta-data/'],
            'localhost'      => ['http://localhost/'],
            'non-http scheme'=> ['ftp://example.com/'],
            'non-standard port' => ['http://example.com:22/'],
        ];
    }

    #[DataProvider('blockedUrls')]
    public function test_ssrf_and_invalid_urls_are_rejected(string $url): void
    {
        $this->postJson('/api/audit', ['url' => $url])->assertStatus(422);
    }

    public function test_missing_url_is_a_validation_error(): void
    {
        $this->postJson('/api/audit', [])->assertStatus(422);
    }
}
