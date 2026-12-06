<?php
namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use App\Models\Lead;

class WhatsappService
{
    private string $token;
    private string $phoneId;
    private string $verifyToken;
    private const API = 'https://graph.facebook.com/v18.0';

    public function __construct()
    {
        // config(), not env(): production caches config, after which env()
        // returns null and this service authenticated with an empty token.
        $this->token       = (string) config('services.whatsapp.token', '');
        $this->phoneId     = (string) config('services.whatsapp.phone_id', '');
        $this->verifyToken = (string) config('services.whatsapp.verify_token', '');
    }

    public function isConfigured(): bool
    {
        return !empty($this->token) && !empty($this->phoneId);
    }

    public function sendText(string $to, string $message, ?Lead $lead = null, ?string $step = null): bool
    {
        $phone = $this->normalizePhone($to);
        if ($lead && (! $lead->canReceiveFollowUp() || $this->normalizePhone((string) $lead->phone) !== $phone)) {
            return false;
        }

        // Final consent check stays in the outbound service for every caller.
        if ($this->hasOptedOut($to)) {
            Log::info('[WhatsApp] Outbound suppressed for opted-out contact', [
                'phone' => substr($phone, -4),
            ]);
            return false;
        }

        // Returns false because nothing was sent; callers that only mark a lead
        // as messaged on success will draft it again, and identical drafts fold.
        if ($this->holdForApproval($to, $message, $lead, $step)) {
            return false;
        }

        if (!$this->isConfigured()) {
            Log::info('[WhatsApp] Not configured — mock send to ' . $to);
            return false;
        }

        try {
            // A POST timeout may follow provider acceptance. Without a provider
            // idempotency key, retrying here can deliver the same text twice.
            $res = Http::timeout(10)
                ->withToken($this->token)
                ->post(self::API . "/{$this->phoneId}/messages", [
                    'messaging_product' => 'whatsapp',
                    'to'   => $this->normalizePhone($to),
                    'type' => 'text',
                    'text' => ['body' => $message, 'preview_url' => false],
                ]);

            if (!$res->successful()) {
                Log::warning('[WhatsApp] Send failed: ' . $res->body());
                return false;
            }
            return true;
        } catch (\Throwable $e) {
            Log::error('[WhatsApp] sendText error: ' . $e->getMessage());
            return false;
        }
    }

    public function hasOptedOut(string $to): bool
    {
        $phone = $this->normalizePhone($to);

        return $phone !== '' && Lead::where('source_type', 'whatsapp')
            ->where('phone', $phone)
            ->get(['notes'])
            ->contains(fn (Lead $lead): bool => str_contains((string) $lead->notes, '[wa-opted-out'));
    }

    public function sendWelcome(string $to, string $name): bool
    {
        $msg = "Hi {$name}! 👋\n\nThanks for reaching out to *TechGeekStudio* — India's AI-powered digital marketing studio.\n\nWe specialise in:\n• SEO & Google Ads\n• Social Media Marketing\n• Web Design & Development\n• Custom AI Agents & Automation\n\nOur team will be with you shortly! 🚀\n\nExplore our work: techgeekstudio.com/portfolio";
        return $this->sendText($to, $msg);
    }

    public function verifyWebhook(string $mode, string $token, string $challenge): string|false
    {
        if ($mode === 'subscribe' && $token === $this->verifyToken) {
            return $challenge;
        }
        return false;
    }

    public function parseIncoming(array $payload): ?array
    {
        try {
            $entry   = $payload['entry'][0] ?? null;
            $changes = $entry['changes'][0] ?? null;
            $value   = $changes['value'] ?? [];
            $msgs    = $value['messages'] ?? [];

            if (empty($msgs)) return null;

            $msg = $msgs[0];
            return [
                'from'   => $msg['from'] ?? '',
                'type'   => $msg['type'] ?? 'text',
                'text'   => $msg['text']['body'] ?? ($msg['interactive']['button_reply']['title'] ?? ''),
                'msg_id' => $msg['id'] ?? '',
                'ts'     => (int)($msg['timestamp'] ?? time()),
                'name'   => $value['contacts'][0]['profile']['name'] ?? 'Unknown',
            ];
        } catch (\Throwable $e) {
            Log::error('[WhatsApp] parseIncoming error: ' . $e->getMessage());
            return null;
        }
    }

    public function isOptOut(string $message): bool
    {
        return preg_match('/\b(stop|unsubscribe|opt.?out|remove me|do not message|不要|रोकें)\b/i', $message) === 1;
    }

    public function normalizePhoneNumber(string $phone): string
    {
        return $this->normalizePhone($phone);
    }

    /**
     * Hold a level-B agent's message to someone outside the business.
     *
     * The autonomy gate lived in the MessageSending mail listener, and WhatsApp
     * is not mail: follow_up_sequencer, invoice_collection, whatsapp_ai,
     * onboarding and renewal_intelligence could all message customers
     * directly, unreviewed. Only unconfigured credentials stopped them.
     * Our own alert number is not an outside party.
     */
    private function holdForApproval(string $to, string $message, ?Lead $lead = null, ?string $step = null): bool
    {
        $agent = \App\Agents\BaseAgent::currentRecord();

        if (! $agent || ($agent->autonomy ?? 'A') !== 'B') {
            return false;
        }

        $phone = $this->normalizePhone($to);
        $ours  = $this->normalizePhone((string) config('services.whatsapp.alert_number', ''));

        if ($ours !== '' && $phone === $ours) {
            return false;
        }

        try {
            $draft = \App\Models\AgentOutbox::holdWhatsApp($agent->agent_key, $phone, $message, $lead?->id, $step);
        } catch (\Throwable $e) {
            $draft = null;
            Log::error('[WhatsApp] could not hold message for approval', ['agent' => $agent->agent_key, 'error' => $e->getMessage()]);
        }

        Log::warning('[WhatsApp] message held for approval (autonomy level B)', [
            'agent'     => $agent->agent_key,
            'draft_id'  => $draft?->id,
            'review_at' => '/dashboard/automation',
        ]);

        return true;
    }

    private function normalizePhone(string $phone): string
    {
        return preg_replace('/[^0-9]/', '', $phone);
    }
}
