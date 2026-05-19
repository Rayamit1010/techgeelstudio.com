<?php

namespace App\Services;

class ChatbotKnowledgeBaseService
{
    public function respond(string $message, string $pageUrl = '', array $history = []): array
    {
        $context = $this->buildContext($message, $history);
        $lead = $this->extractLeadData($context);
        $specificAnswer = $this->resolveSpecificAnswer($message, $context);
        $intent = $specificAnswer['intent'] ?? $this->detectIntent($message, $pageUrl, $context);
        $reply = $specificAnswer['reply'] ?? $this->replyForIntent($intent, $message, $lead);
        $quickReplies = $specificAnswer['quick_replies'] ?? $this->quickRepliesForIntent($intent);

        return [
            'reply' => $reply,
            'quick_replies' => $quickReplies,
            'lead_data' => $lead,
            'intent' => $intent,
        ];
    }

    public function extractLeadData(string $context): array
    {
        $name = null;
        $email = null;
        $phone = null;
        $company = null;
        $budget = null;

        if (preg_match('/\b([A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,})\b/i', $context, $matches)) {
            $email = strtolower($matches[1]);
        }

        if (preg_match('/(?:\+?\d[\d\-\s]{8,}\d)/', $context, $matches)) {
            $digits = preg_replace('/\D+/', '', $matches[0]);
            if (strlen($digits) >= 10) {
                $phone = $matches[0];
            }
        }

        if (preg_match('/(?:my name is|i am|this is)\s+([a-z][a-z\s]{1,40}?)(?=\s+(?:and|from|at|email|phone|i need|we need)\b|[,.!?]|$)/i', $context, $matches)) {
            $name = $this->normalisePersonName($matches[1]);
        }

        if (preg_match('/(?:company is|from|at)\s+([a-z0-9][a-z0-9\s&.\-]{1,50})/i', $context, $matches)) {
            $company = trim($matches[1]);
        }

        if (preg_match('/(?:budget|spend|monthly)\s*(?:is|around|about|of)?\s*([^\n,.]{2,40})/i', $context, $matches)) {
            $budget = trim($matches[1]);
        }

        $service = $this->detectServiceInterest($context);

        return array_filter([
            'name' => $name,
            'email' => $email,
            'phone' => $phone,
            'company' => $company,
            'service' => $service,
            'budget' => $budget,
        ], static fn($value) => filled($value));
    }

    private function buildContext(string $message, array $history): string
    {
        $historyText = collect($history)
            ->pluck('content')
            ->filter()
            ->implode("\n");

        return trim($historyText . "\n" . $message);
    }

    private function detectIntent(string $message, string $pageUrl, string $context): string
    {
        $text = strtolower($message);
        $combined = strtolower($context);

        return match (true) {
            preg_match('/\b(backlink|ctr|cpc|conversion rate|cro|meta description|technical seo)\b/', $text) === 1 => 'education',
            preg_match('/\b(quote|pricing|price|cost|package|budget)\b/', $text) === 1 => 'pricing',
            preg_match('/\b(seo|rank|ranking|organic|backlink|keyword)\b/', $text) === 1 => 'seo',
            preg_match('/\b(ppc|google ads|meta ads|facebook ads|instagram ads|roas)\b/', $text) === 1 => 'ppc',
            preg_match('/\b(social media|instagram|linkedin|facebook|content calendar)\b/', $text) === 1 => 'social',
            preg_match('/\b(web design|website|landing page|wordpress|next\.js|react)\b/', $text) === 1 => 'web',
            preg_match('/\b(shopify|e-?commerce|online store)\b/', $text) === 1 => 'ecommerce',
            preg_match('/\b(ai agent|ai automation|automation|workflow|chatbot|bot|n8n|zapier)\b/', $text) === 1 => 'ai',
            preg_match('/\b(app development|mobile app|crm|portal|software|flutter|react native)\b/', $text) === 1 => 'software',
            preg_match('/\b(ui\/ux|ux|figma|design system|prototype)\b/', $text) === 1 => 'ux',
            preg_match('/\b(contact|call|book|meeting|demo|whatsapp|email)\b/', $text) === 1 => 'contact',
            preg_match('/\b(audit|review|analyse|analyze|check my website)\b/', $text) === 1 => 'audit',
            preg_match('/\b(case study|portfolio|results|proof|client work)\b/', $text) === 1 => 'proof',
            preg_match('/\b(hello|hi|hey|namaste)\b/', $text) === 1 => 'greeting',
            str_contains($pageUrl, '/pricing') => 'pricing',
            str_contains($pageUrl, '/services/seo') => 'seo',
            str_contains($pageUrl, '/services/ai') => 'ai',
            preg_match('/\b(start|interested|need help|want to grow|need leads)\b/', $combined) === 1 => 'qualification',
            default => 'general',
        };
    }

