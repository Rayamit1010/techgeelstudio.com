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

class MailAccountConnectionTest extends TestCase
{
    use RefreshDatabase;

    public function test_failed_connection_persists_error_and_recovery_is_visible_in_inventory(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        $account = MailAccount::create([
            'name' => 'Support', 'address' => 'support@example.com',
            'provider' => 'custom', 'status' => 'ready',
        ]);

        $attempts = 0;
        $this->mock(MailAccountService::class, function (MockInterface $mock) use (&$attempts, $account) {
            $mock->shouldReceive('test')->twice()->andReturnUsing(function (MailAccount $tested) use (&$attempts, $account): array {
                $this->assertSame($account->id, $tested->id);
                if ($attempts++ === 0) {
                    throw new RuntimeException('IMAP authentication failed.');
                }
                // The provider is mocked; status persistence on success belongs
                // to the service. Exercise the HTTP/DB contract without a mailbox.
                $tested->update(['status' => 'ready']);
                return ['status' => 'ready', 'folders' => 3, 'message' => 'IMAP connection verified.'];
            });
        });

        $this->postJson("/api/dashboard/mail/accounts/{$account->id}/test")
            ->assertStatus(503)
            ->assertJsonPath('message', 'Mailbox test failed: IMAP authentication failed.');
        $this->assertSame('error', $account->fresh()->status);
        $this->getJson('/api/dashboard/mail/accounts')
            ->assertOk()->assertJsonPath('accounts.0.status', 'error');

        $this->postJson("/api/dashboard/mail/accounts/{$account->id}/test")
            ->assertOk()
            ->assertJsonPath('result.status', 'ready')
            ->assertJsonPath('result.folders', 3);
        $this->assertSame('ready', $account->fresh()->status);
        $this->getJson('/api/dashboard/mail/accounts')
            ->assertOk()->assertJsonPath('accounts.0.status', 'ready');
    }

    public function test_connection_test_requires_authentication(): void
    {
        $account = MailAccount::create(['name' => 'Support', 'address' => 'support@example.com', 'provider' => 'custom']);
        $this->mock(MailAccountService::class, fn (MockInterface $mock) => $mock->shouldNotReceive('test'));

        $this->postJson("/api/dashboard/mail/accounts/{$account->id}/test")->assertUnauthorized();
    }

    public function test_client_portal_token_cannot_probe_mailbox_connections(): void
    {
        $client = Client::create([
            'name' => 'Portal client', 'email' => 'client@example.com',
            'company' => 'Example Co', 'password' => 'test-only-password', 'status' => 'active',
        ]);
        $token = $client->createToken('portal-test', ['client'])->plainTextToken;
        $account = MailAccount::create(['name' => 'Support', 'address' => 'support@example.com', 'provider' => 'custom']);
        $this->mock(MailAccountService::class, fn (MockInterface $mock) => $mock->shouldNotReceive('test'));

        $this->withToken($token)->postJson("/api/dashboard/mail/accounts/{$account->id}/test")->assertForbidden();
    }
}
