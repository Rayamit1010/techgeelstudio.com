<?php

namespace Tests\Feature;

use App\Agents\TechnicalSeoAgent;
use App\Models\AgentRun;
use App\Models\SeoAlert;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SeoAlertReconciliationTest extends TestCase
{
    use RefreshDatabase;

    private function alert(string $type, string $url, string $severity = 'critical'): SeoAlert
    {
        return SeoAlert::create(['type' => $type, 'severity' => $severity, 'page_url' => $url,
            'message' => 'Historical finding', 'data' => [], 'resolved' => false]);
    }

    private function runAudit(): void
    {
        AgentRun::create(['agent_key' => 'technical_seo', 'name' => 'Technical SEO', 'enabled' => true,
            'schedule' => 'daily', 'config' => ['crawl_static' => false, 'crawl_blogs' => false,
                'check_duplicate_titles' => false, 'check_core_web_vitals' => false, 'check_sitemap' => false]]);
        $result = (new TechnicalSeoAgent())->execute(true);
        $this->assertTrue($result->success, $result->summary);
    }

    public function test_retired_urls_are_rechecked_and_proven_healthy_findings_are_resolved(): void
    {
        $url = 'https://techgeekstudio.com/blog/retired-page/';
        $server = $this->alert('server_error', $url);
        $title = $this->alert('missing_title_tag', $url);
        Http::fake(['*' => Http::response('<html><title>A healthy replacement page</title><h1>Replacement</h1><link rel="canonical" href="https://techgeekstudio.com/services/seo/"/><meta property="og:image" content="/og/seo.png"/></html>', 200, ['Content-Type' => 'text/html'])]);
        $this->runAudit();
        Http::assertSent(fn ($request) => $request->url() === $url);
        $this->assertTrue((bool) $server->fresh()->resolved);
        $this->assertTrue((bool) $title->fresh()->resolved);
    }

    public function test_an_actual_failure_is_not_cleared_and_repeated_crawls_do_not_duplicate_it(): void
    {
        $url = 'https://techgeekstudio.com/blog/still-broken/';
        $alert = $this->alert('server_error', $url);
        $alert->forceFill(['created_at' => now()->subMonth()])->save();
        Http::fake(['*' => Http::response('Server error', 500)]);
        $this->runAudit();
        $this->assertFalse((bool) $alert->fresh()->resolved);
        $this->assertSame(1, SeoAlert::where('type', 'server_error')->where('page_url', $url)->count());
    }

    public function test_a_slow_page_that_improved_is_downgraded_and_alias_duplicates_fold(): void
    {
        $url = 'https://techgeekstudio.com/blog/slow-page';
        $old = $this->alert('slow_page', $url);
        $duplicate = $this->alert('slow_page', $url . '/');
        $method = new \ReflectionMethod(TechnicalSeoAgent::class, 'createAlert');
        $method->invoke(new TechnicalSeoAgent(), 'slow_page', 'medium', $url . '/', 'Now 3500ms', ['response_ms' => 3500]);
        $this->assertSame('medium', $old->fresh()->severity);
        $this->assertFalse((bool) $old->fresh()->resolved);
        $this->assertTrue((bool) $duplicate->fresh()->resolved);
    }

    public function test_historical_alerts_cannot_make_the_monitor_fetch_an_external_or_private_route(): void
    {
        $external = $this->alert('server_error', 'https://other.example.com/private');
        $private = $this->alert('server_error', 'https://techgeekstudio.com/api/dashboard/leads');
        Http::fake(['*' => Http::response('<urlset><url></url></urlset>', 200)]);
        $this->runAudit();
        Http::assertNotSent(fn ($request) => str_contains($request->url(), 'other.example.com')
            || str_contains($request->url(), '/api/dashboard/'));
        $this->assertFalse((bool) $external->fresh()->resolved);
        $this->assertFalse((bool) $private->fresh()->resolved);
    }
}