    private function resolveSpecificAnswer(string $message, string $context): ?array
    {
        $text = strtolower(trim($message));

        return match (true) {
            preg_match('/\bwhat is a backlink\b|\bexplain backlinks?\b/', $text) === 1 => [
                'intent' => 'education',
                'reply' => "A backlink is a link from another website to your website. Search engines treat good backlinks as trust signals, so strong relevant links can improve rankings, while spammy links can do more harm than good.",
                'quick_replies' => ['How do backlinks help SEO?', 'What is technical SEO?', 'Free SEO audit', 'SEO pricing'],
            ],
            preg_match('/\bhow long does seo take\b|\bwhen will seo show results\b/', $text) === 1 => [
                'intent' => 'seo',
                'reply' => "SEO usually starts showing early movement in about 3 to 4 months, and stronger ranking gains often show up around month 6. The timeline depends on competition, site health, content quality, and how much authority your domain already has.",
                'quick_replies' => ['Why does SEO take time?', 'Free SEO audit', 'SEO pricing', 'Book a call'],
            ],
            preg_match('/\bcan you build (a )?crm\b|\bneed (a )?crm\b/', $text) === 1 => [
                'intent' => 'software',
                'reply' => "Yes, we build custom CRMs for sales, support, and operations teams. We can handle pipeline management, lead tracking, role-based access, WhatsApp and email integration, and reporting dashboards based on your exact workflow.",
                'quick_replies' => ['What does a CRM cost?', 'How long does CRM development take?', 'Book discovery call', 'Discuss my workflow'],
            ],
            preg_match('/\bwhat is ctr\b|\bclick through rate\b/', $text) === 1 => [
                'intent' => 'education',
                'reply' => "CTR means click-through rate: the percentage of people who click after seeing your listing or ad. It is calculated as clicks divided by impressions, and it usually improves with better targeting, stronger copy, and clearer intent match.",
                'quick_replies' => ['What is conversion rate?', 'Improve my ads', 'SEO help', 'PPC pricing'],
            ],
            preg_match('/\bwhat is technical seo\b|\bexplain technical seo\b/', $text) === 1 => [
                'intent' => 'education',
                'reply' => "Technical SEO is the infrastructure side of search performance: crawlability, indexation, site speed, canonicals, structured data, internal links, mobile usability, and clean page architecture. If this layer is weak, even good content can struggle to rank.",
                'quick_replies' => ['Free SEO audit', 'How long does SEO take?', 'Website review', 'SEO pricing'],
            ],
            !empty($this->extractLeadData($context)['email']) && preg_match('/\b(seo|ppc|website|crm|automation|ads)\b/', $context) === 1 => [
                'intent' => 'qualification',
                'reply' => "Thanks, I’ve understood the requirement and captured your contact details. Based on what you shared, the next useful step is a quick discovery call so we can recommend the right scope and timeline for your business.",
                'quick_replies' => ['Book a call', 'Get pricing', 'WhatsApp now', 'See services'],
            ],
            default => null,
        };
    }

    private function replyForIntent(string $intent, string $message, array $lead): string
    {
        $namePrefix = isset($lead['name']) ? "{$lead['name']}, " : '';

        return match ($intent) {
            'greeting' => "Hey {$namePrefix}I'm Alex from TechGeekStudio. We help businesses grow with SEO, paid ads, websites, and AI automation. What are you trying to improve right now: traffic, leads, or operations?",
            'pricing' => "We price based on goals and scope, not cookie-cutter packages. As a guide: SEO starts at Rs15,000/month, Google Ads at Rs12,000/month plus ad spend, web design from Rs25,000, and AI automation from Rs30,000 per project. If you share your business and goal, I can point you to the right starting range.",
            'seo' => "SEO is one of our strongest service lines. We handle technical SEO, on-page work, content strategy, local SEO, and authority building. Most clients start seeing movement in 3 to 4 months, with bigger gains around month 6 if the site and market are solid.",
            'ppc' => "We manage Google and Meta campaigns with a performance-first approach: cleaner tracking, tighter keyword/ad structure, better landing pages, and continuous budget optimisation. If you already run ads, the fastest win is usually an audit of wasted spend and conversion tracking.",
            'social' => "For social media, we focus on strategy plus execution: content planning, creative, posting, paid social, and reporting. The main question is whether you want brand growth, leads, or sales, because that changes the entire channel plan.",
            'web' => "We build websites to convert, not just look good. Our stack is mainly Next.js, React, and WordPress depending on speed, flexibility, and how much control your team needs. If you want, tell me whether you need a landing page, company site, or a custom web app.",
            'ecommerce' => "For e-commerce, Shopify is usually the fastest route unless you need a very custom stack. We help with theme builds, conversion optimisation, product architecture, analytics, and growth campaigns after launch.",
            'ai' => "Yes, we can build AI systems without making your business dependent on third-party chat behavior. We handle AI agents, workflow automation, support bots, lead qualification, and internal tools. The best starting point is identifying one repetitive process that costs your team time every week.",
            'software' => "We also build custom software: CRMs, portals, mobile apps, dashboards, and process automation tools. If you describe the workflow you want to replace or improve, I can suggest the simplest product shape instead of overengineering it.",
            'ux' => "Our UI/UX work covers user flows, wireframes, prototypes, design systems, and product audits. The fastest improvements usually come from reducing friction in core journeys like enquiry, checkout, or onboarding.",
            'contact' => "You can reach the team at hello@techgeekstudio.com or WhatsApp +91 93542 23369. If you want a faster route, send me your name, email, business name, and what you need help with, and I’ll treat this like a callback request.",
            'audit' => "We do free audits for SEO, paid ads, and websites. If you send your website URL plus your main goal, we can usually tell you where the obvious leaks are and what to prioritise first.",
            'proof' => "You can review work on the portfolio section, and the patterns are consistent: traffic growth, better lead quality, stronger conversion tracking, and cleaner digital funnels. If you tell me your industry, I can point you to the most relevant kind of case study.",
            'education' => $this->educationalAnswer($message),
            'qualification' => "That sounds like a real growth opportunity. To point you in the right direction, tell me what business you run, what service you’re considering, and whether your goal is more traffic, more leads, or better conversion from existing traffic.",
            default => "I can help with SEO, ads, websites, AI automation, software, and digital growth planning. If you tell me your business type and the one problem you want solved first, I’ll give you a practical recommendation instead of a generic pitch.",
        };
    }

