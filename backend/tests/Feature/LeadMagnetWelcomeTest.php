<?php

namespace Tests\Feature;

use App\Models\Lead;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LeadMagnetWelcomeTest extends TestCase
{
    use RefreshDatabase;

    /** Subject and HTML of every message the array transport recorded for this address. */
    private function sentTo(string $email): array
    {
        $found = [];
        foreach (app('mailer')->getSymfonyTransport()->messages() as $sent) {
            $msg = $sent->getOriginalMessage();
            foreach ($msg->getTo() as $to) {
                if ($to->getAddress() === $email) {
                    $found[] = [$msg->getSubject(), (string) $msg->getHtmlBody()];
                }
            }
        }

        return $found;
    }

    public function test_a_google_ads_audit_request_is_saved_with_its_source_and_gets_the_right_welcome(): void
    {
        config(['services.turnstile.secret' => null]);

        $this->postJson('/api/leads', [
            'name' => 'Asha Verma',
            'email' => 'owner@shop.example',
            'website' => 'shop.example',
            'goal' => 'Google Ads',
            'source_type' => 'google_ads_audit',
            'service_interest' => 'Google Ads / PPC',
            'message' => "Google Ads audit request from the self-audit scorecard.\nScorecard: 42/100",
            'utm_source' => 'google',
            'utm_medium' => 'cpc',
        ])->assertSuccessful();

        $lead = Lead::firstOrFail();
        $this->assertSame('google_ads_audit', $lead->source_type);
        $this->assertSame('google_ads', $lead->channel);
        $this->assertStringContainsString('[lead-magnet-welcome:', (string) $lead->notes);

        $sent = $this->sentTo('owner@shop.example');
        $this->assertNotEmpty($sent, 'welcome email was not sent');
        [$subject, $html] = $sent[0];
        $this->assertStringContainsString('Google Ads audit request', $subject);
        $this->assertStringContainsString('read-only access', $html);
        $this->assertStringContainsString('free-google-ads-audit', $html);
        $this->assertStringNotContainsString('Download your checklist', $html);
        $this->assertStringNotContainsString('15–20', $html);
    }

    public function test_a_local_seo_audit_request_is_saved_with_its_source_and_gets_the_right_welcome(): void
    {
        config(['services.turnstile.secret' => null]);

        $this->postJson('/api/leads', [
            'name' => 'Meena Joshi',
            'email' => 'clinic@dental.example',
            'goal' => 'More leads',
            'source_type' => 'local_seo_audit',
            'service_interest' => 'Local SEO',
            'message' => "Local SEO audit request from the self-audit scorecard.
City or area: Noida Sector 62
Scorecard: 56/100",
        ])->assertSuccessful();

        $lead = Lead::firstOrFail();
        $this->assertSame('local_seo_audit', $lead->source_type);
        $this->assertStringContainsString('[lead-magnet-welcome:', (string) $lead->notes);

        $sent = $this->sentTo('clinic@dental.example');
        $this->assertNotEmpty($sent, 'welcome email was not sent');
        [$subject, $html] = $sent[0];
        $this->assertStringContainsString('local SEO review request', $subject);
        $this->assertStringContainsString('free-local-seo-audit', $html);
        $this->assertStringContainsString('Google Business Profile', $html);
        $this->assertStringNotContainsString('read-only access', $html);
        $this->assertStringNotContainsString('Download your checklist', $html);
    }

    public function test_a_website_cost_calculator_quote_request_gets_its_own_welcome(): void
    {
        config(['services.turnstile.secret' => null]);

        $this->postJson('/api/leads', [
            'name' => 'Karan Mehta',
            'email' => 'karan@bakery.example',
            'goal' => 'New website',
            'source_type' => 'website_cost_calculator',
            'service_interest' => 'Website Design & Development',
            'message' => "Website quote request from the website cost calculator.
Website type: Online store
Timeline: 1–3 months.",
        ])->assertSuccessful();

        $lead = Lead::firstOrFail();
        $this->assertSame('website_cost_calculator', $lead->source_type);

        $sent = $this->sentTo('karan@bakery.example');
        $this->assertNotEmpty($sent, 'welcome email was not sent');
        [$subject, $html] = $sent[0];
        $this->assertStringContainsString('website quote request', $subject);
        $this->assertStringContainsString('website-cost-calculator', $html);
        $this->assertStringNotContainsString('Download your checklist', $html);
    }

    public function test_the_seo_checklist_welcome_keeps_its_download_without_the_invented_statistic(): void
    {
        config(['services.turnstile.secret' => null]);

        $this->postJson('/api/leads', [
            'name' => 'Ravi',
            'email' => 'reader@site.example',
            'source_type' => 'seo_checklist',
        ])->assertSuccessful();

        $sent = $this->sentTo('reader@site.example');
        $this->assertNotEmpty($sent);
        [, $html] = $sent[0];
        $this->assertStringContainsString('seo-audit-checklist.pdf', $html);
        $this->assertStringContainsString('Download your checklist', $html);
        $this->assertStringNotContainsString('Most sites we review', $html);
    }
}
