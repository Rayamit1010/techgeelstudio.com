<?php

namespace App\Services;

use App\Models\AgentMemory;
use App\Models\AgentOutbox;
use App\Models\MailAccount;
use Illuminate\Support\Str;

/** Safe triage, drafting, and feedback memory for the Email Reply Agent. */
class EmailReplyAgentService
{
    private const MEMORY_KEY = 'reply_preferences';
    private const MEMORY_VERSION = 1;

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
        $preferences = $this->preferences();
        $body = $this->fallbackBody($triage['category'], $preferences);

        if (config('email_agent.ai_drafting')) {
            try {
                $facts = $this->facts();
                $body = $this->ai->chat(
                    "Draft a concise professional reply. Never invent facts. If the request needs an unknown fact, say it needs confirmation.\n\nIncoming message:\n" . mb_substr((string) ($message['body'] ?? ''), 0, (int) config('email_agent.max_source_chars', 12000)),
                    "You are TechGeekStudio's Email Reply Agent. Use only these verified facts:\n{$facts}\n" . $this->styleInstructions($preferences) . "\nReply as plain text. Do not send the email.",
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
        if ($draft->agent_key !== 'email_reply') {
            throw new \InvalidArgumentException('Only Email Reply Agent drafts can update this learning profile.');
        }
        if (! in_array($action, ['approved', 'rejected', 'edited'], true)) {
            throw new \InvalidArgumentException('Learning action must be approved, rejected, or edited.');
        }
        if ($action === 'edited' && trim((string) $editedBody) !== '') {
            $draft->update(['text_body' => $editedBody]);
        }
        $draft->update(['learning_state' => $action, 'reviewed_at' => now()]);
        $profile = $this->preferences();
        $profile['counts'][$action] = (int) ($profile['counts'][$action] ?? 0) + 1;
        $category = (string) data_get($draft->triage, 'category', 'general');
        $profile['categories'][$category][$action] = (int) ($profile['categories'][$category][$action] ?? 0) + 1;
        $styleBody = $action === 'edited' && filled($editedBody) ? $editedBody : (string) $draft->text_body;
        if (in_array($action, ['approved', 'edited'], true)) {
            $signals = $this->styleSignals($styleBody);
            foreach (['greeting', 'signature'] as $field) {
                if ($signals[$field]) {
                    $profile['style_votes'][$field][$signals[$field]] = (int) ($profile['style_votes'][$field][$signals[$field]] ?? 0) + 1;
                    $profile['preferred_style'][$field] = $signals[$field];
                }
            }
        }
        $profile['history'][] = [
            'action' => $action,
            'category' => $category,
            'draft_id' => (int) $draft->id,
            'at' => now()->toIso8601String(),
        ];
        $profile['history'] = array_slice($profile['history'], -50);
        AgentMemory::remember('agent', self::MEMORY_KEY, $profile, null, 'email_reply', 'Versioned Email Reply Agent preferences; contains style signals only, never message bodies or business facts.');

        return ['learning_state' => $action, 'message' => 'Feedback recorded; future drafts can use this signal.', 'profile' => $this->publicProfile($profile)];
    }

    /** Return the safe, company-scoped learning profile without message content. */
    public function profile(): array
    {
        return $this->publicProfile($this->preferences());
    }

    /** Learning is reversible and never removes mailbox data. */
    public function resetLearning(): void
    {
        AgentMemory::query()->where('scope', 'agent')->whereNull('client_id')->where('owner_key', 'email_reply')
            ->whereIn('key', [self::MEMORY_KEY, 'feedback:approved', 'feedback:rejected', 'feedback:edited'])->delete();
    }

    private function preferences(): array
    {
        $profile = AgentMemory::recall('agent', self::MEMORY_KEY, null, 'email_reply', []);
        return array_replace_recursive([
            'version' => self::MEMORY_VERSION,
            'counts' => [],
            'categories' => [],
            'style_votes' => ['greeting' => [], 'signature' => []],
            'preferred_style' => ['greeting' => '', 'signature' => ''],
            'history' => [],
        ], is_array($profile) ? $profile : []);
    }

    private function publicProfile(array $profile): array
    {
        $style = [];
        foreach (['greeting', 'signature'] as $field) {
            $votes = $profile['style_votes'][$field] ?? [];
            arsort($votes);
            $style[$field] = (string) ($profile['preferred_style'][$field] ?? array_key_first($votes) ?? '');
        }
        return [
            'version' => (int) ($profile['version'] ?? self::MEMORY_VERSION),
            'counts' => $profile['counts'] ?? [],
            'categories' => $profile['categories'] ?? [],
            'style' => $style,
            'events' => count($profile['history'] ?? []),
        ];
    }

    private function styleSignals(string $body): array
    {
        $lines = array_values(array_filter(array_map('trim', preg_split('/\R/', $body) ?: [])));
        $greeting = '';
        if ($lines && preg_match('/^(hello|hi|dear|good morning|good afternoon|good evening)\b[^,]{0,80}/i', $lines[0])) {
            $greeting = mb_substr($lines[0], 0, 100);
        }
        $signature = '';
        if ($lines) {
            $tail = array_slice($lines, -3);
            foreach ($tail as $line) {
                if (preg_match('/^(best|regards|thanks|thank you|sincerely|warm regards)\b/i', $line)) {
                    $signature = mb_substr($line, 0, 100);
                    break;
                }
            }
        }
        return ['greeting' => $greeting, 'signature' => $signature];
    }

    private function styleInstructions(array $profile): string
    {
        $style = $this->publicProfile($profile)['style'];
        $parts = array_filter([
            $style['greeting'] ? "Prefer this greeting style: {$style['greeting']}" : null,
            $style['signature'] ? "Prefer this sign-off style: {$style['signature']}" : null,
        ]);
        return $parts ? implode('. ', $parts) . '.' : 'No learned style preference is available.';
    }

    private function fallbackBody(string $category, array $preferences = []): string
    {
        $body = match ($category) {
            'sales' => "Hello,\n\nThank you for contacting TechGeekStudio. I’ve received your enquiry and will review your requirements before confirming the right services, scope, and pricing.\n\nBest regards,\nTechGeekStudio",
            'support' => "Hello,\n\nThank you for reporting this. I’ve received the details and will review the issue before confirming the next steps.\n\nBest regards,\nTechGeekStudio",
            'billing' => "Hello,\n\nThank you for your message. I’ve received your billing enquiry and will verify the account details before confirming the answer.\n\nBest regards,\nTechGeekStudio",
            default => "Hello,\n\nThank you for contacting TechGeekStudio. I’ve received your message and will review it before confirming the next steps.\n\nBest regards,\nTechGeekStudio",
        };
        $style = $this->publicProfile($preferences)['style'] ?? [];
        if (! empty($style['greeting'])) {
            $body = preg_replace('/^Hello,?/i', $style['greeting'], $body, 1) ?: $body;
        }
        if (! empty($style['signature'])) {
            $body = preg_replace('/Best regards,\RTechGeekStudio\s*$/i', $style['signature'] . "\nTechGeekStudio", $body) ?: $body;
        }
        return $body;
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
