<?php

namespace Tests\Feature;

use App\Agents\AgentResult;
use App\Agents\BaseAgent;
use App\Models\AgentOutbox;
use App\Models\AgentRun;
use App\Models\AgentTask;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AutomationControlTest extends TestCase
{
    use RefreshDatabase;

    private function levelBAgentEmailing(string $to): BaseAgent
    {
        return new class($to) extends BaseAgent {
            public function __construct(private string $to) {}

            protected function key(): string { return 'lead_nurture'; }

            protected function run(): AgentResult
            {
                Mail::html('<p>Hi Priya, following up on your enquiry.</p>', fn ($m) => $m
                    ->to($this->to)->subject('Following up')->from('hello@techgeekstudio.com', 'TechGeekStudio'));

                return AgentResult::success('nurtured 1 lead');
            }
        };
    }

    public function test_a_blocked_customer_email_is_kept_as_a_draft_and_repeats_fold(): void
    {
        config(['mail.default' => 'array']);
        AgentRun::updateOrCreate(['agent_key' => 'lead_nurture'], ['name' => 'Lead Nurture', 'enabled' => true,
            'schedule' => 'every_5min', 'autonomy' => 'B', 'last_run_at' => null]);

        $this->levelBAgentEmailing('priya@example.com')->execute();
        $this->travel(6)->minutes();
        $this->levelBAgentEmailing('priya@example.com')->execute();

        $draft = AgentOutbox::sole();
        $this->assertSame(['priya@example.com'], $draft->to);
        $this->assertSame('Following up', $draft->subject);
        $this->assertSame(2, $draft->attempts);
        $this->assertCount(0, app('mailer')->getSymfonyTransport()->messages(), 'nothing may reach the customer');
    }

    public function test_the_owner_can_send_or_discard_a_draft_once(): void
    {
        config(['mail.default' => 'array']);
        Sanctum::actingAs(User::factory()->create(['email' => 'owner@techgeekstudio.com']));

        $draft = AgentOutbox::create(['agent_key' => 'lead_nurture', 'to' => ['priya@example.com'], 'subject' => 'Hi',
            'html_body' => '<p>Hi</p>', 'fingerprint' => str_repeat('a', 64)]);

        $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertOk();
        $this->assertSame('sent', $draft->fresh()->status);
        $this->assertSame('owner@techgeekstudio.com', $draft->fresh()->reviewed_by);

        $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/send")->assertStatus(409);
        $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/discard")->assertStatus(409);
    }

    public function test_escalations_can_be_resolved_and_agent_requests_approved(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $escalation = AgentTask::create(['department' => 'operations', 'objective' => 'ESCALATE: integration down',
            'approval_required' => true, 'status' => AgentTask::PENDING]);
        $request = AgentTask::create(['department' => 'seo', 'assigned_agent' => 'technical_seo', 'objective' => 'Change robots',
            'approval_required' => true, 'status' => AgentTask::PENDING]);

        $overview = $this->getJson('/api/dashboard/automation')->assertOk()->json();
        $this->assertCount(2, $overview['needs_you']['tasks']);
        $this->assertArrayHasKey('by_caller', $overview['ai']);

        $this->postJson("/api/dashboard/automation/tasks/{$escalation->id}/approve")->assertStatus(422);
        $this->postJson("/api/dashboard/automation/tasks/{$escalation->id}/resolve", ['note' => 'Reconnected GSC'])->assertOk();
        $this->postJson("/api/dashboard/automation/tasks/{$request->id}/approve")->assertOk();

        $this->assertSame(AgentTask::COMPLETED, $escalation->fresh()->status);
        $this->assertSame('Reconnected GSC', $escalation->fresh()->evidence['note']);
        $this->assertNotNull($request->fresh()->approved_at);
        $this->assertCount(0, $this->getJson('/api/dashboard/automation')->json('needs_you.tasks'));
    }

    public function test_a_level_b_agents_whatsapp_to_a_customer_is_held_but_our_alert_number_is_not(): void
    {
        config(['services.whatsapp.token' => 't', 'services.whatsapp.phone_id' => 'p', 'services.whatsapp.alert_number' => '+91 93542 23369']);
        \Illuminate\Support\Facades\Http::fake(['graph.facebook.com/*' => \Illuminate\Support\Facades\Http::response(['messages' => [['id' => 'x']]])]);

        $record = AgentRun::updateOrCreate(['agent_key' => 'whatsapp_ai'], ['name' => 'WhatsApp AI', 'enabled' => true, 'schedule' => 'daily', 'autonomy' => 'B']);
        $current = (new \ReflectionClass(BaseAgent::class))->getProperty('current');
        $current->setValue(null, $record);

        try {
            $wa = new \App\Services\WhatsappService();
            $this->assertFalse($wa->sendText('+91 98765 43210', 'Hi Priya'));
            $this->assertTrue($wa->sendText('+91 93542 23369', 'Internal alert'));
        } finally {
            $current->setValue(null, null);
        }

        $draft = AgentOutbox::sole();
        $this->assertSame('whatsapp', $draft->channel);
        $this->assertSame(['919876543210'], $draft->to);
        \Illuminate\Support\Facades\Http::assertSentCount(1);
    }

    public function test_every_agent_that_messages_clients_or_leads_needs_approval(): void
    {
        foreach (['lead_nurture', 'follow_up_sequencer', 'stale_lead_reactivation', 'whatsapp_ai', 'invoice_collection',
                  'client_report', 'subscriber_reengagement', 'onboarding', 'client_health', 'renewal_intelligence',
                  'proposal_generator'] as $agent) {
            $this->assertSame('B', config("agents.autonomy.{$agent}"), "{$agent} can message outsiders");
        }
    }

    public function test_the_panel_is_admin_only(): void
    {
        $this->getJson('/api/dashboard/automation')->assertUnauthorized();
    }

    public function test_whatsapp_opt_out_is_respected_by_every_outbound_agent(): void
    {
        config(['services.whatsapp.token' => 't', 'services.whatsapp.phone_id' => 'p']);
        \Illuminate\Support\Facades\Http::fake();

        \App\Models\Lead::create([
            'name' => 'Opt-out contact',
            'email' => 'optout@example.com',
            'phone' => '919876543210',
            'source_type' => 'whatsapp',
            'notes' => '[wa-opted-out:2026-01-01]',
        ]);
        $this->assertDatabaseHas('leads', [
            'phone' => '919876543210',
            'source_type' => 'whatsapp',
            'notes' => '[wa-opted-out:2026-01-01]',
        ]);

        $this->assertFalse((new \App\Services\WhatsappService())->sendText('+91 98765 43210', 'Please stop'));
        \Illuminate\Support\Facades\Http::assertNothingSent();
    }

    public function test_whatsapp_opt_out_detection_covers_common_commands(): void
    {
        $service = new \App\Services\WhatsappService();

        $this->assertTrue($service->isOptOut('STOP'));
        $this->assertTrue($service->isOptOut('Please unsubscribe me'));
        $this->assertTrue($service->isOptOut('opt-out'));
        $this->assertFalse($service->isOptOut('Tell me about SEO pricing'));
    }
}
