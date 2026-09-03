<?php

namespace Tests\Feature\Agents;

use App\Agents\StaleLeadReactivationAgent;
use App\Models\AgentRun;
use App\Models\Lead;
use App\Services\AiProviderService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/**
 * "We miss you" mail to leads that went quiet months ago.
 *
 * The agent's docblock promises a lead marked [auto-reactivated] is "never
 * targeted again", and the whole risk sits in that one word. Unlike the nurture
 * agent this one never changes a lead's status, so nothing but the marker
 * separates one polite re-approach from a standing subscription to it: the
 * update() bumps updated_at, the lead drops out of the stale window, and then
 * it ages back INTO the window and is mailed again. Forever, on a domain whose
 * sending reputation is shared with the invoices.
 *
 * So the second test here is the point of the file, not an extra.
 */
class StaleLeadReactivationAgentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->app->instance(AiProviderService::class, new StubAiProvider());

        AgentRun::updateOrCreate(
            ['agent_key' => 'stale_lead_reactivation'],
            ['name' => 'Stale Lead Reactivation', 'schedule' => 'daily', 'enabled' => true, 'last_run_at' => null],
        );
    }

    private function staleLead(array $overrides = []): Lead
    {
        static $n = 0;
        $n++;

        $lead = Lead::create(array_merge([
            'name'   => "Quiet Lead {$n}",
            'email'  => "stale{$n}@example.com",
            'status' => 'contacted',
        ], $overrides));

        // updated_at is what puts a lead in the stale window.
        $lead->forceFill(['updated_at' => $overrides['updated_at'] ?? now()->subDays(15)])->saveQuietly();

        return $lead->fresh();
    }

    /** @return \Symfony\Component\Mailer\SentMessage[] */
    private function sentMails(): array
    {
        return Mail::mailer()->getSymfonyTransport()->messages()->all();
    }

    public function test_a_stale_lead_is_re_approached_once(): void
    {
        $lead = $this->staleLead();

        (new StaleLeadReactivationAgent())->execute();

        $this->assertCount(1, $this->sentMails());
        $this->assertStringContainsString('[auto-reactivated:', $lead->fresh()->notes);
    }

    public function test_a_lead_already_re_approached_is_never_mailed_again(): void
    {
        // The lead carries its marker and has aged back into the 7–30 day
        // window — the state the agent reaches a WEEK after its own send.
        //
        // The marker must be set at creation, not by a second save. Writing
        // updated_at twice with the same value leaves it un-dirty, and
        // Eloquent then stamps now() over it, quietly lifting the lead out of
        // the window — the test would pass because nothing was eligible, which
        // is not the thing being tested.
        $this->staleLead(['notes' => '[auto-reactivated:2026-07-01 09:00:00]']);

        (new StaleLeadReactivationAgent())->execute();

        $this->assertSame([], $this->sentMails(), 'a lead may be re-approached once, not on a schedule');
    }

    public function test_an_unsubscribed_lead_is_never_mailed(): void
    {
        $this->staleLead(['unsubscribed_at' => now()->subMonth()]);

        (new StaleLeadReactivationAgent())->execute();

        $this->assertSame([], $this->sentMails());
    }

    public function test_a_recently_active_lead_is_not_treated_as_stale(): void
    {
        $this->staleLead(['updated_at' => now()->subDay()]);

        (new StaleLeadReactivationAgent())->execute();

        $this->assertSame([], $this->sentMails());
    }
}
