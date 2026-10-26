<?php

namespace App\Services\Mailbox;

use App\Models\MailboxAccount;
use Illuminate\Support\Facades\Crypt;

/** UIDs are meaningful only within a mailbox and its UIDVALIDITY epoch. */
class MessageReference
{
    public function encode(MailboxAccount $account, string $folder, int $validity, int $uid): string
    {
        return Crypt::encryptString(json_encode([
            'account' => $account->id, 'folder' => $folder, 'validity' => $validity, 'uid' => $uid,
        ], JSON_THROW_ON_ERROR));
    }

    public function decode(MailboxAccount $account, string $token): array
    {
        try {
            $ref = json_decode(Crypt::decryptString($token), true, 8, JSON_THROW_ON_ERROR);
            if (($ref['account'] ?? null) !== $account->id || !is_string($ref['folder'] ?? null)
                || !is_int($ref['validity'] ?? null) || !is_int($ref['uid'] ?? null) || $ref['uid'] < 1) {
                throw new \RuntimeException();
            }
            return $ref;
        } catch (\Throwable) {
            throw new MailboxException('Invalid message reference. Refresh the folder.', 422);
        }
    }
}
