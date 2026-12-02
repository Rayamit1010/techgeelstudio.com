<?php

namespace Database\Seeders;

use App\Models\Blog;
use App\Models\BlogCategory;
use App\Models\Page;
use App\Models\PortfolioItem;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // =============================================
        // ADMIN USER — supply a one-time password outside source control.
        $adminPassword = env('ADMIN_SEED_PASSWORD');
        if (! is_string($adminPassword) || strlen($adminPassword) < 32) {
            throw new \RuntimeException('ADMIN_SEED_PASSWORD must contain at least 32 characters before seeding.');
        }

        // =============================================
        User::updateOrCreate(['email' => 'admin@techgeekstudio.com'], [
            'name'     => 'Admin',
            'email'    => 'admin@techgeekstudio.com',
            'password' => Hash::make($adminPassword),
            'role'     => 'admin',
        ]);

        // =============================================
        // BLOG CATEGORIES
        // =============================================
        $categories = [
            ['name' => 'SEO', 'slug' => 'seo', 'description' => 'Search engine optimization tips and strategies'],
            ['name' => 'PPC & Ads', 'slug' => 'ppc', 'description' => 'Paid advertising guides'],
            ['name' => 'Social Media', 'slug' => 'social-media', 'description' => 'Social media marketing'],
            ['name' => 'Web Design', 'slug' => 'web-design', 'description' => 'Design and development insights'],
            ['name' => 'Content Marketing', 'slug' => 'content-marketing', 'description' => 'Content strategy and creation'],
        ];
        foreach ($categories as $cat) {
            BlogCategory::create($cat);
        }

        // =============================================
        // SAMPLE BLOG POSTS
        // =============================================
        Blog::create([
            'title'          => 'How to Rank #1 on Google in 2025: The Complete SEO Playbook',
            'slug'           => 'how-to-rank-1-google-2025-seo-playbook',
            'excerpt'        => "Ranking #1 on Google isn't luck — it's a system. Here's the exact playbook we use for our clients to consistently dominate search results.",
            'content'        => '<h2>Why Most SEO Strategies Fail</h2><p>Most businesses approach SEO like it\'s 2015...</p>',
            'target_keyword' => 'how to rank on google 2025',
            'seo_title'      => 'Rank #1 on Google in 2025: Complete SEO Guide',
            'seo_description'=> 'The exact SEO playbook TechGeekStudio uses to rank clients on page 1.',
            'reading_time'   => 12,
            'word_count'     => 2400,
            'status'         => 'published',
            'category_id'    => 1,
            'author_id'      => 1,
            'published_at'   => now()->subDays(5),
        ]);

        Blog::create([
            'title'          => 'Google Ads vs Meta Ads: Where Should You Spend in 2025?',
            'slug'           => 'google-ads-vs-meta-ads-2025',
            'excerpt'        => "The age-old debate: Google or Meta? The real answer is more nuanced than most agencies will tell you.",
            'content'        => '<h2>The Platform Debate is a False Choice</h2><p>Every week someone asks us which platform to use...</p>',
            'target_keyword' => 'google ads vs meta ads',
            'seo_title'      => 'Google Ads vs Meta Ads 2025: Which is Better?',
            'seo_description'=> 'Honest comparison of Google Ads and Meta Ads with ROI benchmarks for Indian businesses.',
            'reading_time'   => 8,
            'word_count'     => 1600,
            'status'         => 'published',
            'category_id'    => 2,
            'author_id'      => 1,
            'published_at'   => now()->subDays(12),
        ]);

        Blog::create([
            'title'          => 'Local SEO for Indian Businesses: A Practical Guide',
            'slug'           => 'local-seo-indian-businesses-guide',
            'excerpt'        => "Local SEO works differently in India. Here's what we've learned running local campaigns from Mumbai to Bengaluru.",
            'content'        => '<h2>Why Local SEO in India is Different</h2><p>Local SEO in India has quirks most global guides completely miss...</p>',
            'target_keyword' => 'local SEO India',
            'seo_title'      => 'Local SEO for Indian Businesses: Complete Guide 2025',
            'seo_description'=> 'Master local SEO for your Indian business. Google Business Profile, regional keywords, local backlinks.',
            'reading_time'   => 10,
            'word_count'     => 2000,
            'status'         => 'published',
            'category_id'    => 1,
            'author_id'      => 1,
            'published_at'   => now()->subDays(20),
        ]);

        // =============================================
        // SAMPLE PORTFOLIO ITEMS
        // =============================================
        PortfolioItem::create([
            'title'           => '340% Organic Traffic Growth for Healthcare Brand',
            'slug'            => 'healthcare-seo-organic-traffic-growth',
            'client_name'     => 'HealthFirst India',
            'industry'        => 'Healthcare',
            'service_type'    => 'SEO',
            'duration'        => '6 months',
            'results_metrics' => [
                ['label' => 'Organic Traffic', 'value' => '+340%'],
                ['label' => 'Keywords Ranked', 'value' => '1,200+'],
                ['label' => 'Revenue Impact', 'value' => '₹2.4Cr'],
            ],
            'challenge'       => 'HealthFirst was buried on page 4 for primary keywords in a highly competitive healthcare space.',
            'strategy'        => 'Full technical audit, rebuilt content architecture, 6-month topical authority campaign targeting 300+ keywords.',
            'execution'       => 'Month 1-2: Technical fixes. Month 3-4: Content cluster (80 articles). Month 5-6: Authority links + local SEO.',
            'results_detail'  => '#1 rankings for 47 target keywords, 1,200+ total keywords ranking, 340% traffic increase.',
            'testimonial'     => ['text' => "TechGeekStudio transformed our online presence. We're now ranking above Apollo Hospitals for key terms.", 'author' => 'Dr. Rajan Mehta, CEO — HealthFirst India'],
            'tags'            => ['SEO', 'Healthcare', 'Content Marketing'],
            'seo_title'       => 'Healthcare SEO Case Study: 340% Traffic Growth',
            'seo_description' => "How TechGeekStudio grew a healthcare brand's organic traffic by 340% in 6 months.",
            'status'          => 'published',
            'sort_order'      => 1,
        ]);

        PortfolioItem::create([
            'title'           => '₹1.8Cr Monthly Revenue from Google Ads for E-commerce Brand',
            'slug'            => 'ecommerce-google-ads-revenue-growth',
            'client_name'     => 'StyleNest India',
            'industry'        => 'E-commerce',
            'service_type'    => 'PPC',
            'duration'        => '4 months',
            'results_metrics' => [
                ['label' => 'Monthly Revenue', 'value' => '₹1.8Cr'],
                ['label' => 'ROAS', 'value' => '7.2x'],
                ['label' => 'CPA Reduction', 'value' => '-58%'],
            ],
            'challenge'       => 'StyleNest was spending ₹8L/month on Google Shopping with a 2.1x ROAS — barely breaking even.',
            'strategy'        => 'Complete account restructure using Performance Max + Standard Shopping hybrid with AI-powered bid strategies.',
            'execution'       => 'Week 1-2: Account audit + restructure. Week 3-6: Campaign launch. Month 2-4: Scale winners, cut losers.',
            'results_detail'  => 'ROAS went from 2.1x to 7.2x. Monthly revenue grew from ₹42L to ₹1.8Cr. CPA dropped 58%.',
            'testimonial'     => ['text' => 'Our Google Ads were bleeding money before TechGeekStudio. Now they\'re our #1 revenue channel.', 'author' => 'Priya Sharma, Founder — StyleNest'],
            'tags'            => ['PPC', 'E-commerce', 'Google Ads'],
            'seo_title'       => 'E-commerce Google Ads Case Study: 7.2x ROAS',
            'seo_description' => 'How we scaled a fashion e-commerce brand from 2.1x to 7.2x ROAS on Google Ads in 4 months.',
            'status'          => 'published',
            'sort_order'      => 2,
        ]);

        PortfolioItem::create([
            'title'           => '250% Instagram Growth for D2C Food Brand',
            'slug'            => 'd2c-food-brand-instagram-growth',
            'client_name'     => 'GrainGood',
            'industry'        => 'Food & Beverage',
            'service_type'    => 'Social Media',
            'duration'        => '3 months',
            'results_metrics' => [
                ['label' => 'Follower Growth', 'value' => '+250%'],
                ['label' => 'Engagement Rate', 'value' => '8.4%'],
                ['label' => 'Direct Sales via IG', 'value' => '₹45L'],
            ],
            'challenge'       => "GrainGood had 4,200 Instagram followers and near-zero engagement.",
            'strategy'        => 'Education-first content strategy. Creator partnerships + Reels focus.',
            'execution'       => '30 Reels in 90 days, 12 micro-influencer partnerships, daily Stories, weekly Lives.',
            'results_detail'  => 'Followers: 4.2K → 14.7K. Engagement rate: 1.2% → 8.4%. ₹45L in direct Instagram sales in month 3.',
            'testimonial'     => ['text' => 'We went viral three times in 3 months. TechGeekStudio gets brand storytelling.', 'author' => 'Aakash Jain, Co-founder — GrainGood'],
            'tags'            => ['Social Media', 'Instagram', 'D2C'],
            'seo_title'       => 'D2C Brand Instagram Growth: 250% in 90 Days',
            'seo_description' => 'GrainGood grew from 4K to 14K followers with 8.4% engagement. Full social media case study.',
            'status'          => 'published',
            'sort_order'      => 3,
        ]);

        // =============================================
        // PAGE CONTENT (editable via dashboard)
        // =============================================
        Page::create([
            'slug'             => 'home',
            'page_name'        => 'Home',
            'seo_title'        => "TechGeekStudio — AI-Powered Digital Marketing Agency India",
            'seo_description'  => "India's smartest AI-powered digital marketing studio. SEO, PPC, Social Media, Web Design. 500+ clients, 10M+ traffic generated.",
            'content_sections' => [
                'hero_title'          => 'We Make Brands Rank, Convert & Dominate',
                'hero_subtitle'       => "India's smartest AI-powered digital marketing studio. From SEO dominance to full-funnel growth — we engineer results.",
                'hero_cta_primary'    => 'Get Free Audit →',
                'hero_cta_secondary'  => 'View Our Work',
                'stat_1_value'        => '500',
                'stat_1_label'        => 'Clients Served',
                'stat_2_value'        => '10',
                'stat_2_label'        => 'Million+ Traffic',
                'stat_3_value'        => '98',
                'stat_3_label'        => '% Retention Rate',
                'stat_4_value'        => '50',
                'stat_4_label'        => 'Cr+ Revenue Driven',
                'services_title'      => 'What We Do Best',
                'cta_banner_title'    => 'Ready to Dominate Search Results?',
                'cta_banner_button'   => 'Book a Free 30-Min Strategy Call',
            ],
        ]);

        Page::create([
            'slug'             => 'contact',
            'page_name'        => 'Contact',
            'seo_title'        => 'Contact TechGeekStudio — Get Free Marketing Audit',
            'seo_description'  => "Get your free SEO and marketing audit. We respond within 2 hours.",
            'content_sections' => [
                'hero_title'    => "Let's Build Something Great",
                'hero_subtitle' => "Tell us about your brand and goals. We'll come back with a custom strategy — not a sales pitch.",
                'address'       => 'Mumbai, India (Serving Globally)',
                'email'         => 'hello@techgeekstudio.com',
                'phone'         => '+91 99999 99999',
                'response_time' => 'We respond within 2 hours',
            ],
        ]);
    }
}
