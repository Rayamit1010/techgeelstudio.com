<?php

namespace Tests\Feature;

use App\Agents\FollowUpSequencerAgent;
use App\Agents\LeadNurtureAgent;
use App\Agents\ProposalGeneratorAgent;
use App\Agents\StaleLeadReactivationAgent;
use App\Http\Controllers\Api\NewsletterController;
use App\Models\AgentOutbox;
use App\Models\AgentRun;
use App\Models\Lead;
use App\Models\User;
use App\Services\AiProviderService;
use App\Support\AgentMailDigest;
use App\Support\LeadContactDelivery;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class FollowUpResilienceTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['mail.default' => 'array', 'mail.from.address' => 'hello@techgeekstudio.com',
            'services.admin.email' => 'hello@techgeekstudio.com',
            'services.whatsapp.token' => 'test-token', 'services.whatsapp.phone_id' => 'test-phone',
            'services.whatsapp.alert_number' => '']);
        Http::preventStrayRequests();
    }

    protected function tearDown(): void
    {
        AgentMailDigest::flush();
        parent::tearDown();
    }

    private function agent(string $key, array $config = [], string $autonomy = 'B'): void
    {
        AgentRun::updateOrCreate(['agent_key' => $key], ['name' => $key, 'enabled' => true,
            'schedule' => 'hourly', 'autonomy' => $autonomy, 'last_run_at' => null,
            'config' => $config + ['max_per_run' => 1, 'auto_send' => true]]);
    }

    private function lead(string $status = 'new', array $attributes = []): Lead
    {
        $lead = Lead::create($attributes + ['name' => 'Real Customer', 'email' => 'customer@example.com',
            'status' => $status, 'score' => 90, 'source_type' => 'contact_form']);
        $lead->forceFill(['created_at' => $attributes['created_at'] ?? now()->subHours(3),
            'updated_at' => $attributes['updated_at'] ?? now()->subDays(10)])->saveQuietly();
        return $lead;
    }

    private function draft(Lead $lead, string $key, string $step, string $status = 'pending'): AgentOutbox
    {
        return AgentOutbox::create(['agent_key' => $key, 'channel' => 'email', 'to' => [$lead->email],
            'subject' => 'Hello', 'text_body' => 'Hello', 'status' => $status,
            'fingerprint' => hash('sha256', $key . ':' . $lead->id . ':' . $step),
            'lead_id' => $lead->id, 'lead_step' => $step]);
    }

    public static function blockedBatches(): array
    {
        $cases = [];
        foreach ([
            ['proposal_generator', ProposalGeneratorAgent::class, 'qualified', 'proposal-sent'],
            ['lead_nurture', LeadNurtureAgent::class, 'new', 'auto-nurtured'],
            ['stale_lead_reactivation', StaleLeadReactivationAgent::class, 'contacted', 'auto-reactivated'],
        ] as $agent) {
            foreach (['pending', 'discarded', 'sending', 'sent'] as $state) {
                $cases[$agent[0] . '-' . $state] = [...$agent, $state];
            }
        }
        return $cases;
    }

    #[DataProvider('blockedBatches')]
    public function test_blocked_work_is_excluded_before_the_batch_limit(string $key, string $class, string $status, string $step, string $state): void
    {
        $this->agent($key);
        $blocked = $this->lead($status, ['score' => 100]);
        $old = $this->draft($blocked, $key, $step, $state);
        $available = $this->lead($status, ['score' => 50, 'email' => 'next@example.com']);
        $later = $this->lead($status, ['score' => 10, 'email' => 'later@example.com']);
        $this->mock(AiProviderService::class)->shouldReceive('generate')->once()->andReturn('<p>Hello</p>');

        $result = (new $class())->execute(true);

        $this->assertTrue($result->success, $result->summary);
        $this->assertSame($state, $old->fresh()->status);
        $this->assertSame(2, AgentOutbox::count());
        $this->assertDatabaseHas('agent_outbox', ['lead_id' => $available->id, 'lead_step' => $step, 'status' => 'pending']);
        $this->assertDatabaseMissing('agent_outbox', ['lead_id' => $later->id]);
        $this->assertCount(0, app('mailer')->getSymfonyTransport()->messages());
        Http::assertNothingSent();
    }

    public function test_sequence_cursor_skips_held_leads_and_preserves_the_available_work_limit(): void
    {
        $this->agent('follow_up_sequencer', ['use_whatsapp' => false]);
        $blocked = $this->lead('new', ['created_at' => now()->subDays(2)]);
        $this->draft($blocked, 'follow_up_sequencer', 'seq-d1');
        $available = $this->lead('new', ['created_at' => now()->subDays(2), 'email' => 'next@example.com']);
        $later = $this->lead('new', ['created_at' => now()->subDays(2), 'email' => 'later@example.com']);
        $this->mock(AiProviderService::class)->shouldReceive('generate')->once()->andReturn('<p>Hello</p>');

        $result = (new FollowUpSequencerAgent())->execute(true);

        $this->assertTrue($result->success, $result->summary);
        $this->assertSame(1, $result->metrics['processed']);
        $this->assertDatabaseHas('agent_outbox', ['lead_id' => $available->id, 'lead_step' => 'seq-d1']);
        $this->assertDatabaseMissing('agent_outbox', ['lead_id' => $later->id]);
    }

    public static function approvalOrders(): array
    {
        return ['email-first' => ['email', 'whatsapp'], 'whatsapp-first' => ['whatsapp', 'email']];
    }

    #[DataProvider('approvalOrders')]
    public function test_both_channels_are_prepared_once_and_approved_independently(string $first, string $second): void
    {
        $this->agent('follow_up_sequencer');
        $lead = $this->lead('new', ['created_at' => now()->subDays(3), 'phone' => '+1 202 555 0100',
            'notes' => '[seq-d1:done]']);
        $this->mock(AiProviderService::class)->shouldReceive('generate')->once()->andReturn('<p>Hello</p>');

        $result = (new FollowUpSequencerAgent())->execute(true);

        $this->assertTrue($result->success, $result->summary);
        $this->assertSame(2, $result->metrics['held']);
        $this->assertSame(2, AgentOutbox::count());
        $this->assertFalse(LeadContactDelivery::completed($lead->fresh(), 'seq-d3'));
        $this->assertFalse(LeadContactDelivery::completed($lead, 'seq-d3-wa'));
        $this->assertSame('new', $lead->status);
        $this->assertCount(0, app('mailer')->getSymfonyTransport()->messages());
        Http::assertNothingSent();

        Http::fake(['graph.facebook.com/*' => Http::response(['messages' => [['id' => 'test-receipt']]], 200)]);
        Sanctum::actingAs(User::factory()->create());
        $drafts = AgentOutbox::all()->keyBy('channel');
        foreach ([$first, $second] as $channel) {
            $draft = $drafts[$channel];
            $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertOk();
            $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertStatus(409);
            (new FollowUpSequencerAgent())->execute(true);
            $this->assertSame(2, AgentOutbox::count());
        }
        $this->assertTrue(LeadContactDelivery::completed($lead->fresh(), 'seq-d3'));
        $this->assertTrue(LeadContactDelivery::completed($lead, 'seq-d3-wa'));
        $this->assertCount(1, app('mailer')->getSymfonyTransport()->messages());
        Http::assertSentCount(1);
    }

    public function test_final_day_whatsapp_remains_approvable_after_email_submission(): void
    {
        $this->agent('follow_up_sequencer');
        $lead = $this->lead('contacted', ['created_at' => now()->subDays(30), 'phone' => '12025550100',
            'notes' => '[seq-d1:done] [seq-d3:done] [seq-d7:done] [seq-d14:done]']);
        $this->mock(AiProviderService::class)->shouldReceive('generate')->once()->andReturn('<p>Hello</p>');
        (new FollowUpSequencerAgent())->execute(true);
        Sanctum::actingAs(User::factory()->create());
        $email = AgentOutbox::where('channel', 'email')->sole();
        $this->postJson("/api/dashboard/automation/drafts/{$email->id}/send")->assertOk();
        (new FollowUpSequencerAgent())->execute(true);
        $wa = AgentOutbox::where('channel', 'whatsapp')->sole();
        $this->assertSame('pending', $wa->status);
        $this->assertTrue(LeadContactDelivery::blocked($lead->fresh(), 'seq-d30-wa', 'whatsapp'));
        Http::fake(['graph.facebook.com/*' => Http::response(['messages' => [['id' => 'test-receipt']]], 200)]);
        $this->postJson("/api/dashboard/automation/drafts/{$wa->id}/send")->assertOk();
        $this->assertTrue(LeadContactDelivery::completed($lead->fresh(), 'seq-d30-wa'));
    }

    public function test_email_generation_failure_does_not_drop_the_whatsapp_draft(): void
    {
        $this->agent('follow_up_sequencer');
        $lead = $this->lead('new', ['created_at' => now()->subDays(3), 'phone' => '12025550100', 'notes' => '[seq-d1:done]']);
        $this->mock(AiProviderService::class)->shouldReceive('generate')->once()->andThrow(new \RuntimeException('provider failed'));
        $result = (new FollowUpSequencerAgent())->execute(true);
        $this->assertFalse($result->success);
        $draft = AgentOutbox::sole();
        $this->assertSame('whatsapp', $draft->channel);
        $this->assertSame('pending', $draft->status);
        $this->assertSame($lead->id, (int) $draft->lead_id);
        $this->assertSame('new', $lead->fresh()->status);
        Http::assertNothingSent();
    }

    public function test_whatsapp_opt_out_does_not_fail_or_draft_the_channel_and_email_contains_signed_link(): void
    {
        $this->agent('follow_up_sequencer');
        $lead = $this->lead('new', ['created_at' => now()->subDays(3), 'phone' => '12025550100',
            'source_type' => 'whatsapp', 'notes' => '[seq-d1:done] [wa-opted-out]']);
        $this->mock(AiProviderService::class)->shouldReceive('generate')->once()->andReturn('<p>Hello</p>');

        $result = (new FollowUpSequencerAgent())->execute(true);

        $this->assertTrue($result->success, $result->summary);
        $this->assertSame(0, $result->metrics['failed']);
        $this->assertSame(1, $result->metrics['held']);
        $this->assertFalse(LeadContactDelivery::completed($lead->fresh(), 'seq-d3-wa-required'));
        $draft = AgentOutbox::sole();
        $this->assertSame('email', $draft->channel);
        $this->assertSame('pending', $draft->status);
        $signed = NewsletterController::unsubscribeUrl($lead->email);
        $this->assertStringContainsString('href="' . e($signed) . '"', $draft->html_body);
        $this->assertStringNotContainsString('href="https://techgeekstudio.com/unsubscribe"', $draft->html_body);
        $this->get(parse_url($signed, PHP_URL_PATH) . '?' . parse_url($signed, PHP_URL_QUERY))->assertOk();
        $this->assertNotNull($lead->fresh()->unsubscribed_at);
        Http::assertNothingSent();
        $this->assertCount(0, app('mailer')->getSymfonyTransport()->messages());
    }

    public function test_failed_whatsapp_is_retried_without_resending_successful_email(): void
    {
        $this->agent('follow_up_sequencer', [], 'A');
        $lead = $this->lead('new', ['created_at' => now()->subDays(3), 'phone' => '12025550100', 'notes' => '[seq-d1:done]']);
        config(['services.whatsapp.token' => '', 'services.whatsapp.phone_id' => '']);
        $this->mock(AiProviderService::class)->shouldReceive('generate')->once()->andReturn('<p>Hello</p>');
        $result = (new FollowUpSequencerAgent())->execute(true);
        $this->assertFalse($result->success);
        $this->assertTrue(LeadContactDelivery::completed($lead->fresh(), 'seq-d3'));
        $this->assertFalse(LeadContactDelivery::completed($lead, 'seq-d3-wa'));
        config(['services.whatsapp.token' => 'test-token', 'services.whatsapp.phone_id' => 'test-phone']);
        Http::fake(['graph.facebook.com/*' => Http::response(['messages' => [['id' => 'test-receipt']]], 200)]);
        $result = (new FollowUpSequencerAgent())->execute(true);
        $this->assertTrue($result->success, $result->summary);
        $this->assertSame(1, $result->metrics['whatsapped']);
        $this->assertCount(1, app('mailer')->getSymfonyTransport()->messages());
        $this->assertTrue(LeadContactDelivery::completed($lead->fresh(), 'seq-d3-wa'));
        Http::assertSentCount(1);
    }

    public function test_linked_whatsapp_cannot_be_sent_after_the_lead_phone_changes(): void
    {
        $this->agent('follow_up_sequencer');
        $lead = $this->lead('new', ['phone' => '12025550100']);
        $draft = AgentOutbox::holdWhatsApp('follow_up_sequencer', '12025550100', 'Hello', $lead->id, 'seq-d3-wa');
        $lead->update(['phone' => '12025550101']);
        Sanctum::actingAs(User::factory()->create());
        $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertStatus(422);
        $this->assertSame('pending', $draft->fresh()->status);
        $this->assertSame('new', $lead->fresh()->status);
        Http::assertNothingSent();
    }

    public function test_linked_whatsapp_deduplication_preserves_discarded_and_in_progress_work(): void
    {
        $lead = $this->lead('new', ['phone' => '12025550100']);
        foreach (['discarded', 'sending', 'sent'] as $i => $status) {
            $tag = 'seq-d' . ($i + 1) . '-wa';
            $draft = AgentOutbox::holdWhatsApp('follow_up_sequencer', $lead->phone, 'Old text', $lead->id, $tag);
            $draft->update(['status' => $status]);
            $again = AgentOutbox::holdWhatsApp('follow_up_sequencer', $lead->phone, 'New AI text', $lead->id, $tag);
            $this->assertSame($draft->id, $again->id);
            $this->assertSame($status, $again->status);
        }
        $this->assertSame(3, AgentOutbox::count());
    }

    public function test_uncertain_whatsapp_submission_stays_claimed_without_automatic_or_click_retries(): void
    {
        $lead = $this->lead('new', ['phone' => '12025550100']);
        $draft = AgentOutbox::holdWhatsApp('follow_up_sequencer', $lead->phone, 'Hello', $lead->id, 'seq-d3-wa');
        Http::fake(['graph.facebook.com/*' => Http::response(['error' => 'provider unavailable'], 503)]);
        Sanctum::actingAs(User::factory()->create());
        $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertStatus(502);
        $this->assertSame('sending', $draft->fresh()->status);
        $this->assertNotEmpty($draft->fresh()->send_error);
        $this->assertSame('new', $lead->fresh()->status);
        $this->assertFalse(LeadContactDelivery::completed($lead, 'seq-d3-wa'));
        $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertStatus(409);
        Http::assertSentCount(1);
    }

    public function test_missing_whatsapp_credentials_leave_the_draft_pending_without_submission(): void
    {
        config(['services.whatsapp.token' => '']);
        $lead = $this->lead('new', ['phone' => '12025550100']);
        $draft = AgentOutbox::holdWhatsApp('follow_up_sequencer', $lead->phone, 'Hello', $lead->id, 'seq-d3-wa');
        Sanctum::actingAs(User::factory()->create());
        $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertStatus(502);
        $this->assertSame('pending', $draft->fresh()->status);
        Http::assertNothingSent();
    }

    public function test_uncertain_mail_exception_keeps_the_claim_instead_of_reopening_the_draft(): void
    {
        $lead = $this->lead();
        $draft = $this->draft($lead, 'lead_nurture', 'auto-nurtured');
        // MessageSending uses a halting dispatch. Replace the existing
        // successful listener so this injected exception is actually reached.
        \Illuminate\Support\Facades\Event::forget(\Illuminate\Mail\Events\MessageSending::class);
        \Illuminate\Support\Facades\Event::listen(\Illuminate\Mail\Events\MessageSending::class,
            fn () => throw new \RuntimeException('Transport connection interrupted'));
        Sanctum::actingAs(User::factory()->create());
        $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertStatus(502);
        $this->assertSame('sending', $draft->fresh()->status);
        $this->assertSame('new', $lead->fresh()->status);
        $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertStatus(409);
        $this->assertCount(0, app('mailer')->getSymfonyTransport()->messages());
    }

    public function test_historical_email_markers_do_not_replay_old_whatsapp_touchpoints(): void
    {
        $this->agent('follow_up_sequencer');
        $this->lead('contacted', ['created_at' => now()->subDays(3), 'phone' => '12025550100',
            'notes' => '[seq-d1:done] [seq-d3:done]']);
        $this->mock(AiProviderService::class)->shouldNotReceive('generate');
        (new FollowUpSequencerAgent())->execute(true);
        $this->assertSame(0, AgentOutbox::count());
        Http::assertNothingSent();
    }

    public function test_zero_batch_limits_do_not_prepare_or_submit_any_messages(): void
    {
        $this->lead('qualified');
        $this->lead('new', ['created_at' => now()->subDays(3)]);
        $this->lead('contacted');
        $this->mock(AiProviderService::class)->shouldNotReceive('generate');
        foreach (['proposal_generator' => ProposalGeneratorAgent::class, 'lead_nurture' => LeadNurtureAgent::class,
            'stale_lead_reactivation' => StaleLeadReactivationAgent::class, 'follow_up_sequencer' => FollowUpSequencerAgent::class] as $key => $class) {
            $this->agent($key, ['max_per_run' => 0]);
            $result = (new $class())->execute(true);
            $this->assertTrue($result->success, $result->summary);
        }
        $this->assertSame(0, AgentOutbox::count());
        $this->assertCount(0, app('mailer')->getSymfonyTransport()->messages());
        Http::assertNothingSent();
    }
}
