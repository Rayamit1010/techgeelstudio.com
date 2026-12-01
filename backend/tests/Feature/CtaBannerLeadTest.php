<?php

namespace Tests\Feature;

use App\Models\Lead;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/**
 * The site-wide CTA form posted to /api/contact, which never existed, so every
 * submission failed. This pins the payload it now sends to /api/leads.
 */
class CtaBannerLeadTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_cta_banner_payload_creates_a_lead(): void
    {
        Mail::fake();
        config(['services.turnstile.secret' => null]);

        $response = $this->postJson('/api/leads', [
            'name'             => 'Priya Sharma',
            'email'            => 'priya@example.com',
            'phone'            => '+91 98765 43210',
            'service_interest' => 'SEO Optimization',
            'message'          => 'Free strategy session request (site-wide CTA form)',
            'source_type'      => 'landing_page',
            'turnstile_token'  => '',
        ])->assertCreated()->assertJsonStructure(['lead_id', 'details_token', 'message']);

        $lead = Lead::sole();
        $this->assertSame('landing_page', $lead->source_type);
        $this->assertSame('SEO Optimization', $lead->service_interest);
        $this->assertSame($lead->id, $response->json('lead_id'));
        $this->assertNotEmpty($response->json('details_token'));
        $this->assertSame('new', $lead->status);
    }

    public function test_invalid_contact_details_do_not_create_a_lead(): void
    {
        Mail::fake();
        $this->postJson('/api/leads', ['name' => '', 'email' => 'invalid'])
            ->assertUnprocessable()->assertJsonValidationErrors(['name', 'email']);
        $this->assertDatabaseCount('leads', 0);
        Mail::assertNothingSent();
    }

    public function test_the_old_endpoint_does_not_exist(): void
    {
        $this->postJson('/api/contact', ['name' => 'x'])->assertStatus(405);
    }
}
