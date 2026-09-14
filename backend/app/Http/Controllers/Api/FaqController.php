<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FaqController extends Controller
{
    /**
     * Static FAQ data keyed by page_slug.
     * Mirrors the frontend lib/faq-data.ts for consistency.
     */
    private static array $data = [
        'home' => [
            ['question' => 'What is TechGeekStudio and what services do you offer?', 'answer' => 'TechGeekStudio is a Delhi-based, AI-powered digital marketing agency. We offer SEO, PPC & Google Ads, Social Media Marketing, Web Design, Content Marketing, and AI automation.'],
            ['question' => 'How is TechGeekStudio different from other digital marketing agencies?', 'answer' => 'We build AI into the work itself: AI-assisted SEO audits and content research, automated reporting, and a website assistant that qualifies enquiries around the clock. Every lead is tracked back to the channel that produced it, so you see what actually brings customers.'],
            ['question' => 'Do you use AI in your digital marketing services?', 'answer' => 'Yes. We use large language models for content research, SEO analysis, keyword clustering and campaign planning, with people reviewing the output before it goes live.'],
            ['question' => 'How much does digital marketing cost with TechGeekStudio?', 'answer' => 'Our plans start at ₹25,000/month (₹20,000/month billed annually): Starter ₹25,000, Growth ₹55,000 and Scale ₹1,20,000 per month. No setup fees and month-to-month terms.'],
            ['question' => 'How long does it take to see digital marketing results?', 'answer' => 'SEO shows improvements within 3–6 months. PPC campaigns can generate leads within 48–72 hours. Social media growth is visible within 30–60 days.'],
            ['question' => 'Do you work with small businesses and startups?', 'answer' => 'Absolutely. Our Starter plan is designed for small businesses and early-stage startups. We offer flexible contracts with no long-term lock-in.'],
            ['question' => 'Do you offer a free consultation or audit?', 'answer' => 'Yes! We offer a free 30-minute consultation and a complimentary website SEO audit. Click "Get Free Audit" on our homepage to get started.'],
            ['question' => 'What industries does TechGeekStudio specialize in?', 'answer' => 'E-commerce, SaaS, healthcare, education, real estate, hospitality, fintech, and D2C brands across India, UAE, UK, and USA.'],
        ],
        'seo' => [
            ['question' => 'How long does SEO take to show results?', 'answer' => 'Most clients see measurable improvements within 90 days. Significant organic traffic growth and keyword ranking improvements typically happen between months 3–6.'],
            ['question' => 'Do you guarantee first-page Google rankings?', 'answer' => 'No. No agency can honestly guarantee rankings or a traffic figure, because Google controls both. We commit to the work instead: a technical baseline, a keyword and content plan, and monthly reporting on rankings, traffic and leads.'],
            ['question' => 'What is included in your SEO service?', 'answer' => 'Technical SEO audit, keyword research, on-page optimization, content strategy, link building, local SEO, and monthly performance reporting with AI-generated insights.'],
            ['question' => 'Do you do link building?', 'answer' => 'Yes. We use white-hat link acquisition through digital PR, content promotion, and relationship-based outreach. We never use PBNs or paid link schemes.'],
            ['question' => 'Do you offer local SEO services?', 'answer' => 'Yes. We optimize Google Business Profiles, build local citations, create geo-targeted content, and manage review strategies for service businesses.'],
            ['question' => 'How do you measure SEO success?', 'answer' => 'We track keyword rankings, organic traffic, CTR, Core Web Vitals, backlink growth, and revenue attribution. Monthly reports give you full visibility.'],
        ],
        'ppc' => [
            ['question' => 'What PPC platforms do you manage?', 'answer' => 'Google Ads (Search, Display, Shopping, Performance Max, YouTube), Meta Ads (Facebook & Instagram), LinkedIn Ads, and Microsoft Ads.'],
            ['question' => 'What ROAS can I expect?', 'answer' => 'It depends on your margins, market and offer, so we will not promise a figure before seeing your account. We start with a free audit of your tracking and wasted spend, then set targets from your own data.'],
            ['question' => 'How much budget do I need to start PPC?', 'answer' => 'We recommend a minimum ad spend of ₹30,000/month for Google Ads to get meaningful data. Our management fee is separate and scales with your ad spend.'],
            ['question' => 'How quickly can PPC campaigns go live?', 'answer' => 'New campaigns typically go live within 48–72 hours after onboarding. We handle all campaign setup, audience creation, and ad creative.'],
            ['question' => 'Do you manage the ad creative as well?', 'answer' => 'Yes. Our team creates ad copy, banners, and video scripts. We use systematic A/B testing to find winning creatives and scale them.'],
        ],
        'social-media' => [
            ['question' => 'Which social media platforms do you manage?', 'answer' => 'Instagram, Facebook, LinkedIn, X (Twitter), YouTube, Pinterest, and WhatsApp Business. We recommend platforms based on your audience and goals.'],
            ['question' => 'Do you create the social media content?', 'answer' => 'Yes. We handle strategy, content creation (graphics, videos, reels, carousels), copywriting, scheduling, community management, and monthly reporting.'],
            ['question' => 'How fast can you grow my social media following?', 'answer' => 'It depends on your niche, content and posting consistency, so we set goals from your starting point rather than promising a growth percentage. We focus on reach and enquiries, not follower counts alone.'],
            ['question' => 'Do you run social media ads as well?', 'answer' => 'Yes. We offer integrated organic + paid social strategies. Our paid social team manages Meta Ads and LinkedIn Ads with performance-focused creative testing.'],
        ],
        'web-design' => [
            ['question' => 'What technologies do you use for web development?', 'answer' => 'We primarily build with Next.js (React) for frontend and Laravel (PHP) for backend. We also work with WordPress, Shopify, and custom Node.js stacks depending on your needs.'],
            ['question' => 'How long does a website project take?', 'answer' => 'A standard 10-page business website takes 4–6 weeks. E-commerce sites take 6–10 weeks. Custom web applications can take 3–6 months depending on complexity.'],
            ['question' => 'Do you design mobile-responsive websites?', 'answer' => 'Yes, every website we build is mobile-first and fully responsive. We test across 15+ device sizes and ensure Core Web Vitals scores are in the green.'],
            ['question' => 'Do you provide website maintenance?', 'answer' => 'Yes. We offer monthly maintenance plans that include security updates, performance optimization, content updates, and 24-hour uptime monitoring.'],
        ],
        'content-marketing' => [
            ['question' => 'What types of content do you create?', 'answer' => 'Blog posts, long-form guides, case studies, whitepapers, infographics, video scripts, email sequences, landing page copy, and social media content.'],
            ['question' => 'Do you use AI to write content?', 'answer' => 'We use AI as a tool, not a replacement. Our process: AI drafts the structure and initial content, our human writers refine, fact-check, add brand voice, and optimize for SEO. The result is both efficient and high-quality.'],
            ['question' => 'How many articles do you produce per month?', 'answer' => 'Growth includes 4 blog posts a month and Scale includes 12. Extra posts are ₹3,500 each on any plan. All are SEO-optimised with keyword targeting.'],
            ['question' => 'How do you ensure content quality?', 'answer' => 'Every piece goes through a 5-step QA process: keyword research, outline review, AI-assisted drafting, human editing, SEO optimization, and client approval before publishing.'],
        ],
        'pricing' => [
            ['question' => 'What is included in the Starter plan?', 'answer' => 'SEO for 10 keywords, Google Ads management (up to ₹30K ad spend), social media on 2 platforms (8 posts/month), a monthly report, a dedicated account manager and email support. ₹25,000/month, or ₹20,000/month billed annually.'],
            ['question' => 'Is there a contract or lock-in period?', 'answer' => 'No long-term contracts. All plans are month-to-month with 15 days notice. We earn your business every month.'],
            ['question' => 'Can I upgrade or downgrade my plan?', 'answer' => 'Yes, you can change your plan at any time. Upgrades take effect immediately, downgrades apply from the next billing cycle.'],
            ['question' => 'Do you offer custom enterprise packages?', 'answer' => 'Yes. For businesses spending ₹1L+/month on marketing, we create custom packages with dedicated teams, custom SLAs, and bespoke reporting. Contact us for a proposal.'],
        ],
    ];

    /**
     * Return FAQs for the given page_slug.
     * Returns an empty data array (not 404) when slug is unknown — graceful degradation.
     */
    public function index(Request $request): JsonResponse
    {
        $slug = $request->query('page_slug', 'home');
        // Strip 'services/' prefix — frontend may send 'services/seo', we store as 'seo'
        $slug = preg_replace('#^services/#', '', $slug);

        $faqs = self::$data[$slug] ?? [];

        return response()->json([
            'data'    => $faqs,
            'slug'    => $slug,
            'total'   => count($faqs),
        ]);
    }
}
