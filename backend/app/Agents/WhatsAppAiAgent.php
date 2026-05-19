<?php

namespace App\Agents;

use App\Models\Lead;
use App\Services\AiProviderService;
use App\Services\WhatsappService;

/**
 * WhatsAppAiAgent — AGENT-04
 *
 * Runs every 30 minutes. Finds WhatsApp leads that received a message in the
 * last 2 hours but haven't had an AI reply yet, and responds intelligently.
 *
 * For real-time webhook response, see WhatsappAiService::respondToMessage()
 * which is called directly from WhatsappController::webhook().
 *
 * Config keys:
 *   ai_confidence_threshold — below this score, escalate to human (default: 0.6)
 *   max_per_run             — max replies per execution (default: 20)
 *   response_delay_min      — minimum minutes before AI responds (default: 0)
 */
class WhatsAppAiAgent extends BaseAgent
{
    protected function key(): string { return 'whatsapp_ai'; }

    // Known intents and their routing
    private const INTENTS = [
        'pricing'     => ['budget', 'cost', 'price', 'how much', 'charges', 'fees', 'rate', 'package'],
        'services'    => ['service', 'what do you', 'offer', 'help with', 'digital marketing', 'seo', 'ppc', 'ads'],
        'contact'     => ['call', 'talk', 'speak', 'meeting', 'appointment', 'schedule', 'book', 'consult'],
        'portfolio'   => ['work', 'portfolio', 'case study', 'example', 'client', 'results', 'proof'],
        'support'     => ['problem', 'issue', 'error', 'not working', 'broken', 'help', 'fix'],
        'greeting'    => ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'namaste'],
    ];

    protected function run(): AgentResult
    {
        $maxPerRun    = (int)   $this->cfg('max_per_run', 20);
        $delayMin     = (int)   $this->cfg('response_delay_min', 0);

        // WhatsApp leads with recent messages that haven't been AI-replied to
        $leads = Lead::where('source_type', 'whatsapp')
            ->whereNotNull('phone')
            ->where('created_at', '>=', now()->subHours(24))
            ->where('created_at', '<=', now()->subMinutes($delayMin))
            ->where(function ($q) {
                $q->whereNull('notes')
                  ->orWhere('notes', 'not like', '%[wa-ai-replied%');
            })
            ->orderByDesc('created_at')
            ->limit($maxPerRun)
            ->get();

        if ($leads->isEmpty()) {
            return AgentResult::skipped('no WhatsApp leads awaiting AI reply');
        }

        $ai      = app(AiProviderService::class);
        $wa      = app(WhatsappService::class);
        $replied = $escalated = $failed = 0;

        foreach ($leads as $lead) {
            try {
                $message  = $lead->message ?? '';
                $intent   = $this->detectIntent($message);
                $reply    = $this->generateReply($ai, $lead, $message, $intent);

                if ($wa->sendText($lead->phone, $reply)) {
                    $lead->update([
                        'notes' => trim(($lead->notes ?? '') .
                            ' [wa-ai-replied:' . now()->toDateTimeString() . ']' .
                            ' [wa-intent:' . $intent . ']'
                        ),
                    ]);
                    $this->info('WhatsApp AI reply sent', [
                        'lead_id' => $lead->id,
                        'phone'   => substr($lead->phone, -4),
                        'intent'  => $intent,
                    ]);
                    $replied++;
                } else {
                    $this->warning('WhatsApp send failed', ['lead_id' => $lead->id]);
                    $escalated++;
                }

            } catch (\Throwable $e) {
                $this->warning("WhatsApp AI reply failed for lead #{$lead->id}: " . $e->getMessage());
                $failed++;
            }
        }

        $summary = "WhatsApp AI — replied:{$replied} escalated:{$escalated} failed:{$failed}";
        return $replied > 0
            ? AgentResult::success($summary, compact('replied', 'escalated', 'failed'))
            : AgentResult::skipped('no messages processed');
    }

    public function detectIntent(string $message): string
    {
        $lower = strtolower($message);
        foreach (self::INTENTS as $intent => $keywords) {
            foreach ($keywords as $kw) {
                if (str_contains($lower, $kw)) return $intent;
            }
        }
        return 'general';
    }

    public function generateReply(AiProviderService $ai, Lead $lead, string $message, string $intent): string
    {
        $name    = explode(' ', trim($lead->name ?? 'there'))[0];
        $service = $lead->service_interest ?? '';

        $intentContext = match ($intent) {
            'pricing'   => "They're asking about pricing. Give a range overview: SEO from ₹15K/mo, PPC from ₹12K/mo, Web Design from ₹25K, AI Automation from ₹30K. Mention free audit offer.",
            'services'  => "They want to know what services we offer. Highlight the top 5 (SEO, PPC/Google Ads, Social Media, Web Design, AI Automation). Ask what their biggest challenge is.",
            'contact'   => "They want to connect. Offer to schedule a free 30-min discovery call and share the booking link: https://techgeekstudio.com/contact",
            'portfolio' => "They want to see results. Mention 340% traffic growth (healthcare), 8× ROAS (real estate), 754% MQL growth (SaaS). Share portfolio: https://techgeekstudio.com/portfolio",
            'support'   => "This is a support request. Gather details about their issue. Escalate to the team immediately. Be empathetic and assure them of quick resolution.",
            'greeting'  => "They sent a greeting. Respond warmly, introduce TechGeekStudio briefly, ask what they need help with.",
            default     => "Respond helpfully to their general query about digital marketing or AI services.",
        };

        $prompt = <<<PROMPT
You are Alex, the AI growth consultant for TechGeekStudio (WhatsApp channel).
Respond to this WhatsApp message from {$name}.

Their message: "{$message}"
Their service interest (if known): {$service}
Intent detected: {$intent}
Context: {$intentContext}

Write a WhatsApp reply that is:
- 2–4 short paragraphs maximum (WhatsApp style)
- Warm, professional, conversational
- Includes relevant information for their intent
- Ends with ONE clear question or action
- Uses emojis sparingly (1–2 max)
- Output plain text only (no markdown, no HTML)
PROMPT;

        return $ai->generate($prompt, 'You are Alex, a helpful WhatsApp AI assistant for TechGeekStudio.', 400);
    }
}
