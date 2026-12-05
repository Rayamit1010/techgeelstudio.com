<?php

namespace Tests\Feature;

use App\Support\ScheduledAgentHeartbeat;
use App\Http\Controllers\Api\ScheduledAgentHealthController;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Tests\TestCase;

class ScheduledAgentHeartbeatTest extends TestCase
{
    private const URL = '/api/health/scheduled-agents';

    public function test_missing_and_stale_are_not_reported_as_healthy(): void
    {
        $this->getJson(self::URL)->assertServiceUnavailable()
            ->assertExactJson(['signal' => 'scheduled_agent_pass', 'status' => 'missing']);
        ScheduledAgentHeartbeat::record(true);
        $this->travel(20)->minutes();
        $this->getJson(self::URL)->assertOk()->assertJsonPath('status', 'ok')
            ->assertHeader('X-Robots-Tag', 'noindex');
        $this->travel(1)->minutes();
        $this->getJson(self::URL)->assertServiceUnavailable()->assertJsonPath('status', 'stale');
    }

    public function test_scheduled_completion_differs_from_an_agent_error_or_absence(): void
    {
        $event = collect($this->app->make(Schedule::class)->events())
            ->first(fn ($event) => str_contains($event->command ?? '', 'agents:run'));
        $this->assertNotNull($event);
        $this->assertSame('*/5 * * * *', $event->expression);
        $this->getJson(self::URL)->assertServiceUnavailable()->assertJsonPath('status', 'missing');
        // Exercise the real schedule callbacks, without running an agent.
        $event->finish($this->app, 1);
        $this->getJson(self::URL)->assertServiceUnavailable()->assertJsonPath('status', 'degraded');
        $event->finish($this->app, 0);
        $response = $this->getJson(self::URL)->assertOk()->assertExactJson(['signal' => 'scheduled_agent_pass', 'status' => 'ok']);
        $this->assertStringContainsString('no-store', $response->headers->get('Cache-Control'));
    }

    public function test_cache_failure_does_not_crash_the_scheduler_or_leak_details(): void
    {
        Cache::shouldReceive('get')->with(ScheduledAgentHeartbeat::KEY)->andThrow(new \RuntimeException('private cache error'));
        Cache::shouldReceive('put')->once()->andThrow(new \RuntimeException('private cache error'));
        Log::shouldReceive('warning')->once()->with('Scheduled agent heartbeat could not be recorded.');
        ScheduledAgentHeartbeat::record(true);
        // Exercise the controller without replacing the HTTP rate limiter's cache.
        $response = (new ScheduledAgentHealthController)();
        $this->assertSame(503, $response->getStatusCode());
        $this->assertSame(['signal' => 'scheduled_agent_pass', 'status' => 'unavailable'], $response->getData(true));
    }

    public function test_future_timestamp_is_not_false_green(): void
    {
        Cache::put(ScheduledAgentHeartbeat::KEY, ['at' => now()->addMinutes(5)->timestamp, 'clean' => true]);
        $this->getJson(self::URL)->assertServiceUnavailable()->assertJsonPath('status', 'unavailable');
    }
}
