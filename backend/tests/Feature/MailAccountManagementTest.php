<?php

namespace Tests\Feature;

use App\Models\MailAccount;
use App\Models\MailRule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MailAccountManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_and_read_a_mailbox_without_credentials_leaking(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));

        $response = $this->postJson('/api/dashboard/mail/accounts', [
            'name' => 'Hello mailbox',
            'address' => 'hello@example.com',
            'provider' => 'hostinger',
            'username' => 'hello@example.com',
            'connection' => [
                'imap_host' => 'imap.example.com',
                'imap_port' => 993,
                'password' => 'never-return-this',
            ],
        ]);

        $response->assertCreated()
            ->assertJsonPath('account.address', 'hello@example.com')
            ->assertJsonPath('account.has_credentials', true)
            ->assertJsonMissing(['password' => 'never-return-this']);

        $this->assertDatabaseHas('mail_accounts', ['address' => 'hello@example.com']);
        $account = MailAccount::firstOrFail();
        $this->assertSame('never-return-this', $account->connection['password']);
        $this->assertStringNotContainsString('never-return-this', $response->getContent());
    }

    public function test_delete_disables_an_account_and_clears_encrypted_credentials(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $account = MailAccount::create([
            'name' => 'Support',
            'address' => 'support@example.com',
            'provider' => 'custom',
            'connection' => ['password' => 'secret'],
        ]);

        $this->deleteJson('/api/dashboard/mail/accounts/' . $account->id)
            ->assertOk()
            ->assertJsonPath('message', 'Mailbox disabled and credentials cleared.');

        $this->assertFalse($account->fresh()->active);
        $this->assertNull($account->fresh()->connection);
        $this->assertSame('disabled', $account->fresh()->status);
    }

    public function test_mailbox_operations_fail_closed_when_imap_is_unavailable(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $account = MailAccount::create([
            'name' => 'Support',
            'address' => 'support@example.com',
            'provider' => 'custom',
            'username' => 'support@example.com',
            'connection' => [
                'imap_host' => 'imap.example.com',
                'password' => 'secret',
            ],
        ]);

        if (function_exists('imap_open')) {
            $this->markTestSkipped('The runtime has IMAP enabled; this test covers the local no-extension path.');
        }

        $this->getJson('/api/dashboard/mail/accounts/' . $account->id . '/folders')
            ->assertStatus(503)
            ->assertJsonPath('message', 'PHP IMAP extension is not enabled on this runtime.');
    }

    public function test_admin_can_create_and_run_a_safe_mail_rule(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $account = MailAccount::create(['name' => 'Support', 'address' => 'support@example.com', 'provider' => 'custom']);

        $response = $this->postJson("/api/dashboard/mail/accounts/{$account->id}/rules", [
            'name' => 'Flag support mail', 'folder' => 'INBOX', 'from_contains' => 'support', 'action' => 'flag',
        ]);

        $response->assertCreated()->assertJsonPath('rule.action', 'flag');
        $rule = MailRule::firstOrFail();
        $this->assertSame($account->id, $rule->mail_account_id);
        if (! function_exists('imap_open')) {
            $this->postJson("/api/dashboard/mail/accounts/{$account->id}/rules/{$rule->id}/run")
                ->assertStatus(503)
                ->assertJsonPath('message', 'PHP IMAP extension is not enabled on this runtime.');
        }
    }
}
