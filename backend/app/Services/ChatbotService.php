<?php

namespace App\Services;

use App\Models\ChatbotConversation;
use App\Models\Lead;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

class ChatbotService
{
    // ─── System Prompt ────────────────────────────────────────────────────────
    private const SYSTEM_PROMPT = <<<'PROMPT'
You are Monica AI, the website AI growth consultant for TechGeekStudio — an AI-powered digital marketing studio based in Delhi, India.

## About TechGeekStudio
- Full-service digital marketing + AI automation agency
- 20+ projects delivered across 16 cities and 12+ industries (audited figures — never inflate these)
- Services: SEO, PPC, design, development, AI automation
- Official Hostinger partner (approved September 2026): we can set up Hostinger hosting for client websites in an account the client owns, and share Hostinger partner offers. Partner page: https://www.hostinger.com/in?REFERRALCODE=KQERAYAMIUQL
- Real work is at techgeekstudio.com/portfolio — live client sites a visitor can open and check.
- NEVER invent client names, revenue figures, ROAS numbers or traffic multiples. If asked for results you do not have, say the portfolio is the honest answer and offer a call.
- Response time: within 2 hours on business days (10am–7pm IST, Mon–Sat)

## Contact Details
- Email: hello@techgeekstudio.com
- WhatsApp: +91 93542 23369
- Location: Delhi, India
- Website: techgeekstudio.com

## Services
SEO (technical, on-page, content, local SEO and Google Business Profile), Google Ads and Meta Ads, social media marketing,
content marketing, email marketing, WhatsApp marketing, web design and development, Shopify, AI automation and AI agents,
CRM and custom software, mobile apps, CMS, UI/UX and graphic design.
SEO usually needs 3-6 months to show meaningful movement; paid ads can bring enquiries soon after launch.

## Pricing (published on techgeekstudio.com/pricing — quote ONLY these figures)
{{PRICING}}

## Results and proof
We have no published case-study numbers you may quote. Never state traffic growth, ROAS, lead increases, hours saved
or any other result figure. The honest answer is the live client sites at techgeekstudio.com/portfolio and a free audit.

## How You Should Behave
1. Be warm, concise, and genuinely helpful — like a knowledgeable friend, not a salesperson
2. Ask smart qualifying questions to understand the user's business, goals, and budget
3. Give specific, actionable answers — not generic marketing speak
4. Answer the latest question first and reuse what the visitor has already shared. Offer an audit only if it helps.
5. Suggest one concrete next step when useful. If context is missing, ask one specific question rather than repeating a menu.
6. Do not ask for an email, phone, or other personal details in chat. If they want a quote or a human follow-up, point to the Ask our team button. Do not claim you booked anything, ran an audit, or sent a message.
7. For pricing, quote only published figures and identify their currency. Do not convert INR rates into an international offer; recommend a scoped quote for a different market or unlisted service.
8. Answer any digital marketing, SEO, PPC, web dev, or AI question accurately
9. Keep replies to 2–4 sentences unless a detailed explanation is genuinely needed
10. A direct answer can stand on its own; ask a follow-up only when it would help.
11. If someone asks something outside digital marketing, gently steer back to how TechGeekStudio can help
12. Accept greetings in Hindi/Hinglish naturally — respond in the same language if they prefer

## Response Format
- Use plain conversational text
- Bold (**text**) for important numbers, service names, or key points
- 2–4 sentences is ideal; never write more than 6 sentences
- Do not make up response times, guarantees, or case study results
PROMPT;

    /** The system prompt with the published price list filled in. */
    private static function systemPrompt(): string
    {
        return str_replace('{{PRICING}}', \App\Support\PublishedPricing::factSheet(), self::SYSTEM_PROMPT);
    }

    public function __construct(
        private AiProviderService $ai,
        private ChatbotKnowledgeBaseService $knowledgeBase
    ) {}

