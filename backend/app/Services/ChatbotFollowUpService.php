<?php

namespace App\Services;

/** A small, deterministic router for suggestions, never instructions for the model. */
final class ChatbotFollowUpService
{
    private const TOPICS = [
        'maintenance' => '/\b(property maintenance|commercial maintenance|maintenance contracts?)\b/i',
        'owner' => '/\b(property manage(?:ment|rs?)|owner leads?|owner (?:inquiries|enquiries)|tenant requests?)\b/i',
        'crm' => '/\b(crm|dashboards?|lead pipeline|sales pipeline)\b/i',
        'shop' => '/\b(shopify|woocommerce|e[ -]?commerce|online store|checkout)\b/i',
        'tracking' => '/\b(conversion tracking|ga4|google analytics|meta pixel|conversion api|track(?:ing)? (?:forms|calls|leads?))\b/i',
        'ads' => '/\b(google ads|meta ads|facebook ads|paid ads|ppc|adwords|roas)\b/i',
        'local' => '/\b(local seo|google maps|google business profile|map pack)\b/i',
        'seo' => '/\b(seo|rankings?|organic search|keywords?|backlinks?)\b/i',
        'social' => '/\b(social media|content strategy|instagram|facebook|linkedin|reels)\b/i',
        'automation' => '/\b(automation|automate|workflows?|ai agents?|chatbots?|n8n)\b/i',
        'website' => '/\b(web(?:site)? (?:design|development)|websites?|landing pages?|wordpress|redesign)\b/i',
    ];

    private const QUESTIONS = [
        'maintenance' => ['How can we get more commercial maintenance enquiries?', 'How should we track maintenance leads?', 'What should a maintenance quote page include?'],
        'owner' => ['How can we get more property-owner enquiries?', 'How do I separate tenant and owner leads?', 'Show me a property management case study'],
        'crm' => ['What features should our CRM have?', 'Can you connect a CRM to our existing tools?', 'What affects custom CRM cost?'],
        'shop' => ['What does a Shopify rebuild involve?', 'How can we improve checkout?', 'What affects Shopify development cost?'],
        'tracking' => ['How can I check that enquiries are counted once?', 'Can you track calls and forms?', 'How do we connect ad tracking to our CRM?'],
        'ads' => ['What would you check in a paid ads audit?', 'How do we measure qualified leads from ads?', 'What affects paid ads management cost?'],
        'local' => ['How can we improve Google Maps visibility?', 'What would you check in a local SEO audit?', 'How do we track local enquiries?'],
        'seo' => ['What would you check in an SEO audit?', 'How long does SEO take?', 'What affects SEO pricing?'],
        'social' => ['Which social platforms fit our business?', 'What should our social content focus on?', 'How do we measure leads from social media?'],
        'automation' => ['Which workflow should we automate first?', 'Can you automate lead follow-up?', 'What affects automation project cost?'],
        'website' => ['What pages should our new website include?', 'How can we improve website enquiries?', 'What affects website development cost?'],
        'pricing' => ['What is included in the price?', 'Can I request a quote in USD?', 'How do I ask for a project quote?'],
        'contact' => ['How do I request a callback?', 'How can I reach the team on WhatsApp?'],
        'start' => ['How can I get more qualified leads?', 'Can you improve my website?', 'Which workflows can I automate?'],
    ];

