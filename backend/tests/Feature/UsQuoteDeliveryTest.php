<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\User;
use App\Services\MetaCapiService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Mail\Events\MessageSending;
use Illuminate\Support\Facades\Event;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class UsQuoteDeliveryTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'services.turnstile.secret' => null,
            'mail.default' => 'array',
            'mail.from.address' => 'mailbox@example.com',
            'services.admin.email' => 'owner@example.com',
            'services.admin.cc_email' => null,
        ]);
    }

    private function quote(string $market, string $name): array
    {
        return [
            'name' => $name,
            'email' => 'qa@example.com',
            'website' => 'https://example.com',
            'goal' => 'More calls / leads',
            'source_type' => 'contact_form',
            'meta_consent' => true,
            'meta_path' => '/contact',
            'service_interest' => 'SEO',
            'message' => "Landing-page interest: U.S. property {$market} marketing\nPreferred U.S. time zone: Central Time\nQuote requested: USD",
        ];
    }

    public function test_both_operator_quotes_reach_crm_and_prepare_owner_mail_without_ad_events(): void
    {
        $this->mock(MetaCapiService::class)->shouldNotReceive('track');
        foreach (['management', 'maintenance'] as $market) {
            $quote = $this->quote($market, "TGS CONTACT HEALTH CHECK — {$market}");
            $response = $this->postJson('/api/leads', $quote)->assertCreated()->assertJsonPath('is_test', true);
            $lead = Lead::findOrFail($response->json('lead_id'));
            $this->assertTrue($lead->is_test);
            $this->assertFalse($lead->canReceiveFollowUp());
            $this->assertSame($quote['website'], $lead->website);
            $this->assertSame($quote['goal'], $lead->goal);
            $this->assertSame($quote['message'], $lead->message);
            $this->assertNotEmpty($response->json('details_token'));
        }

        $messages = app('mailer')->getSymfonyTransport()->messages();
        $this->assertCount(2, $messages);
        foreach (['management', 'maintenance'] as $i => $market) {
            $mail = $messages[$i]->getOriginalMessage();
            $this->assertSame('owner@example.com', $mail->getTo()[0]->getAddress());
            $this->assertSame('mailbox@example.com', $mail->getCc()[0]->getAddress());
            $this->assertStringContainsString("U.S. property {$market} marketing", $mail->getTextBody());
            $this->assertStringContainsString('Quote requested: USD', $mail->getTextBody());
        }

        Sanctum::actingAs(User::factory()->create());
        $this->getJson('/api/dashboard/leads/stats')->assertOk()->assertJsonPath('total', 0);
        $this->getJson('/api/dashboard/leads')->assertOk()->assertJsonCount(2, 'data');
    }

    public function test_cancelled_notification_is_visible_without_losing_the_real_enquiry(): void
    {
        Event::forget(MessageSending::class);
        Event::listen(MessageSending::class, fn () => false);
        $this->mock(MetaCapiService::class)->shouldReceive('track')
            ->once()->with('Lead', \Mockery::type('array'));
        $response = $this->postJson('/api/leads', $this->quote('management', 'Example Customer'))
            ->assertCreated()->assertJsonPath('is_test', false);
        $lead = Lead::findOrFail($response->json('lead_id'));
        $this->assertStringContainsString('[notify-failed:', $lead->notes);
        $this->assertCount(0, app('mailer')->getSymfonyTransport()->messages());
    }
}
