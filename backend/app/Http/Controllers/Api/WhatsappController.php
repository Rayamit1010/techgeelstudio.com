<?php
namespace App\Http\Controllers\Api;

use App\Agents\WhatsAppAiAgent;
use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Models\AgentTask;
use App\Services\AiProviderService;
use App\Services\LeadScoringService;
use App\Services\WhatsappService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;

class WhatsappController extends Controller
{
    public function __construct(
        private WhatsappService    $wa,
        private LeadScoringService $scorer
    ) {}

    /** GET /api/whatsapp/webhook — Meta verification */
    public function verify(Request $req): mixed
    {
        $result = $this->wa->verifyWebhook(
            $req->query('hub_mode', ''),
            $req->query('hub_verify_token', ''),
            $req->query('hub_challenge', '')
        );

        if ($result === false) {
            return response('Forbidden', 403);
        }

        return response($result, 200)->header('Content-Type', 'text/plain');
    }

    /** POST /api/whatsapp/webhook — Incoming messages */
    public function webhook(Request $req): JsonResponse
    {
        // Verify Meta's HMAC-SHA256 signature. This endpoint is public by
        // necessity - Meta has to reach it - and it creates Leads and starts
        // agent work, so an unsigned request is an open injection point.
        //
        // Previously read with env(), which returns null once config is cached.
        // In production the secret was therefore always empty, the `if` never
        // ran, and every unsigned POST was accepted. It now fails CLOSED: no
        // secret means no processing, rather than silently trusting anyone who
        // knows the URL.
        $appSecret = (string) config('services.whatsapp.app_secret', '');

        if ($appSecret === '') {
            Log::error('[WhatsApp] Webhook rejected: WHATSAPP_APP_SECRET is not configured');

            return response()->json(['error' => 'Webhook not configured'], 503);
        }

        $signature = (string) $req->header('X-Hub-Signature-256', '');
        $expected  = 'sha256=' . hash_hmac('sha256', $req->getContent(), $appSecret);

        if (! hash_equals($expected, $signature)) {
            Log::warning('[WhatsApp] Invalid webhook signature');

            return response()->json(['error' => 'Forbidden'], 403);
        }

        try {
            $payload = $req->all();
            Log::info('[WhatsApp] Webhook received');

            $msg = $this->wa->parseIncoming($payload);
            if (!$msg || empty($msg['from'])) {
                return response()->json(['status' => 'ok']);
            }

            // Meta can retry webhook deliveries. Process each message once so
            // retries cannot create duplicate leads or duplicate replies.
            $messageKey = (string) ($msg['msg_id'] ?? '');
            if ($messageKey !== '' && ! Cache::add('whatsapp:message:' . $messageKey, true, now()->addDay())) {
                return response()->json(['status' => 'ok', 'duplicate' => true]);
            }

            $phone = $this->wa->normalizePhoneNumber($msg['from']);
            $text  = trim((string) ($msg['text'] ?? ''));

            // Create lead if first contact
            $existing = Lead::where('phone', $phone)
                ->where('source_type', 'whatsapp')
                ->first();

            if (!$existing) {
                $lead = Lead::create([
                    'name'        => $msg['name'],
                    'phone'       => $phone,
                    'message'     => $text,
                    'source_type' => 'whatsapp',
                    'status'      => 'new',
                ]);
                $this->scorer->scoreAndSave($lead);

                if ($this->wa->isOptOut($text)) {
                    $lead->update(['notes' => '[wa-opted-out:' . now()->toDateTimeString() . ']']);
                    return response()->json(['status' => 'ok']);
                }

                // A first message gets a useful AI answer immediately; fall
                // back to the deterministic welcome when AI is unavailable.
                try {
                    $ai      = app(AiProviderService::class);
                    $aiAgent = new WhatsAppAiAgent();
                    $intent  = $aiAgent->detectIntent($text);
                    $this->escalateIfNeeded($lead, $intent, $text);
                    $reply   = $text !== ''
                        ? $aiAgent->generateReply($ai, $lead, $text, $intent)
                        : '';
                    $sent = $reply !== '' && $this->wa->sendText($phone, $reply);
                    if ($sent) {
                        $lead->update(['notes' => '[wa-ai-replied:' . now()->toDateTimeString() . '] [wa-intent:' . $intent . ']']);
                    } else {
                        $this->wa->sendWelcome($phone, $msg['name']);
                    }
                } catch (\Throwable $aiEx) {
                    Log::warning('[WhatsApp] First-message AI reply failed: ' . $aiEx->getMessage());
                    $this->wa->sendWelcome($phone, $msg['name']);
                }
            } else {
                // ── AI Real-Time Reply (AGENT-04) ──────────────────────
                // For returning contacts, generate and send an AI reply immediately.
                // Only reply if the message is non-empty text.
                if ($text && strlen($text) >= 3) {
                    if ($this->wa->isOptOut($text)) {
                        $existing->update(['notes' => trim(($existing->notes ?? '') . ' [wa-opted-out:' . now()->toDateTimeString() . ']')]);
                        return response()->json(['status' => 'ok']);
                    }
                    try {
                        $ai      = app(AiProviderService::class);
                        $aiAgent = new WhatsAppAiAgent();
                        $intent  = $aiAgent->detectIntent($text);
                        $this->escalateIfNeeded($existing, $intent, $text);
                        $reply   = $aiAgent->generateReply($ai, $existing, $text, $intent);
                        $this->wa->sendText($phone, $reply);

                        // Update lead notes with latest WhatsApp interaction
                        $existing->update([
                            'message' => $text, // Store latest message
                            'notes'   => trim(($existing->notes ?? '') .
                                ' [wa-msg:' . now()->toDateTimeString() . ']' .
                                ' [wa-intent:' . $intent . ']'
                            ),
                        ]);
                        Log::info('[WhatsApp] AI reply sent', ['phone' => substr($phone, -4), 'intent' => $intent]);
                    } catch (\Throwable $aiEx) {
                        Log::warning('[WhatsApp] AI reply failed: ' . $aiEx->getMessage());
                        // Fallback: send a simple acknowledgement
                        $this->wa->sendText($phone, "Hi! 👋 Thanks for your message. Our team will get back to you shortly. You can also reach us at hello@techgeekstudio.com");
                    }
                }
            }
        } catch (\Throwable $e) {
            Log::error('[WhatsApp] Webhook error: ' . $e->getMessage());
        }

        // Always return 200 to Meta
        return response()->json(['status' => 'ok']);
    }

