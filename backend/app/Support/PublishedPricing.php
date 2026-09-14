<?php

namespace App\Support;

/**
 * The prices published on techgeekstudio.com/pricing/, and nothing else.
 *
 * Every surface that talks to prospects (chatbot, WhatsApp agent, proposals,
 * blog generation) used to carry its own copy of "our prices". They disagreed
 * with each other and with the pricing page: the chatbot quoted SEO from
 * ₹15,000 and landing pages from ₹25,000 while the page said Starter ₹25,000
 * and landing pages ₹15,000. Change prices on the pricing page (frontend
 * app/pricing/PricingClient.tsx and lib/cta.ts SERVICE_PRICING) and here together.
 */
final class PublishedPricing
{
    public const PLANS = [
        'Starter' => ['monthly' => '₹25,000', 'annual' => '₹20,000', 'includes' => 'SEO (10 keywords), Google Ads management (up to ₹30K ad spend), social media on 2 platforms (8 posts/month), monthly report, dedicated account manager, email support'],
        'Growth'  => ['monthly' => '₹55,000', 'annual' => '₹45,000', 'includes' => 'SEO (30 keywords + content), Google & Meta Ads (up to ₹1L ad spend), social media on 3 platforms (20 posts/month), 4 blog posts/month, conversion rate optimisation, bi-weekly strategy calls, real-time dashboard, priority email + WhatsApp support'],
        'Scale'   => ['monthly' => '₹1,20,000', 'annual' => '₹99,000', 'includes' => 'full SEO suite, all relevant paid platforms, social media content systems, 12 blog posts/month, web design updates, AI SEO Autopilot, weekly strategy calls, custom dashboards, dedicated senior strategist, priority WhatsApp support, custom roadmap and SLA options'],
    ];

    public const ADDONS = [
        'Extra blog post'       => '₹3,500 per post',
        'Landing page design'   => '₹15,000 one-time',
        'Google Shopping setup' => '₹20,000 one-time',
        'Email marketing'       => '₹18,000/month',
        'Video ad creative'     => '₹25,000 per video',
        'Technical SEO audit'   => '₹12,000 one-time',
    ];

    public const TERMS = 'No setup fees. Month-to-month, cancel with 15 days notice. Ad spend is paid to the ad platforms separately.';

    public const QUOTED = 'Full websites, Shopify stores, mobile apps, CRM, AI automation and AI agents, graphic design, UI/UX and CMS projects have no published price: they are quoted after a free scoping call.';

    /** One short paragraph for chat replies. */
    public static function oneLiner(): string
    {
        return 'Our plans start at ₹25,000/month (₹20,000/month billed annually) for SEO, Google Ads and social media, with no setup fees. '
            . 'Landing pages are ₹15,000 one-time and email marketing is ₹18,000/month. '
            . 'Websites, apps, CRM and AI automation are quoted after a free scoping call.';
    }

    /** The full fact sheet, for prompts. */
    public static function factSheet(): string
    {
        $lines = ['Plans (monthly price, or per month when billed annually):'];
        foreach (self::PLANS as $name => $p) {
            $lines[] = "- {$name}: {$p['monthly']}/month ({$p['annual']}/month billed annually). Includes {$p['includes']}.";
        }
        $lines[] = 'Add-ons:';
        foreach (self::ADDONS as $name => $price) {
            $lines[] = "- {$name}: {$price}";
        }
        $lines[] = self::TERMS;
        $lines[] = self::QUOTED;

        return implode("\n", $lines);
    }
}
