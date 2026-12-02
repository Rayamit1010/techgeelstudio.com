<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Process;
use Tests\TestCase;

class AgentCapabilityPreviewCommandTest extends TestCase
{
    public function test_preview_is_off_by_default(): void
    {
        config(['marketing_preview.enabled' => false]);
        Process::fake();

        $this->artisan('agents:capability-preview', ['agent' => 'smm_manager'])
            ->expectsOutput('Capability preview is disabled in this environment.')
            ->assertFailed();

        Process::assertNothingRan();
    }

    public function test_preview_requires_an_existing_supported_agent(): void
    {
        config(['marketing_preview.enabled' => true]);
        Process::fake();

        $this->artisan('agents:capability-preview', ['agent' => 'autonomous_publisher'])
            ->expectsOutput('This agent does not have a capability preview.')
            ->assertExitCode(2);

        Process::assertNothingRan();
    }

    public function test_only_exact_preview_output_is_accepted_and_credentials_are_not_passed(): void
    {
        config(['marketing_preview.enabled' => true, 'marketing_preview.python' => '/tmp/pilot/bin/python']);
        $fixture = '{"agent":"seo_manager","status":"needs_review","publishable":false,"sendable":false}';
        Process::fake(fn () => Process::result(output: $fixture));
        putenv('FB_TOKEN=preview-test-value');

        try {
            $this->artisan('agents:capability-preview', ['agent' => 'seo_manager', '--crawl4ai' => true])
                ->assertSuccessful();

            Process::assertRan(fn ($process) => $process->command[0] === '/tmp/pilot/bin/python'
                && in_array('--agent=seo_manager', $process->command, true)
                && in_array('--crawl4ai', $process->command, true)
                && $process->environment['FB_TOKEN'] === false);
        } finally {
            putenv('FB_TOKEN');
        }
    }

    public function test_provider_output_cannot_mark_a_draft_sendable(): void
    {
        config(['marketing_preview.enabled' => true]);
        Process::fake(fn () => Process::result(output: '{"agent":"smm_manager","publishable":false,"sendable":true}'));

        $this->artisan('agents:capability-preview', ['agent' => 'smm_manager'])
            ->expectsOutput('Preview failed. Existing agents and schedules were not changed.')
            ->assertFailed();
    }
}