    private function educationalAnswer(string $message): string
    {
        $text = strtolower($message);

        return match (true) {
            str_contains($text, 'backlink') => "A backlink is a link from another website to yours. Good backlinks can improve authority and rankings, but quality matters much more than volume. Relevant, earned links beat spammy directory-style links every time.",
            str_contains($text, 'ctr') => "CTR means click-through rate: clicks divided by impressions. A good CTR depends on channel and intent, but in SEO and search ads it usually improves when the offer, keyword match, and title or ad copy are tight.",
            str_contains($text, 'conversion rate') || str_contains($text, 'cro') => "Conversion rate is the percentage of visitors who take the action you want, like submitting a form or making a purchase. CRO improves when messaging is clearer, friction is lower, trust is higher, and the next step is obvious.",
            str_contains($text, 'technical seo') => "Technical SEO is the foundation layer: crawlability, indexation, site speed, metadata, canonicals, structured data, internal links, and clean architecture. If that layer is weak, content alone usually won’t carry the site very far.",
            default => "That’s a useful marketing question. The short answer is that performance improves when targeting, messaging, conversion flow, and measurement all line up. If you want, ask me the exact term or metric and I’ll explain it plainly.",
        };
    }

    private function quickRepliesForIntent(string $intent): array
    {
        return match ($intent) {
            'pricing' => ['Get custom quote', 'SEO pricing', 'Web design pricing', 'Book a call'],
            'seo' => ['Free SEO audit', 'How long does SEO take?', 'SEO pricing', 'See case studies'],
            'ppc' => ['Audit my ads', 'PPC pricing', 'Lead generation help', 'Book strategy call'],
            'social' => ['Social media pricing', 'Lead generation', 'Content strategy', 'Book a call'],
            'web' => ['Landing page', 'Company website', 'Custom web app', 'Get website quote'],
            'ecommerce' => ['Shopify setup', 'Store redesign', 'Conversion help', 'Get quote'],
            'ai' => ['AI chatbot', 'Workflow automation', 'AI agent pricing', 'Book discovery call'],
            'software' => ['Custom CRM', 'Mobile app', 'Client portal', 'Discuss project'],
            'ux' => ['UX audit', 'Design system', 'Prototype a product', 'Talk to team'],
            'audit' => ['Share my website', 'SEO audit', 'Ads audit', 'Website review'],
            'proof' => ['Show portfolio', 'SEO results', 'Lead gen examples', 'Talk to expert'],
            'contact' => ['WhatsApp now', 'Request callback', 'Email the team', 'Book a call'],
            'qualification' => ['I need more leads', 'I need more traffic', 'I want automation', 'I need a website'],
            default => ['SEO help', 'Get more leads', 'Website project', 'AI automation'],
        };
    }

    private function detectServiceInterest(string $context): ?string
    {
        $text = strtolower($context);

        return match (true) {
            preg_match('/\bseo\b/', $text) === 1 => 'SEO',
            preg_match('/\b(ppc|google ads|meta ads)\b/', $text) === 1 => 'PPC / Paid Ads',
            preg_match('/\b(social media|instagram|linkedin)\b/', $text) === 1 => 'Social Media Marketing',
            preg_match('/\b(web design|website|landing page|wordpress|next\.js)\b/', $text) === 1 => 'Web Design & Development',
            preg_match('/\b(shopify|e-?commerce)\b/', $text) === 1 => 'E-commerce / Shopify',
            preg_match('/\b(ai agent|ai automation|chatbot|automation)\b/', $text) === 1 => 'AI Automation',
            preg_match('/\b(crm|app development|mobile app|software)\b/', $text) === 1 => 'Custom Software',
            default => null,
        };
    }

    private function normalisePersonName(string $name): string
    {
        $name = preg_replace('/\b(from|at|and)\b.*$/i', '', $name);
        $name = preg_replace('/\s+/', ' ', trim($name));
        $parts = array_slice(explode(' ', $name), 0, 3);

        return collect($parts)
            ->map(static fn($part) => ucfirst(strtolower($part)))
            ->implode(' ');
    }
}