    /** POST /api/dashboard/whatsapp/send — Send message from dashboard */
    public function send(Request $req): JsonResponse
    {
        $data = $req->validate([
            'to'      => 'required|string',
            'message' => 'required|string|max:4096',
        ]);

        $ok = $this->wa->sendText($data['to'], $data['message']);

        return response()->json([
            'success' => $ok,
            'message' => $ok ? 'Message sent successfully' : 'Send failed — check WhatsApp API configuration',
        ]);
    }

    /** GET /api/dashboard/whatsapp/status — Config status */
    public function status(): JsonResponse
    {
        $phoneId = (string) config('services.whatsapp.phone_id', '');
        return response()->json([
            'configured'          => $this->wa->isConfigured(),
            'phone_id_masked'     => $phoneId ? '****' . substr($phoneId, -4) : null,
            'leads_via_whatsapp'  => Lead::where('source_type', 'whatsapp')->count(),
            'new_leads_today'     => Lead::where('source_type', 'whatsapp')
                ->whereDate('created_at', today())
                ->count(),
        ]);
    }

    private function escalateIfNeeded(Lead $lead, string $intent, string $text): void
    {
        if (! in_array($intent, ['support'], true) || str_contains((string) $lead->notes, '[wa-escalated]')) {
            return;
        }

        AgentTask::create([
            'department'        => 'operations',
            'assigned_agent'    => 'support_classifier',
            'objective'         => 'Human WhatsApp support follow-up required',
            'context'           => ['lead_id' => $lead->id, 'phone_last4' => substr((string) $lead->phone, -4)],
            'inputs'            => ['message' => mb_substr($text, 0, 1000), 'channel' => 'whatsapp'],
            'priority'          => 'high',
            'status'            => AgentTask::APPROVAL_REQUIRED,
            'risk'              => 'customer-facing support issue',
            'approval_required' => true,
        ]);

        $lead->update(['notes' => trim(($lead->notes ?? '') . ' [wa-escalated:' . now()->toDateTimeString() . ']')]);
    }
}
