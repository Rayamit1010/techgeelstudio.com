<?php

namespace App\Agents;

use App\Models\MailAccount;

/**
 * Email identity and controlled mailbox-operation inventory.
 *
 * The agent never exposes credentials or reads mailbox contents. Message
 * compose/edit/send/discard actions are kept in the admin-authenticated
 * outbox and always remain reviewable. IMAP access remains explicitly
 * "not configured" until a provider-specific, encrypted connection exists.
 */
class EmailAccountsAgent extends BaseAgent
{
    protected function key(): string
    {
        return 'email_accounts';
    }

    protected function run(): AgentResult
    {
        $accounts = $this->configuredAccounts();
        $mailboxes = MailAccount::where('active', true)->get();
        $smtpReady = filled(config('mail.mailers.smtp.host'))
            && filled(config('mail.mailers.smtp.username'));
        $imapReady = $mailboxes->contains(fn (MailAccount $account) => filled(($account->connection ?? [])['imap_host'] ?? null)
            && filled($account->username)
            && filled(($account->connection ?? [])['password'] ?? null));

        foreach ($accounts as $account) {
            $this->info(sprintf('%s (%s): configured identity', $account['address'], $account['purpose']));
        }

        $summary = sprintf(
            '%d configured email identity(ies); SMTP %s; IMAP %s',
            count($accounts),
            $smtpReady ? 'ready' : 'not configured',
            $imapReady ? 'ready' : 'not configured',
        );

        return AgentResult::success($summary, [
            'accounts' => $accounts,
            'mailboxes' => $mailboxes->map->safeSummary()->values()->all(),
            'smtp' => $smtpReady ? 'ready' : 'not_configured',
            'imap' => $imapReady ? 'ready' : 'not_configured',
            'read_only' => false,
            'operations' => ['draft', 'edit', 'send_after_review', 'discard'],
        ]);
    }

    /** @return array<int, array{key:string,address:string,purpose:string}> */
    private function configuredAccounts(): array
    {
        $candidates = [
            ['key' => 'primary_sender', 'address' => config('mail.from.address'), 'purpose' => 'primary sender'],
            ['key' => 'smtp_username', 'address' => config('mail.mailers.smtp.username'), 'purpose' => 'SMTP account'],
            ['key' => 'admin_notifications', 'address' => config('services.admin.email'), 'purpose' => 'admin notifications'],
            ['key' => 'reports_sender', 'address' => env('REPORTS_FROM_EMAIL'), 'purpose' => 'reports sender'],
            ['key' => 'resend_sender', 'address' => env('RESEND_FROM_EMAIL'), 'purpose' => 'Resend sender'],
        ];

        $seen = [];
        $accounts = [];

        foreach ($candidates as $candidate) {
            $address = strtolower(trim((string) $candidate['address']));
            if ($address === '' || ! filter_var($address, FILTER_VALIDATE_EMAIL) || isset($seen[$address])) {
                continue;
            }

            $seen[$address] = true;
            $accounts[] = $candidate + ['address' => $address];
        }

        return $accounts;
    }
}
