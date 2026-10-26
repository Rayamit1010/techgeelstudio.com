<?php

namespace App\Services\Mailbox;

use App\Models\MailboxAccount;

/** Live IMAP adapter. Reads never mark mail seen; deletion never expunges mail. */
class HostingerMailbox
{
    public function __construct(private MessageReference $references) {}

    public function available(): bool
    {
        return extension_loaded('imap');
    }

    private function prefix(): string
    {
        return '{'.config('mailbox.imap_host').':993/imap/ssl/validate-cert}';
    }

    private function connection(MailboxAccount $account, callable $callback): mixed
    {
        if (!$this->available()) {
            throw new MailboxException('Enable the PHP IMAP extension in hosting before connecting a mailbox.');
        }
        foreach ([IMAP_OPENTIMEOUT, IMAP_READTIMEOUT, IMAP_WRITETIMEOUT, IMAP_CLOSETIMEOUT] as $kind) {
            imap_timeout($kind, (int) config('mailbox.timeout', 15));
        }
        $imap = @imap_open($this->prefix().'INBOX', $account->email, $account->password, 0, 1, ['DISABLE_AUTHENTICATOR' => 'GSSAPI']);
        if (!$imap) {
            imap_errors();
            imap_alerts();
            throw new MailboxException('Mailbox connection failed. Check the Hostinger Email address, password and hosting IMAP access.');
        }
        try {
            return $callback($imap);
        } finally {
            @imap_close($imap); // No CL_EXPUNGE: never erase other clients’ deleted messages.
            imap_errors();
            imap_alerts();
        }
    }

    private function foldersOn($imap): array
    {
        $rows = @imap_getmailboxes($imap, $this->prefix(), '*');
        if ($rows === false) throw new MailboxException('Could not list mailbox folders. Try again.');
        $folders = [];
        foreach ($rows as $row) {
            if ($row->attributes & LATT_NOSELECT) continue;
            $id = substr($row->name, strlen($this->prefix()));
            $name = imap_mutf7_to_utf8($id) ?: $id;
            $leaf = strtolower(($row->delimiter ? last(explode($row->delimiter, $name)) : $name));
            $role = match ($leaf) {
                'inbox' => 'inbox', 'sent', 'sent items', 'sent messages' => 'sent',
                'trash', 'deleted', 'deleted items', 'deleted messages' => 'trash',
                'drafts', 'draft' => 'drafts', 'spam', 'junk', 'junk email' => 'spam',
                'archive', 'archives' => 'archive', default => 'custom',
            };
            $folders[] = ['id' => $id, 'name' => $name, 'role' => $role];
        }
        return $folders;
    }

    public function folders(MailboxAccount $account): array
    {
        return $this->connection($account, fn ($imap) => $this->foldersOn($imap));
    }

    private function select($imap, string $folder): int
    {
        if (!@imap_reopen($imap, $this->prefix().$folder)) {
            throw new MailboxException('Folder is unavailable. Refresh the folder list.', 409);
        }
        $status = @imap_status($imap, $this->prefix().$folder, SA_UIDVALIDITY);
        if (!$status || !$status->uidvalidity) throw new MailboxException('Could not verify the folder identity.');
        return (int) $status->uidvalidity;
    }

    public function messages(MailboxAccount $account, string $folder, string $search, int $page): array
    {
        return $this->connection($account, function ($imap) use ($account, $folder, $search, $page) {
            if (!in_array($folder, array_column($this->foldersOn($imap), 'id'), true)) {
                throw new MailboxException('Folder not found.', 404);
            }
            $validity = $this->select($imap, $folder);
            $criteria = 'UNDELETED';
            if ($search !== '') $criteria .= ' TEXT "'.addcslashes($search, '\\"').'"';
            $uids = @imap_sort($imap, SORTARRIVAL, 1, SE_UID, $criteria, 'UTF-8');
            if ($uids === false && imap_last_error()) throw new MailboxException('Message search failed. Try a shorter search.');
            $uids = $uids ?: [];
            $selected = array_slice($uids, ($page - 1) * 25, 25);
            $items = [];
            foreach ($selected as $uid) {
                $rows = @imap_fetch_overview($imap, (string) $uid, FT_UID);
                if (!$rows) continue; // Another mail client may have moved it meanwhile.
                $row = $rows[0];
                $items[] = [
                    'reference' => $this->references->encode($account, $folder, $validity, (int) $uid),
                    'subject' => $this->decodeHeader($row->subject ?? '(No subject)'),
                    'from' => $this->decodeHeader($row->from ?? ''),
                    'date' => isset($row->udate) ? gmdate('c', $row->udate) : null,
                    'seen' => (bool) ($row->seen ?? false), 'flagged' => (bool) ($row->flagged ?? false),
                ];
            }
            return ['items' => $items, 'total' => count($uids), 'page' => $page, 'per_page' => 25];
        });
    }

