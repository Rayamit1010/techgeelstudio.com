<?php

namespace Database\Seeders;

use App\Models\Blog;
use App\Models\BlogCategory;
use App\Models\Lead;
use App\Models\PortfolioItem;
use Illuminate\Database\Seeder;

class ContentSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedBlogCategories();
        $this->seedBlogPosts();
        $this->seedPortfolioItems();
        $this->seedLeads();
    }

    // =========================================================================
    // BLOG CATEGORIES
    // =========================================================================
    private function seedBlogCategories(): void
    {
        $categories = [
            [
                'name'        => 'SEO',
                'slug'        => 'seo',
                'description' => 'Search engine optimization tips, strategies, and algorithm updates for Indian businesses.',
            ],
            [
                'name'        => 'PPC',
                'slug'        => 'ppc',
                'description' => 'Paid advertising guides for Google Ads, Meta Ads, and other paid channels.',
            ],
            [
                'name'        => 'Social Media',
                'slug'        => 'social-media',
                'description' => 'Social media marketing strategies for Instagram, LinkedIn, YouTube, and more.',
            ],
            [
                'name'        => 'Web Design',
                'slug'        => 'web-design',
                'description' => 'Web design trends, UX best practices, and development insights.',
            ],
            [
                'name'        => 'Content Marketing',
                'slug'        => 'content-marketing',
                'description' => 'Content strategy, copywriting techniques, and thought leadership guides.',
            ],
            [
                'name'        => 'AI & Automation',
                'slug'        => 'ai-automation',
                'description' => 'AI-powered marketing tools, automation workflows, and emerging martech trends.',
            ],
        ];

        foreach ($categories as $cat) {
            BlogCategory::firstOrCreate(
                ['slug' => $cat['slug']],
                $cat
            );
        }
    }

    // =========================================================================
    // BLOG POSTS
    // =========================================================================
    private function seedBlogPosts(): void
    {
        // Fetch category IDs dynamically so we don't hardcode integers.
        $seoCategory     = BlogCategory::where('slug', 'seo')->first();
        $ppcCategory     = BlogCategory::where('slug', 'ppc')->first();
        $socialCategory  = BlogCategory::where('slug', 'social-media')->first();
        $contentCategory = BlogCategory::where('slug', 'content-marketing')->first();
        $aiCategory      = BlogCategory::where('slug', 'ai-automation')->first();

        $posts = [
            // --- Post 1: SEO ---
            [
                'slug'            => 'technical-seo-checklist-indian-websites-2026',
                'title'           => 'The Ultimate Technical SEO Checklist for Indian Websites in 2026',
                'excerpt'         => 'Most Indian websites lose 30-40% of potential traffic to technical SEO issues. This checklist covers every critical fix from Core Web Vitals to hreflang implementation for multilingual sites.',
                'content'         => '<h2>Why Technical SEO Matters More Than Ever</h2>
<p>Google\'s March 2026 core update made page experience signals even more critical. For Indian websites — especially those serving content in multiple languages — technical SEO is no longer optional. It\'s the foundation every other strategy rests on.</p>

<h3>Core Web Vitals: The Non-Negotiables</h3>
<p>Start with the three metrics Google actually measures: Largest Contentful Paint (LCP), Interaction to Next Paint (INP), and Cumulative Layout Shift (CLS). Indian sites face unique challenges here — slower average internet speeds mean your LCP threshold must be aggressive.</p>
<ul>
<li>Target LCP under 2.0 seconds on 4G connections, not just broadband</li>
<li>Compress hero images with next-gen formats like AVIF with WebP fallback</li>
<li>Implement lazy loading for all below-the-fold content</li>
<li>Audit third-party scripts — ad networks and analytics tags are the biggest offenders</li>
</ul>

<h3>Site Architecture for Multi-City Businesses</h3>
<p>If you serve customers in multiple Indian cities, your URL structure directly impacts local rankings. We recommend a subfolder approach: <code>/locations/mumbai/</code> rather than subdomains.</p>
<ul>
<li>Create unique, substantive content for each city page — not just find-and-replace templates</li>
<li>Implement proper internal linking between location pages and service pages</li>
<li>Add LocalBusiness schema markup with accurate NAP data for each location</li>
</ul>

<h3>Crawl Budget Optimisation</h3>
<p>Large Indian e-commerce sites often waste crawl budget on faceted navigation pages. Use a combination of canonical tags, robots.txt directives, and the noindex meta tag to guide Googlebot toward your money pages.</p>

<h2>Mobile-First Indexing: India-Specific Considerations</h2>
<p>With over 75% of Indian internet users on mobile, your mobile site IS your site in Google\'s eyes. Ensure parity between mobile and desktop content, and test on mid-range Android devices — not just the latest flagship phones.</p>

<h3>Schema Markup Essentials</h3>
<ul>
<li>Organization schema on your homepage</li>
<li>Article schema on every blog post</li>
<li>FAQ schema where applicable to capture rich snippets</li>
<li>Product schema for e-commerce pages with price and availability in INR</li>
</ul>

<h2>Final Thoughts</h2>
<p>Technical SEO is unglamorous work, but it compounds. Fix these fundamentals and every piece of content you publish, every backlink you earn, and every ad you run will perform measurably better.</p>',
                'target_keyword'  => 'technical SEO checklist India',
                'seo_title'       => 'Technical SEO Checklist for Indian Websites 2026',
                'seo_description' => 'Complete technical SEO checklist for Indian websites. Core Web Vitals, mobile-first indexing, schema markup, and more.',
                'reading_time'    => 11,
                'word_count'      => 2200,
                'status'          => 'published',
                'category_id'     => $seoCategory?->id,
                'published_at'    => now()->subDays(3),
            ],

            // --- Post 2: PPC ---
            [
                'slug'            => 'google-performance-max-campaigns-india-guide',
                'title'           => 'Mastering Google Performance Max Campaigns for Indian E-commerce',
                'excerpt'         => 'Performance Max can be a goldmine or a money pit. Here is how we consistently hit 5x+ ROAS for Indian D2C and e-commerce brands with the right asset groups, audience signals, and bidding strategy.',
                'content'         => '<h2>Performance Max: The Promise vs. Reality</h2>
<p>Google Performance Max campaigns promise to automate your way to better results across Search, Shopping, Display, YouTube, and Discovery — all in one campaign. The reality for Indian advertisers is more nuanced. Without proper setup, PMax can drain your budget on low-intent Display and YouTube placements.</p>

<h3>Setting Up Asset Groups That Convert</h3>
<p>The biggest mistake we see Indian e-commerce brands make is running a single asset group for all products. Treat asset groups like themed ad groups — each one should target a specific product category or customer intent.</p>
<ul>
<li>Create separate asset groups for top sellers, seasonal products, and high-margin items</li>
<li>Use 5+ headlines and 5+ descriptions per group — let Google\'s AI find the winning combinations</li>
<li>Upload product-specific lifestyle images, not just white-background product shots</li>
<li>Include at least one video asset (even a 15-second product showcase works)</li>
</ul>

<h3>Audience Signals: Guiding the Algorithm</h3>
<p>Audience signals in PMax are suggestions, not restrictions. But they dramatically improve the campaign\'s learning phase. For Indian e-commerce, we layer these signals:</p>
<ul>
<li>First-party data: upload your customer purchase list and cart abandoners</li>
<li>Custom segments: target people who searched for competitor brand names</li>
<li>In-market audiences: select relevant Google in-market segments</li>
<li>Demographics: adjust for the actual purchasing demographics of your product</li>
</ul>

<h2>Bidding Strategy for the Indian Market</h2>
<p>Start with Maximise Conversion Value with a target ROAS. For most Indian e-commerce brands, a 4x target ROAS is a safe starting point during the learning phase. Scale up to 6-8x once the campaign accumulates 50+ conversions.</p>

<h3>Budget Allocation and Scaling</h3>
<p>We recommend starting PMax at a minimum daily budget of Rs 2,000 to give the algorithm enough data. Scale in 20% increments every 5-7 days — never double your budget overnight.</p>

<h2>Measuring What Matters</h2>
<p>PMax reporting is notoriously opaque. Use these workarounds to understand what is actually working: Insights tab for auction insights, placement reports for wasted spend, and custom Looker Studio dashboards that break down performance by asset group.</p>',
                'target_keyword'  => 'Performance Max campaigns India',
                'seo_title'       => 'Google Performance Max Guide for Indian E-commerce',
                'seo_description' => 'How to set up and optimise Google Performance Max campaigns for Indian e-commerce. Asset groups, audience signals, and bidding.',
                'reading_time'    => 9,
                'word_count'      => 1850,
                'status'          => 'published',
                'category_id'     => $ppcCategory?->id,
                'published_at'    => now()->subDays(8),
            ],

            // --- Post 3: Social Media ---
            [
                'slug'            => 'instagram-reels-strategy-indian-brands-2026',
                'title'           => 'Instagram Reels Strategy That Actually Works for Indian Brands',
                'excerpt'         => 'Forget dance trends. Here is a data-backed Reels strategy built for Indian brands that drives followers, engagement, and actual revenue — not just vanity metrics.',
                'content'         => '<h2>The Reels Landscape in India</h2>
<p>Instagram Reels is the single most powerful organic growth lever for Indian brands in 2026. With TikTok still banned and YouTube Shorts splitting attention, Reels owns the short-form video space in India. But most brands are creating Reels the wrong way — chasing trends instead of building a system.</p>

<h3>The 3-Pillar Content Framework</h3>
<p>Every Reel you publish should fall into one of three buckets. This framework ensures you attract new followers, nurture them, and convert them into customers.</p>
<ul>
<li><strong>Discovery Reels (40%):</strong> High-reach content that introduces your brand to new audiences. Think educational hooks, myth-busting, and relatable industry moments</li>
<li><strong>Nurture Reels (40%):</strong> Behind-the-scenes content, team introductions, process breakdowns, and customer stories that build trust with existing followers</li>
<li><strong>Conversion Reels (20%):</strong> Product showcases, offer announcements, testimonial compilations, and direct CTAs that drive sales or enquiries</li>
</ul>

<h3>Hook Patterns That Stop the Scroll</h3>
<p>You have 0.8 seconds to stop someone from scrolling past your Reel. These hook patterns consistently outperform for Indian audiences:</p>
<ul>
<li>"Stop doing [common mistake] if you want [desired result]"</li>
<li>Visual pattern interrupt — unexpected visual in the first frame</li>
<li>Controversial take followed by solid reasoning</li>
<li>Before/after transformation shown in the first 2 seconds</li>
</ul>

<h2>Posting Cadence and Timing</h2>
<p>For Indian brands, we have found that 4-5 Reels per week is the sweet spot. Posting daily creates fatigue, while fewer than 3 per week does not give the algorithm enough data to push your content.</p>

<h3>Best Posting Times for Indian Audiences</h3>
<ul>
<li>Weekdays: 12:30 PM - 1:30 PM (lunch break scroll) and 8:00 PM - 10:00 PM (evening wind-down)</li>
<li>Weekends: 10:00 AM - 12:00 PM and 7:00 PM - 9:00 PM</li>
<li>Avoid posting between 2:00 AM - 7:00 AM IST</li>
</ul>

<h2>Turning Views into Revenue</h2>
<p>Views are worthless if they do not convert. Every Reel should have a clear next step: follow for more, comment a keyword to get a resource, visit the link in bio, or DM for a quote. Track conversions through UTM-tagged links in your bio using a tool like Linktree or a custom landing page.</p>',
                'target_keyword'  => 'Instagram Reels strategy India',
                'seo_title'       => 'Instagram Reels Strategy for Indian Brands 2026',
                'seo_description' => 'Data-backed Instagram Reels strategy for Indian brands. Content framework, hooks, posting times, and conversion tactics.',
                'reading_time'    => 10,
                'word_count'      => 2100,
                'status'          => 'published',
                'category_id'     => $socialCategory?->id,
                'published_at'    => now()->subDays(15),
            ],

            // --- Post 4: Content Marketing ---
            [
                'slug'            => 'content-marketing-roi-framework-b2b-india',
                'title'           => 'How to Measure Content Marketing ROI: A Framework for Indian B2B Companies',
                'excerpt'         => 'Most B2B companies in India cannot prove their content marketing ROI because they track the wrong metrics. This framework connects content to pipeline and revenue using tools you already have.',
                'content'         => '<h2>The ROI Problem in Indian B2B Content Marketing</h2>
<p>Here is a scenario we see constantly: an Indian B2B company invests Rs 3-5 lakh per month in content marketing, publishes consistently, sees traffic grow — but cannot answer the question "What revenue did content generate?" This is not a content problem. It is a measurement problem.</p>

<h3>The Three-Layer Attribution Model</h3>
<p>We use a three-layer model that maps content to business outcomes at every stage of the funnel:</p>
<ul>
<li><strong>Layer 1 — Awareness Metrics:</strong> Organic traffic, impressions, keyword rankings, and social shares. These prove visibility.</li>
<li><strong>Layer 2 — Engagement Metrics:</strong> Time on page, scroll depth, return visits, email signups, and content downloads. These prove interest.</li>
<li><strong>Layer 3 — Revenue Metrics:</strong> MQLs from content, content-influenced pipeline, deal velocity for content-engaged leads, and customer acquisition cost from organic. These prove ROI.</li>
</ul>

<h3>Setting Up Tracking Without a Large Tech Stack</h3>
<p>You do not need enterprise-grade attribution software. For most Indian B2B companies, this setup works:</p>
<ul>
<li>Google Analytics 4 with proper conversion events and content grouping</li>
<li>UTM parameters on every content distribution link</li>
<li>Your CRM (even a basic one) with a "first touch source" and "last touch source" field on lead records</li>
<li>A monthly content-to-pipeline reconciliation spreadsheet</li>
</ul>

<h2>Benchmarks for Indian B2B Content Marketing</h2>
<p>After working with 50+ Indian B2B companies, here are the benchmarks we use to evaluate content performance:</p>
<ul>
<li>Organic traffic growth: 15-25% quarter-over-quarter in the first year</li>
<li>Content-to-lead conversion rate: 1.5-3% for gated content, 0.3-0.8% for ungated</li>
<li>Content-influenced pipeline: 20-35% of total pipeline within 12 months</li>
<li>Cost per content-generated MQL: Rs 800 - Rs 2,500 depending on industry</li>
</ul>

<h3>Common Mistakes That Kill ROI Reporting</h3>
<ul>
<li>Attributing all organic traffic to SEO and none to content — they are inseparable</li>
<li>Only measuring last-click attribution, which dramatically undervalues top-of-funnel content</li>
<li>Not tagging leads who consumed content before converting through other channels</li>
<li>Reporting on vanity metrics like page views instead of qualified engagement</li>
</ul>

<h2>Making the Business Case to Leadership</h2>
<p>Present content ROI in the language your CFO understands: customer acquisition cost comparison (content vs. paid), payback period on content investment, and the compounding asset value of evergreen content that continues generating leads for years after publication.</p>',
                'target_keyword'  => 'content marketing ROI India B2B',
                'seo_title'       => 'Content Marketing ROI Framework for Indian B2B',
                'seo_description' => 'Measure content marketing ROI for Indian B2B companies. Three-layer attribution model, tracking setup, and benchmarks.',
                'reading_time'    => 12,
                'word_count'      => 2400,
                'status'          => 'published',
                'category_id'     => $contentCategory?->id,
                'published_at'    => now()->subDays(22),
            ],

            // --- Post 5: AI & Automation ---
            [
                'slug'            => 'ai-powered-seo-workflow-automation-agencies',
                'title'           => 'How We Use AI to 10x Our SEO Workflow: An Agency Playbook',
                'excerpt'         => 'AI is not replacing SEO — it is supercharging it. Here is how TechGeekStudio uses AI tools to automate keyword research, content briefs, technical audits, and reporting while maintaining quality.',
                'content'         => '<h2>AI in SEO: Beyond the Hype</h2>
<p>Every agency claims to be "AI-powered" now. Most just mean they use ChatGPT to write blog posts. At TechGeekStudio, we have built genuine AI-integrated workflows that reduce manual effort by 60-70% while improving output quality. Here is exactly how we do it.</p>

<h3>Automated Keyword Research and Clustering</h3>
<p>Traditional keyword research involves hours of spreadsheet work — exporting data from multiple tools, deduplicating, clustering by intent, and prioritising. Our AI workflow handles this in minutes:</p>
<ul>
<li>Pull raw keyword data from SEMrush and Google Search Console APIs</li>
<li>Use an LLM to classify each keyword by search intent (informational, commercial, transactional, navigational)</li>
<li>Automatically cluster keywords into topical groups based on semantic similarity</li>
<li>Score each cluster by traffic potential, competition difficulty, and business relevance</li>
<li>Output a prioritised content calendar with one click</li>
</ul>

<h3>AI-Generated Content Briefs</h3>
<p>We do not use AI to write final content — we use it to create comprehensive briefs that our writers follow. Each brief includes:</p>
<ul>
<li>Target keyword and semantic variations extracted from top-ranking pages</li>
<li>Recommended word count based on SERP analysis</li>
<li>Suggested H2/H3 structure derived from People Also Ask and competitor analysis</li>
<li>Key statistics and data points the article should reference</li>
<li>Internal linking suggestions from our existing content inventory</li>
</ul>

<h2>Technical SEO Audit Automation</h2>
<p>Monthly technical audits used to take our team 6-8 hours per client. Our automated pipeline now completes them in under 30 minutes:</p>
<ul>
<li>Screaming Frog crawl data is automatically ingested and parsed</li>
<li>An AI agent compares current crawl data against the previous month to identify regressions</li>
<li>Critical issues (broken links, missing meta tags, crawl errors) are flagged and prioritised</li>
<li>A client-ready report is generated with plain-English explanations and fix recommendations</li>
</ul>

<h3>Reporting and Insights Generation</h3>
<p>Our reporting workflow pulls data from Google Analytics, Search Console, SEMrush, and our rank tracking database. An AI layer then:</p>
<ul>
<li>Identifies the most significant changes (positive and negative) in the reporting period</li>
<li>Correlates ranking changes with specific actions taken (content published, links built, technical fixes)</li>
<li>Generates a narrative summary that explains performance in business terms, not just data tables</li>
<li>Suggests next-month priorities based on the current performance trajectory</li>
</ul>

<h2>The Human Layer: Where AI Stops and Expertise Begins</h2>
<p>AI handles data processing, pattern recognition, and first-draft generation. But strategy, client relationships, creative angles, and quality control remain firmly human. The agencies that will win are those that use AI to eliminate grunt work so their team can focus on high-leverage strategic thinking.</p>',
                'target_keyword'  => 'AI SEO workflow automation',
                'seo_title'       => 'AI-Powered SEO Workflow: Agency Playbook 2026',
                'seo_description' => 'How TechGeekStudio uses AI to automate keyword research, content briefs, audits, and reporting. Full agency workflow revealed.',
                'reading_time'    => 13,
                'word_count'      => 2600,
                'status'          => 'published',
                'category_id'     => $aiCategory?->id,
                'published_at'    => now()->subDays(28),
            ],
        ];

        foreach ($posts as $post) {
            Blog::firstOrCreate(
                ['slug' => $post['slug']],
                $post
            );
        }
    }

    // =========================================================================
    // PORTFOLIO ITEMS
    // =========================================================================
    private function seedPortfolioItems(): void
    {
        $portfolioItems = [
            [
                'slug'            => 'fintech-startup-seo-lead-generation',
                'title'           => '520% Organic Lead Growth for a Fintech Startup',
                'client_name'     => 'PayWise Technologies',
                'industry'        => 'Fintech',
                'service_type'    => 'SEO',
                'duration'        => '8 months',
                'results_metrics' => [
                    ['label' => 'Organic Leads', 'value' => '+520%'],
                    ['label' => 'Domain Rating', 'value' => '32 → 58'],
                    ['label' => 'Monthly Organic Traffic', 'value' => '1.2L+'],
                ],
                'challenge'       => 'PayWise had launched a UPI-based business payments product but was invisible in organic search. Competitors like Razorpay and Cashfree dominated every relevant keyword. The site had a Domain Rating of 32 with minimal content.',
                'strategy'        => 'Built a topical authority strategy around "business payments" and "UPI for enterprise" clusters. Combined programmatic landing pages for long-tail keywords with in-depth editorial content targeting high-volume head terms.',
                'execution'       => 'Month 1-2: Technical SEO overhaul — fixed 340+ crawl errors, implemented schema markup, optimised Core Web Vitals. Month 3-5: Published 60 articles across 8 topical clusters. Month 6-8: Earned backlinks through original fintech research reports and HARO outreach.',
                'results_detail'  => 'Organic traffic grew from 8,000 to 1.2 lakh monthly sessions. 520% increase in organic-sourced demo requests. 14 featured snippets captured for high-intent payment keywords.',
                'testimonial'     => [
                    'text'   => 'TechGeekStudio helped us compete with brands 50 times our size in organic search. The ROI on their SEO work has been extraordinary.',
                    'author' => 'Vikram Desai, Head of Growth — PayWise Technologies',
                ],
                'tags'            => ['SEO', 'Fintech', 'B2B', 'Lead Generation'],
                'seo_title'       => 'Fintech SEO Case Study: 520% Organic Lead Growth',
                'seo_description' => 'How TechGeekStudio drove 520% organic lead growth for a fintech startup competing against Razorpay and Cashfree.',
                'sort_order'      => 4,
                'status'          => 'published',
            ],
            [
                'slug'            => 'real-estate-social-media-lead-generation',
                'title'           => '₹2.1Cr in Bookings from Social Media for a Real Estate Developer',
                'client_name'     => 'Horizon Realty Group',
                'industry'        => 'Real Estate',
                'service_type'    => 'Social Media',
                'duration'        => '5 months',
                'results_metrics' => [
                    ['label' => 'Total Bookings', 'value' => '₹2.1Cr'],
                    ['label' => 'Cost Per Lead', 'value' => '₹380'],
                    ['label' => 'Qualified Leads', 'value' => '1,400+'],
                ],
                'challenge'       => 'Horizon Realty was launching a premium residential project in Pune but had zero social media presence. Traditional newspaper and hoarding advertising was generating leads at Rs 2,800+ per lead with low intent.',
                'strategy'        => 'Full-funnel social media strategy combining organic community building on Instagram with performance-driven Meta Ads campaigns. Used hyper-local targeting and lookalike audiences built from their existing buyer database.',
                'execution'       => 'Month 1: Built Instagram presence from scratch — 45 Reels showcasing the project, neighbourhood, and lifestyle. Month 2-3: Launched Meta lead-gen campaigns with A/B tested creatives. Month 4-5: Retargeting funnel with video testimonials from early buyers and virtual property tours.',
                'results_detail'  => '1,400+ qualified leads at Rs 380 per lead (86% reduction from previous cost). 23 bookings worth Rs 2.1 crore directly attributed to social media campaigns. Instagram grew to 12K followers with 6.2% engagement rate.',
                'testimonial'     => [
                    'text'   => 'We were sceptical about social media for real estate. TechGeekStudio proved us wrong with hard numbers — Rs 2.1 crore in bookings speaks for itself.',
                    'author' => 'Meera Kulkarni, Marketing Director — Horizon Realty Group',
                ],
                'tags'            => ['Social Media', 'Real Estate', 'Meta Ads', 'Lead Generation'],
                'seo_title'       => 'Real Estate Social Media Case Study: Rs 2.1Cr',
                'seo_description' => 'How social media marketing generated Rs 2.1Cr in real estate bookings for a Pune-based developer in 5 months.',
                'sort_order'      => 5,
                'status'          => 'published',
            ],
            [
                'slug'            => 'edtech-website-redesign-conversion-optimisation',
                'title'           => '185% Conversion Rate Increase After Website Redesign for EdTech Platform',
                'client_name'     => 'LearnStack Academy',
                'industry'        => 'EdTech',
                'service_type'    => 'Web Design',
                'duration'        => '3 months',
                'results_metrics' => [
                    ['label' => 'Conversion Rate', 'value' => '+185%'],
                    ['label' => 'Bounce Rate', 'value' => '-42%'],
                    ['label' => 'Page Load Time', 'value' => '1.2s'],
                ],
                'challenge'       => 'LearnStack had strong brand recognition and steady traffic but an abysmal 0.8% visitor-to-trial conversion rate. The existing website was built on an outdated template with poor mobile experience and a confusing course discovery flow.',
                'strategy'        => 'Complete UX audit followed by a ground-up redesign focused on conversion rate optimisation. Implemented heatmap and session recording analysis to identify exact friction points in the user journey.',
                'execution'       => 'Week 1-2: UX audit with Hotjar heatmaps and user interviews. Week 3-6: Redesigned the course catalog, pricing page, and checkout flow. Week 7-10: Built on Next.js for sub-2-second page loads. Week 11-12: A/B tested key pages and iterated.',
                'results_detail'  => 'Conversion rate jumped from 0.8% to 2.28% (185% increase). Bounce rate dropped from 68% to 39%. Average page load time reduced from 4.8s to 1.2s. Mobile conversion rate specifically improved by 240%.',
                'testimonial'     => [
                    'text'   => 'The new website does not just look better — it converts better. Our trial signups nearly tripled in the first month after launch.',
                    'author' => 'Ananya Bhatt, CEO — LearnStack Academy',
                ],
                'tags'            => ['Web Design', 'EdTech', 'CRO', 'Next.js'],
                'seo_title'       => 'EdTech Website Redesign: 185% More Conversions',
                'seo_description' => 'Website redesign case study: 185% conversion increase and 42% bounce rate reduction for an Indian EdTech platform.',
                'sort_order'      => 6,
                'status'          => 'published',
            ],
            [
                'slug'            => 'saas-content-marketing-organic-pipeline',
                'title'           => 'From 0 to ₹85L Monthly Pipeline Through Content Marketing for a SaaS Company',
                'client_name'     => 'DeskFlow',
                'industry'        => 'SaaS',
                'service_type'    => 'Content Marketing',
                'duration'        => '10 months',
                'results_metrics' => [
                    ['label' => 'Monthly Pipeline', 'value' => '₹85L'],
                    ['label' => 'Organic MQLs', 'value' => '220/month'],
                    ['label' => 'Ranking Keywords', 'value' => '3,400+'],
                ],
                'challenge'       => 'DeskFlow, a helpdesk SaaS for Indian SMBs, was entirely dependent on paid acquisition at an unsustainable Rs 4,200 CAC. They had a blog with 12 generic articles and virtually no organic visibility.',
                'strategy'        => 'Designed a content-led growth engine targeting every stage of the buyer journey — from problem-aware ("how to handle customer complaints") to product-aware ("best helpdesk software India") keywords. Paired with a gated content strategy for lead capture.',
                'execution'       => 'Month 1-2: Keyword research and content strategy for 150+ articles. Month 3-6: Published 80 articles — 50 long-form SEO articles and 30 comparison/alternative pages. Month 7-10: Launched 4 gated resources (ebooks, templates), built email nurture sequences, and earned 120+ editorial backlinks.',
                'results_detail'  => '3,400+ keywords ranking (680 on page 1). 220 marketing-qualified leads per month from organic content. Rs 85 lakh in monthly attributed pipeline. Organic CAC dropped to Rs 1,100 — a 74% reduction from paid channels.',
                'testimonial'     => [
                    'text'   => 'Content marketing went from an afterthought to our primary growth channel. TechGeekStudio built the entire engine from scratch.',
                    'author' => 'Rohan Kapoor, VP Marketing — DeskFlow',
                ],
                'tags'            => ['Content Marketing', 'SaaS', 'B2B', 'Lead Generation'],
                'seo_title'       => 'SaaS Content Marketing: 0 to Rs 85L Pipeline',
                'seo_description' => 'How content marketing built an Rs 85L monthly pipeline for an Indian SaaS company in 10 months. Full case study.',
                'sort_order'      => 7,
                'status'          => 'published',
            ],
        ];

        foreach ($portfolioItems as $item) {
            PortfolioItem::firstOrCreate(
                ['slug' => $item['slug']],
                $item
            );
        }
    }

    // =========================================================================
    // LEADS
    // =========================================================================
    private function seedLeads(): void
    {
        $leads = [
            [
                'name'             => 'Rajesh Nair',
                'email'            => 'rajesh.nair@globaltradesindia.com',
                'phone'            => '+91 98765 43210',
                'company'          => 'Global Trades India Pvt Ltd',
                'service_interest' => 'SEO',
                'budget_range'     => '₹1L - ₹2L/month',
                'message'          => 'We are an export company based in Kochi dealing in spices and agro products. Our website gets almost no organic traffic despite being in business for 15 years. We want to rank for keywords related to Indian spice exporters and wholesale spice suppliers. Looking for a comprehensive SEO strategy. Can we schedule a call this week?',
                'source_page'      => '/contact',
                'source_type'      => 'contact_form',
                'status'           => 'new',
            ],
            [
                'name'             => 'Sneha Patel',
                'email'            => 'sneha@luxecraft.in',
                'phone'            => '+91 87654 32109',
                'company'          => 'LuxeCraft',
                'service_interest' => 'Social Media',
                'budget_range'     => '₹50K - ₹1L/month',
                'message'          => 'Hi, we are a premium handmade jewellery brand from Jaipur. We have a decent following on Instagram (8K) but our engagement is terrible and sales from social are almost zero. We need someone who understands D2C social media and can create a strategy for Instagram and Pinterest. Also interested in influencer collaborations. Would love to discuss.',
                'source_page'      => '/services/social-media',
                'source_type'      => 'contact_form',
                'status'           => 'new',
            ],
            [
                'name'             => 'Amit Choudhary',
                'email'            => 'amit.c@nexgenlogistics.co.in',
                'phone'            => '+91 76543 21098',
                'company'          => 'NexGen Logistics Solutions',
                'service_interest' => 'Web Design',
                'budget_range'     => '₹2L - ₹5L (one-time)',
                'message'          => 'Our company provides end-to-end logistics and warehousing solutions across India. Our current website is over 5 years old, not mobile-friendly, and frankly embarrassing to share with prospective enterprise clients. We need a complete website redesign that reflects our scale — we handle 2000+ shipments per day. It should have a tracking integration, service pages, and a client portal. Timeline is 6-8 weeks.',
                'source_page'      => '/services/web-design',
                'source_type'      => 'contact_form',
                'status'           => 'new',
            ],
        ];

        foreach ($leads as $lead) {
            Lead::firstOrCreate(
                ['email' => $lead['email']],
                $lead
            );
        }
    }
}
