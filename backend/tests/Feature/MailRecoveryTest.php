<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\MailAccount;
use App\Models\User;
use App\Services\MailAccountService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Mockery\MockInterface;
use RuntimeException;
use Tests\TestCase;

class MailRecoveryTest extends TestCase
{
    use RefreshDatabase;

    private function account(): MailAccount
    {
        return MailAccount::create(['name' => 'Support', 'address' => 'support@example.com', 'provider' => 'hostinger']);
    }

    public function test_delete_returns_recoverable_trash_destination(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $account = $this->account();
        $this->mock(MailAccountService::class, function (MockInterface $mock) use ($account) {
            $mock->shouldReceive('delete')->once()->withArgs(fn (MailAccount $mailbox, string $folder, int $uid) =>
                $mailbox->id === $account->id && $folder === 'INBOX.Archive' && $uid === 23)->andReturn('INBOX.Trash');
        });
        $this->deleteJson("/api/dashboard/mail/accounts/{$account->id}/messages/23?folder=INBOX.Archive")
            ->assertOk()->assertJsonPath('destination', 'INBOX.Trash')
            ->assertJsonPath('message', 'Message moved to Trash. You can restore it from Trash.');
    }

    public function test_restore_passes_the_trash_uid_and_inbox_path(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $account = $this->account();
        $this->mock(MailAccountService::class, function (MockInterface $mock) use ($account) {
            $mock->shouldReceive('move')->once()->withArgs(fn (MailAccount $mailbox, string $folder, int $uid, string $destination) =>
                $mailbox->id === $account->id && $folder === 'INBOX.Trash' && $uid === 57 && $destination === 'INBOX')->andReturnNull();
        });
        $this->postJson("/api/dashboard/mail/accounts/{$account->id}/messages/57/move", ['folder' => 'INBOX.Trash', 'destination' => 'INBOX'])
            ->assertOk()->assertJsonPath('message', 'Message moved.');
    }

    public function test_trash_failure_is_a_visible_json_error(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $account = $this->account();
        $this->mock(MailAccountService::class, fn (MockInterface $mock) =>
            $mock->shouldReceive('delete')->once()->andThrow(new RuntimeException('Could not identify a unique Trash folder.')));
        $this->deleteJson("/api/dashboard/mail/accounts/{$account->id}/messages/23")
            ->assertStatus(503)->assertJsonPath('message', 'Could not identify a unique Trash folder.');
    }

    public function test_restore_failure_is_a_visible_json_error(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $account = $this->account();
        $this->mock(MailAccountService::class, fn (MockInterface $mock) =>
            $mock->shouldReceive('move')->once()->andThrow(new RuntimeException('Move could not be confirmed.')));
        $this->postJson("/api/dashboard/mail/accounts/{$account->id}/messages/57/move", ['folder' => 'INBOX.Trash', 'destination' => 'INBOX'])
            ->assertStatus(503)->assertJsonPath('message', 'Move could not be confirmed.');
    }

    public function test_unauthenticated_requests_cannot_trash_or_restore_mail(): void
    {
        $account = $this->account();
        $this->mock(MailAccountService::class, function (MockInterface $mock) { $mock->shouldNotReceive('delete'); $mock->shouldNotReceive('move'); });
        $this->deleteJson("/api/dashboard/mail/accounts/{$account->id}/messages/23")->assertUnauthorized();
        $this->postJson("/api/dashboard/mail/accounts/{$account->id}/messages/57/move", ['destination' => 'INBOX'])->assertUnauthorized();
    }

    public function test_client_portal_tokens_cannot_trash_or_restore_staff_mail(): void
    {
        $client = Client::create(['name' => 'Portal client', 'email' => 'client@example.com', 'company' => 'Example Co', 'password' => 'test-only-password', 'status' => 'active']);
        $token = $client->createToken('portal-test', ['client'])->plainTextToken;
        $account = $this->account();
        $this->mock(MailAccountService::class, function (MockInterface $mock) { $mock->shouldNotReceive('delete'); $mock->shouldNotReceive('move'); });
        $this->withToken($token)->deleteJson("/api/dashboard/mail/accounts/{$account->id}/messages/23")->assertForbidden();
        $this->withToken($token)->postJson("/api/dashboard/mail/accounts/{$account->id}/messages/57/move", ['destination' => 'INBOX'])->assertForbidden();
    }
}
