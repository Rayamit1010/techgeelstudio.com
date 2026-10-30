<?php

namespace Tests\Feature;

use App\Models\AgentRun;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class AgentHealthCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_dry_run_detects_an_overdue_agent_without_sending_mail(): void
    {
        Mail::fake();

        AgentRun::query()->update(['enabled' => false]);

        AgentRun::create([
            'agent_key'   => 'health_test',
            'name'        => 'Health test',
            'schedule'    => 'hourly',
            'enabled'     => true,
            'last_run_at' => now()->subHours(4),
            'last_status' => 'success',
        ]);

        $this->artisan('agents:health', ['--dry-run' => true])
            ->expectsOutputToContain('overdue: 1')
            ->assertSuccessful();

        Mail::assertNothingSent();
    }

    public function test_healthy_fleet_stays_quiet_by_default(): void
    {
        Mail::fake();

        AgentRun::query()->update(['enabled' => false]);

        AgentRun::create([
            'agent_key'   => 'health_test',
            'name'        => 'Health test',
            'schedule'    => 'hourly',
            'enabled'     => true,
            'last_run_at' => now()->subMinutes(10),
            'last_status' => 'success',
        ]);

        $this->artisan('agents:health')->assertSuccessful();

        Mail::assertNothingSent();
    }

    public function test_failing_agent_is_alerted_and_digest_can_be_requested(): void
    {
        Mail::fake();

        AgentRun::query()->update(['enabled' => false]);
        @unlink(storage_path('app/agent-health-last-alert'));

        AgentRun::create([
            'agent_key'   => 'health_test',
            'name'        => 'Health test',
            'schedule'    => 'hourly',
            'enabled'     => true,
            'last_run_at' => now()->subMinutes(10),
            'last_status' => 'failed',
            'last_summary' => 'provider timeout',
        ]);

        $this->artisan('agents:health', ['--digest' => true])->assertSuccessful();

        Mail::assertSentCount(1);
    }
}
