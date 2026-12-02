<?php

namespace Tests\Unit;

use App\Services\MailBodyReader;
use PHPUnit\Framework\TestCase;
use RuntimeException;

class MailBodyReaderTest extends TestCase
{
    public function test_single_part_quoted_printable_soft_breaks_are_decoded(): void
    {
        $structure = (object) ['type' => 0, 'subtype' => 'PLAIN', 'encoding' => 4];
        $result = (new MailBodyReader())->read($structure, function ($section) {
            $this->assertNull($section, 'Single-part messages use the complete body, not an arbitrary MIME section.');
            return "Verification ID: TGS-PR37-38-LIVE-20261104-01\r\n\r\nSent only to Amit's own =\r\nmailbox. x=3D1";
        });
        $this->assertSame("Verification ID: TGS-PR37-38-LIVE-20261104-01\r\n\r\nSent only to Amit's own mailbox. x=1", $result);
    }

    public function test_base64_body_preserves_a_literal_zero(): void
    {
        $structure = (object) ['type' => 0, 'subtype' => 'PLAIN', 'encoding' => 3];
        $this->assertSame('0', (new MailBodyReader())->read($structure, fn () => 'MA=='));
    }

    public function test_nested_plain_part_is_preferred_over_html_and_text_attachments(): void
    {
        $structure = (object) ['type' => 1, 'parts' => [
            (object) ['type' => 0, 'subtype' => 'PLAIN', 'disposition' => 'ATTACHMENT'],
            (object) ['type' => 1, 'parts' => [
                (object) ['type' => 0, 'subtype' => 'HTML', 'encoding' => 4],
                (object) ['type' => 0, 'subtype' => 'PLAIN', 'encoding' => 3],
            ]],
        ]];
        $result = (new MailBodyReader())->read($structure, function ($section) {
            $this->assertSame('2.2', $section);
            return base64_encode('Readable nested message');
        });
        $this->assertSame('Readable nested message', $result);
    }

    public function test_html_only_messages_use_their_own_encoding(): void
    {
        $structure = (object) ['type' => 1, 'encoding' => 0, 'parts' => [
            (object) ['type' => 0, 'subtype' => 'HTML', 'encoding' => 4],
        ]];
        $this->assertSame('<p>x=1</p>', (new MailBodyReader())->read($structure, function ($section) {
            $this->assertSame('1', $section);
            return '<p>x=3D1</p>';
        }));
    }

    public function test_declared_character_set_is_converted_after_transfer_decoding(): void
    {
        $structure = (object) ['type' => 0, 'subtype' => 'PLAIN', 'encoding' => 4, 'parameters' => [
            (object) ['attribute' => 'CHARSET', 'value' => 'ISO-8859-1'],
        ]];
        $this->assertSame('café', (new MailBodyReader())->read($structure, fn () => 'caf=E9'));
    }

    public function test_named_text_attachments_are_not_shown_as_the_body(): void
    {
        $structure = (object) ['type' => 1, 'parts' => [
            (object) ['type' => 0, 'subtype' => 'PLAIN', 'parameters' => [
                (object) ['attribute' => 'name', 'value' => 'notes.txt'],
            ]],
        ]];
        $this->assertSame('', (new MailBodyReader())->read($structure, function () {
            $this->fail('An attachment must not be fetched as the message body.');
        }));
    }

    public function test_invalid_transfer_encoding_is_reported_instead_of_showing_corrupt_content(): void
    {
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('invalid Base64');
        $structure = (object) ['type' => 0, 'subtype' => 'PLAIN', 'encoding' => 3];
        (new MailBodyReader())->read($structure, fn () => 'not base64!');
    }
}