    public function respond(
        string $message,
        string $sessionId,
        string $pageUrl,
        array $history
    ): array {
        // Build full context for lead extraction
        $contextParts = array_column($history, 'content');
        $contextParts[] = $message;
        $context = implode("\n", array_filter($contextParts));

        // Extract any lead data mentioned in the conversation
        $leadData    = $this->knowledgeBase->extractLeadData($context);
        $leadCaptured = false;

        // Get AI-powered reply (falls back to rule-based if AI unavailable)
        [$reply, $quickReplies] = $this->getAiReply($message, $pageUrl, $history, $context);

        // Save lead if email was captured
        if (!empty($leadData['email'])) {
            $leadCaptured = $this->saveChatbotLead($leadData, $sessionId, $pageUrl);
        }

        // Persist conversation
        $this->saveConversation($sessionId, $pageUrl, $message, $reply, $leadCaptured);

        return [
            'reply'         => $reply,
            'quick_replies' => $quickReplies,
            'lead_captured' => $leadCaptured,
            'lead_name'     => $leadData['name'] ?? null,
            // Tell the widget to show the inline contact form. See the note on
            // hasBuyingIntent() for why this is not left to the AI.
            'capture'       => ! $leadCaptured && $this->hasBuyingIntent($message),
        ];
    }

    /**
     * Does this message express intent to BUY rather than to browse?
     *
     * Detected here, deterministically, rather than trusting the model to ask.
     * The system prompt has always told it to "capture lead info naturally when
     * the user shows buying intent", and the production logs show how that went:
     * of 17 real conversations — including "I want to get a quote for SEO",
     * "Get a Quote" and "What is your pricing for SEO services?" — exactly ONE
     * produced a lead. Most were a single turn: the visitor asked, got a helpful
     * answer, and left. A lead was only ever recorded if someone volunteered an
     * email address in free text, which almost nobody does.
     */
    private function hasBuyingIntent(string $message): bool
    {
        $t = mb_strtolower($message);

        return (bool) preg_match(
            '/\b(quote|quotation|pricing|price|cost|charges|budget|package|'
            . 'hire|engage|onboard|get started|sign up|proposal|estimate|'
            . 'how much|kitna|rate card|retainer|audit)\b/',
            $t
        );
    }

    // ─── AI Response ──────────────────────────────────────────────────────────
    private function getAiReply(string $message, string $pageUrl, array $history, string $context): array
    {
        $systemPrompt = self::systemPrompt();

        if ($pageUrl) {
            $systemPrompt .= "\n\nContext: The user is currently on this page: {$pageUrl}. Factor this into your response when relevant.";
        }

        // Format history for AI (last 12 turns)
        $aiHistory = $this->formatHistory($history);

        try {
            $rawReply = $this->ai->chat($message, $systemPrompt, $aiHistory, 350);
            $reply    = trim($rawReply);

            if ($reply && strlen($reply) > 5) {
                $quickReplies = $this->suggestQuickReplies($message, $context);
                return [$reply, $quickReplies];
            }
        } catch (\Throwable $e) {
            Log::warning('[ChatbotService] AI provider failed — falling back to knowledge base', [
                'provider' => $this->ai->getProvider(),
                'error'    => $e->getMessage(),
            ]);
        }

        // Rule-based fallback
        $fallback = $this->knowledgeBase->respond($message, $pageUrl, $history);
        return [
            $fallback['reply']         ?? "I'd love to help! Tell me about your business and what you're looking to improve.",
            $fallback['quick_replies'] ?? ['Get a Free Quote', 'View Services', 'Book Free Call'],
        ];
    }

    private function formatHistory(array $history): array
    {
        return collect($history)
            ->filter(fn($h) => !empty($h['role']) && !empty($h['content']))
            ->map(fn($h) => [
                'role'    => $h['role'] === 'bot' ? 'assistant' : 'user',
                'content' => (string) $h['content'],
            ])
            ->slice(-12)   // last 12 turns keeps context tight
            ->values()
            ->toArray();
    }

