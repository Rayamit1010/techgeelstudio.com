<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Symfony\Component\Mime\Email;

/**
 * A customer-facing email an agent prepared, awaiting a person's decision.
 * See the create_agent_outbox migration for why this exists.
 */
class AgentOutbox extends Model
{
    public const PENDING   = 'pending';
    public const SENT      = 'sent';
    public const DISCARDED = 'discarded';

    protected $table = 'agent_outbox';

    protected $fillable = [
        'agent_key', 'mail_account_id', 'source_folder', 'source_uid', 'triage', 'confidence', 'learning_state',
        'channel', 'to', 'cc', 'from_address', 'from_name', 'subject',
        'html_body', 'text_body', 'has_attachments', 'fingerprint', 'attempts',
        'status', 'reviewed_by', 'reviewed_at', 'send_error', 'lead_id', 'lead_step', 'bcc',
    ];

    protected $casts = [
        'to'              => 'array',
        'cc'              => 'array',
        'bcc'             => 'array',
        'has_attachments' => 'boolean',
        'reviewed_at'     => 'datetime',
        'triage'          => 'array',
        'confidence'      => 'integer',
    ];

    /** Hold a WhatsApp message. Same folding as email. */
    public static function holdWhatsApp(string $agentKey, string $phone, string $message, ?int $leadId = null, ?string $step = null): self
    {
        $linked = $leadId && preg_match('/^[a-z0-9-]{1,40}$/', (string) $step);
        $fingerprint = hash('sha256', json_encode($linked
            ? [$agentKey, 'whatsapp', $phone, $leadId, $step]
            : [$agentKey, 'whatsapp', $phone, $message]));

        $existing = static::where('fingerprint', $fingerprint)
            ->when(! $linked, fn ($query) => $query->where('status', self::PENDING))->first();
        if ($existing) {
            $existing->increment('attempts');

            return $existing;
        }

        return static::create([
            'agent_key'   => $agentKey,
            'lead_id'     => $linked ? $leadId : null,
            'lead_step'   => $linked ? $step : null,
            'channel'     => 'whatsapp',
            'to'          => [$phone],
            'subject'     => 'WhatsApp message',
            'text_body'   => $message,
            'fingerprint' => $fingerprint,
        ]);
    }

    /** Hold a message instead of sending it. Repeats of a pending draft fold into it. */
    public static function hold(string $agentKey, Email $message): self
    {
        $addresses = fn (array $list) => array_values(array_map(fn ($a) => strtolower($a->getAddress()), $list));

        $to      = $addresses($message->getTo() ?: []);
        $cc      = $addresses($message->getCc());
        $bcc     = $addresses($message->getBcc());
        $subject = (string) $message->getSubject();
        $html    = $message->getHtmlBody();
        $text    = $message->getTextBody();
        $from    = ($message->getFrom() ?: [])[0] ?? null;

        $leadId = $message->getHeaders()->get('X-TGS-Lead-Id')?->getBodyAsString();
        $step = $message->getHeaders()->get('X-TGS-Lead-Step')?->getBodyAsString();
        $linked = ctype_digit((string) $leadId) && preg_match('/^[a-z0-9-]{1,40}$/', (string) $step);

        $fingerprint = hash('sha256', json_encode($linked
            ? [$agentKey, $to, $cc, $bcc, (int) $leadId, $step]
            : [$agentKey, $to, $cc, $bcc, $subject, $html, $text]));

        $existing = static::where('fingerprint', $fingerprint)->where('status', self::PENDING)->first();
        if ($existing) {
            $existing->increment('attempts');

            return $existing;
        }

        return static::create([
            'agent_key'       => $agentKey,
            'lead_id'         => $linked ? (int) $leadId : null,
            'lead_step'       => $linked ? $step : null,
            'to'              => $to,
            'cc'              => $cc ?: null,
            'bcc'             => $bcc ?: null,
            'from_address'    => $from?->getAddress(),
            'from_name'       => $from?->getName() ?: null,
            'subject'         => mb_substr($subject, 0, 500),
            'html_body'       => is_string($html) ? $html : null,
            'text_body'       => is_string($text) ? $text : null,
            'has_attachments' => (bool) $message->getAttachments(),
            'fingerprint'     => $fingerprint,
        ]);
    }

    public function suppressionReason(): ?string
    {
        if ($this->lead_id) {
            $lead = Lead::find($this->lead_id);
            if (! $lead || ! $lead->canReceiveFollowUp()) {
                return 'The lead is a test record, opted out, closed, or no longer exists.';
            }
            if ($this->channel === 'email' && ! in_array(strtolower($lead->email), array_map('strtolower', $this->to ?: []), true)) {
                return 'The draft recipient no longer matches its linked lead. Review the lead email address.';
            }
            if ($this->channel === 'whatsapp') {
                $phone = preg_replace('/\D/', '', (string) $lead->phone);
                $recipients = array_map(fn ($to) => preg_replace('/\D/', '', (string) $to), $this->to ?: []);
                if ($phone === '' || $recipients !== [$phone]) {
                    return 'The draft recipient no longer matches its linked lead. Review the lead phone number.';
                }
            }
        }
        // Legacy drafts predate lead_id. Keep their opt-out/test protections.
        if (in_array($this->agent_key, ['lead_nurture', 'follow_up_sequencer', 'stale_lead_reactivation', 'subscriber_reengagement', 'proposal_generator'], true)) {
            if ($this->channel === 'email' && Lead::whereIn('email', array_merge($this->to ?: [], $this->cc ?: [], $this->bcc ?: []))
                ->where(fn ($q) => $q->where('is_test', true)->orWhereNotNull('unsubscribed_at'))->exists()) {
                return 'A recipient is a test lead or has opted out.';
            }
            if ($this->channel === 'whatsapp') {
                $phones = array_map(fn ($phone) => preg_replace('/\D/', '', (string) $phone), $this->to ?: []);
                $blocked = Lead::where(fn ($q) => $q->where('is_test', true)->orWhereNotNull('unsubscribed_at'))
                    ->whereNotNull('phone')->get(['phone'])
                    ->contains(fn ($lead) => in_array(preg_replace('/\D/', '', $lead->phone), $phones, true));
                if ($blocked) {
                    return 'A recipient is a test lead or has opted out.';
                }
            }
        }
        return null;
    }
}
