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
        Mail::fake();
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

    public function test_the_panel_is_admin_only(): void
    {
        $this->getJson('/api/dashboard/automation')->assertUnauthorized();
    }
}
