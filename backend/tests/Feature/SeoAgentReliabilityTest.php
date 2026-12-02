<?php

namespace Tests\Feature;

use App\Agents\BacklinkProspectorAgent;
use App\Agents\OnPageSeoFixAgent;
use App\Agents\SeoContentGapAgent;
use App\Agents\SeoManagerAgent;
use App\Agents\TechnicalSeoAgent;
use App\Agents\WeeklyAnalyticsAgent;
use App\Models\AgentTask;
use App\Models\Client;
use App\Models\Lead;
use App\Models\Page;
use App\Services\AiProviderService;
use App\Services\EventBus;
use App\Services\RenderedPageMetadataService;
use App\Services\SearchConsoleService;
use App\Services\TaskEngine;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Mockery;
use ReflectionMethod;
use Tests\TestCase;

class SeoAgentReliabilityTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Http::preventStrayRequests();
    }

    private function invoke(object $agent, string $method, mixed ...$args): mixed
    {
        return (new ReflectionMethod($agent, $method))->invoke($agent, ...$args);
    }

    public function test_manager_preserves_failed_totals_after_token_success(): void
    {
        $gsc = Mockery::mock(SearchConsoleService::class);
        $gsc->shouldReceive('status')->andReturn(SearchConsoleService::OK);
        $gsc->shouldReceive('totals')->once()->andReturnNull();
        $gsc->shouldReceive('lastError')->andReturn('HTTP 403');
        $this->app->instance(SearchConsoleService::class, $gsc);

        $kpis = $this->invoke(new SeoManagerAgent, 'kpis');
        $this->assertStringContainsString('HTTP 403', $kpis['search visibility']);
        $this->assertArrayNotHasKey('clicks (30d)', $kpis);
        $this->assertArrayNotHasKey('avg position', $kpis);
    }

    public function test_manager_retains_genuine_zeros_without_inventing_a_position(): void
    {
        $gsc = Mockery::mock(SearchConsoleService::class);
        $gsc->shouldReceive('status')->andReturn(SearchConsoleService::OK);
        $gsc->shouldReceive('totals')->andReturn(['clicks' => 0, 'impressions' => 0, 'position' => 0]);
        $this->app->instance(SearchConsoleService::class, $gsc);
        $kpis = $this->invoke(new SeoManagerAgent, 'kpis');
        $this->assertSame(0, $kpis['clicks (30d)']);
        $this->assertSame('unavailable (no impressions)', $kpis['avg position']);
    }

    public function test_weekly_report_labels_a_zero_baseline_without_percentage_growth(): void
    {
        Lead::create(['name' => 'First buyer', 'email' => 'first@example.com', 'status' => 'new']);
        Lead::create(['name' => 'Second buyer', 'email' => 'second@example.com', 'status' => 'new']);
        $agent = new WeeklyAnalyticsAgent;
        $stats = $this->invoke($agent, 'gatherStats');
        $this->assertNull($stats['leadChange']);
        $summary = $this->invoke($agent, 'generateInsight', $stats);
        $html = $this->invoke($agent, 'buildReport', $stats, $summary);
        $this->assertStringContainsString('2 leads received', $summary);
        $this->assertStringContainsString('previous period 0', $html);
        $this->assertStringNotContainsString('100%', strip_tags($html));
        $this->assertStringNotContainsString('cash flow remains healthy', $html);
    }

    public function test_weekly_report_preserves_valid_growth_and_unchanged_zero(): void
    {
        $agent = new WeeklyAnalyticsAgent;
        $this->assertSame('0% vs previous period 0', $this->invoke($agent, 'comparisonLabel', 0, '0'));
        $this->assertSame('+100% vs previous period 2', $this->invoke($agent, 'comparisonLabel', 100, '2'));
        $this->assertSame('-50% vs previous period 4', $this->invoke($agent, 'comparisonLabel', -50, '4'));
    }

    public function test_gap_scan_uses_rendered_og_metadata_instead_of_empty_cms_fields(): void
    {
        Page::create(['slug' => 'home', 'page_name' => 'Home', 'is_published' => true]);
        Http::fake(['https://techgeekstudio.com/' => Http::response(
            '<html><meta content="/og/home.png" property="og:image"></html>', 200, ['Content-Type' => 'text/html'],
        )]);
        $gaps = $this->invoke(new SeoContentGapAgent, 'findGaps');
        $this->assertArrayNotHasKey('no_og_image', $gaps);
        $this->assertArrayNotHasKey('og_verification_unavailable', $gaps);
    }

    public function test_missing_og_and_unavailable_html_have_different_findings(): void
    {
        Page::create(['slug' => 'contact', 'page_name' => 'Contact', 'is_published' => true]);
        Page::create(['slug' => 'about', 'page_name' => 'About', 'is_published' => true]);
        Http::fake([
            'https://techgeekstudio.com/contact/' => Http::response('<html><h1>Contact</h1></html>', 200, ['Content-Type' => 'text/html']),
            'https://techgeekstudio.com/about/' => Http::response('', 403),
        ]);
        $gaps = $this->invoke(new SeoContentGapAgent, 'findGaps');
        $this->assertSame('contact', $gaps['no_og_image'][0]['slug']);
        $this->assertSame('missing', $gaps['no_og_image'][0]['evidence']['status']);
        $this->assertSame('about', $gaps['og_verification_unavailable'][0]['slug']);
        $this->assertSame(403, $gaps['og_verification_unavailable'][0]['evidence']['http_status']);
    }

    public function test_rendered_verification_caches_checks_and_bounds_network_work(): void
    {
        Http::fake(['*' => Http::response('<html></html>', 200, ['Content-Type' => 'text/html'])]);
        $service = new RenderedPageMetadataService;
        $service->inspect('contact');
        $service->inspect('contact');
        for ($i = 0; $i < 12; $i++) {
            $service->inspect('page-' . $i);
        }
        Http::assertSentCount(10);
        $this->assertSame('unavailable', $service->inspect('../api/private')['status']);
    }

    public function test_rendered_request_failure_does_not_become_a_missing_image(): void
    {
        Http::fake(['*' => Http::failedConnection()]);
        $this->assertSame('unavailable', (new RenderedPageMetadataService)->inspect('contact')['status']);
    }

    public function test_rendered_verification_respects_agent_http_permissions(): void
    {
        config(['agents.permissions.seo_content_gap' => ['db.read']]);
        Page::create(['slug' => 'contact', 'page_name' => 'Contact', 'is_published' => true]);
        $gaps = $this->invoke(new SeoContentGapAgent, 'findGaps');
        $this->assertSame('unavailable', $gaps['og_verification_unavailable'][0]['evidence']['status']);
        Http::assertNothingSent();
    }

    public function test_technical_task_preserves_partial_findings_on_timeout(): void
    {
        Http::fake([
            'https://techgeekstudio.com/contact/' => Http::response('<html><title>Contact our team</title><h1>Contact</h1></html>', 200, ['Content-Type' => 'text/html']),
            'https://techgeekstudio.com/about/' => Http::failedConnection('Operation timed out'),
        ]);
        $task = new AgentTask(['inputs' => ['urls' => ['https://techgeekstudio.com/contact/', 'https://techgeekstudio.com/about/']]]);
        $result = $this->invoke(new TechnicalSeoAgent, 'runTask', $task);
        $this->assertFalse($result->success);
        $this->assertSame('partial', $result->metrics['verification_status']);
        $this->assertNotEmpty($result->metrics['new_alerts']);
        $this->assertCount(1, $result->metrics['unavailable'], json_encode(\App\Models\AgentLog::pluck('message')->all()));
    }

    public function test_technical_task_rejects_external_and_private_targets_before_fetching(): void
    {
        $task = new AgentTask(['inputs' => ['urls' => ['http://127.0.0.1/', 'https://other.example/', 'https://techgeekstudio.com/api/private']]]);
        $result = $this->invoke(new TechnicalSeoAgent, 'runTask', $task);
        $this->assertFalse($result->success);
        Http::assertNothingSent();
    }

    public function test_technical_task_reports_auth_and_rate_limits_as_unavailable(): void
    {
        Http::fake(['*' => Http::response('', 429)]);
        $result = $this->invoke(new TechnicalSeoAgent, 'runTask', new AgentTask(['inputs' => ['url' => '/contact/']]));
        $this->assertFalse($result->success);
        $this->assertSame(429, $result->metrics['unavailable'][0]['http_status']);
    }

    public function test_on_page_provider_failure_cannot_report_healthy_content(): void
    {
        Page::create(['slug' => 'contact', 'page_name' => 'Contact', 'is_published' => true]);
        $ai = Mockery::mock(AiProviderService::class);
        $ai->shouldReceive('generate')->andThrow(new \RuntimeException('provider unavailable'));
        $this->app->instance(AiProviderService::class, $ai);
        $result = $this->invoke(new OnPageSeoFixAgent, 'run');
        $this->assertFalse($result->success);
        $this->assertSame(2, $result->metrics['errors']);
        $this->assertSame(1, $result->metrics['scanned']);
    }

    public function test_off_page_failed_search_read_is_explicit_in_run_coverage(): void
    {
        config(['services.bing.key' => '', 'services.serper.key' => '']);
        $gsc = Mockery::mock(SearchConsoleService::class);
        $gsc->shouldReceive('status')->andReturn(SearchConsoleService::OK);
        $gsc->shouldReceive('searchAnalytics')->andReturnNull();
        $this->app->instance(SearchConsoleService::class, $gsc);
        $result = $this->invoke(new BacklinkProspectorAgent, 'run');
        $this->assertSame('partial', $result->metrics['verification_status']);
        $this->assertArrayHasKey('link_target_prioritisation', $result->metrics['unavailable']);
        Http::assertNothingSent();
    }

    public function test_invalid_on_page_output_is_rejected_without_changing_the_page(): void
    {
        $page = Page::create(['slug' => 'contact', 'page_name' => 'Contact', 'is_published' => true]);
        $ai = Mockery::mock(AiProviderService::class);
        $ai->shouldReceive('generate')->andReturn('bad');
        $this->app->instance(AiProviderService::class, $ai);
        $result = $this->invoke(new OnPageSeoFixAgent, 'run');
        $this->assertFalse($result->success);
        $this->assertSame(2, $result->metrics['errors']);
        $this->assertNull($page->fresh()->seo_title);
        $this->assertNull($page->fresh()->seo_description);
    }

    public function test_off_page_valid_empty_search_data_remains_distinct_from_failure(): void
    {
        config(['services.bing.key' => '', 'services.serper.key' => '']);
        $gsc = Mockery::mock(SearchConsoleService::class);
        $gsc->shouldReceive('status')->andReturn(SearchConsoleService::OK);
        $gsc->shouldReceive('searchAnalytics')->andReturn([]);
        $this->app->instance(SearchConsoleService::class, $gsc);
        $result = $this->invoke(new BacklinkProspectorAgent, 'run');
        $this->assertArrayNotHasKey('link_target_prioritisation', $result->metrics['unavailable']);
    }

    public function test_missing_and_cross_client_dependencies_cannot_unblock_a_task(): void
    {
        $a = Client::create(['name' => 'Client A', 'email' => 'a@example.com', 'password' => 'unused-test-password']);
        $b = Client::create(['name' => 'Client B', 'email' => 'b@example.com', 'password' => 'unused-test-password']);
        $dependency = AgentTask::create(['department' => 'seo', 'objective' => 'Read evidence', 'client_id' => $a->id, 'status' => AgentTask::COMPLETED]);
        $task = AgentTask::create(['department' => 'seo', 'objective' => 'Use evidence', 'client_id' => $b->id, 'dependencies' => [$dependency->task_uid]]);
        $this->assertFalse($task->dependenciesSatisfied());
        $task->update(['client_id' => $a->id]);
        $this->assertTrue($task->dependenciesSatisfied());
        $dependency->delete();
        $this->assertFalse($task->dependenciesSatisfied());
    }

    public function test_repeated_events_coalesce_only_within_the_same_client(): void
    {
        config(['agents.event_routes.SEO_RECHECK' => [['department' => 'seo', 'agent' => 'technical_seo', 'coalesce' => true, 'objective' => 'Audit changes']]]);
        foreach (['a', 'b'] as $name) {
            $client = Client::create(['name' => $name, 'email' => $name . '@example.com', 'password' => 'unused-test-password']);
            EventBus::emit('SEO_RECHECK', ['url' => '/contact/'], $client->id);
            EventBus::emit('SEO_RECHECK', ['url' => '/about/'], $client->id);
        }
        (new EventBus)->dispatchPending();
        (new EventBus)->dispatchPending();
        $this->assertSame(2, AgentTask::where('objective', 'Audit changes')->count());
    }

    public function test_unapproved_and_claimed_tasks_cannot_be_claimed_again(): void
    {
        AgentTask::create(['department' => 'seo', 'assigned_agent' => 'technical_seo', 'objective' => 'Approval required', 'approval_required' => true]);
        $task = AgentTask::create(['department' => 'seo', 'assigned_agent' => 'technical_seo', 'objective' => 'Read-only audit', 'approval_required' => false]);
        $engine = new TaskEngine;
        $this->assertSame($task->id, $engine->claim('technical_seo')->id);
        $this->assertNull($engine->claim('technical_seo'));
        $this->assertSame(AgentTask::RUNNING, $task->fresh()->status);
    }

    public function test_off_page_checks_reuse_the_auditor_and_preserve_unavailable_results(): void
    {
        $audit = Mockery::mock(\App\Services\WebsiteAuditService::class);
        $audit->shouldReceive('fetch')->with('https://publisher.example/article')->once()
            ->andReturn(['status' => 200, 'body' => '<html>Known link</html>']);
        $audit->shouldReceive('fetch')->with('http://127.0.0.1/')->once()
            ->andThrow(new \App\Services\Audit\SsrfException('private address'));
        $this->app->instance(\App\Services\WebsiteAuditService::class, $audit);
        $agent = new BacklinkProspectorAgent;
        $this->assertSame('<html>Known link</html>', $this->invoke($agent, 'fetch', 'https://publisher.example/article'));
        $this->assertNull($this->invoke($agent, 'fetch', 'http://127.0.0.1/'));
        Http::assertNothingSent();
    }

    public function test_a_technical_404_creates_a_valid_pending_fix(): void
    {
        Http::fake(['*' => Http::response('Not found', 404)]);
        $result = $this->invoke(new TechnicalSeoAgent, 'runTask', new AgentTask(['inputs' => ['url' => '/retired/']]));
        $this->assertTrue($result->success);
        $this->assertDatabaseHas('seo_fixes', ['resource_type' => 'technical', 'fix_type' => 'redirect', 'status' => 'pending']);
    }

    public function test_technical_agent_does_not_carry_failure_state_to_the_next_task(): void
    {
        Http::fake(['*' => Http::sequence()->push('', 403)->push(
            '<html><title>A public page title</title><h1>Public</h1><link rel="canonical" href="https://techgeekstudio.com/contact/"/><meta property="og:image" content="/og/contact.png"/></html>',
            200, ['Content-Type' => 'text/html'],
        )]);
        $agent = new TechnicalSeoAgent;
        $task = new AgentTask(['inputs' => ['url' => '/contact/']]);
        $this->assertFalse($this->invoke($agent, 'runTask', $task)->success);
        $this->assertTrue($this->invoke($agent, 'runTask', $task)->success);
    }

    public function test_execute_records_mixed_task_results_without_a_false_healthy_sweep(): void
    {
        \App\Models\AgentRun::updateOrCreate(['agent_key' => 'technical_seo'], [
            'name' => 'Technical SEO', 'enabled' => true, 'schedule' => 'daily', 'last_run_at' => now(),
        ]);
        $failed = AgentTask::create(['department' => 'seo', 'assigned_agent' => 'technical_seo', 'objective' => 'Read contact', 'inputs' => ['url' => '/contact/'], 'max_retries' => 3]);
        $good = AgentTask::create(['department' => 'seo', 'assigned_agent' => 'technical_seo', 'objective' => 'Read about', 'inputs' => ['url' => '/about/']]);
        Http::fake([
            'https://techgeekstudio.com/contact/' => Http::response('', 403),
            'https://techgeekstudio.com/about/' => Http::response('<html><title>A public about page</title><h1>About</h1><link rel="canonical" href="https://techgeekstudio.com/about/"/><meta property="og:image" content="/og/home.png"/></html>', 200, ['Content-Type' => 'text/html']),
        ]);
        $result = (new TechnicalSeoAgent)->execute();
        $this->assertFalse($result->success);
        $this->assertSame(1, $result->metrics['tasks_failed']);
        $this->assertSame(1, $result->metrics['tasks_completed']);
        $this->assertSame(AgentTask::RETRYING, $failed->fresh()->status);
        $this->assertSame('partial', $failed->fresh()->evidence['verification_status']);
        $this->assertSame(AgentTask::COMPLETED, $good->fresh()->status);
        $this->assertSame('failed', \App\Models\AgentRun::where('agent_key', 'technical_seo')->value('last_status'));
        Http::assertSentCount(2);
    }
}
