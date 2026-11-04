<?php

namespace App\Services;

use RuntimeException;

/** Fetch and parse headers for the same UID used by the message body. */
class MailHeaderReader
{
    public function read(int $uid, callable $fetch): array
    {
        $raw = $fetch($uid, FT_UID);
        if (! is_string($raw) || $raw === '') {
            throw new RuntimeException('Could not read the message headers.');
        }
        $header = imap_rfc822_parse_headers($raw);

        return [
            'subject' => $this->decode($header->subject ?? ''),
            'from' => $this->decode($header->fromaddress ?? ''),
            'to' => $this->decode($header->toaddress ?? ''),
            'reply_to' => $this->decode($header->reply_toaddress ?? ''),
            'cc' => $this->decode($header->ccaddress ?? ''),
        ];
    }

    private function decode(string $value): string
    {
        return implode('', array_map(fn ($part) => $part->text ?? '', imap_mime_header_decode($value) ?: []));
    }
}
