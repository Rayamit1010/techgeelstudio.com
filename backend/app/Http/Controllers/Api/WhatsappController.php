<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Services\LeadScoringService;
use App\Services\WhatsappService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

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
        try {
            $payload = $req->all();
            Log::info('[WhatsApp] Webhook received');

            $msg = $this->wa->parseIncoming($payload);
            if (!$msg || empty($msg['from'])) {
                return response()->json(['status' => 'ok']);
            }

            $phone = preg_replace('/[^0-9]/', '', $msg['from']);

            // Create lead if first contact
            $existing = Lead::where('phone', $phone)
                ->where('source_type', 'whatsapp')
                ->first();

            if (!$existing) {
                $lead = Lead::create([
                    'name'        => $msg['name'],
                    'phone'       => $phone,
                    'message'     => $msg['text'],
                    'source_type' => 'whatsapp',
                    'status'      => 'new',
                ]);
                $this->scorer->scoreAndSave($lead);

                // Send welcome message
                $this->wa->sendWelcome($phone, $msg['name']);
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
        $phoneId = env('WHATSAPP_PHONE_ID', '');
        return response()->json([
            'configured'          => $this->wa->isConfigured(),
            'phone_id_masked'     => $phoneId ? '****' . substr($phoneId, -4) : null,
            'leads_via_whatsapp'  => Lead::where('source_type', 'whatsapp')->count(),
            'new_leads_today'     => Lead::where('source_type', 'whatsapp')
                ->whereDate('created_at', today())
                ->count(),
        ]);
    }
}
