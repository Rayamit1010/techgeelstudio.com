<?php

namespace App\Services;

use App\Models\MailAccount;
use App\Models\MailRule;
use RuntimeException;

class MailRuleService
{
    public function __construct(private MailAccountService $mail) {}

    public function run(MailRule $rule, int $limit = 50): array
    {
        $account = $rule->account;
        if (! $account || ! $account->active || ! $rule->enabled) return ['matched' => 0, 'applied' => 0];
        if ($rule->action === 'move' && ! $rule->destination) throw new RuntimeException('A destination folder is required for move rules.');
        $messages = $this->mail->messages($account, $rule->folder, null, $limit);
        $matched = $applied = 0;
        foreach ($messages as $message) {
            if (! $this->matches($rule, $message)) continue;
            $matched++;
            if ($rule->action === 'mark_read') $this->mail->updateFlags($account, $rule->folder, $message['uid'], ['seen' => true]);
            if ($rule->action === 'flag') $this->mail->updateFlags($account, $rule->folder, $message['uid'], ['flagged' => true]);
            if ($rule->action === 'move') $this->mail->move($account, $rule->folder, $message['uid'], $rule->destination);
            $applied++;
        }
        $rule->forceFill(['run_count' => $rule->run_count + $applied, 'last_run_at' => now(), 'last_error' => null])->save();
        return compact('matched', 'applied');
    }

    private function matches(MailRule $rule, array $message): bool
    {
        $from = mb_strtolower((string) ($message['from'] ?? ''));
        $subject = mb_strtolower((string) ($message['subject'] ?? ''));
        return (! $rule->from_contains || str_contains($from, mb_strtolower($rule->from_contains)))
            && (! $rule->subject_contains || str_contains($subject, mb_strtolower($rule->subject_contains)));
    }
}
