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
            ['question' => 'What is TechGeekStudio and what services do you offer?', 'answer' => 'TechGeekStudio is India\'s leading AI-powered digital marketing agency. We offer SEO, PPC & Google Ads, Social Media Marketing, Web Design, Content Marketing, and AI-driven analytics.'],
            ['question' => 'How is TechGeekStudio different from other digital marketing agencies?', 'answer' => 'We\'re the only agency in India with a fully integrated AI backbone — AI-generated content, AI-powered SEO audits, automated monthly strategy reports, and an AI chatbot (Alex) that qualifies leads 24/7.'],
            ['question' => 'Do you use AI in your digital marketing services?', 'answer' => 'Yes, AI is at the core of everything we do. We use Claude (Anthropic) and OpenAI GPT-4 for content generation, SEO analysis, keyword clustering, and campaign strategy.'],
            ['question' => 'How much does digital marketing cost with TechGeekStudio?', 'answer' => 'Our pricing starts from ₹15,000/month. We offer Starter, Growth, and Enterprise packages. All plans include AI-powered tools, monthly reporting, and dedicated account management.'],
            ['question' => 'How long does it take to see digital marketing results?', 'answer' => 'SEO shows improvements within 3–6 months. PPC campaigns can generate leads within 48–72 hours. Social media growth is visible within 30–60 days.'],
            ['question' => 'Do you work with small businesses and startups?', 'answer' => 'Absolutely. Our Starter plan is designed for small businesses and early-stage startups. We offer flexible contracts with no long-term lock-in.'],
            ['question' => 'Do you offer a free consultation or audit?', 'answer' => 'Yes! We offer a free 30-minute consultation and a complimentary website SEO audit. Click "Get Free Audit" on our homepage to get started.'],
            ['question' => 'What industries does TechGeekStudio specialize in?', 'answer' => 'E-commerce, SaaS, healthcare, education, real estate, hospitality, fintech, and D2C brands across India, UAE, UK, and USA.'],
        ],
        'seo' => [
            ['question' => 'How long does SEO take to show results?', 'answer' => 'Most clients see measurable improvements within 90 days. Significant organic traffic growth and keyword ranking improvements typically happen between months 3–6.'],
            ['question' => 'Do you guarantee first-page Google rankings?', 'answer' => 'We guarantee a 40% increase in organic traffic within 90 days backed by our data. While no agency can ethically guarantee specific Google rankings (Google controls that), our track record speaks for itself.'],
            ['question' => 'What is included in your SEO service?', 'answer' => 'Technical SEO audit, keyword research, on-page optimization, content strategy, link building, local SEO, and monthly performance reporting with AI-generated insights.'],
            ['question' => 'Do you do link building?', 'answer' => 'Yes. We use white-hat link acquisition through digital PR, content promotion, and relationship-based outreach. We never use PBNs or paid link schemes.'],
            ['question' => 'Do you offer local SEO services?', 'answer' => 'Yes. We optimize Google Business Profiles, build local citations, create geo-targeted content, and manage review strategies for service businesses.'],
            ['question' => 'How do you measure SEO success?', 'answer' => 'We track keyword rankings, organic traffic, CTR, Core Web Vitals, backlink growth, and revenue attribution. Monthly reports give you full visibility.'],
        ],
        'ppc' => [
            ['question' => 'What PPC platforms do you manage?', 'answer' => 'Google Ads (Search, Display, Shopping, Performance Max, YouTube), Meta Ads (Facebook & Instagram), LinkedIn Ads, and Microsoft Ads.'],
            ['question' => 'What ROAS can I expect?', 'answer' => 'Average ROAS varies by industry but our clients typically achieve 4–10x ROAS. E-commerce clients regularly hit 8–15x with our systematic creative testing methodology.'],
            ['question' => 'How much budget do I need to start PPC?', 'answer' => 'We recommend a minimum ad spend of ₹30,000/month for Google Ads to get meaningful data. Our management fee is separate and scales with your ad spend.'],
            ['question' => 'How quickly can PPC campaigns go live?', 'answer' => 'New campaigns typically go live within 48–72 hours after onboarding. We handle all campaign setup, audience creation, and ad creative.'],
            ['question' => 'Do you manage the ad creative as well?', 'answer' => 'Yes. Our team creates ad copy, banners, and video scripts. We use systematic A/B testing to find winning creatives and scale them.'],
        ],
        'social-media' => [
            ['question' => 'Which social media platforms do you manage?', 'answer' => 'Instagram, Facebook, LinkedIn, X (Twitter), YouTube, Pinterest, and WhatsApp Business. We recommend platforms based on your audience and goals.'],
            ['question' => 'Do you create the social media content?', 'answer' => 'Yes. We handle strategy, content creation (graphics, videos, reels, carousels), copywriting, scheduling, community management, and monthly reporting.'],
            ['question' => 'How fast can you grow my social media following?', 'answer' => 'Organic growth timelines vary. Clients typically see 20–50% follower growth in 3 months with consistent posting and engagement strategies. Viral reels have driven 100K+ follower gains in weeks.'],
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
            ['question' => 'How many articles do you produce per month?', 'answer' => 'Depends on the plan. Starter includes 4 blog posts/month, Growth includes 8, and Enterprise includes 16+. All are SEO-optimized with keyword targeting.'],
            ['question' => 'How do you ensure content quality?', 'answer' => 'Every piece goes through a 5-step QA process: keyword research, outline review, AI-assisted drafting, human editing, SEO optimization, and client approval before publishing.'],
        ],
        'pricing' => [
            ['question' => 'What is included in the Starter plan?', 'answer' => 'SEO (10 keywords), 4 blog posts/month, basic social media (2 platforms, 12 posts), monthly reporting, and email support. Ideal for small businesses wanting to establish digital presence.'],
            ['question' => 'Is there a contract or lock-in period?', 'answer' => 'No long-term contracts. All plans are month-to-month with a 30-day notice period. We earn your business every month by delivering results.'],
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