    private function referenced(MailboxAccount $account, string $token, callable $callback): mixed
    {
        $ref = $this->references->decode($account, $token);
        return $this->connection($account, function ($imap) use ($ref, $callback) {
            if ($this->select($imap, $ref['folder']) !== $ref['validity']) {
                throw new MailboxException('Mailbox changed. Refresh before acting on this message.', 409);
            }
            $rows = @imap_fetch_overview($imap, (string) $ref['uid'], FT_UID);
            if (!$rows || ($rows[0]->deleted ?? false)) throw new MailboxException('Message was moved or removed. Refresh the folder.', 409);
            return $callback($imap, $ref);
        });
    }

    public function message(MailboxAccount $account, string $token): array
    {
        return $this->referenced($account, $token, function ($imap, $ref) use ($token) {
            $raw = @imap_fetchheader($imap, $ref['uid'], FT_UID);
            $structure = @imap_fetchstructure($imap, $ref['uid'], FT_UID);
            if ($raw === false || !$structure) throw new MailboxException('Could not load this message.');
            $headers = imap_rfc822_parse_headers($raw);
            $parts = $this->parts($structure);
            $body = ''; $html = ''; $attachments = []; $truncated = false;
            foreach ($parts as $part) {
                if ($part['attachment']) {
                    $attachments[] = ['part' => $part['part'], 'name' => $part['name'], 'bytes' => $part['bytes']];
                    continue;
                }
                if (!in_array($part['mime'], ['text/plain', 'text/html'], true)) continue;
                if ($part['bytes'] > config('mailbox.max_body_bytes')) { $truncated = true; continue; }
                $text = $this->fetchPart($imap, $ref['uid'], $part);
                if (strlen($body) + strlen($html) + strlen($text) > config('mailbox.max_body_bytes')) { $truncated = true; break; }
                if ($part['mime'] === 'text/plain') $body .= $text."\n";
                else $html .= $text."\n";
            }
            // Never deliver executable HTML, remote images or tracking pixels to the client.
            if (trim($body) === '' && $html !== '') {
                $body = self::textFromHtml($html);
            }
            return [
                'reference' => $token, 'subject' => $this->decodeHeader($headers->subject ?? '(No subject)'),
                'from' => $this->addresses($headers->from ?? []), 'to' => $this->addresses($headers->to ?? []),
                'reply_to' => $this->addresses($headers->reply_to ?? $headers->from ?? []),
                'message_id' => $this->messageId($headers->message_id ?? ''),
                'date' => $headers->date ?? '', 'body' => trim($body), 'attachments' => $attachments,
                'truncated' => $truncated,
            ];
        });
    }

    public function flags(MailboxAccount $account, string $token, bool $seen): void
    {
        $this->referenced($account, $token, function ($imap, $ref) use ($seen) {
            $ok = $seen ? @imap_setflag_full($imap, (string) $ref['uid'], '\\Seen', ST_UID)
                : @imap_clearflag_full($imap, (string) $ref['uid'], '\\Seen', ST_UID);
            if (!$ok) throw new MailboxException('Could not change read status.');
        });
    }

    public function move(MailboxAccount $account, string $token, string $destination, bool $trash = false): void
    {
        $this->referenced($account, $token, function ($imap, $ref) use ($destination, $trash) {
            $folders = $this->foldersOn($imap);
            if ($trash) {
                $target = collect($folders)->firstWhere('role', 'trash');
                if (!$target) throw new MailboxException('No Trash folder was recognised. Use Move to choose a recovery folder in your mailbox.', 422);
                $destination = $target['id'];
            }
            if ($destination === $ref['folder']) throw new MailboxException('Message is already in that folder. Permanent deletion is not supported.', 422);
            if (!in_array($destination, array_column($folders, 'id'), true)) throw new MailboxException('Destination folder not found.', 404);
            // Copies to destination then marks only the source UID deleted. No global expunge.
            if (!@imap_mail_move($imap, (string) $ref['uid'], $destination, CP_UID)) {
                throw new MailboxException('Move could not be confirmed. Refresh both folders before retrying.', 409);
            }
        });
    }

