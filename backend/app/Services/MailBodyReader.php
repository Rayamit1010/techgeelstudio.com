<?php

namespace App\Services;

use RuntimeException;
use ValueError;

/** Select and decode a readable MIME part without opening a mailbox. */
class MailBodyReader
{
    public function read(object $structure, callable $fetch): string
    {
        $parts = $this->textParts($structure);
        foreach (['PLAIN', 'HTML'] as $subtype) {
            foreach ($parts as $part) {
                if (strtoupper((string) ($part['mime']->subtype ?? 'PLAIN')) !== $subtype) continue;
                $body = $fetch($part['section']);
                if ($body === false) throw new RuntimeException('Could not read the message body.');
                $body = $this->decode($body, $part['mime']);
                if ($body !== '') return $body;
            }
        }
        return '';
    }

    private function textParts(object $part, ?string $section = null): array
    {
        if (strcasecmp((string) ($part->disposition ?? ''), 'attachment') === 0) return [];
        foreach (array_merge($part->parameters ?? [], $part->dparameters ?? []) as $parameter) {
            if (in_array(strtolower((string) ($parameter->attribute ?? '')), ['name', 'filename'], true)) return [];
        }
        if ((int) ($part->type ?? 0) === 1) {
            $parts = [];
            foreach ($part->parts ?? [] as $index => $child) {
                $number = $section === null ? (string) ($index + 1) : $section . '.' . ($index + 1);
                $parts = array_merge($parts, $this->textParts($child, $number));
            }
            return $parts;
        }
        return (int) ($part->type ?? 0) === 0 ? [['section' => $section, 'mime' => $part]] : [];
    }

    private function decode(string $body, object $part): string
    {
        $body = match ((int) ($part->encoding ?? 0)) {
            3 => base64_decode($body, true),
            4 => quoted_printable_decode($body),
            default => $body,
        };
        if ($body === false) throw new RuntimeException('The message body has invalid Base64 encoding.');
        foreach ($part->parameters ?? [] as $parameter) {
            if (strcasecmp((string) ($parameter->attribute ?? ''), 'charset') !== 0) continue;
            try {
                return mb_convert_encoding($body, 'UTF-8', (string) $parameter->value);
            } catch (ValueError) {
                throw new RuntimeException('The message body uses an unsupported character set.');
            }
        }
        return $body;
    }
}