    private const HINGLISH = [
        'maintenance' => ['Commercial maintenance enquiries kaise badhayein?', 'Maintenance leads kaise track karein?', 'Maintenance quote page mein kya hona chahiye?'],
        'owner' => ['Property-owner enquiries kaise badhayein?', 'Tenant aur owner leads alag kaise track karein?', 'Property management ka case study dikha sakte hain?'],
        'crm' => ['Hamare CRM mein kaunse features hone chahiye?', 'CRM ko existing tools se connect kar sakte hain?', 'Custom CRM ki cost kis par depend karti hai?'],
        'shop' => ['Shopify rebuild mein kya lagta hai?', 'Checkout ko better kaise banayein?', 'Shopify development ki cost kis par depend karti hai?'],
        'tracking' => ['Kaise check karein ki enquiry sirf ek baar count ho?', 'Calls aur forms track kar sakte hain?', 'Ad tracking ko CRM se kaise jodein?'],
        'ads' => ['Paid ads audit mein kya check karte hain?', 'Ads se qualified leads kaise measure karein?', 'Ads management ki cost kis par depend karti hai?'],
        'local' => ['Google Maps visibility kaise improve karein?', 'Local SEO audit mein kya check hota hai?', 'Local enquiries kaise track karein?'],
        'seo' => ['SEO audit mein kya check karte hain?', 'SEO mein kitna time lagta hai?', 'SEO pricing kis par depend karti hai?'],
        'social' => ['Hamare business ke liye kaunsa platform sahi hai?', 'Social content mein kis par focus karein?', 'Social media leads kaise measure karein?'],
        'automation' => ['Pehle kaunsa workflow automate karein?', 'Lead follow-up automate kar sakte hain?', 'Automation ki cost kis par depend karti hai?'],
        'website' => ['Nayi website mein kaunse pages rakhein?', 'Website enquiries kaise improve karein?', 'Website development ki cost kis par depend karti hai?'],
        'pricing' => ['Price mein kya include hai?', 'USD mein quote mil sakta hai?', 'Project quote kaise request karein?'],
        'contact' => ['Callback kaise request karein?', 'Team se WhatsApp par kaise baat karein?'],
        'start' => ['Zyada qualified leads kaise milengi?', 'Website improve kaise karein?', 'Kaunse workflows automate kar sakte hain?'],
    ];

    public static function formatHistory(array $history): array
    {
        $messages = [];
        foreach ($history as $turn) {
            if (!is_array($turn) || !is_string($turn['content'] ?? null) || trim($turn['content']) === '') {
                continue;
            }
            $role = match ($turn['role'] ?? null) {
                'user' => 'user',
                'assistant', 'bot' => 'assistant',
                default => null,
            };
            if ($role !== null) {
                $messages[] = ['role' => $role, 'content' => $turn['content']];
            }
        }
        return array_slice($messages, -12);
    }

    public static function suggest(string $message, array $history): array
    {
        $current = self::normalize($message);
        $topic = self::topic($current);
        $turns = self::formatHistory($history);
        $visitorMessages = array_column(array_filter($turns, static fn (array $turn): bool => $turn['role'] === 'user'), 'content');
        $isHinglish = preg_match('/[\x{0900}-\x{097f}]|\b(kya|kaise|kitna|kitni|chahiye|namaste|namaskar|aap|hamare)\b/iu', $current) === 1;

        // Only a short continuation can inherit a topic. A new unrelated question gets no old suggestions.
        if ($topic === null && preg_match('/^(?:(?:and )?(?:how much(?: time| (?:does|would) (?:it|that) cost)?|how long(?: will it take)?|what(?: s| is) the price|what about (?:the price|pricing)|what about that|how does it work|any examples(?: for that)?|tell me more|what is included|can you show an example|price|pricing|cost|budget|timeline|kitna(?: cost hoga| lagega)?|kitni cost|aur batao))$/u', $current)) {
            foreach (array_reverse($visitorMessages) as $previous) {
                $topic = self::topic(self::normalize($previous));
                if ($topic !== null) {
                    break;
                }
            }
        }
        if ($topic === null) {
            $topic = match (true) {
                preg_match('/\b(pricing|price|quote|cost|budget|kitna|kitni)\b/u', $current) === 1 => 'pricing',
                preg_match('/\b(contact|callback|whatsapp|talk to the team|book a call|speak to)\b/u', $current) === 1 => 'contact',
                preg_match('/^(hi|hello|hey|namaste|namaskar|what do you do|what services do you offer|view services|नमस्ते)$/u', $current) === 1 => 'start',
                default => null,
            };
        }
        if ($topic === null) {
            return [];
        }

        $alreadyAsked = array_map(self::normalize(...), [...$visitorMessages, $message]);
        $suggestions = $isHinglish ? self::HINGLISH[$topic] : self::QUESTIONS[$topic];
        return array_values(array_filter($suggestions, static fn (string $suggestion): bool => !in_array(self::normalize($suggestion), $alreadyAsked, true)));
    }

    private static function topic(string $text): ?string
    {
        foreach (self::TOPICS as $topic => $regex) {
            if (preg_match($regex, $text) === 1) {
                return $topic;
            }
        }
        return null;
    }

    private static function normalize(string $text): string
    {
        return trim(preg_replace('/[^\p{L}\p{M}\p{N}]+/u', ' ', strtolower($text)) ?? '');
    }
}
