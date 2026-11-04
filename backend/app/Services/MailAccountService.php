<?php

namespace App\Services;

use App\Models\MailAccount;
use Illuminate\Support\Facades\Mail;
use RuntimeException;

/** Live IMAP/SMTP operations for an encrypted mailbox account. */
class MailAccountService
{
    public function test(MailAccount $account): array
    {
        if (! function_exists('imap_open')) {
            throw new RuntimeException('PHP IMAP is not enabled on the hosting runtime. Enable the IMAP extension before testing mailbox access.');
        }
        $folders = $this->folders($account);
        $account->update(['status' => 'ready']);
        return ['status' => 'ready', 'folders' => count($folders), 'message' => 'IMAP connection verified.'];
    }
    public function folders(MailAccount $account): array
    {
        $stream = $this->open($account, 'INBOX');
        try {
            return $this->foldersOn($stream, $account);
        } finally { @imap_close($stream); }
    }

    private function foldersOn(mixed $stream, MailAccount $account): array
    {
        $prefix = $this->mailboxPrefix($account);
        $rows = @imap_getmailboxes($stream, $prefix, '*');
        if ($rows === false) throw new RuntimeException('Could not list mailbox folders. Refresh before moving mail.');
        $folders = [];
        foreach ($rows as $row) {
            if ($row->attributes & LATT_NOSELECT) continue;
            // Keep the provider's wire path for operations; decode only labels.
            $path = substr($row->name, strlen($prefix));
            $folders[] = ['name' => $this->folderLabel($this->decodeFolder($path)), 'mailbox' => $path];
        }
        return $folders;
    }

    public function messages(MailAccount $account, string $folder = 'INBOX', ?string $search = null, int $limit = 50): array
    {
        $stream = $this->open($account, $folder);
        try {
            $criteria = 'UNDELETED' . ($search ? ' TEXT "' . addcslashes($search, '\\"') . '"' : '');
            $uids = @imap_search($stream, $criteria, SE_UID) ?: [];
            rsort($uids, SORT_NUMERIC);
            $rows = [];
            foreach (array_slice($uids, 0, max(1, min($limit, 100))) as $uid) {
                $overview = @imap_fetch_overview($stream, (string) $uid, FT_UID)[0] ?? null;
                if ($overview && empty($overview->deleted)) $rows[] = $this->overview((int) $uid, $overview);
            }
            return $rows;
        } finally { @imap_close($stream); }
    }

    public function message(MailAccount $account, string $folder, int $uid): array
    {
        $stream = $this->open($account, $folder);
        try {
            $overview = @imap_fetch_overview($stream, (string) $uid, FT_UID)[0] ?? null;
            if (! $overview || ! empty($overview->deleted)) throw new RuntimeException('Message not found. Refresh the folder.');
            $structure = @imap_fetchstructure($stream, $uid, FT_UID);
            if (! $structure) throw new RuntimeException('Could not read the message structure.');
            $body = (new MailBodyReader())->read($structure, fn (?string $section) => $section === null
                ? @imap_body($stream, $uid, FT_UID)
                : @imap_fetchbody($stream, $uid, $section, FT_UID));
            return $this->overview($uid, $overview) + [
                'body' => $body,
                'headers' => $this->headers($stream, $uid),
            ];
        } finally { @imap_close($stream); }
    }

    public function updateFlags(MailAccount $account, string $folder, int $uid, array $flags): void
    {
        $stream = $this->open($account, $folder);
        try {
            foreach (['seen' => '\\Seen', 'flagged' => '\\Flagged', 'answered' => '\\Answered'] as $key => $imapFlag) {
                if (! array_key_exists($key, $flags)) continue;
                $method = $flags[$key] ? 'imap_setflag_full' : 'imap_clearflag_full';
                if (! @$method($stream, (string) $uid, $imapFlag, ST_UID)) throw new RuntimeException("Could not update {$key} flag.");
            }
        } finally { @imap_close($stream); }
    }

    public function move(MailAccount $account, string $folder, int $uid, string $destination): void
    {
        $stream = $this->open($account, $folder);
        try {
            $this->assertFolder($destination);
            $this->moveOn($stream, $folder, $uid, $destination, $this->foldersOn($stream, $account));
        } finally { @imap_close($stream); }
    }

    public function delete(MailAccount $account, string $folder, int $uid): string
    {
        $stream = $this->open($account, $folder);
        try {
            $folders = $this->foldersOn($stream, $account);
            $destination = (new MailMessageMover())->trashFolder($folders, $folder);
            $this->moveOn($stream, $folder, $uid, $destination, $folders);
            return $destination;
        } finally { @imap_close($stream); }
    }

