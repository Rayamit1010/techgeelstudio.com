<?php

namespace Tests\Feature\Agents;

use App\Agents\InvoiceCollectionAgent;
use App\Models\AgentRun;
use App\Models\Invoice;
use App\Services\WhatsappService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/**
 * The collections ladder: how hard the agent chases an overdue invoice, and
 * how that escalates with age.
 *
 *   1–3 days   gentle    email only
 *   4–7 days   firm      email + WhatsApp
 *   8+ days    escalate  urgent email + WhatsApp, at most weekly
 *
 * This is money and it is addressed to real clients, so both directions matter:
 * an escalation that never fires costs revenue, and one that fires too early or
 * too often costs the relationship.
 *
 * No network: phpunit.xml already pins MAIL_MAILER=array, so sends land in the
 * in-memory transport and are read back from there. Mail::fake() is deliberately
 * NOT used — MailFake::raw() is a no-op and it has no html() override, so it
 * silently drops the Mail::html() sends this agent makes and every assertion
 * would read zero. WhatsappService is swapped for a recorder.
 */
class InvoiceCollectionAgentTest extends TestCase
{
    use RefreshDatabase;

    private WhatsappRecorder $whatsapp;

    protected function setUp(): void
    {
        parent::setUp();

        $this->whatsapp = new WhatsappRecorder();
        $this->app->instance(WhatsappService::class, $this->whatsapp);

        // A migration already seeds the registry, so update rather than insert.
        AgentRun::updateOrCreate(
            ['agent_key' => 'invoice_collection'],
            ['name' => 'Invoice Collection', 'schedule' => 'daily', 'enabled' => true, 'last_run_at' => null],
        );
    }

    private function overdueInvoice(int $days, array $overrides = []): Invoice
    {
        static $n = 0;
        $n++;

        return Invoice::create(array_merge([
            'invoice_number' => "INV-TEST-{$n}",
            'client_name'    => 'Asha Menon',
            'client_email'   => "client{$n}@example.com",
            'client_phone'   => '+919999999999',
            'items'          => [['description' => 'Retainer', 'qty' => 1, 'rate' => 50000, 'amount' => 50000]],
            'total'          => 50000,
            'currency'       => 'INR',
            'status'         => 'sent',
            'due_date'       => now()->subDays($days)->toDateString(),
        ], $overrides));
    }

    private function runAgent(): \App\Agents\AgentResult
    {
        return (new InvoiceCollectionAgent())->execute();
    }

    /** @return \Symfony\Component\Mailer\SentMessage[] */
    private function sentMails(): array
    {
        return Mail::mailer()->getSymfonyTransport()->messages()->all();
    }

    private function assertMailCount(int $expected): void
    {
        $this->assertCount($expected, $this->sentMails());
    }

    private function lastMailBody(): string
    {
        $messages = $this->sentMails();
        return end($messages)->getOriginalMessage()->getHtmlBody() ?? '';
    }

    public function test_an_invoice_days_overdue_gets_a_gentle_email_and_no_whatsapp(): void
    {
        $invoice = $this->overdueInvoice(2);

        $this->runAgent();

        $this->assertMailCount(1);
        $this->assertSame([], $this->whatsapp->sent, 'a 2-day-old invoice must not trigger WhatsApp');
        $this->assertStringContainsString('[reminder_sent:', $invoice->fresh()->notes);
    }

    public function test_a_week_overdue_invoice_escalates_to_email_plus_whatsapp(): void
    {
        // The firm rung. Before the Carbon 3 signed-diff fix this fell through
        // to 'gentle' and the WhatsApp never went out.
        $invoice = $this->overdueInvoice(5);

        $this->runAgent();

        $this->assertMailCount(1);
        $this->assertCount(1, $this->whatsapp->sent, 'a 5-day-old invoice must also go out on WhatsApp');
        $this->assertStringContainsString('[firm_sent:', $invoice->fresh()->notes);
    }

    public function test_a_long_overdue_invoice_is_escalated(): void
    {
        $invoice = $this->overdueInvoice(20);

        $this->runAgent();

        $this->assertMailCount(1);
        $this->assertCount(1, $this->whatsapp->sent);
        $this->assertStringContainsString('[escalated:', $invoice->fresh()->notes);
        $this->assertStringContainsString('URGENT', $this->whatsapp->sent[0]['message']);
    }

    public function test_the_days_overdue_shown_to_the_client_is_a_positive_number(): void
    {
        // A client reading "your invoice is -20 days overdue" is the visible
        // symptom of the signed-diff bug. Guard the rendered text, not just the
        // branch it took.
        $this->overdueInvoice(20);

        $this->runAgent();

        $this->assertStringNotContainsString('-20', $this->whatsapp->sent[0]['message']);
        $this->assertStringContainsString('20 days', $this->whatsapp->sent[0]['message']);
    }

    public function test_a_reminded_invoice_is_not_chased_again_on_the_next_run(): void
    {
        $this->overdueInvoice(2);

        $this->runAgent();
        $this->assertMailCount(1);

        // Second tick, same day: the notes marker must suppress a repeat.
        AgentRun::where('agent_key', 'invoice_collection')->update(['last_run_at' => null]);
        $this->runAgent();

        $this->assertMailCount(1);
    }

    public function test_a_paid_or_not_yet_due_invoice_is_never_chased(): void
    {
        $this->overdueInvoice(10, ['paid_at' => now(), 'status' => 'sent']);
        $this->overdueInvoice(-5);                        // due in 5 days
        $this->overdueInvoice(10, ['status' => 'draft']); // never sent

        $result = $this->runAgent();

        $this->assertMailCount(0);
        $this->assertSame([], $this->whatsapp->sent);
        // AgentResult::skipped() reports success=true by design — a no-op run is
        // not a failure — so assert on the summary, not the flag.
        $this->assertStringContainsString('Skipped', $result->summary);
    }

    public function test_an_invoice_without_a_phone_number_still_gets_the_email(): void
    {
        $this->overdueInvoice(5, ['client_phone' => null]);

        $this->runAgent();

        $this->assertMailCount(1);
        $this->assertSame([], $this->whatsapp->sent, 'no phone, no WhatsApp — but the email must still go');
    }
}

/** Records sends instead of performing them. */
class WhatsappRecorder extends WhatsappService
{
    public array $sent = [];

    public function sendText(string $to, string $message): bool
    {
        $this->sent[] = ['to' => $to, 'message' => $message];
        return true;
    }
}
