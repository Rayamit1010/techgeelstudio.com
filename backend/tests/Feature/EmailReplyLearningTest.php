<?php

namespace Tests\Feature;

use App\Models\AgentMemory;
use App\Models\AgentOutbox;
use App\Models\MailAccount;
use App\Models\User;
use App\Services\EmailReplyAgentService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class EmailReplyLearningTest extends TestCase
{
    use RefreshDatabase;

    public function test_feedback_builds_a_redacted_style_profile(): void
    {
        $draft = AgentOutbox::create([
            'agent_key' => 'email_reply', 'channel' => 'email', 'to' => ['client@example.com'],
            'subject' => 'Re: enquiry', 'text_body' => "Hello,\n\nThanks for writing.\n\nBest regards,\nTechGeekStudio",
            'triage' => ['category' => 'sales'], 'status' => AgentOutbox::PENDING,
            'fingerprint' => hash('sha256', 'learning-test'),
        ]);
        $service = app(EmailReplyAgentService::class);
        $service->learn($draft, 'approved');
        $result = $service->learn($draft, 'edited', "Hi there,\n\nPrivate client details stay out of memory.\n\nWarm regards,");
        $profile = $result['profile'];

        $this->assertSame(1, $profile['counts']['approved']);
        $this->assertSame(1, $profile['counts']['edited']);
        $this->assertSame('Hi there,', $profile['style']['greeting']);
        $this->assertSame('Warm regards,', $profile['style']['signature']);
        $this->assertStringNotContainsString('Private client details', json_encode($profile));
        $this->assertDatabaseHas('agent_memory', ['key' => 'reply_preferences', 'owner_key' => 'email_reply']);
    }

    public function test_learning_profile_is_resettable_through_admin_api(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        AgentMemory::remember('agent', 'reply_preferences', ['counts' => ['approved' => 3]], null, 'email_reply');

        $this->getJson('/api/dashboard/mail/reply-learning')
            ->assertOk()->assertJsonPath('profile.counts.approved', 3);
        $this->postJson('/api/dashboard/mail/reply-learning/reset')
            ->assertOk()->assertJsonPath('profile.counts', []);
        $this->assertDatabaseMissing('agent_memory', ['key' => 'reply_preferences', 'owner_key' => 'email_reply']);
    }

    public function test_non_email_drafts_cannot_change_email_learning(): void
    {
        $draft = AgentOutbox::create(['agent_key' => 'other_agent', 'channel' => 'email', 'to' => ['a@example.com'], 'subject' => 'x', 'text_body' => 'x', 'status' => AgentOutbox::PENDING, 'fingerprint' => hash('sha256', 'other-learning-test')]);
        $this->expectException(\InvalidArgumentException::class);
        app(EmailReplyAgentService::class)->learn($draft, 'approved');
    }

    public function test_discarding_a_reply_draft_records_rejection_feedback(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $draft = AgentOutbox::create([
            'agent_key' => 'email_reply', 'channel' => 'email', 'to' => ['client@example.com'],
            'subject' => 'Re: support', 'text_body' => 'Hello', 'status' => AgentOutbox::PENDING,
            'fingerprint' => hash('sha256', 'discard-learning-test'), 'triage' => ['category' => 'support'],
        ]);

        $this->postJson("/api/dashboard/automation/drafts/{$draft->id}/discard")
            ->assertOk()->assertJsonPath('draft.status', AgentOutbox::DISCARDED);
        $this->assertSame(1, data_get(app(EmailReplyAgentService::class)->profile(), 'counts.rejected'));
    }
}
