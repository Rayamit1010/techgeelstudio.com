<?php

namespace Tests\Unit;

use App\Models\MailboxAccount;
use App\Services\Mailbox\HostingerMailbox;
use App\Services\Mailbox\MailboxException;
use App\Services\Mailbox\MessageReference;
use Tests\TestCase;

class MailboxSafetyTest extends TestCase
{
    public function test_reference_binds_account_folder_uid_and_uidvalidity(): void
    {
        $account = new MailboxAccount(); $account->id = 7;
        $refs = new MessageReference();
        $token = $refs->encode($account, 'INBOX', 100, 42);
        $this->assertSame(['account' => 7, 'folder' => 'INBOX', 'validity' => 100, 'uid' => 42], $refs->decode($account, $token));
        $other = new MailboxAccount(); $other->id = 8;
        $this->expectException(MailboxException::class);
        $refs->decode($other, $token);
    }

    public function test_tampered_reference_is_rejected(): void
    {
        $account = new MailboxAccount(); $account->id = 7;
        $this->expectException(MailboxException::class);
        (new MessageReference())->decode($account, 'not-an-authenticated-reference');
    }

    public function test_html_fallback_removes_scripts_images_styles_and_preserves_text(): void
    {
        $html = '<head><style>body{display:none}</style></head><p>Hello &amp; welcome</p><script>steal()</script><img src="https://tracker.invalid/pixel"><p>Next line</p>';
        $plain = HostingerMailbox::textFromHtml($html);
        $this->assertStringContainsString("Hello & welcome\n", $plain);
        $this->assertStringContainsString('Next line', $plain);
        $this->assertStringNotContainsString('steal', $plain);
        $this->assertStringNotContainsString('tracker', $plain);
        $this->assertStringNotContainsString('display:none', $plain);
    }

    public function test_mime_tree_keeps_attachments_separate_and_sanitizes_filenames(): void
    {
        if (!extension_loaded('imap')) $this->markTestSkipped('PHP IMAP required for MIME header decoding.');
        $structure = (object) ['type' => 1, 'parts' => [
            (object) ['type' => 0, 'subtype' => 'PLAIN', 'bytes' => 10, 'encoding' => 0],
            (object) ['type' => 3, 'subtype' => 'PDF', 'bytes' => 100, 'disposition' => 'ATTACHMENT',
                'dparameters' => [(object) ['attribute' => 'filename', 'value' => "../invoice\r\n.pdf"]]],
        ]];
        $adapter = new HostingerMailbox(new MessageReference());
        $method = new \ReflectionMethod($adapter, 'parts');
        $parts = $method->invoke($adapter, $structure);
        $this->assertSame('text/plain', $parts[0]['mime']);
        $this->assertFalse($parts[0]['attachment']);
        $this->assertTrue($parts[1]['attachment']);
        $this->assertSame('2', $parts[1]['part']);
        $this->assertStringNotContainsString('/', $parts[1]['name']);
        $this->assertStringNotContainsString("\r", $parts[1]['name']);
    }

    public function test_adapter_has_no_permanent_delete_or_insecure_tls_path(): void
    {
        $source = file_get_contents(app_path('Services/Mailbox/HostingerMailbox.php'));
        $this->assertStringNotContainsString('imap_expunge(', $source);
        $this->assertStringNotContainsString('novalidate-cert', $source);
        $this->assertStringContainsString('FT_UID | FT_PEEK', $source);
        $this->assertStringContainsString("\$this->select(\$imap, \$ref['folder']) !== \$ref['validity']", $source);
    }
}
