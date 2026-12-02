<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\User;
use App\Support\LeadAttribution;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LeadAttributionTest extends TestCase
{
    use RefreshDatabase;

    public function test_channel_is_derived_from_click_ids_utms_and_referrers(): void
    {
        $this->assertSame('google_ads', LeadAttribution::channel(['gclid' => 'abc', 'referrer' => 'https://www.google.com/']));
        $this->assertSame('meta_ads', LeadAttribution::channel(['utm_source' => 'facebook', 'utm_medium' => 'paid_social']));
        $this->assertSame('social', LeadAttribution::channel(['referrer' => 'https://m.facebook.com/']));
        $this->assertSame('organic_search', LeadAttribution::channel(['referrer' => 'https://www.google.co.in/']));
        $this->assertSame('ai_search', LeadAttribution::channel(['referrer' => 'https://chatgpt.com/']));
        $this->assertSame('directory', LeadAttribution::channel(['utm_source' => 'justdial', 'utm_medium' => 'listing']));
        $this->assertSame('email', LeadAttribution::channel(['utm_source' => 'newsletter', 'utm_medium' => 'email']));
        $this->assertSame('direct', LeadAttribution::channel(['referrer' => 'https://techgeekstudio.com/pricing/']));
        $this->assertSame('referral', LeadAttribution::channel(['referrer' => 'https://someblog.example/']));
    }

    public function test_a_lead_keeps_its_attribution_and_step_two_details(): void
    {
        Mail::fake();
        config(['services.turnstile.secret' => null]);

        $res = $this->postJson('/api/leads', [
            'name' => 'Priya', 'email' => 'priya@example.com', 'service_interest' => 'SEO',
            'utm_source' => 'google', 'utm_medium' => 'cpc', 'utm_campaign' => 'seo-delhi',
            'landing_page' => '/services/seo/delhi/', 'first_landing_page' => '/blog/seo-cost-india/',
            'referrer' => 'https://www.google.com/',
        ])->assertCreated();

        $lead = Lead::sole();
        $this->assertSame('google_ads', $lead->channel);
        $this->assertSame('/blog/seo-cost-india/', $lead->first_landing_page);

        $token = $res->json('details_token');
        $this->postJson("/api/leads/{$lead->id}/details", ['details_token' => 'forged', 'company' => 'X'])->assertForbidden();
        $this->postJson("/api/leads/{$lead->id}/details", [
            'details_token' => $token, 'company' => 'Priya Clinics', 'website' => 'priyaclinics.in',
            'goal' => 'More leads', 'budget_range' => '30k-50k',
        ])->assertOk();

        $lead->refresh();
        $this->assertSame('Priya Clinics', $lead->company);
        $this->assertSame('More leads', $lead->goal);

        // A second call cannot overwrite what is already filled.
        $this->postJson("/api/leads/{$lead->id}/details", ['details_token' => $token, 'company' => 'Someone Else'])->assertOk();
        $this->assertSame('Priya Clinics', $lead->fresh()->company);

        $this->travel(25)->hours();
        $this->postJson("/api/leads/{$lead->id}/details", ['details_token' => $token, 'message' => 'late'])->assertForbidden();
    }

    public function test_pipeline_stages_and_won_deals(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $lead = Lead::create(['name' => 'A', 'email' => 'a@example.com', 'status' => 'new', 'channel' => 'organic_search']);

        foreach (['contacted', 'qualified', 'meeting_booked', 'proposal_sent', 'negotiation'] as $stage) {
            $this->putJson("/api/dashboard/leads/{$lead->id}", ['status' => $stage])->assertOk();
        }
        $this->putJson("/api/dashboard/leads/{$lead->id}", ['status' => 'converted', 'deal_value' => 45000])->assertOk();

        $lead->refresh();
        $this->assertSame('won', $lead->status);
        $this->assertNotNull($lead->won_at);

        $stats = $this->getJson('/api/dashboard/leads/stats')->assertOk()->json();
        $this->assertSame(1, $stats['by_status']['won']);
        $this->assertEquals(45000, $stats['revenue_won']);
        $this->assertSame('organic_search', $stats['by_channel'][0]['channel']);
    }
}
