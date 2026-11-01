<?php

namespace App\Services;

use App\Models\AgentMemory;
use App\Models\AgentOutbox;
use App\Models\MailAccount;
use Illuminate\Support\Str;

/** Safe triage, drafting, and feedback memory for the Email Reply Agent. */
class EmailReplyAgentService
{
    public function __construct(private MailAccountService $mail, private AiProviderService $ai) {}

    public function triage(array $message): array
    {
        $from = strtolower((string) ($message['from'] ?? ''));
        $subject = trim((string) ($message['subject'] ?? ''));
        $body = trim((string) ($message['body'] ?? ''));
        $haystack = strtolower($subject . "\n" . $body);
        $local = strtolower((string) Str::before($from, '@'));

        $skip = false;
        $reasons = [];
        foreach (config('email_agent.skip_senders', []) as $sender) {
            if (Str::contains($local, strtolower($sender))) {
                $skip = true;
                $reasons[] = 'automated sender';
                break;
            }
        }
        if (Str::contains($haystack, ['unsubscribe', 'automated message', 'do not reply'])) {
            $skip = true;
            $reasons[] = 'automated or bulk-mail language';
        }

        $category = 'general';
        $matches = [
            'sales' => ['pricing', 'quote', 'proposal', 'marketing', 'seo', 'services', 'budget'],
            'support' => ['issue', 'error', 'help', 'not working', 'problem', 'bug'],
            'billing' => ['invoice', 'payment', 'refund', 'gst', 'billing'],
            'partnership' => ['partnership', 'collaborate', 'agency', 'referral'],
            'spam' => ['casino', 'crypto offer', 'viagra', 'guest post paid'],
        ];
        foreach ($matches as $name => $words) {
            if (Str::contains($haystack, $words)) {
                $category = $name;
                break;
            }
        }
        if ($category === 'spam') {
            $skip = true;
            $reasons[] = 'spam-like content';
        }

        $priority = Str::contains($haystack, ['urgent', 'asap', 'today', 'production down', 'payment overdue'])
            ? 'high' : ($category === 'support' ? 'normal' : 'low');
        $confidence = $skip ? 96 : ($category === 'general' ? 55 : 82);

        return [
            'category' => $category,
            'priority' => $priority,
            'skip_reply' => $skip,
            'confidence' => $confidence,
            'reasons' => array_values(array_unique($reasons)),
            'suggested_action' => $skip ? 'skip' : ($priority === 'high' ? 'review urgently' : 'draft reply'),
        ];
    }

    public function createDraft(MailAccount $account, string $folder, int $uid): array
    {
        $message = $this->mail->message($account, $folder, $uid);
        $triage = $this->triage($message);
        if ($triage['skip_reply']) {
            return ['draft' => null, 'message' => 'Reply skipped by safe triage.', 'triage' => $triage];
        }

        $recipient = $this->extractAddress((string) ($message['from'] ?? ''));
        if (! $recipient) {
            return ['draft' => null, 'message' => 'Reply skipped because the sender address could not be identified.', 'triage' => $triage];
        }
        $subject = trim((string) ($message['subject'] ?? ''));
        $subject = Str::startsWith(strtolower($subject), 're:') ? $subject : 'Re: ' . $subject;
        $body = $this->fallbackBody($triage['category']);

        if (config('email_agent.ai_drafting')) {
            try {
                $facts = $this->facts();
                $body = $this->ai->chat(
                    "Draft a concise professional reply. Never invent facts. If the request needs an unknown fact, say it needs confirmation.\n\nIncoming message:\n" . mb_substr((string) ($message['body'] ?? ''), 0, (int) config('email_agent.max_source_chars', 12000)),
                    "You are TechGeekStudio's Email Reply Agent. Use only these verified facts:\n{$facts}\nReply as plain text. Do not send the email.",
                    [], 700, 'small'
                );
            } catch (\Throwable) {
                // A provider outage must not prevent a safe, reviewable draft.
            }
        }

        $fingerprint = hash('sha256', implode(':', ['email_reply', $account->id, $folder, $uid, $subject]));
        $existing = AgentOutbox::where('agent_key', 'email_reply')->where('fingerprint', $fingerprint)->where('status', AgentOutbox::PENDING)->first();
        if ($existing) {
            return ['draft' => $existing, 'message' => 'An existing reply draft is already waiting for review.', 'triage' => $triage];
        }

        $draft = AgentOutbox::create([
            'agent_key' => 'email_reply',
            'mail_account_id' => $account->id,
            'source_folder' => $folder,
            'source_uid' => $uid,
            'channel' => 'email',
            'to' => [$recipient],
            'from_address' => $account->address,
            'from_name' => $account->name,
            'subject' => mb_substr($subject, 0, 500),
            'text_body' => trim($body),
            'triage' => $triage,
            'confidence' => $triage['confidence'],
            'learning_state' => 'pending_review',
            'fingerprint' => $fingerprint,
        ]);

        return ['draft' => $draft->fresh(), 'message' => 'Reply draft created for review.', 'triage' => $triage];
    }

    public function learn(AgentOutbox $draft, string $action, ?string $editedBody = null): array
    {
        if (! in_array($action, ['approved', 'rejected', 'edited'], true)) {
            throw new \InvalidArgumentException('Learning action must be approved, rejected, or edited.');
        }
        if ($action === 'edited' && trim((string) $editedBody) !== '') {
            $draft->update(['text_body' => $editedBody]);
        }
        $draft->update(['learning_state' => $action, 'reviewed_at' => now()]);
        $key = 'feedback:' . $action;
        $current = AgentMemory::recall('agent', $key, null, 'email_reply', ['count' => 0]);
        AgentMemory::remember('agent', $key, ['count' => (int) ($current['count'] ?? 0) + 1, 'last_at' => now()->toIso8601String()], null, 'email_reply', 'Human feedback count for Email Reply Agent.');

        return ['learning_state' => $action, 'message' => 'Feedback recorded; future drafts can use this signal.'];
    }

    private function fallbackBody(string $category): string
    {
        return match ($category) {
            'sales' => "Hello,\n\nThank you for contacting TechGeekStudio. I’ve received your enquiry and will review your requirements before confirming the right services, scope, and pricing.\n\nBest regards,\nTechGeekStudio",
            'support' => "Hello,\n\nThank you for reporting this. I’ve received the details and will review the issue before confirming the next steps.\n\nBest regards,\nTechGeekStudio",
            'billing' => "Hello,\n\nThank you for your message. I’ve received your billing enquiry and will verify the account details before confirming the answer.\n\nBest regards,\nTechGeekStudio",
            default => "Hello,\n\nThank you for contacting TechGeekStudio. I’ve received your message and will review it before confirming the next steps.\n\nBest regards,\nTechGeekStudio",
        };
    }

    private function extractAddress(string $value): ?string
    {
        if (preg_match('/[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}/i', $value, $match)) {
            return strtolower($match[0]);
        }
        return null;
    }

    private function facts(): string
    {
        $path = config('email_agent.facts_file');
        return is_string($path) && is_readable($path) ? file_get_contents($path) : 'No facts file available; ask for confirmation.';
    }
}
