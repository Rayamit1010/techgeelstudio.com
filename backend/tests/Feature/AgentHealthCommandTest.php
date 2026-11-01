<?php

namespace Tests\Feature;

use App\Models\AgentRun;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Artisan;
use Tests\TestCase;

class AgentHealthCommandTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Migrations seed enabled agents. Isolate this fleet from those seeds.
        AgentRun::query()->update(['enabled' => false]);
    }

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

        AgentRun::create(['agent_key' => 'healthy_peer', 'name' => 'Healthy peer',
            'schedule' => 'hourly', 'enabled' => true, 'last_run_at' => now(),
            'last_status' => 'success']);

        $this->assertSame(0, Artisan::call('agents:health', ['--dry-run' => true]));
        $output = Artisan::output();
        $this->assertStringContainsString('overdue: 1', $output);
        $this->assertStringContainsString('health_test', $output);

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
        config(['mail.default' => 'array']);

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
        $messages = app('mailer')->getSymfonyTransport()->messages();
        $this->assertCount(1, $messages);
        $subject = $messages->first()->getOriginalMessage()->getSubject();
        $this->assertStringContainsString('Agent health', $subject);
        $this->assertStringContainsString('1 failing', $subject);
    }
}
