<?php

namespace Tests\Feature;

use App\Agents\LeadNurtureAgent;
use App\Agents\FollowUpSequencerAgent;
use App\Models\AgentOutbox;
use App\Models\AgentRun;
use App\Models\Lead;
use App\Models\User;
use App\Services\AiProviderService;
use App\Support\AgentMailDigest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Mail\Events\MessageSending;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LeadDeliveryRegressionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['mail.default' => 'array', 'mail.from.address' => 'hello@techgeekstudio.com',
            'services.admin.email' => 'hello@techgeekstudio.com']);
    }

    protected function tearDown(): void
    {
        AgentMailDigest::flush();
        parent::tearDown();
    }

    private function lead(array $attributes = []): Lead
    {
        $lead = Lead::create($attributes + ['name' => 'Real Customer', 'email' => 'customer@example.com',
            'status' => 'new', 'source_type' => 'contact_form']);
        $lead->forceFill(['created_at' => $attributes['created_at'] ?? now()->subHours(3)])->saveQuietly();
        return $lead;
    }

    private function agent(string $key): void
    {
        AgentRun::updateOrCreate(['agent_key' => $key], ['name' => $key, 'enabled' => true,
            'schedule' => 'hourly', 'autonomy' => 'B', 'last_run_at' => null]);
    }

    public function test_held_nurture_stays_new_and_does_not_regenerate_or_enter_the_owner_digest(): void
    {
        $lead = $this->lead();
        $this->agent('lead_nurture');
        $this->mock(AiProviderService::class)->shouldReceive('generate')->once()->andReturn('<p>Hello</p>');
        AgentMailDigest::start();
        $result = (new LeadNurtureAgent())->execute(true);
        $this->assertTrue($result->success, $result->summary);
        $this->assertSame(0, $result->metrics['sent']);
        $this->assertSame(1, $result->metrics['held']);
        $this->assertSame('new', $lead->fresh()->status);
        $this->assertStringNotContainsString('[auto-nurtured:', (string) $lead->fresh()->notes);
        $this->assertSame(0, AgentMailDigest::count());
        $draft = AgentOutbox::sole();
        $this->assertSame($lead->id, (int) $draft->lead_id);
        $this->assertSame('auto-nurtured', $draft->lead_step);
        (new LeadNurtureAgent())->execute(true);
        $this->assertSame(1, AgentOutbox::count());
        $this->assertCount(0, app('mailer')->getSymfonyTransport()->messages());
    }

    public function test_reviewed_draft_changes_crm_only_after_submission_and_cannot_send_twice(): void
    {
        $lead = $this->lead();
        $draft = AgentOutbox::create(['agent_key' => 'lead_nurture', 'to' => [$lead->email],
            'subject' => 'Hello', 'html_body' => '<p>Hello</p>', 'fingerprint' => str_repeat('a', 64),
            'lead_id' => $lead->id, 'lead_step' => 'auto-nurtured']);
        Sanctum::actingAs(User::factory()->create());
        $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertOk();
        $this->assertSame('sent', $draft->fresh()->status);
        $this->assertSame('contacted', $lead->fresh()->status);
        $this->assertStringContainsString('[auto-nurtured:', $lead->fresh()->notes);
        $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertStatus(409);
        $this->assertCount(1, app('mailer')->getSymfonyTransport()->messages());
    }

    public function test_cancelled_mail_submission_preserves_pending_draft_and_new_lead(): void
    {
        $lead = $this->lead();
        $draft = AgentOutbox::create(['agent_key' => 'lead_nurture', 'to' => [$lead->email],
            'subject' => 'Hello', 'text_body' => 'Hello', 'fingerprint' => str_repeat('b', 64),
            'lead_id' => $lead->id, 'lead_step' => 'auto-nurtured']);
        Event::forget(MessageSending::class);
        Event::listen(MessageSending::class, fn () => false);
        Sanctum::actingAs(User::factory()->create());
        $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertStatus(502);
        $this->assertSame('pending', $draft->fresh()->status);
        $this->assertSame('new', $lead->fresh()->status);
        $this->assertCount(0, app('mailer')->getSymfonyTransport()->messages());
    }

    public function test_digest_collects_reports_but_preserves_external_delivery_and_cc(): void
    {
        AgentMailDigest::start();
        $report = Mail::raw('Report', fn ($m) => $m->to('hello@techgeekstudio.com')->subject('Report'));
        $customer = Mail::raw('Customer message', fn ($m) => $m->to('customer@example.com')
            ->cc('hello@techgeekstudio.com')->subject('Hello'));
        $this->assertNull($report);
        $this->assertNotNull($customer);
        $this->assertSame(1, AgentMailDigest::count());
        $this->assertCount(1, app('mailer')->getSymfonyTransport()->messages());
    }

    public function test_external_cc_and_bcc_are_held_for_approval_and_preserved_on_submission(): void
    {
        $this->agent('lead_nurture');
        $record = AgentRun::where('agent_key', 'lead_nurture')->firstOrFail();
        $current = (new \ReflectionClass(\App\Agents\BaseAgent::class))->getProperty('current');
        AgentMailDigest::start();
        foreach (['cc', 'bcc'] as $header) {
            $current->setValue(null, $record);
            try {
                $receipt = Mail::raw('Customer copy', fn ($m) => $m->to('hello@techgeekstudio.com')
                    ->{$header}('customer@example.com')->subject('Customer copy ' . $header));
                $this->assertNull($receipt);
            } finally {
                $current->setValue(null, null);
            }
            $draft = AgentOutbox::latest('id')->firstOrFail();
            $this->assertSame(['customer@example.com'], $draft->{$header});
            Sanctum::actingAs(User::factory()->create());
            $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertOk();
            $message = app('mailer')->getSymfonyTransport()->messages()->last()->getOriginalMessage();
            $addresses = $header === 'cc' ? $message->getCc() : $message->getBcc();
            $this->assertSame('customer@example.com', $addresses[0]->getAddress());
        }
        $this->assertSame(0, AgentMailDigest::count());
        $this->assertCount(2, app('mailer')->getSymfonyTransport()->messages());
    }

    public function test_in_progress_draft_pauses_sequence_and_cannot_be_resubmitted(): void
    {
        $lead = $this->lead();
        $draft = AgentOutbox::create(['agent_key' => 'lead_nurture', 'to' => [$lead->email],
            'subject' => 'Hello', 'text_body' => 'Hello', 'fingerprint' => str_repeat('c', 64),
            'lead_id' => $lead->id, 'lead_step' => 'auto-nurtured', 'status' => 'sending']);
        $this->assertTrue(\App\Support\LeadContactDelivery::blocked($lead, 'auto-nurtured'));
        Sanctum::actingAs(User::factory()->create());
        $this->getJson('/api/dashboard/automation')->assertOk()
            ->assertJsonPath('needs_you.drafts.0.id', $draft->id)
            ->assertJsonPath('needs_you.drafts.0.status', 'sending');
        $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertStatus(409);
        $this->assertCount(0, app('mailer')->getSymfonyTransport()->messages());
        $this->assertSame('new', $lead->fresh()->status);
    }

    public function test_changed_recipient_cannot_advance_the_linked_lead(): void
    {
        $lead = $this->lead();
        $draft = AgentOutbox::create(['agent_key' => 'lead_nurture', 'to' => ['someoneelse@example.com'],
            'subject' => 'Hello', 'text_body' => 'Hello', 'fingerprint' => str_repeat('d', 64),
            'lead_id' => $lead->id, 'lead_step' => 'auto-nurtured']);
        Sanctum::actingAs(User::factory()->create());
        $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertStatus(422);
        $this->assertSame('pending', $draft->fresh()->status);
        $this->assertSame('new', $lead->fresh()->status);
        $this->assertCount(0, app('mailer')->getSymfonyTransport()->messages());
    }

    public function test_test_records_stay_visible_but_are_excluded_from_metrics_and_nurture(): void
    {
        $real = $this->lead(['name' => 'Test Automation Limited']);
        $test = $this->lead(['name' => 'TGS DELIVERY TEST 20261031 DO NOT FOLLOW UP', 'email' => 'qa@example.com']);
        $this->assertTrue($test->is_test);
        $this->assertFalse((bool) $real->is_test);
        $this->assertSame(2, Lead::count());
        $this->assertSame(1, Lead::prospects()->count());
        Sanctum::actingAs(User::factory()->create());
        $this->getJson('/api/dashboard/leads/stats')->assertOk()->assertJsonPath('total', 1);
        $this->getJson('/api/dashboard/leads')->assertOk()->assertJsonCount(2, 'data');
    }

    public function test_test_and_opted_out_legacy_drafts_cannot_be_approved(): void
    {
        foreach ([['is_test' => true], ['unsubscribed_at' => now()]] as $i => $attributes) {
            $lead = $this->lead($attributes + ['email' => "blocked{$i}@example.com"]);
            $draft = AgentOutbox::create(['agent_key' => 'follow_up_sequencer', 'to' => [$lead->email],
                'subject' => 'Hello', 'text_body' => 'Hello', 'fingerprint' => str_repeat((string) $i, 64)]);
            Sanctum::actingAs(User::factory()->create());
            $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertStatus(422);
            $this->assertSame('pending', $draft->fresh()->status);
        }
        $this->assertCount(0, app('mailer')->getSymfonyTransport()->messages());
    }

    public function test_a_won_lead_is_never_recontacted_even_with_a_legacy_pause_list(): void
    {
        $this->lead(['status' => 'won', 'created_at' => now()->subDays(3)]);
        $this->agent('follow_up_sequencer');
        AgentRun::where('agent_key', 'follow_up_sequencer')->update(['config' => ['pause_statuses' => 'converted,lost']]);
        $this->mock(AiProviderService::class)->shouldNotReceive('generate');
        $result = (new FollowUpSequencerAgent())->execute(true);
        $this->assertTrue($result->success);
        $this->assertSame(0, AgentOutbox::count());
    }
}
