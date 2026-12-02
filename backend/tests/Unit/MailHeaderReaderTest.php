<?php

namespace Tests\Unit;

use App\Services\MailHeaderReader;
use PHPUnit\Framework\TestCase;
use RuntimeException;

class MailHeaderReaderTest extends TestCase
{
    public function test_uid_larger_than_message_count_is_fetched_in_uid_mode(): void
    {
        $mailbox = [9001 => "Subject: Selected message\r\nFrom: sender@example.com\r\nTo: owner@example.com\r\n\r\n"];
        $headers = (new MailHeaderReader())->read(9001, function ($id, $flags) use ($mailbox) {
            $this->assertSame(9001, $id);
            $this->assertSame(FT_UID, $flags);
            return $mailbox[$id] ?? false;
        });
        $this->assertSame('Selected message', $headers['subject']);
        $this->assertStringContainsString('sender@example.com', $headers['from']);
    }

    public function test_sequence_reordering_cannot_select_another_messages_headers(): void
    {
        $headers = (new MailHeaderReader())->read(23, function ($id, $flags) {
            return $flags === FT_UID && $id === 23
                ? "Subject: Correct UID\r\nFrom: correct@example.com\r\n\r\n"
                : "Subject: Different sequence position\r\nFrom: wrong@example.com\r\n\r\n";
        });
        $this->assertSame('Correct UID', $headers['subject']);
        $this->assertStringNotContainsString('wrong@example.com', $headers['from']);
    }

    public function test_folded_and_encoded_headers_preserve_reply_to_and_cc(): void
    {
        $raw = "Subject: =?UTF-8?Q?R=C3=A9sum=C3=A9?=\r\n"
            . "From: Sender <sender@example.com>\r\nTo: Owner <owner@example.com>\r\n"
            . "Reply-To: Replies <replies@example.com>\r\n"
            . "Cc: First <first@example.com>,\r\n Second <second@example.com>\r\n\r\n";
        $headers = (new MailHeaderReader())->read(23, fn () => $raw);
        $this->assertSame('Résumé', $headers['subject']);
        $this->assertStringContainsString('replies@example.com', $headers['reply_to']);
        $this->assertStringContainsString('owner@example.com', $headers['to']);
        $this->assertStringContainsString('first@example.com', $headers['cc']);
        $this->assertStringContainsString('second@example.com', $headers['cc']);
    }

    public function test_failed_fetch_is_reported_instead_of_returning_empty_headers(): void
    {
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('Could not read the message headers.');
        (new MailHeaderReader())->read(23, fn () => false);
    }

    public function test_empty_fetch_is_reported_instead_of_returning_empty_headers(): void
    {
        $this->expectException(RuntimeException::class);
        (new MailHeaderReader())->read(23, fn () => '');
    }
}
