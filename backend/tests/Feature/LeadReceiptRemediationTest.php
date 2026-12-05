<?php

namespace Tests\Feature;

use App\Models\Lead;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Tests\TestCase;

class LeadReceiptRemediationTest extends TestCase
{
    use RefreshDatabase;

    public function test_same_enquiry_reuses_receipt_even_after_verification_token_is_used(): void
    {
        config(['services.turnstile.secret' => 'fixture-secret', 'mail.default' => 'array']);
        Http::preventStrayRequests();
        Http::fake(['https://challenges.cloudflare.com/*' => Http::response(['success' => true])]);
        $body = [
            'name' => 'TGS CONTACT HEALTH CHECK RECEIPT QA',
            'email' => 'fixture@example.test',
            'source_type' => 'chatbot',
            'quote_currency' => 'USD',
            'message' => 'Synthetic initial message',
            'submission_key' => (string) Str::uuid(),
            'turnstile_token' => 'fixture-token',
            'utm_source' => 'fixture-source',
        ];
        $first = $this->postJson('/api/leads', $body)->assertCreated()->assertJsonPath('replayed', false)->assertJsonPath('is_test', true);
        unset($body['turnstile_token']);
        $body['utm_source'] = 'must-not-overwrite';
        $this->postJson('/api/leads', $body)->assertOk()
            ->assertJsonPath('lead_id', $first->json('lead_id'))->assertJsonPath('replayed', true);
        $this->postJson('/api/leads', array_replace($body, ['message'=>'Different content']))->assertConflict();
        $this->assertDatabaseCount('leads', 1);
        $this->assertSame('fixture-source', Lead::sole()->utm_source);
        $this->assertSame('USD', Lead::sole()->quote_currency);
        Http::assertSentCount(1);
    }

    public function test_new_submission_is_not_saved_if_verification_provider_is_down(): void
    {
        config(['services.turnstile.secret' => 'fixture-secret']);
        Http::preventStrayRequests();
        Http::fake(['https://challenges.cloudflare.com/*' => Http::response([], 503)]);
        $this->postJson('/api/leads', ['name'=>'Fixture', 'email'=>'fixture@example.test', 'turnstile_token'=>'fixture', 'submission_key'=>(string) Str::uuid()])->assertServiceUnavailable();
        $this->assertDatabaseCount('leads', 0);
    }

    public function test_optional_detail_note_preserves_original_message_and_reports_noop(): void
    {
        config(['services.turnstile.secret' => null, 'mail.default' => 'array']);
        $created = $this->postJson('/api/leads', ['name'=>'TGS CONTACT HEALTH CHECK NOTES QA', 'email'=>'fixture@example.test', 'message'=>'Original intake facts'])->assertCreated();
        $id = $created->json('lead_id');
        $body = ['details_token'=>$created->json('details_token'), 'message'=>'Optional customer details'];
        $this->postJson("/api/leads/{$id}/details", $body)->assertOk()->assertJsonPath('updated.0', 'customer_notes');
        $this->postJson("/api/leads/{$id}/details", $body)->assertOk()->assertJsonPath('updated', []);
        $this->assertDatabaseHas('leads', ['id'=>$id, 'message'=>'Original intake facts', 'customer_notes'=>'Optional customer details']);
    }

    public function test_crm_keeps_usd_inr_and_unclassified_deals_separate(): void
    {
        \Laravel\Sanctum\Sanctum::actingAs(\App\Models\User::factory()->create());
        foreach ([['USD', 2400], ['INR', 90000], [null, 15]] as [$currency, $amount]) {
            Lead::create(['name' => 'Synthetic fixture', 'email' => 'fixture@example.test',
                'status' => 'won', 'deal_currency' => $currency, 'deal_value' => $amount]);
        }
        $response = $this->getJson('/api/dashboard/leads/stats')->assertOk();
        $totals = collect($response->json('revenue_won_by_currency'))->pluck('total', 'currency');
        $this->assertEquals(2400, $totals['USD']);
        $this->assertEquals(90000, $totals['INR']);
        $this->assertEquals(15, $totals['unclassified']);
        $this->assertEquals(90015, $response->json('revenue_won'));
    }
}
