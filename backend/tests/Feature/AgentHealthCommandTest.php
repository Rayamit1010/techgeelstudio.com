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

        $messages = app('mailer')->getSymfonyTransport()->messages();
        $this->assertCount(1, $messages);
        $subject = $messages->first()->getOriginalMessage()->getSubject();
        $this->assertStringContainsString('Agent health', $subject);
        $this->assertStringContainsString('1 failing', $subject);
    }

    public function test_event_failure_categories_survive_the_preview_in_dry_run_and_email(): void
    {
        Mail::fake();
        @unlink(storage_path('app/agent-health-last-alert'));

        $categories = 'application_error=1, database_error=2, provider_unavailable=3';
        $summary = 'woken by 3 event task(s): ' . str_repeat('BLOG_PUBLISHED: ', 8)
            . 'Generated social copy for 0 post(s), 6 failed; failure reasons: ' . $categories;
        $agent = AgentRun::create([
            'agent_key' => 'social_auto_publish',
            'name' => 'Social copy drafts',
            'schedule' => 'daily',
            'enabled' => true,
            'last_run_at' => now()->subMinutes(10),
            'last_status' => 'failed',
            'last_summary' => $summary,
        ]);
        $before = $agent->fresh()->getAttributes();

        $this->assertSame(0, Artisan::call('agents:health', ['--dry-run' => true]));
        $this->assertStringContainsString('failure reasons: ' . $categories, Artisan::output());
        Mail::assertNothingSent();

        $this->artisan('agents:health')->assertSuccessful();
        Mail::assertSent(\App\Mail\AgentHealthAlertMail::class, function ($mail) use ($categories): bool {
            $this->assertStringContainsString('failure reasons: ' . $categories, $mail->report);
            $this->assertStringContainsString('failure reasons: ' . $categories, $mail->render());
            return true;
        });
        Mail::assertSentCount(1);
        $this->assertSame($before, $agent->fresh()->getAttributes());
    }

    public function test_unrecognised_failure_suffix_does_not_expand_the_alert_preview(): void
    {
        Mail::fake();
        $prefix = str_repeat('x', 100);
        AgentRun::create([
            'agent_key' => 'social_auto_publish',
            'name' => 'Social copy drafts',
            'schedule' => 'daily',
            'enabled' => true,
            'last_run_at' => now(),
            'last_status' => 'failed',
            'last_summary' => $prefix
                . '; failure reasons: provider_unavailable=1, SECRET_PROVIDER_RESPONSE',
        ]);

        $this->assertSame(0, Artisan::call('agents:health', ['--dry-run' => true]));
        $output = Artisan::output();
        $this->assertStringContainsString(str_repeat('x', 90), $output);
        $this->assertStringNotContainsString(str_repeat('x', 91), $output);
        $this->assertStringNotContainsString('SECRET_PROVIDER_RESPONSE', $output);
        $this->assertStringNotContainsString('provider_unavailable', $output);
        Mail::assertNothingSent();
    }
}
