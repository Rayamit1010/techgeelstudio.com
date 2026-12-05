<?php

namespace Tests\Feature;

use App\Models\Lead;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class MetaMeasurementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'services.turnstile.secret' => null,
            'services.meta.pixel_id' => '123456789012345',
            'services.meta.capi_token' => 'test-only-value',
            'mail.default' => 'array',
        ]);
        Http::preventStrayRequests();
        Http::fake(['https://graph.facebook.com/*' => Http::response(['events_received' => 1])]);
    }

    public function test_quote_capture_is_independent_of_ad_consent_and_test_records_never_emit(): void
    {
        $lead = ['name' => 'Example Lead', 'email' => 'case@example.com', 'source_type' => 'contact_form'];
        $this->postJson('/api/leads', $lead)->assertCreated();
        $this->postJson('/api/leads', $lead + ['meta_consent' => false, 'meta_path' => '/contact'])->assertCreated();
        $this->postJson('/api/leads', $lead + ['meta_consent' => true, 'meta_path' => '/contact?email=private'])->assertCreated();
        $this->postJson('/api/leads', $lead + ['meta_consent' => true, 'meta_path' => '/dashboard/leads'])->assertCreated();
        $this->postJson('/api/leads', ['name' => 'TGS CONTACT HEALTH CHECK fixture'] + $lead
            + ['meta_consent' => true, 'meta_path' => '/contact'])->assertCreated();
        $this->assertSame(5, Lead::count());
        Http::assertNothingSent();
    }

    public function test_clean_consented_quote_submits_one_hashed_lead_event(): void
    {
        $r = $this->withHeader('Referer', 'https://example.com/?email=private')
            ->postJson('/api/leads', [
                'name' => 'Example Lead', 'email' => 'case@example.com', 'source_type' => 'contact_form',
                'service_interest' => 'Private free text', 'meta_consent' => true, 'meta_path' => '/contact',
                'meta_fbc' => 'fb.1.1764936000000.click_a', 'meta_fbp' => 'arbitrary@email.example',
            ])->assertCreated();
        Http::assertSentCount(1);
        Http::assertSent(function (Request $req) use ($r) {
            $event = $req->data()['data'][0];
            return str_ends_with($req->url(), '/123456789012345/events')
                && $req->hasHeader('Authorization', 'Bearer test-only-value')
                && $event['event_name'] === 'Lead'
                && $event['event_id'] === 'tgs-lead-' . $r->json('lead_id')
                && $event['event_source_url'] === 'https://techgeekstudio.com/contact'
                && $event['custom_data']['content_name'] === 'contact_form'
                && $event['user_data']['fbc'] === 'fb.1.1764936000000.click_a'
                && ! isset($event['user_data']['fbp'])
                && $event['user_data']['em'] === [hash('sha256', 'case@example.com')];
        });
    }
    public function test_newsletter_and_checkout_require_separate_measurement_choice(): void
    {
        $this->postJson('/api/subscribe', ['email' => 'newsletter@example.com'])->assertCreated();
        Http::assertNothingSent();
        $this->postJson('/api/subscribe', [
            'email' => 'allowed@example.com', 'meta_consent' => true, 'meta_path' => '/',
        ])->assertCreated();
        Http::assertSent(fn (Request $request) => $request->data()['data'][0]['event_name'] === 'Subscribe');

        config(['services.stripe.secret' => 'stripe-fixture', 'services.stripe.webhook_secret' => 'fixture']);
        Http::fake(['https://api.stripe.com/*' => Http::response([
            'id' => 'cs_test_fixture', 'url' => 'https://example.com/mock-checkout',
        ])]);
        $payment = $this->postJson('/api/payments/create-order', [
            'amount' => 500, 'currency' => 'USD', 'name' => 'Example Buyer', 'email' => 'buyer@example.com',
            'meta_consent' => true, 'meta_path' => '/checkout',
        ])->assertOk()->json('payment_id');
        Http::assertNotSent(fn (Request $request) => ($request->data()['data'][0]['event_name'] ?? '') === 'Purchase');

        $payload = json_encode(['type' => 'payment_intent.succeeded', 'data' => ['object' => [
            'id' => 'pi_test_fixture', 'metadata' => ['payment_id' => $payment],
        ]]]);
        $time = time();
        $signature = 't=' . $time . ',v1=' . hash_hmac('sha256', $time . '.' . $payload, 'fixture');
        for ($i = 0; $i < 2; $i++) {
            $this->call('POST', '/api/payments/webhook/stripe', [], [], [], [
                'CONTENT_TYPE' => 'application/json', 'HTTP_STRIPE_SIGNATURE' => $signature,
            ], $payload)->assertOk();
        }
        $purchase = Http::recorded(fn (Request $request) => ($request->data()['data'][0]['event_name'] ?? '') === 'Purchase');
        $this->assertCount(1, $purchase);
        $this->assertSame('tgs-purchase-' . $payment, $purchase->first()[0]->data()['data'][0]['event_id']);
    }

}
