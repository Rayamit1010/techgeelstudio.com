<?php

namespace Tests\Feature;

use App\Listeners\DkimSigningListener;
use Illuminate\Mail\Events\MessageSending;
use Symfony\Component\Mime\Email;
use Tests\TestCase;

class DkimSigningTest extends TestCase
{
    public function test_provider_signing_does_not_add_an_application_signature(): void
    {
        config(['mail.dkim.enabled' => false]);
        $message = (new Email())->from('hello@techgeekstudio.com')
            ->to('owner@example.test')->subject('Fixture')->text('Plain text')->html('<p>HTML</p>');
        $message->date(new \DateTimeImmutable('2026-11-05T00:00:00Z'));
        $message->getHeaders()->addIdHeader('Message-ID', 'fixture@example.test');
        $before = $message->toString();

        (new DkimSigningListener())->handle(new MessageSending($message));

        $this->assertFalse($message->getHeaders()->has('DKIM-Signature'));
        $this->assertSame($before, $message->toString());
    }

    public function test_missing_opt_in_uses_provider_signing(): void
    {
        config(['mail.dkim' => []]);
        $message = (new Email())->from('hello@techgeekstudio.com')
            ->to('owner@example.test')->subject('Fixture')->text('Body');
        (new DkimSigningListener())->handle(new MessageSending($message));
        $this->assertFalse($message->getHeaders()->has('DKIM-Signature'));
    }
}