    public function attachment(MailboxAccount $account, string $token, string $partId): array
    {
        return $this->referenced($account, $token, function ($imap, $ref) use ($partId) {
            $structure = @imap_fetchstructure($imap, $ref['uid'], FT_UID);
            if (!$structure) throw new MailboxException('Could not load message attachments.');
            foreach ($this->parts($structure) as $part) {
                if ($part['part'] !== $partId || !$part['attachment']) continue;
                if ($part['bytes'] > config('mailbox.max_attachment_bytes')) throw new MailboxException('Attachment exceeds the 10 MB download limit. Open it in webmail.', 422);
                return ['name' => $part['name'], 'content' => $this->fetchPart($imap, $ref['uid'], $part, false)];
            }
            throw new MailboxException('Attachment not found.', 404);
        });
    }

    public function appendSent(MailboxAccount $account, string $raw): bool
    {
        return $this->connection($account, function ($imap) use ($raw) {
            $sent = collect($this->foldersOn($imap))->firstWhere('role', 'sent');
            return $sent && @imap_append($imap, $this->prefix().$sent['id'], $raw, '\\Seen');
        });
    }

    public static function textFromHtml(string $html): string
    {
        $html = preg_replace('~<(script|style|head)\b[^>]*>.*?</\1>~is', '', $html);
        return html_entity_decode(strip_tags(preg_replace('~<(?:br\s*/?|/p|/div|/tr)>~i', "\n", $html)), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }

    private function decodeHeader(string $value): string
    {
        $out = '';
        foreach (imap_mime_header_decode($value) ?: [] as $chunk) {
            $charset = strtolower($chunk->charset) === 'default' ? 'UTF-8' : $chunk->charset;
            try { $out .= mb_convert_encoding($chunk->text, 'UTF-8', $charset); }
            catch (\ValueError) { $out .= mb_convert_encoding($chunk->text, 'UTF-8', 'UTF-8'); }
        }
        return $out;
    }

    private function addresses(array $addresses): array
    {
        $result = [];
        foreach ($addresses as $address) {
            $email = ($address->mailbox ?? '').'@'.($address->host ?? '');
            if (filter_var($email, FILTER_VALIDATE_EMAIL)) $result[] = $email;
        }
        return array_values(array_unique($result));
    }

    private function messageId(string $value): ?string
    {
        return preg_match('/^<([^<>\s\x00-\x1f]+@[^<>\s\x00-\x1f]+)>$/D', $value, $m) && strlen($value) <= 998 ? $m[1] : null;
    }

    private function parts(object $part, string $number = '', int $depth = 0): array
    {
        if ($depth > 10) throw new MailboxException('Message nesting is too complex. Open it in webmail.', 422);
        $params = [];
        foreach (array_merge($part->parameters ?? [], $part->dparameters ?? []) as $p) $params[strtolower($p->attribute)] = $p->value;
        $attachment = strtoupper($part->disposition ?? '') === 'ATTACHMENT' || isset($params['filename']) || isset($params['name']);
        if (isset($part->parts) && !$attachment && ($part->type ?? 0) === 1) {
            $out = [];
            foreach ($part->parts as $i => $child) {
                $out = array_merge($out, $this->parts($child, ($number === '' ? '' : $number.'.').($i + 1), $depth + 1));
                if (count($out) > 100) throw new MailboxException('Too many MIME parts. Open this message in webmail.', 422);
            }
            return $out;
        }
        $name = $this->decodeHeader($params['filename'] ?? $params['name'] ?? 'attachment');
        $name = preg_replace('/[\x00-\x1f\x7f\/\\\\]/u', '_', $name) ?: 'attachment';
        return [[
            'part' => $number ?: '1', 'attachment' => $attachment || ($part->type ?? 0) > 1,
            'name' => mb_substr($name, 0, 150), 'bytes' => (int) ($part->bytes ?? 0),
            'encoding' => (int) ($part->encoding ?? 0), 'charset' => $params['charset'] ?? 'UTF-8',
            'mime' => (($part->type ?? 0) === 0 ? 'text/' : 'other/').strtolower($part->subtype ?? 'plain'),
        ]];
    }

    private function fetchPart($imap, int $uid, array $part, bool $text = true): string
    {
        $raw = @imap_fetchbody($imap, $uid, $part['part'], FT_UID | FT_PEEK);
        if ($raw === false) throw new MailboxException('Could not read message content.');
        if (strlen($raw) > config($text ? 'mailbox.max_body_bytes' : 'mailbox.max_attachment_bytes')) throw new MailboxException('Message part exceeds the download limit.', 422);
        $decoded = match ($part['encoding']) { 3 => base64_decode($raw, true), 4 => quoted_printable_decode($raw), default => $raw };
        if ($decoded === false) throw new MailboxException('Message content is malformed.', 422);
        if (!$text) return $decoded;
        try { return mb_convert_encoding($decoded, 'UTF-8', $part['charset']); }
        catch (\ValueError) { return mb_convert_encoding($decoded, 'UTF-8', 'UTF-8'); }
    }
}
