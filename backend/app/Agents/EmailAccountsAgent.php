<?php

namespace App\Agents;

use App\Models\MailboxAccount;
use Illuminate\Support\Facades\Schema;

/**
 * Email identity and controlled mailbox-operation inventory.
 *
 * The agent never exposes credentials or reads mailbox contents. Message
 * Automated checks remain metadata-only. Mail reading, replies and reversible
 * moves are performed by the signed-in owner in the mailbox workspace.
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
        $smtpReady = filled(config('mail.mailers.smtp.host'))
            && filled(config('mail.mailers.smtp.username'));
        $connected = Schema::hasTable('mailbox_accounts') ? MailboxAccount::count() : 0;
        $imapAvailable = extension_loaded('imap');

        foreach ($accounts as $account) {
            $this->info(sprintf('%s (%s): configured identity', $account['address'], $account['purpose']));
        }

        $summary = sprintf(
            '%d configured identity(ies); campaign SMTP %s (not tested); %d connected workspace mailbox(es); IMAP extension %s',
            count($accounts),
            $smtpReady ? 'configured' : 'not configured',
            $connected,
            $imapAvailable ? 'available' : 'missing',
        );

        return AgentResult::success($summary, [
            'accounts' => $accounts,
            'smtp' => $smtpReady ? 'configured_not_tested' : 'not_configured',
            'imap' => !$imapAvailable ? 'extension_missing' : ($connected ? 'configured_not_tested' : 'not_configured'),
            'connected_mailboxes' => $connected,
            'read_only' => true,
            'workspace' => '/dashboard/email-accounts',
            'human_operated_features' => ['folders', 'search', 'read', 'attachments', 'reply', 'draft', 'send_after_review', 'mark_read', 'move', 'trash', 'restore'],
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
            $accounts[] = array_replace($candidate, ['address' => $address]);
        }

        return $accounts;
    }
}
