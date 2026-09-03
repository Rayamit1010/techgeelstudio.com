<?php

namespace Tests\Feature\Agents;

use App\Agents\LeadNurtureAgent;
use App\Models\AgentRun;
use App\Models\Lead;
use App\Services\AiProviderService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/**
 * The agent that emails real people, unprompted, on a 30-minute cron.
 *
 * The costly mistake here is not a missed send — it is a send that should never
 * have happened: mailing someone who opted out, or mailing the same lead twice
 * because a marker was not written. One is a compliance problem, the other
 * annoys a prospect while they are still deciding.
 *
 * AiProviderService is replaced with a stub so no request leaves the process and
 * no token is spent; the copy it returns is irrelevant to what is being tested,
 * which is WHO gets mail and who does not.
 */
class LeadNurtureAgentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->app->instance(AiProviderService::class, new StubAiProvider());

        AgentRun::updateOrCreate(
            ['agent_key' => 'lead_nurture'],
            ['name' => 'Lead Nurture', 'schedule' => 'every_30min', 'enabled' => true, 'last_run_at' => null],
        );
    }

    /** Inside the 2–12h nurture window the agent looks for. */
    private function lead(array $overrides = []): Lead
    {
        static $n = 0;
        $n++;

        $lead = Lead::create(array_merge([
            'name'   => "Prospect {$n}",
            'email'  => "lead{$n}@example.com",
            'status' => 'new',
        ], $overrides));

        // created_at is not fillable; place the lead in the window directly.
        $lead->forceFill(['created_at' => $overrides['created_at'] ?? now()->subHours(5)])->save();

        return $lead->fresh();
    }

    /** @return \Symfony\Component\Mailer\SentMessage[] */
    private function sentMails(): array
    {
        return Mail::mailer()->getSymfonyTransport()->messages()->all();
    }

    private function recipients(): array
    {
        return array_map(
            fn ($m) => $m->getOriginalMessage()->getTo()[0]->getAddress(),
            $this->sentMails(),
        );
    }

    public function test_a_waiting_lead_is_emailed_and_marked(): void
    {
        $lead = $this->lead();

        $result = (new LeadNurtureAgent())->execute();

        $this->assertTrue($result->success);
        $this->assertSame([$lead->email], $this->recipients());

        $fresh = $lead->fresh();
        $this->assertStringContainsString('[auto-nurtured:', $fresh->notes);
        $this->assertSame('contacted', $fresh->status);
    }

    public function test_an_unsubscribed_lead_is_never_emailed(): void
    {
        // The one that must never regress. Someone who opted out is off limits
        // no matter how well they match every other filter.
        $optedOut = $this->lead(['unsubscribed_at' => now()->subDay()]);

        (new LeadNurtureAgent())->execute();

        $this->assertNotContains($optedOut->email, $this->recipients());
        $this->assertSame([], $this->recipients());
    }

    public function test_an_already_nurtured_lead_is_not_emailed_twice(): void
    {
        $this->lead(['notes' => 'called them [auto-nurtured:2026-09-01 10:00:00]']);

        (new LeadNurtureAgent())->execute();

        $this->assertSame([], $this->recipients());
    }

    public function test_a_lead_magnet_welcome_suppresses_the_nurture(): void
    {
        // They already heard from us today; a second automated email in the
        // same window reads as a bot, not a follow-up.
        $this->lead(['notes' => '[lead-magnet-welcome:seo-checklist]']);

        (new LeadNurtureAgent())->execute();

        $this->assertSame([], $this->recipients());
    }

    public function test_a_lead_outside_the_time_window_is_left_for_later(): void
    {
        $this->lead(['created_at' => now()->subMinutes(30)]);   // too fresh
        $this->lead(['created_at' => now()->subDays(3)]);       // too stale

        (new LeadNurtureAgent())->execute();

        $this->assertSame([], $this->recipients());
    }

    public function test_a_lead_that_has_moved_past_new_is_left_alone(): void
    {
        // A human has already picked this one up.
        $this->lead(['status' => 'contacted']);
        $this->lead(['status' => 'qualified']);

        (new LeadNurtureAgent())->execute();

        $this->assertSame([], $this->recipients());
    }
}

/** Returns fixed copy; never makes a request, never spends a token. */
class StubAiProvider extends AiProviderService
{
    public function generate(string $prompt, string $systemPrompt = '', int $maxTokens = 4096): string
    {
        return '<p>Stubbed nurture copy.</p>';
    }
}
