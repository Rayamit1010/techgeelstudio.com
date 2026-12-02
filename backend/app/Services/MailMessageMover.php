<?php

namespace App\Services;

use RuntimeException;

/** Recoverable IMAP moves. Never expunge a folder or permanently delete mail. */
class MailMessageMover
{
    public static function isTrash(string $folder): bool
    {
        $leaf = preg_replace('/^.*[.\\\\\/]/', '', $folder) ?: $folder;
        return in_array(strtolower($leaf), ['trash', 'deleted', 'deleted items', 'deleted messages'], true);
    }

    public function trashFolder(array $folders, string $source): string
    {
        if (self::isTrash($source)) {
            throw new RuntimeException('Message is already in Trash. Restore it or move it to another folder; permanent deletion is not supported.');
        }
        $matches = array_values(array_filter(array_column($folders, 'mailbox'), self::isTrash(...)));
        if (count($matches) !== 1) {
            throw new RuntimeException('Could not identify a unique Trash folder. Refresh folders and use Move to choose a recovery folder.');
        }
        return $matches[0];
    }

    public function move(int $uid, string $source, string $destination, array $folders, callable $overview, callable $move): void
    {
        $paths = array_column($folders, 'mailbox');
        if ($source === $destination) {
            throw new RuntimeException('Message is already in that folder.');
        }
        if (! in_array($source, $paths, true) || ! in_array($destination, $paths, true)) {
            throw new RuntimeException('Folder is unavailable. Refresh the folder list before moving mail.');
        }
        $message = $overview($uid, FT_UID);
        if (! $message || ! empty($message->deleted)) {
            throw new RuntimeException('Message was moved or removed. Refresh the folder before acting on it.');
        }
        // IMAP MOVE compatibility: copy to destination and mark only this source
        // UID deleted. Leave expunging to the provider; never erase other mail.
        if (! $move($uid, $destination, CP_UID)) {
            throw new RuntimeException('Move could not be confirmed. Refresh the source and destination folders before retrying.');
        }
    }
}