    private function moveOn(mixed $stream, string $folder, int $uid, string $destination, array $folders): void
    {
        (new MailMessageMover())->move($uid, $folder, $destination, $folders,
            fn (int $messageUid, int $flags) => @imap_fetch_overview($stream, (string) $messageUid, $flags)[0] ?? null,
            fn (int $messageUid, string $target, int $flags) => @imap_mail_move($stream, (string) $messageUid, $target, $flags));
    }

    public function send(MailAccount $account, array $data): void
    {
        $connection = (array) ($account->connection ?? []);
        $smtpHost = $connection['smtp_host'] ?? null;
        $password = $connection['password'] ?? null;
        if (! $smtpHost || ! $password) throw new RuntimeException('SMTP host and mailbox password/app-password are required to send.');
        $mailer = 'mail_account_' . $account->id;
        config(["mail.mailers.{$mailer}" => [
            'transport' => 'smtp', 'host' => $smtpHost,
            'port' => (int) ($connection['smtp_port'] ?? 587),
            'encryption' => ($connection['smtp_encryption'] ?? 'tls') === 'none' ? null : ($connection['smtp_encryption'] ?? 'tls'),
            'username' => $account->username ?: $account->address, 'password' => $password, 'timeout' => 30,
        ]]);
        Mail::mailer($mailer)->send([], [], function ($message) use ($data, $account) {
            $message->to($data['to'])->subject($data['subject'])->from($account->address, $data['from_name'] ?? $account->name);
            if (! empty($data['cc'])) $message->cc($data['cc']);
            isset($data['html_body']) && $data['html_body'] !== null ? $message->html($data['html_body']) : $message->text($data['text_body'] ?? '');
        });
    }

    private function open(MailAccount $account, string $folder): mixed
    {
        if (! function_exists('imap_open')) throw new RuntimeException('PHP IMAP extension is not enabled on this runtime.');
        $this->assertFolder($folder);
        $connection = (array) ($account->connection ?? []);
        $host = $connection['imap_host'] ?? null; $port = (int) ($connection['imap_port'] ?? 993);
        $encryption = $connection['imap_encryption'] ?? 'ssl';
        if (! $host || ! $account->username || empty($connection['password'])) throw new RuntimeException('IMAP host, username and mailbox password/app-password are required.');
        $flags = $encryption === 'none' ? '' : '/' . $encryption;
        $stream = @imap_open(sprintf('{%s:%d/imap%s}%s', $host, $port, $flags, $folder), $account->username, $connection['password']);
        if (! $stream) throw new RuntimeException('IMAP connection failed: ' . mb_substr((string) imap_last_error(), 0, 200));
        return $stream;
    }

    private function mailboxPrefix(MailAccount $account): string
    {
        $c = (array) ($account->connection ?? []); $flags = ($c['imap_encryption'] ?? 'ssl') === 'none' ? '' : '/' . ($c['imap_encryption'] ?? 'ssl');
        return sprintf('{%s:%d/imap%s}', $c['imap_host'], (int) ($c['imap_port'] ?? 993), $flags);
    }
    private function assertFolder(string $folder): void { if ($folder === '' || strlen($folder) > 200 || preg_match('/[\r\n{}]/', $folder)) throw new RuntimeException('Invalid mailbox folder.'); }
    private function overview(int $uid, object $o): array { return ['uid'=>$uid,'message_id'=>$o->message_id??null,'subject'=>$this->decodeHeader($o->subject??''),'from'=>$this->decodeHeader($o->from??''),'to'=>$this->decodeHeader($o->to??''),'date'=>$o->date??null,'seen'=>!empty($o->seen),'flagged'=>!empty($o->flagged),'answered'=>!empty($o->answered),'size'=>(int)($o->size??0)]; }
    private function headers(mixed $stream, int $uid): array
    {
        return (new MailHeaderReader())->read($uid, fn (int $messageUid, int $flags) => @imap_fetchheader($stream, $messageUid, $flags));
    }
    private function decodeFolder(string $folder): string { return function_exists('imap_utf7_decode') ? imap_utf7_decode($folder) : $folder; }
    private function folderLabel(string $folder): string
    {
        $leaf = preg_replace('/^.*[.\\\\\/]/', '', $folder) ?: $folder;
        return match (strtolower($leaf)) {
            'inbox' => 'Inbox', 'sent', 'sent items' => 'Sent', 'drafts' => 'Drafts',
            'junk', 'spam' => 'Spam', 'trash', 'deleted', 'deleted items', 'deleted messages' => 'Trash', default => $leaf,
        };
    }
    private function decodeHeader(string $value): string { return function_exists('imap_mime_header_decode') ? implode('', array_map(fn($p)=>$p->text??'', imap_mime_header_decode($value))) : $value; }
}

