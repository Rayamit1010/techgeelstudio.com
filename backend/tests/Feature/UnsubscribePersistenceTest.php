<?php

namespace Tests\Feature;

use App\Http\Controllers\Api\NewsletterController;
use App\Models\Lead;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class UnsubscribePersistenceTest extends TestCase
{
    use RefreshDatabase;

    public function test_signed_unsubscribe_is_persisted_and_idempotent(): void
    {
        $lead = Lead::create(['name' => 'Test', 'email' => 'safe@example.test', 'status' => 'new']);
        $this->get($this->path($lead->email))->assertOk()
            ->assertSee('You have been unsubscribed')
            ->assertSee('<meta name="referrer" content="no-referrer">', false);
        $first = $lead->fresh()->unsubscribed_at;
        $this->assertNotNull($first);
        $this->travel(1)->hour();
        $this->get($this->path($lead->email))->assertOk();
        $this->assertTrue($lead->fresh()->unsubscribed_at->equalTo($first));
    }

    public function test_invalid_token_never_changes_the_lead(): void
    {
        $lead = Lead::create(['name' => 'Test', 'email' => 'safe@example.test', 'status' => 'new']);
        $this->get('/api/unsubscribe?email=safe%40example.test&token=invalid')->assertStatus(400)
            ->assertSee('Invalid unsubscribe link');
        $this->assertNull($lead->fresh()->unsubscribed_at);
    }

    public function test_database_write_failure_never_renders_success(): void
    {
        $this->assertSame(':memory:', DB::connection()->getDatabaseName());
        $lead = Lead::create(['name' => 'Test', 'email' => 'safe@example.test', 'status' => 'new']);
        DB::statement("CREATE TRIGGER reject_unsubscribe BEFORE UPDATE OF unsubscribed_at ON leads BEGIN SELECT RAISE(ABORT, 'Synthetic opt-out write error'); END");
        try {
            $this->get($this->path($lead->email))->assertServiceUnavailable()
                ->assertSee('Unsubscribe could not be saved')
                ->assertDontSee('You have been unsubscribed');
            $this->assertNull($lead->fresh()->unsubscribed_at);
        } finally {
            DB::statement('DROP TRIGGER IF EXISTS reject_unsubscribe');
        }
        $this->get($this->path($lead->email))->assertOk();
        $this->assertNotNull($lead->fresh()->unsubscribed_at);
    }

    private function path(string $email): string
    {
        return '/api/unsubscribe?' . http_build_query([
            'email' => $email, 'token' => NewsletterController::token($email),
        ]);
    }
}
