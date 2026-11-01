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
        'status', 'reviewed_by', 'reviewed_at', 'send_error',
    ];

    protected $casts = [
        'to'              => 'array',
        'cc'              => 'array',
        'has_attachments' => 'boolean',
        'reviewed_at'     => 'datetime',
        'triage'          => 'array',
        'confidence'      => 'integer',
    ];

    /** Hold a WhatsApp message. Same folding as email. */
    public static function holdWhatsApp(string $agentKey, string $phone, string $message): self
    {
        $fingerprint = hash('sha256', json_encode([$agentKey, 'whatsapp', $phone, $message]));

        $existing = static::where('fingerprint', $fingerprint)->where('status', self::PENDING)->first();
        if ($existing) {
            $existing->increment('attempts');

            return $existing;
        }

        return static::create([
            'agent_key'   => $agentKey,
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
        $subject = (string) $message->getSubject();
        $html    = $message->getHtmlBody();
        $text    = $message->getTextBody();
        $from    = ($message->getFrom() ?: [])[0] ?? null;

        $fingerprint = hash('sha256', json_encode([$agentKey, $to, $subject, $html, $text]));

        $existing = static::where('fingerprint', $fingerprint)->where('status', self::PENDING)->first();
        if ($existing) {
            $existing->increment('attempts');

            return $existing;
        }

        return static::create([
            'agent_key'       => $agentKey,
            'to'              => $to,
            'cc'              => $addresses($message->getCc() ?: []) ?: null,
            'from_address'    => $from?->getAddress(),
            'from_name'       => $from?->getName() ?: null,
            'subject'         => mb_substr($subject, 0, 500),
            'html_body'       => is_string($html) ? $html : null,
            'text_body'       => is_string($text) ? $text : null,
            'has_attachments' => (bool) $message->getAttachments(),
            'fingerprint'     => $fingerprint,
        ]);
    }
}