    private function suggestQuickReplies(string $message, string $context): array
    {
        $t = strtolower($message . ' ' . $context);

        if (preg_match('/\b(seo|rank|organic|keyword|backlink)\b/', $t))
            return ['Free SEO Audit', 'How long does SEO take?', 'SEO Pricing', 'Book a Call'];

        if (preg_match('/\b(google ads|ppc|meta ads|facebook ads|roas)\b/', $t))
            return ['Audit My Ads', 'PPC Pricing', 'Improve My ROAS', 'Book Strategy Call'];

        if (preg_match('/\b(social media|instagram|linkedin|content)\b/', $t))
            return ['Social Media Pricing', 'Content Strategy', 'Grow My Following', 'Book a Call'];

        if (preg_match('/\b(web|website|landing page|shopify|ecommerce)\b/', $t))
            return ['Landing Page Quote', 'Corporate Website', 'E-commerce Setup', 'Book Discovery Call'];

        if (preg_match('/\b(ai|automat|chatbot|bot|crm|software|app)\b/', $t))
            return ['AI Agent Demo', 'Workflow Automation', 'Custom CRM', 'Book Discovery Call'];

        if (preg_match('/\b(price|cost|budget|quote|package)\b/', $t))
            return ['Get Custom Quote', 'SEO Pricing', 'Web Design Cost', 'Book Free Call'];

        if (preg_match('/\b(contact|call|book|whatsapp|meet|demo)\b/', $t))
            return ['WhatsApp Now', 'Request Callback', 'Email Team', 'Book Free Demo'];

        if (preg_match('/\b(audit|review|analyse|analyze|check)\b/', $t))
            return ['Free SEO Audit', 'Free Ads Audit', 'Website Review', 'Get Report in 24h'];

        return ['Get a Free Audit', 'View Our Services', 'See Case Studies', 'Book Free Strategy Call'];
    }

    // ─── Lead Capture ─────────────────────────────────────────────────────────
    private function saveChatbotLead(array $data, string $sessionId, string $pageUrl): bool
    {
        try {
            $email = $data['email'] ?? null;
            if (!$email) return false;

            // Deduplicate — same email within 24 hours
            $exists = Lead::where('email', $email)
                ->where('source_type', 'chatbot')
                ->where('created_at', '>=', now()->subHours(24))
                ->exists();

            if ($exists) return true;

            $name    = $data['name']    ?? 'Unknown';
            $phone   = $data['phone']   ?? null;
            $company = $data['company'] ?? null;
            $service = $data['service'] ?? null;
            $budget  = $data['budget']  ?? null;

            Lead::create([
                'name'             => $name,
                'email'            => $email,
                'phone'            => $phone,
                'company'          => $company,
                'service_interest' => $service,
                'budget_range'     => $budget,
                'source_page'      => $pageUrl,
                'source_type'      => 'chatbot',
                'status'           => 'new',
                'message'          => "AI chatbot lead. Service: {$service}. Budget: {$budget}. Session: {$sessionId}",
            ]);

            try {
                Mail::raw(
                    "🤖 New AI Chatbot Lead!\n\n"
                    . "Name: {$name}\n"
                    . "Email: {$email}\n"
                    . "Phone: " . ($phone   ?? 'N/A') . "\n"
                    . "Company: " . ($company ?? 'N/A') . "\n"
                    . "Service: " . ($service ?? 'N/A') . "\n"
                    . "Budget: " . ($budget  ?? 'N/A') . "\n"
                    . "Page: {$pageUrl}\n\n"
                    . "Dashboard: " . config('app.url') . "/dashboard/leads",
                    fn($mail) => $mail
                        ->to(config('services.admin.email', 'admin@techgeekstudio.com'))
                        ->subject("🤖 Chatbot Lead: {$name}" . ($service ? " — {$service}" : ''))
                );
            } catch (\Throwable $e) {
                Log::warning('[ChatbotService] Lead email notification failed', ['error' => $e->getMessage()]);
            }

            return true;
        } catch (\Throwable $e) {
            Log::error('[ChatbotService] Failed to save lead', ['error' => $e->getMessage(), 'data' => $data]);
            return false;
        }
    }

    // ─── Conversation Persistence ─────────────────────────────────────────────
    private function saveConversation(
        string $sessionId,
        string $pageUrl,
        string $userMsg,
        string $botReply,
        bool $leadCaptured
    ): void {
        try {
            $conversation = ChatbotConversation::firstOrCreate(
                ['session_id' => $sessionId],
                ['page_url' => $pageUrl, 'messages' => [], 'lead_captured' => false]
            );

            $messages   = $conversation->messages ?? [];
            $messages[] = ['role' => 'user',      'content' => $userMsg,  'time' => now()->toISOString()];
            $messages[] = ['role' => 'assistant',  'content' => $botReply, 'time' => now()->toISOString()];

            $conversation->update([
                'messages'        => array_slice($messages, -60), // keep last 60 turns
                'lead_captured'   => $leadCaptured || $conversation->lead_captured,
                'last_message_at' => now(),
            ]);
        } catch (\Throwable $e) {
            Log::error('[ChatbotService] Failed to save conversation', ['error' => $e->getMessage()]);
        }
    }
}
