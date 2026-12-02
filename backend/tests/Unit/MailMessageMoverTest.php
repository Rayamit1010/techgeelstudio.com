<?php

namespace Tests\Unit;

use App\Services\MailMessageMover;
use PHPUnit\Framework\TestCase;
use RuntimeException;

class MailMessageMoverTest extends TestCase
{
    private array $folders = [['mailbox' => 'INBOX'], ['mailbox' => 'INBOX.Trash'], ['mailbox' => 'INBOX.Archive']];

    public function test_trash_uses_the_actual_provider_path(): void
    {
        $this->assertSame('INBOX.Trash', (new MailMessageMover())->trashFolder($this->folders, 'INBOX'));
        $this->assertSame('Deleted Items', (new MailMessageMover())->trashFolder([['mailbox' => 'INBOX'], ['mailbox' => 'Deleted Items']], 'INBOX'));
    }

    public function test_missing_trash_fails_without_falling_back_to_permanent_delete(): void
    {
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('unique Trash folder');
        (new MailMessageMover())->trashFolder([['mailbox' => 'INBOX']], 'INBOX');
    }

    public function test_ambiguous_trash_requires_an_explicit_move(): void
    {
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('unique Trash folder');
        (new MailMessageMover())->trashFolder([['mailbox' => 'Trash'], ['mailbox' => 'INBOX.Trash']], 'INBOX');
    }

    public function test_messages_already_in_trash_cannot_be_deleted_again(): void
    {
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('permanent deletion is not supported');
        (new MailMessageMover())->trashFolder($this->folders, 'INBOX.Trash');
    }

    public function test_move_and_restore_use_uids_and_provider_paths(): void
    {
        $calls = [];
        $read = function (int $uid, int $flags) use (&$calls): object {
            $calls[] = ['read', $uid, $flags];
            return (object) ['deleted' => false];
        };
        $move = function (int $uid, string $destination, int $flags) use (&$calls): bool {
            $calls[] = ['move', $uid, $destination, $flags];
            return true;
        };
        $mover = new MailMessageMover();
        $mover->move(1003, 'INBOX', 'INBOX.Trash', $this->folders, $read, $move);
        // A copy receives a new UID in its destination folder.
        $mover->move(57, 'INBOX.Trash', 'INBOX', $this->folders, $read, $move);
        $this->assertSame([
            ['read', 1003, FT_UID], ['move', 1003, 'INBOX.Trash', CP_UID],
            ['read', 57, FT_UID], ['move', 57, 'INBOX', CP_UID],
        ], $calls);
    }

    public function test_unknown_destination_fails_before_reading_or_moving(): void
    {
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('Folder is unavailable');
        (new MailMessageMover())->move(23, 'INBOX', 'Trash', $this->folders,
            fn () => $this->fail('Unknown folder must not read mail.'), fn () => $this->fail('Unknown folder must not move mail.'));
    }

    public function test_unknown_source_fails_before_reading_or_moving(): void
    {
        $this->expectException(RuntimeException::class);
        (new MailMessageMover())->move(23, 'Missing', 'INBOX', $this->folders,
            fn () => $this->fail('Unknown source must not read mail.'), fn () => $this->fail('Unknown source must not move mail.'));
    }

    public function test_move_to_same_folder_is_rejected(): void
    {
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('already in that folder');
        (new MailMessageMover())->move(23, 'INBOX', 'INBOX', $this->folders,
            fn () => $this->fail('Same-folder move must not read mail.'), fn () => $this->fail('Same-folder move must not execute.'));
    }

    public function test_missing_uid_is_not_moved(): void
    {
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('Message was moved or removed');
        (new MailMessageMover())->move(23, 'INBOX', 'INBOX.Trash', $this->folders,
            fn () => null, fn () => $this->fail('A missing UID must not move.'));
    }

    public function test_previously_moved_uid_is_not_copied_twice(): void
    {
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('Message was moved or removed');
        (new MailMessageMover())->move(23, 'INBOX', 'INBOX.Trash', $this->folders,
            fn () => (object) ['deleted' => true], fn () => $this->fail('A deleted UID must not move again.'));
    }

    public function test_unconfirmed_move_is_reported_without_retry(): void
    {
        $calls = 0;
        try {
            (new MailMessageMover())->move(23, 'INBOX', 'INBOX.Trash', $this->folders,
                fn () => (object) ['deleted' => false], function () use (&$calls): bool { ++$calls; return false; });
            $this->fail('An unconfirmed move must fail.');
        } catch (RuntimeException $e) {
            $this->assertStringContainsString('Refresh the source and destination folders before retrying', $e->getMessage());
            $this->assertSame(1, $calls);
        }
    }
}
