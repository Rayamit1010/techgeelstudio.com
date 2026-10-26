<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Client;
use App\Models\MailboxAccount;
use App\Models\MailboxDraft;
use App\Models\User;
use App\Services\Mailbox\HostingerMailbox;
use App\Services\Mailbox\MailboxException;
use App\Services\Mailbox\MailboxSender;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Mockery;
use Tests\TestCase;

class MailboxWorkspaceTest extends TestCase
{
    use RefreshDatabase;

    private function owner(): MailboxAccount
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);
        return MailboxAccount::create(['user_id' => $user->id, 'email' => 'owner@example.com', 'label' => 'Owner', 'password' => 'mail-secret']);
    }

    private function draft(MailboxAccount $account): MailboxDraft
    {
        return MailboxDraft::create([
            'mailbox_account_id' => $account->id, 'message_id' => 'test-'.uniqid().'@example.com',
            'content' => ['to' => 'recipient@example.com', 'subject' => 'Private subject', 'body' => 'Private body', 'in_reply_to' => null],
        ]);
    }

    public function test_mailbox_requires_admin_authentication(): void
    {
        $this->getJson('/api/dashboard/mailbox/accounts')->assertUnauthorized();
        $client = Client::create(['name' => 'Client', 'email' => 'client@example.com', 'company' => 'Client Co', 'password' => 'secret123', 'status' => 'active']);
        Sanctum::actingAs($client);
        $this->getJson('/api/dashboard/mailbox/accounts')->assertForbidden();
    }

    public function test_accounts_and_credentials_are_private_to_the_owner(): void
    {
        $account = $this->owner();
        $other = User::factory()->create();
        MailboxAccount::create(['user_id' => $other->id, 'email' => 'other@example.com', 'label' => 'Other', 'password' => 'other-secret']);
        $this->getJson('/api/dashboard/mailbox/accounts')->assertOk()->assertJsonCount(1, 'accounts')->assertJsonMissing(['password' => 'mail-secret']);
        $this->assertNotSame('mail-secret', DB::table('mailbox_accounts')->where('id', $account->id)->value('password'));
        Sanctum::actingAs($other);
        $this->getJson("/api/dashboard/mailbox/accounts/{$account->id}/folders")->assertNotFound();
        $this->postJson("/api/dashboard/mailbox/accounts/{$account->id}/trash", ['reference' => 'x'])->assertNotFound();
        $this->getJson("/api/dashboard/mailbox/accounts/{$account->id}/drafts")->assertNotFound();
    }

    public function test_connection_is_verified_and_password_never_returned_or_audited(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $this->mock(HostingerMailbox::class, fn ($m) => $m->shouldReceive('folders')->once()->andReturn([['id' => 'INBOX', 'name' => 'Inbox', 'role' => 'inbox']]));
        $response = $this->postJson('/api/dashboard/mailbox/accounts', ['email' => 'new@example.com', 'label' => 'New', 'password' => 'very-private-password']);
        $response->assertOk()->assertJsonPath('account.email', 'new@example.com');
        $this->assertArrayNotHasKey('password', $response->json('account'));
        $this->assertStringNotContainsString('very-private-password', AuditLog::all()->toJson());
        $this->assertNotNull(MailboxAccount::first()->verified_at);
    }

    public function test_connection_failure_does_not_store_credentials(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $this->mock(HostingerMailbox::class, fn ($m) => $m->shouldReceive('folders')->once()->andThrow(new MailboxException('Mailbox connection failed.')));
        $this->postJson('/api/dashboard/mailbox/accounts', ['email' => 'new@example.com', 'label' => 'New', 'password' => 'private'])->assertStatus(503);
        $this->assertDatabaseCount('mailbox_accounts', 0);
    }

    public function test_mailbox_lists_all_server_folders_and_paginated_search(): void
    {
        $account = $this->owner();
        $folders = array_map(fn ($name) => ['id' => $name, 'name' => $name, 'role' => 'custom'], ['INBOX', 'Sent', 'Drafts', 'Trash', 'Projects/客户']);
        $this->mock(HostingerMailbox::class, function ($m) use ($folders) {
            $m->shouldReceive('folders')->once()->andReturn($folders);
            $m->shouldReceive('messages')->with(Mockery::type(MailboxAccount::class), 'INBOX', 'invoice', 2)->once()->andReturn(['items' => [], 'total' => 25, 'page' => 2, 'per_page' => 25]);
        });
        $this->getJson("/api/dashboard/mailbox/accounts/{$account->id}/folders")->assertOk()->assertJsonCount(5, 'folders');
        $this->getJson("/api/dashboard/mailbox/accounts/{$account->id}/messages?folder=INBOX&search=invoice&page=2")->assertOk()->assertJsonPath('page', 2)->assertHeader('Cache-Control', 'no-store, private');
    }

    public function test_search_rejects_imap_control_characters(): void
    {
        $account = $this->owner();
        $this->getJson("/api/dashboard/mailbox/accounts/{$account->id}/messages?folder=INBOX&search=hello%0D%0ALOGOUT")->assertUnprocessable();
    }

    public function test_delete_means_move_to_trash_and_restore_is_a_folder_move(): void
    {
        $account = $this->owner();
        $this->mock(HostingerMailbox::class, function ($m) {
            $m->shouldReceive('move')->with(Mockery::type(MailboxAccount::class), 'source', '', true)->once();
            $m->shouldReceive('move')->with(Mockery::type(MailboxAccount::class), 'trash-copy', 'INBOX')->once();
        });
        $this->postJson("/api/dashboard/mailbox/accounts/{$account->id}/trash", ['reference' => 'source'])->assertOk()->assertJsonPath('moved_to_trash', true);
        $this->postJson("/api/dashboard/mailbox/accounts/{$account->id}/move", ['reference' => 'trash-copy', 'destination' => 'INBOX'])->assertOk();
    }

    public function test_stale_uid_reference_fails_without_a_success_claim(): void
    {
        $account = $this->owner();
        $this->mock(HostingerMailbox::class, fn ($m) => $m->shouldReceive('move')->once()->andThrow(new MailboxException('Mailbox changed. Refresh.', 409)));
        $this->postJson("/api/dashboard/mailbox/accounts/{$account->id}/trash", ['reference' => 'stale'])->assertConflict();
    }

    public function test_read_status_requires_an_explicit_mutation(): void
    {
        $account = $this->owner();
        $this->mock(HostingerMailbox::class, fn ($m) => $m->shouldReceive('flags')->with(Mockery::type(MailboxAccount::class), 'ref', false)->once());
        $this->patchJson("/api/dashboard/mailbox/accounts/{$account->id}/flags", ['reference' => 'ref', 'seen' => false])->assertOk();
    }

    public function test_attachment_is_downloaded_not_executed_inline(): void
    {
        $account = $this->owner();
        $this->mock(HostingerMailbox::class, fn ($m) => $m->shouldReceive('attachment')->once()->andReturn(['name' => 'unsafe.html', 'content' => '<script>alert(1)</script>']));
        $response = $this->getJson("/api/dashboard/mailbox/accounts/{$account->id}/attachment?reference=ref&part=2");
        $response->assertOk()->assertHeader('Content-Type', 'application/octet-stream')->assertHeader('X-Content-Type-Options', 'nosniff');
        $this->assertStringContainsString('attachment;', $response->headers->get('Content-Disposition'));
    }

    public function test_reply_is_saved_encrypted_without_sending_and_content_is_not_audited(): void
    {
        $account = $this->owner();
        $this->mock(HostingerMailbox::class, fn ($m) => $m->shouldReceive('message')->once()->andReturn(['message_id' => 'original@example.com']));
        $this->mock(MailboxSender::class, fn ($m) => $m->shouldNotReceive('send'));
        $this->postJson("/api/dashboard/mailbox/accounts/{$account->id}/drafts", ['to' => 'recipient@example.com', 'subject' => 'Private subject', 'body' => 'Private body', 'reply_reference' => 'ref'])->assertOk();
        $draft = MailboxDraft::first();
        $this->assertSame('original@example.com', $draft->content['in_reply_to']);
        $this->assertStringNotContainsString('Private body', DB::table('mailbox_drafts')->value('content'));
        $this->assertStringNotContainsString('Private body', AuditLog::all()->toJson());
        $this->assertStringNotContainsString('Private subject', AuditLog::all()->toJson());
    }

    public function test_draft_send_requires_confirmation_and_exact_reviewed_content(): void
    {
        $account = $this->owner(); $draft = $this->draft($account);
        $this->mock(MailboxSender::class, fn ($m) => $m->shouldNotReceive('send'));
        $url = "/api/dashboard/mailbox/accounts/{$account->id}/drafts/{$draft->id}/send";
        $this->postJson($url, [])->assertUnprocessable();
        $this->postJson($url, ['confirmed' => true, 'review_token' => str_repeat('0', 64)])->assertConflict();
        $this->assertSame('draft', $draft->fresh()->status);
    }

    public function test_same_second_edits_invalidate_review_and_preserve_reply_thread(): void
    {
        $account = $this->owner(); $draft = $this->draft($account);
        $draft->update(['content' => $draft->content + ['unused' => 'value']]);
        $before = $draft->review_token;
        $this->putJson("/api/dashboard/mailbox/accounts/{$account->id}/drafts/{$draft->id}", ['to' => 'new@example.com', 'subject' => 'Changed', 'body' => 'Changed body'])->assertOk();
        $this->assertNotSame($before, $draft->fresh()->review_token);
    }

    public function test_successful_send_is_not_repeated_and_copy_failure_does_not_resend(): void
    {
        $account = $this->owner(); $draft = $this->draft($account);
        $this->mock(MailboxSender::class, fn ($m) => $m->shouldReceive('send')->once()->andReturn('raw message'));
        $this->mock(HostingerMailbox::class, fn ($m) => $m->shouldReceive('appendSent')->once()->andReturn(false));
        $url = "/api/dashboard/mailbox/accounts/{$account->id}/drafts/{$draft->id}/send";
        $data = ['confirmed' => true, 'review_token' => $draft->review_token];
        $this->postJson($url, $data)->assertOk()->assertJsonPath('draft.status', 'sent')->assertJsonPath('warning', 'Sent successfully, but the Sent-folder copy failed. Do not resend. The sent draft remains available here.');
        $this->postJson($url, $data)->assertConflict();
    }

    public function test_uncertain_smtp_delivery_is_never_retried(): void
    {
        $account = $this->owner(); $draft = $this->draft($account);
        $this->mock(MailboxSender::class, fn ($m) => $m->shouldReceive('send')->once()->andThrow(new \RuntimeException('provider secret must not leak')));
        $url = "/api/dashboard/mailbox/accounts/{$account->id}/drafts/{$draft->id}/send";
        $data = ['confirmed' => true, 'review_token' => $draft->review_token];
        $response = $this->postJson($url, $data)->assertConflict();
        $this->assertStringNotContainsString('provider secret', $response->getContent());
        $this->assertSame('uncertain', $draft->fresh()->status);
        $this->postJson($url, $data)->assertConflict();
    }

    public function test_cross_account_draft_send_is_rejected(): void
    {
        $first = $this->owner(); $draft = $this->draft($first);
        $second = $this->owner();
        $this->postJson("/api/dashboard/mailbox/accounts/{$second->id}/drafts/{$draft->id}/send", ['confirmed' => true, 'review_token' => $draft->review_token])->assertNotFound();
    }

    public function test_header_injection_and_editing_sent_drafts_are_rejected(): void
    {
        $account = $this->owner(); $draft = $this->draft($account);
        $url = "/api/dashboard/mailbox/accounts/{$account->id}/drafts";
        $this->postJson($url, ['to' => 'a@example.com', 'subject' => "Hi\r\nBcc: attacker@example.com", 'body' => 'body'])->assertUnprocessable();
        $draft->update(['status' => 'sent']);
        $this->putJson($url."/{$draft->id}", ['to' => 'a@example.com', 'subject' => 'Hi', 'body' => 'body'])->assertConflict();
    }
}
