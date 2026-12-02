<?php

namespace App\Support;

use App\Models\Lead;

/**
 * Where a lead came from, and which marketing channel gets the credit.
 *
 * The browser records first-touch and latest-touch details (lib/attribution.ts)
 * and every lead form and the chatbot send them with the enquiry. Until
 * 2026-09-14 leads stored only the page and the form name, so no report could
 * say which channel produced a lead, a meeting or a customer.
 */
class LeadAttribution
{
    public const FIELDS = [
        'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
        'gclid', 'fbclid', 'referrer', 'landing_page', 'first_landing_page',
    ];

    private const SEARCH_ENGINES = ['google.', 'bing.', 'duckduckgo.', 'yahoo.', 'search.brave.', 'ecosia.', 'yandex.', 'baidu.'];

    private const AI_ASSISTANTS = ['chatgpt.com', 'chat.openai.com', 'perplexity.ai', 'gemini.google.com', 'copilot.microsoft.com', 'claude.ai', 'you.com'];

    private const SOCIAL = ['facebook.', 'instagram.', 'linkedin.', 'lnkd.in', 't.co', 'twitter.', 'x.com', 'youtube.', 'pinterest.', 'reddit.', 'quora.', 'threads.net'];

    private const DIRECTORIES = ['justdial.', 'sulekha.', 'indiamart.', 'clutch.co', 'goodfirms.', 'designrush.', 'sortlist.', 'yelp.'];

    /** Validation rules for the attribution fields a form may send. */
    public static function rules(): array
    {
        $rules = [];
        foreach (self::FIELDS as $field) {
            $rules[$field] = 'nullable|string|max:' . (in_array($field, ['referrer', 'landing_page', 'first_landing_page'], true) ? 500 : 255);
        }

        return $rules;
    }

    /**
     * The channel a lead is credited to.
     *
     * Paid click IDs and UTM tags win over the referrer, because an ad click
     * arrives with google.com or facebook.com as referrer just like an organic
     * visit does.
     */
    public static function channel(array $d): string
    {
        $source = strtolower(trim((string) ($d['utm_source'] ?? '')));
        $medium = strtolower(trim((string) ($d['utm_medium'] ?? '')));
        $paid   = in_array($medium, ['cpc', 'ppc', 'paid', 'paidsearch', 'paid_search', 'paid_social', 'paidsocial', 'ads', 'display', 'cpm'], true);

        if (! empty($d['gclid']) || ($paid && in_array($source, ['google', 'adwords', 'googleads', 'youtube'], true))) {
            return 'google_ads';
        }
        if ($paid && in_array($source, ['facebook', 'fb', 'instagram', 'ig', 'meta'], true)) {
            return 'meta_ads';
        }
        if ($paid && $source === 'linkedin') {
            return 'linkedin_ads';
        }
        if ($paid && in_array($source, ['bing', 'microsoft'], true)) {
            return 'microsoft_ads';
        }
        if ($medium === 'email' || $source === 'newsletter') {
            return 'email';
        }
        if ($medium === 'whatsapp' || $source === 'whatsapp') {
            return 'whatsapp';
        }
        // A utm_source names the site ("justdial"), not its host ("justdial.com").
        if ($source !== '' && array_filter(self::DIRECTORIES, fn ($d) => str_contains($d, $source) || str_contains($source, rtrim($d, '.')))) {
            return 'directory';
        }
        if (in_array($medium, ['referral', 'partner', 'affiliate'], true)) {
            return 'referral';
        }
        if ($source !== '' && $medium === 'social') {
            return 'social';
        }
        if ($source !== '') {
            return 'other_campaign';
        }

        $host = strtolower((string) parse_url((string) ($d['referrer'] ?? ''), PHP_URL_HOST));

        if ($host === '' || str_ends_with($host, 'techgeekstudio.com')) {
            return ! empty($d['fbclid']) ? 'social' : 'direct';
        }
        if (self::hostMatches($host, self::AI_ASSISTANTS)) {
            return 'ai_search';
        }
        if (self::hostMatches($host, self::SEARCH_ENGINES)) {
            return 'organic_search';
        }
        if (self::hostMatches($host, self::SOCIAL)) {
            return 'social';
        }
        if (self::hostMatches($host, self::DIRECTORIES)) {
            return 'directory';
        }
        if (str_contains($host, 'mail.')) {
            return 'email';
        }

        return 'referral';
    }

    public static function detailsToken(Lead $lead): string
    {
        return hash_hmac('sha256', 'lead-details|' . $lead->id . '|' . $lead->created_at?->timestamp, (string) config('app.key'));
    }

    /** Valid for the lead it was issued for, for 24 hours. */
    public static function detailsTokenValid(Lead $lead, string $token): bool
    {
        return $lead->created_at
            && $lead->created_at->greaterThan(now()->subDay())
            && hash_equals(self::detailsToken($lead), $token);
    }

    private static function hostMatches(string $host, array $needles): bool
    {
        foreach ($needles as $needle) {
            if (str_contains($host, $needle)) {
                return true;
            }
        }

        return false;
    }
}
