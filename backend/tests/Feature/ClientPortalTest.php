<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use App\Models\Task;
use Tests\TestCase;

/**
 * Locks in the client-portal security guarantees:
 *  - a client sees ONLY their own data (scoped by email),
 *  - bidirectional admin/client token isolation,
 *  - unauthenticated access is rejected.
 */
class ClientPortalTest extends TestCase
{
    use RefreshDatabase;

    private function makeClient(string $email, string $company = 'Acme Co'): Client
    {
        return Client::create([
            'name' => 'Test', 'email' => $email, 'company' => $company,
            'password' => 'secret123', 'status' => 'active',
        ]);
    }

    private function invoiceFor(string $email, string $number, int $total = 10000, string $status = 'sent'): int
    {
        DB::table('invoices')->insert([
            'invoice_number' => $number, 'client_name' => 'Acme Co', 'client_email' => $email,
            'items' => json_encode([['description' => 'SEO', 'qty' => 1, 'rate' => $total, 'amount' => $total]]),
            'subtotal' => $total, 'total' => $total, 'currency' => 'INR', 'status' => $status,
            'created_at' => now(), 'updated_at' => now(),
        ]);
        return DB::table('invoices')->where('invoice_number', $number)->value('id');
    }

    public function test_client_logs_in_and_sees_only_their_own_invoices(): void
    {
        $a = $this->makeClient('a@example.com');
        $b = $this->makeClient('b@example.com', 'Beta Co');
        $this->invoiceFor($a->email, 'INV-A1', 10000, 'paid');
        $this->invoiceFor($a->email, 'INV-A2', 20000, 'sent');
        $this->invoiceFor($b->email, 'INV-B1', 30000, 'sent');

        $login = $this->postJson('/api/client/login', ['email' => 'a@example.com', 'password' => 'secret123']);
        $login->assertOk()->assertJsonStructure(['token', 'client']);
        $token = $login->json('token');

        $this->withToken($token)->getJson('/api/client/overview')
            ->assertOk()
            ->assertJsonPath('invoices.total', 2)
            ->assertJsonPath('invoices.paid', 1)
            ->assertJsonPath('invoices.outstanding', 20000);

        $this->withToken($token)->getJson('/api/client/invoices')
            ->assertOk()
            ->assertJsonCount(2);
    }

    public function test_client_cannot_read_another_clients_invoice(): void
    {
        $a = $this->makeClient('a@example.com');
        $b = $this->makeClient('b@example.com', 'Beta Co');
        $bInvoiceId = $this->invoiceFor($b->email, 'INV-B1', 30000);

        $token = $a->createToken('portal-token', ['client'])->plainTextToken;

        $this->withToken($token)->getJson("/api/client/invoices/{$bInvoiceId}")
            ->assertStatus(404);
    }

    public function test_portal_requires_authentication(): void
    {
        $this->getJson('/api/client/overview')->assertStatus(401);
    }

    public function test_wrong_password_is_rejected(): void
    {
        $this->makeClient('a@example.com');
        $this->postJson('/api/client/login', ['email' => 'a@example.com', 'password' => 'nope'])
            ->assertStatus(401);
    }

    public function test_admin_token_cannot_access_client_routes(): void
    {
        $admin = User::factory()->create();
        $token = $admin->createToken('dashboard-token')->plainTextToken;

        $this->withToken($token)->getJson('/api/client/overview')->assertStatus(403);
    }

    public function test_client_token_cannot_access_admin_routes(): void
    {
        $client = $this->makeClient('a@example.com');
        $token = $client->createToken('portal-token', ['client'])->plainTextToken;

        $this->withToken($token)->getJson('/api/dashboard/leads')->assertStatus(403);
    }

    public function test_legacy_unassigned_task_remains_visible_only_by_client_name(): void
    {
        $client = $this->makeClient('legacy@example.com', 'Legacy Co');
        Task::create(['title'=>'Legacy task','client_name'=>'Legacy Co','status'=>'todo']);
        Task::create(['title'=>'Other task','client_name'=>'Other Co','status'=>'todo']);
        $token = $client->createToken('portal-token', ['client'])->plainTextToken;

        $this->withToken($token)->getJson('/api/client/overview')
            ->assertOk()
            ->assertJsonCount(1, 'projects')
            ->assertJsonPath('projects.0.title', 'Legacy task');
    }
}
