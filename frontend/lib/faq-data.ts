import { businessTerms } from "./business-terms";
export interface FAQ {
  question: string;
  answer: string;
}

export const faqData: Record<string, FAQ[]> = {
  "services/email-marketing": [
    {
        "question": "What do your email marketing services include?",
        "answer": "We scope list review, segmentation, newsletter campaigns and lifecycle sequences such as welcome, cart recovery and win-back. Deliverables, sending platforms and reporting are agreed before work starts."
    },
    {
        "question": "How much does email marketing cost?",
        "answer": "Published email marketing starts at ₹18,000 per month. Sending-platform charges and any work outside the agreed scope are separate; the proposal confirms inclusions."
    },
    {
        "question": "Can you set up abandoned cart emails?",
        "answer": "We can review the store integration and scope a reminder sequence with purchase, consent and unsubscribe suppression. Recovery revenue should be reported with its attribution limits."
    },
    {
        "question": "How do you measure a win-back campaign?",
        "answer": "We agree the eligible audience and track deliveries, clicks, unsubscribes and resulting orders or enquiries. Where audience size permits, a holdout helps distinguish campaign impact from customers who would return anyway."
    },
    {
        "question": "Do you guarantee inbox placement or revenue?",
        "answer": "No. Delivery depends on sender reputation, consent, list quality and recipient systems, while sales also depend on the offer. We document tests and observed outcomes rather than guarantee either."
    }
],
  "services/google-ads": [
    {
        "question": "Which Google Ads campaigns do you manage?",
        "answer": "Search, Standard Shopping, Performance Max, Display and YouTube can be scoped after a review of your account and goals. The channel mix depends on budget, customer intent and measurement readiness."
    },
    {
        "question": "Can you manage an existing account?",
        "answer": "Yes. The first step is an account and tracking review. Your business keeps account ownership and grants access through an invitation where supported."
    },
    {
        "question": "Is conversion tracking included?",
        "answer": "Tracking is reviewed during scoping. Any repairs, enhanced conversions, server events or CRM integrations are identified explicitly so the required work and costs are clear before launch."
    },
    {
        "question": "How much does Google Ads management cost?",
        "answer": "Published plans start at ₹25,000 per month; the Starter plan covers Google Ads up to its stated spend limit alongside the listed services. Ad spend is paid separately. Standalone or larger scopes are quoted after review."
    },
    {
        "question": "Do you guarantee a specific ROAS?",
        "answer": "No. Margins, pricing, demand, fulfilment and attribution all affect reported returns. We agree targets, definitions and a review cadence without promising a fixed multiple."
    }
],

  home: [
    {
      question: "What is TechGeekStudio and what services do you offer?",
      answer: "TechGeekStudio is an AI-assisted digital marketing studio in India. We offer SEO, PPC & Google Ads, Social Media Marketing, Web Design & Development, Content Marketing, and analytics support. Our AI-assisted workflows help with research, strategy, content briefs, and performance reporting."
    },
    {
      question: "How is TechGeekStudio different from other digital marketing agencies in India?",
      answer: "We combine human strategy with AI-assisted research, SEO audits, content planning, reporting, and chatbot support. The goal is faster analysis, clearer priorities, and more consistent execution without removing senior human judgment."
    },
    {
      question: "Do you use AI in your digital marketing services?",
      answer: "Yes, AI is part of our workflow. We use configured AI models for content research, SEO analysis, keyword clustering, and campaign planning. Our AI SEO Autopilot helps generate monthly SEO strategy drafts, and our chatbot Alex supports lead qualification."
    },
    {
      question: "How much does digital marketing cost with TechGeekStudio?",
      answer: "Plans start at ₹25,000/month (₹20,000/month billed annually). We offer three plans: Starter (₹25,000/month), Growth (₹55,000/month) and Scale (₹1,20,000/month), with no setup fees and month-to-month terms. Websites, apps, CRM and AI automation projects are quoted after a free scoping call. Visit our Pricing page for what each plan includes."
    },
    {
      question: "How long does it take to see digital marketing results?",
      answer: "Timelines vary by service: SEO typically shows measurable improvements within 3–6 months. PPC campaigns can generate leads within 48–72 hours of launch. Social media growth is usually visible within 30–60 days. Reporting frequency follows your selected plan."
    },
    {
      question: "Do you work with small businesses and startups?",
      answer: "Absolutely. Our Starter plan is designed for small businesses and early-stage startups. We've helped bootstrapped brands grow from zero to significant online presence. We offer flexible contracts with no long-term lock-in so you can scale as you grow."
    },
    {
      question: "Do you offer a free consultation or audit?",
      answer: "Yes! We offer a free 30-minute consultation and a complimentary website SEO audit worth ₹5,000. Our AI audit tool scans your site's technical health, keyword rankings, and competitor gaps and delivers an instant report. Click 'Get Free Audit' on our homepage to get started."
    },
    {
      question: "What industries does TechGeekStudio specialize in?",
      answer: "We have deep expertise in e-commerce, SaaS, healthcare, education (EdTech), real estate, hospitality, fintech, and D2C brands. We've worked with clients across all major Indian industries and several international markets including UAE, UK, and the USA."
    },
    {
      question: "How do you measure the success of digital marketing campaigns?",
      answer: "We track KPIs aligned with your business goals: organic traffic growth, keyword rankings, conversion rates, ROAS (return on ad spend), cost per lead, revenue attribution, and customer lifetime value. Our real-time dashboard gives you 24/7 access to all metrics."
    },
    {
      question: "Do you provide monthly reports and strategy reviews?",
      answer: "Yes. Every client receives a detailed monthly performance report with insights, wins, and next-month strategy. Our AI generates the strategy brief automatically which is reviewed by our team before submission. Enterprise clients get weekly check-ins and a dedicated Slack channel."
    },
    {
      question: "Are you based in India and do you serve international clients?",
      answer: "We're headquartered in India and proudly serve clients globally. While our roots are in India, we've successfully run campaigns for brands in the UAE, Singapore, UK, and USA. All communication is in English and we accommodate international time zones."
    },
    {
      question: "What is the AI SEO Autopilot feature?",
      answer: "AI SEO Autopilot is our proprietary tool that automatically generates monthly SEO strategy reports using AI. It analyzes your current rankings, competitor movements, content gaps, and search trends, then produces a prioritized action plan. You can approve, decline, or suggest modifications — keeping you in full control while saving hours of manual work."
    },
    {
      question: "Can I manage everything from a single dashboard?",
      answer: "Yes. Our client dashboard gives you a unified view of blog posts, leads, portfolio, SEO metrics, page content, and AI-generated strategies. You can also update website content, manage API keys, and configure settings — all without touching a line of code."
    },
    {
      question: "Do you offer white-label digital marketing services for agencies?",
      answer: "Yes, we offer white-label partnerships for agencies who want to resell our AI-powered digital marketing services under their own brand. Contact us for a confidential discussion on partnership terms, pricing, and deliverables."
    },
    {
      question: "How do I get started with TechGeekStudio?",
      answer: "Getting started is simple: (1) Click 'Get Free Audit' to receive your complimentary website analysis. (2) Schedule a free 30-minute strategy call with our team. (3) We'll propose a custom plan based on your goals and budget. (4) After approval, we agree the onboarding schedule around the scope and access needed. Monthly plans require 15 days' written cancellation notice; annual terms are confirmed in your proposal."
    },
  ],

  about: [
    {
      question: "When was TechGeekStudio founded?",
      answer: "TechGeekStudio was founded in 2020 during the digital transformation wave that followed the pandemic. What began as a small SEO consultancy has grown into an AI-assisted digital marketing studio serving Indian and international businesses."
    },
    {
      question: "What is TechGeekStudio's core mission?",
      answer: "Our mission is to democratize AI-powered marketing for Indian businesses. We believe every brand — from a solo entrepreneur in Tier-2 cities to an enterprise in Mumbai — deserves access to cutting-edge AI tools and strategies that were previously available only to Fortune 500 companies."
    },
    {
      question: "How many brands has TechGeekStudio worked with?",
      answer: "We work with growing brands across India and globally, including D2C, SaaS, healthcare, real estate, fintech, hospitality, and education businesses."
    },
    {
      question: "What makes TechGeekStudio's AI approach unique?",
      answer: "We've built AI-assisted workflows into our services, from content research and SEO strategy drafts to lead qualification and reporting. AI helps us move faster, while our team reviews strategy, quality, and business context."
    },
    {
      question: "Where is TechGeekStudio headquartered?",
      answer: "TechGeekStudio is headquartered in India. We operate remotely with team members across major Indian cities. Our clients are based across India, UAE, UK, Singapore, and the USA."
    },
    {
      question: "What is TechGeekStudio's team size and expertise?",
      answer: "Our work spans strategy, SEO, paid media, content, web development and automation. Ask us who will be responsible for your project and which experience is relevant to your brief."
    },
    {
      question: "Has TechGeekStudio received any awards or recognition?",
      answer: "We're focused on building a credible, inspectable body of work through transparent delivery, useful case studies, and practical AI-assisted marketing systems."
    },
    {
      question: "What is TechGeekStudio's retention rate?",
      answer: "We focus on retention through transparent reporting, proactive communication, clear roadmaps, and useful AI-assisted systems that keep strategy organized month over month."
    },
    {
      question: "Does TechGeekStudio serve international clients?",
      answer: "Yes. While we're India-based, we actively serve clients in the UAE, UK, Singapore, and USA. We have experience running multilingual campaigns and we understand the nuances of different regional markets, ad regulations, and cultural contexts."
    },
    {
      question: "What is TechGeekStudio's philosophy on client relationships?",
      answer: "We treat every client as a long-term growth partner, not a monthly invoice. We invest time in understanding your business goals, your market, your competition, and your customers. Our promise is radical transparency — you always know what we're doing and why."
    },
    {
      question: "What core values guide TechGeekStudio?",
      answer: "Our values include: (1) AI-First Thinking — we use AI at every step to make smarter, faster decisions. (2) Radical Transparency — real-time dashboards, honest reporting, no vanity metrics. (3) Results Over Everything — we optimize for revenue, leads, and growth — not impressions or follower counts."
    },
    {
      question: "Does TechGeekStudio have case studies or success stories?",
      answer: "Yes! Visit our Portfolio section to see detailed case studies across SEO, PPC, social media, and web design projects. Each case study includes the client's challenge, our strategy, the tools and AI models used, and measurable outcomes like traffic growth, revenue impact, and ROI."
    },
    {
      question: "Does TechGeekStudio offer internship or career opportunities?",
      answer: "Yes! We're always looking for talented individuals passionate about AI, digital marketing, and technology. We offer internships for students and full-time roles for experienced professionals. Check our careers section or email us at careers@techgeekstudio.com."
    },
    {
      question: "What is TechGeekStudio's approach to data privacy and security?",
      answer: "We take data privacy extremely seriously. Client data is never shared with third parties. We comply with GDPR and India's DPDP Act. All data is encrypted at rest and in transit. API keys and credentials are stored securely using environment variables and never exposed to the frontend."
    },
    {
      question: "How can I partner with TechGeekStudio as an agency?",
      answer: "We offer white-label partnership programs for digital agencies that want to offer AI-powered SEO, PPC, or content marketing under their own brand. We handle the execution; you manage the client relationship. Contact us at partners@techgeekstudio.com for partnership details."
    },
  ],

  "services/seo": [
    {
      question: "What is SEO and why is it important for my business?",
      answer: "SEO (Search Engine Optimization) is the process of optimizing your website to rank higher on Google and other search engines. When your site ranks for the right keywords, you get free, qualified traffic 24/7. For Indian businesses, SEO is one of the highest-ROI digital marketing channels — typically delivering 6–10x return on investment over 12 months."
    },
    {
      question: "How does AI-powered SEO differ from traditional SEO?",
      answer: "Traditional SEO relies on manual keyword research, content writing, and link building. AI-powered SEO uses machine learning to analyze millions of data points — search trends, competitor strategies, content gaps, user intent signals — and automatically generates prioritized action plans. Our AI SEO Autopilot generates monthly strategies 10x faster than traditional methods with higher precision."
    },
    {
      question: "How long does SEO take with TechGeekStudio?",
      answer: "SEO timelines depend on keyword competitiveness, current domain authority, technical health, and industry. Low-competition improvements can appear within 60–90 days, while competitive terms often need 4–8 months for meaningful visibility gains. We share regular ranking and traffic reports so you can track progress from day one."
    },
    {
      question: "What is included in TechGeekStudio's SEO service?",
      answer: "Our comprehensive SEO service includes: full technical SEO audit, keyword research & clustering, on-page optimization (title tags, meta descriptions, schema markup), content strategy and creation, internal linking optimization, Core Web Vitals improvement, local SEO, link building from high-DA websites, monthly AI-generated strategy reports, and a real-time ranking dashboard."
    },
    {
      question: "What is technical SEO and do you provide it?",
      answer: "Technical SEO involves optimizing your website's infrastructure so search engines can efficiently crawl and index your content. This includes fixing broken links, improving page speed, implementing schema markup, creating XML sitemaps, optimizing robots.txt, improving Core Web Vitals, fixing duplicate content, and ensuring mobile-friendliness. Yes — technical SEO is included in all our SEO plans."
    },
    {
      question: "Can you guarantee SEO rankings on Google?",
      answer: "No ethical SEO agency can guarantee specific rankings — Google's algorithm is constantly changing and involves 200+ ranking factors. We focus on measurable improvement in organic visibility, keyword coverage, technical health, and qualified leads. We can show selected work and explain our process before you commit."
    },
    {
      question: "What is keyword research and how do you approach it?",
      answer: "Keyword research is identifying which search terms your potential customers are using to find products or services like yours. Our AI-powered keyword research tool analyzes search volume, competition, user intent, and seasonal trends across millions of keywords. We cluster related keywords by topic and map them to your existing pages or recommend new content to create."
    },
    {
      question: "What is link building and why does it matter for SEO?",
      answer: "Link building is the process of acquiring high-quality backlinks from other websites that point to yours. Backlinks signal to Google that your site is authoritative and trustworthy. Our white-hat link building focuses on editorial placements, guest posts on high-DA Indian and international websites, digital PR, and broken link reclamation — all organic methods safe from Google penalties."
    },
    {
      question: "What is the difference between on-page and off-page SEO?",
      answer: "On-page SEO covers everything within your own website — content quality, title tags, meta descriptions, internal links, page speed, schema markup, and user experience. Off-page SEO covers external signals like backlinks, social signals, and brand mentions. Both are essential: on-page tells Google what your page is about; off-page tells Google how authoritative it is."
    },
    {
      question: "Do you offer local SEO services for businesses in India?",
      answer: "Yes! Local SEO is crucial for businesses targeting customers in specific cities or regions. We optimize your Google Business Profile, build local citations, create location-specific content and landing pages, manage reviews, and ensure NAP (Name, Address, Phone) consistency across directories."
    },
    {
      question: "What tools do you use for SEO analysis and tracking?",
      answer: "We use a combination of tools: Google Search Console and Google Analytics for performance data, SEMrush and Ahrefs for competitor analysis and keyword tracking, Screaming Frog for technical audits, PageSpeed Insights for Core Web Vitals, and AI-assisted workflows for strategy generation. Key data can flow into your dashboard."
    },
    {
      question: "What are Core Web Vitals and why do they matter for SEO?",
      answer: "Core Web Vitals are Google's set of performance metrics that measure real-world user experience: LCP (Largest Contentful Paint) for loading speed, INP (Interaction to Next Paint) for interactivity, and CLS (Cumulative Layout Shift) for visual stability. Google uses these as ranking signals. Poor scores can significantly hurt your rankings. We audit and optimize all three metrics as part of our technical SEO service."
    },
    {
      question: "Do you create SEO-optimized content as part of the service?",
      answer: "Yes. Content creation is integral to our SEO service. Our AI generates comprehensive content briefs — covering topic clusters, target keywords, heading structure, word count, and internal linking suggestions. Our human writers then create engaging, readable content that satisfies both search engines and real users. All content goes through our 5-step humanization process."
    },
    {
      question: "How do you report on SEO performance?",
      answer: "You get access to a real-time SEO dashboard showing keyword rankings, organic traffic trends, backlink profile, and conversion data. Additionally, our AI generates a detailed monthly report with a narrative explanation of results, wins, challenges, and the next month's strategic priorities. All reports are sent on the 1st of each month."
    },
    {
      question: "What is the minimum contract period for your SEO services?",
      answer: "We recommend a minimum of 6 months to see meaningful SEO results — SEO is a long-term strategy. However, we offer month-to-month contracts with 15 days' written notice for cancellation. We don't believe in locking clients into contracts; we earn your business every month with results. Most clients stay with us for 2+ years."
    },
  ],

  "services/ppc": [
    {
      question: "What is PPC advertising and how does it work?",
      answer: "PPC (Pay-Per-Click) advertising allows you to show ads on Google, Meta (Facebook/Instagram), YouTube, and other platforms. You bid on keywords or audiences, and you only pay when someone clicks your ad. PPC is ideal for immediate lead generation — while SEO takes months, PPC can start generating enquiries within 48 hours of campaign launch."
    },
    {
      question: "What PPC platforms does TechGeekStudio manage?",
      answer: "We manage campaigns on all major paid advertising platforms: Google Search Ads, Google Display Network, Google Shopping, YouTube Ads, Meta Ads (Facebook + Instagram), LinkedIn Ads, and Programmatic Display. We recommend the right mix based on your audience, industry, and goals."
    },
    {
      question: "What is ROAS and what ROAS can I expect?",
      answer: "ROAS (Return on Ad Spend) measures how much revenue you earn for every rupee spent on ads. If you spend ₹1 lakh and generate ₹3 lakhs in revenue, your ROAS is 3x. Results vary by industry, offer, tracking quality, and product margin, so we start with realistic benchmarks and optimize from there."
    },
    {
      question: "How does AI optimize PPC bids and campaigns?",
      answer: "Our AI bid management system continuously analyzes hundreds of signals — time of day, device, location, search query, audience behavior, competition level — and adjusts bids in real-time to maximize conversions while minimizing waste. This automated optimization runs 24/7, something that's impossible to achieve manually."
    },
    {
      question: "What is included in TechGeekStudio's PPC management service?",
      answer: "Our PPC service includes: full account audit, campaign strategy and setup, keyword research, ad copy creation and A/B testing, landing page recommendations, audience targeting, negative keyword management, bid optimization, daily performance monitoring, monthly reporting, and an AI-generated strategy review every quarter."
    },
    {
      question: "How much budget do I need to start with PPC?",
      answer: "We recommend a minimum ad spend of ₹30,000/month for Google Ads and ₹20,000/month for Meta Ads to gather meaningful data and optimize effectively. Our management fee is charged separately. Starting with too small a budget limits the algorithm's ability to learn and optimize. We can advise the right budget based on your industry and goals."
    },
    {
      question: "Do you create the ad creatives and copy?",
      answer: "Yes. Our team handles everything — from writing persuasive ad copy to designing eye-catching display and social media creatives. We run systematic A/B tests on headlines, descriptions, images, and CTAs to continuously improve click-through rates and conversion rates."
    },
    {
      question: "What is Google Smart Bidding and do you use it?",
      answer: "Google Smart Bidding uses Google's AI to automatically set bids for each auction based on the likelihood of conversion. We use Smart Bidding strategies — including Target CPA, Target ROAS, and Maximize Conversions — combined with our own bid adjustments and audience signals for the best results."
    },
    {
      question: "Can you manage my existing Google Ads account?",
      answer: "Absolutely. We take over and audit existing Google Ads accounts regularly. Many clients come to us after wasting budget on poorly structured campaigns. Our audit identifies wasted spend, quality score issues, missing negative keywords, and low-performing ad groups. We then restructure and optimize for maximum efficiency."
    },
    {
      question: "How do you track PPC conversions accurately?",
      answer: "We implement comprehensive conversion tracking via Google Tag Manager, connecting Google Ads, Google Analytics 4, and Meta Pixel. We track all meaningful actions: form submissions, phone calls, WhatsApp messages, product purchases, and micro-conversions like scroll depth and time on site. This data feeds our AI optimization engine."
    },
    {
      question: "What is remarketing and do you offer it?",
      answer: "Remarketing (or retargeting) shows ads to people who have previously visited your website or engaged with your brand. These are warm audiences that are 3–5x more likely to convert than cold traffic. We build sophisticated remarketing funnels across Google Display, YouTube, and Meta to re-engage website visitors and turn them into customers."
    },
    {
      question: "How long does it take to see results from PPC?",
      answer: "PPC campaigns typically start generating leads within 48–72 hours of going live. However, campaigns need 2–4 weeks of data collection to properly optimize. The first month is always about learning — understanding which keywords, ads, and audiences convert best. By month 2–3, campaigns are fully optimized and delivering peak performance."
    },
    {
      question: "Do you offer Google Shopping campaigns for e-commerce?",
      answer: "Yes. We support Standard Shopping and Performance Max campaigns for ecommerce stores, including Merchant Center setup, product feed reviews and purchase tracking. The campaign mix depends on your catalogue, margins, budget and measurement readiness. Returns vary by business; we agree reporting definitions before launch rather than promise a ROAS multiple."
    },
    {
      question: "What reporting do you provide for PPC campaigns?",
      answer: "You receive access to a real-time PPC dashboard showing impressions, clicks, CTR, conversions, CPC, CPA, and ROAS. Monthly reports include performance summaries, A/B test results, budget utilization analysis, and next-month optimization plan generated by our AI. We also hold monthly calls to review performance and discuss strategy."
    },
    {
      question: "How is TechGeekStudio's PPC pricing structured?",
      answer: "Published plans start at ₹25,000 per month, with inclusions and ad-spend limits listed on our Pricing page. Standalone, larger or multichannel scopes are quoted after review. Ad spend is paid to the platforms separately; creative, development and specialist tracking work are identified in the agreed scope."
    },
  ],

  "services/social-media": [
    {
      question: "Which social media platforms do you manage?",
      answer: "We manage all major social media platforms including Instagram, Facebook, LinkedIn, YouTube, Twitter/X, Pinterest, and emerging platforms like Threads. We recommend the right platform mix based on your target audience, industry, and business objectives. For B2B companies, we focus on LinkedIn; for D2C and lifestyle brands, Instagram and YouTube."
    },
    {
      question: "What is included in your social media management service?",
      answer: "Our social media management includes: platform strategy development, content calendar creation, graphic design and video editing, caption writing, hashtag research, community management (responding to comments and DMs), story and reel creation, influencer coordination, monthly analytics reports, and AI-generated content strategy reviews."
    },
    {
      question: "How many posts do you create per month?",
      answer: "Post frequency depends on your plan. Our Starter plan includes 12 posts/month (3/week) per platform. Growth plan includes 20 posts/month (5/week). Enterprise plan includes daily posting plus stories, reels, and long-form videos. We prioritize quality and consistency over sheer volume."
    },
    {
      question: "Do you create videos and Reels?",
      answer: "Yes. Short-form video (Reels, YouTube Shorts, TikTok) is the fastest-growing content format. Our content team creates professional Reels and short videos optimized for each platform's algorithm. We handle scripting, on-screen text, transitions, music selection, and subtitles. For brands that provide raw footage, we handle full video editing."
    },
    {
      question: "Can you help grow our follower count organically?",
      answer: "Yes. Our organic growth strategy focuses on posting consistently valuable content, engaging with your target audience, participating in relevant hashtag communities, collaborating with complementary brands, and optimizing posting times. We also run targeted engagement campaigns. Most clients see 20–40% follower growth within the first 3 months."
    },
    {
      question: "Do you run paid social media advertising as well?",
      answer: "Yes. We offer both organic management and paid social advertising. Meta Ads (Facebook + Instagram) are powerful for reaching specific demographics, interest groups, and retargeting website visitors. We run awareness, engagement, and conversion campaigns and integrate results with your organic content performance."
    },
    {
      question: "How do you measure social media success?",
      answer: "Beyond vanity metrics like likes and followers, we track meaningful KPIs: reach and impressions, engagement rate (the percentage of followers who interact with content), click-through rate, website traffic from social, lead generation, and revenue attribution. These metrics are included in your monthly performance report."
    },
    {
      question: "Do you respond to comments and messages (community management)?",
      answer: "Yes. Community management — responding to comments, DMs, reviews, and mentions — is included in our service. Quick, genuine responses improve your brand reputation and algorithm visibility. Response coverage is agreed in your service scope. Enterprise clients get extended coverage including weekends."
    },
    {
      question: "Can you help with influencer marketing?",
      answer: "Yes. We have an extensive network of Indian influencers across all categories — lifestyle, tech, health, education, beauty, finance, and more. We handle everything: influencer identification, audience analysis, outreach, contract negotiation, content briefing, review, posting, and performance tracking. We specialize in micro-influencer campaigns that deliver high engagement at a fraction of the cost of celebrity endorsements."
    },
    {
      question: "Who owns the social media accounts and content?",
      answer: "You do — always. We manage your accounts on your behalf, but all accounts are registered in your name and you retain full ownership. All content we create for you is yours to keep. If you ever choose to stop working with us, we hand over all assets — content files, account credentials, and analytics data — immediately."
    },
    {
      question: "What is a content calendar and do you provide one?",
      answer: "A content calendar is a forward-looking plan of every post we'll publish on your behalf — including the date, platform, content format, copy, and visual. We create a monthly content calendar and share it with you for approval 5 days before the month begins. This gives you full visibility and control over what goes live on your brand's channels."
    },
    {
      question: "How does social media marketing help with SEO?",
      answer: "While social media signals aren't a direct Google ranking factor, a strong social presence significantly aids SEO indirectly. Social platforms drive referral traffic to your website, increase brand searches on Google, improve content distribution (more eyes on your blogs = more organic backlinks), and boost brand authority signals that Google recognizes."
    },
    {
      question: "Do you handle social media for B2B companies?",
      answer: "Absolutely. B2B social media requires a different approach than B2C. We focus on LinkedIn content strategy — thought leadership articles, case studies, employee advocacy, LinkedIn newsletters, and targeted sponsored content. We've helped B2B SaaS, consulting firms, and manufacturing companies generate qualified leads from LinkedIn."
    },
    {
      question: "Can you manage social media for multiple brands or locations?",
      answer: "Yes. We manage multi-brand and multi-location social media accounts. We create location-specific content while maintaining brand consistency. For franchise businesses, we develop a parent brand strategy plus localized content for each outlet. All accounts are managed through a unified dashboard with separate reporting for each."
    },
    {
      question: "How do I get started with social media management?",
      answer: "Getting started is simple: (1) Book a free consultation. (2) We audit your existing social profiles and competitors. (3) We propose a custom content strategy and plan. (4) Once approved, we begin content creation. (5) You review and approve the first month's calendar. (6) We go live! The entire onboarding process takes 5–7 business days."
    },
  ],

  "services/conversion-rate-optimization": [
    {
      question: "How much does conversion rate optimisation cost?",
      answer: "Conversion rate optimisation is part of our Growth plan at ₹55,000/month (₹45,000/month billed annually), which also covers SEO, Google and Meta Ads and content. Landing pages are ₹15,000 one-time. There are no setup fees and monthly plans have no minimum term; annual terms are confirmed in your proposal."
    },
    {
      question: "Do you guarantee a conversion rate increase?",
      answer: "No. Results depend on your traffic, offer and market, so nobody can honestly promise a percentage before seeing the data. We commit to fixing tracking, researching what stops visitors, prioritising the biggest problems and reporting honestly on what each change did."
    },
    {
      question: "Is my website's traffic enough for A/B testing?",
      answer: "It depends on how many visitors and conversions a page gets. Many small business pages don't have enough for a reliable A/B test; for those we make research-backed changes and compare performance before and after, and tell you how confident we are in the result."
    },
    {
      question: "What do you look at first?",
      answer: "Tracking, then the pages that get the most high-intent traffic: paid landing pages, key service pages and forms. Fixing a confusing form or a slow landing page usually matters more than redesigning pages few people see."
    },
    {
      question: "Which tools do you use for CRO research?",
      answer: "Google Analytics 4 for funnels and key events, heatmaps and session recordings such as Microsoft Clarity, page speed tools, and feedback from whoever handles your enquiries."
    },
    {
      question: "Do I need a new website for CRO?",
      answer: "Usually not. Most improvements are changes to existing pages, forms and speed. If the site can't be edited or is very slow, we'll explain the trade-offs of a rebuild before recommending one."
    },
  ],

  "services/marketing-automation": [
    {
      question: "How much does marketing automation cost?",
      answer: "Email automation such as drip sequences, newsletters and automated follow-up starts at ₹18,000/month. WhatsApp automation, CRM setup and multi-step lead routing depend on your tools and volume, so we quote them after a free scoping call."
    },
    {
      question: "Which CRM do you work with?",
      answer: "Your existing CRM if it works for your team. For new setups, HubSpot and Zoho are common choices, and we use n8n or custom integrations to connect tools that don't talk to each other. We can also build a lightweight custom CRM."
    },
    {
      question: "Is WhatsApp automation allowed?",
      answer: "Yes, when it uses the official WhatsApp Business API, with people who have opted in and approved message templates. We set it up that way and include an easy handover to a person."
    },
    {
      question: "Will automated messages feel robotic?",
      answer: "They shouldn't. We write short, specific messages in your voice, stop sequences as soon as someone replies or books, and keep a person involved for anything that needs judgement."
    },
    {
      question: "Can you automate follow-up for leads from Meta and Google ads?",
      answer: "Yes. Lead ads and website forms can feed the same CRM, trigger an instant reply and alert your team, with the campaign recorded on each lead."
    },
    {
      question: "How is this different from your AI automation service?",
      answer: "Marketing automation focuses on the journey from enquiry to sale: capture, scoring, follow-up and nurture. AI automation covers wider business workflows such as documents, internal operations and support."
    },
  ],

  "services/technical-seo": [
    {
      question: "How much does a technical SEO audit cost?",
      answer: "A one-time technical SEO audit costs ₹12,000 and includes a prioritised list of issues with clear fix instructions. Ongoing technical SEO with fixes implemented is part of our SEO plans from ₹25,000/month."
    },
    {
      question: "What does a technical SEO audit check?",
      answer: "Indexing and crawlability, redirects and canonical tags, duplicate content, Core Web Vitals and page speed, mobile usability, structured data, internal linking and site architecture, and any JavaScript rendering issues."
    },
    {
      question: "Do you implement the fixes or just report them?",
      answer: "Either. Some clients hand the audit to their own developers; others ask us to implement fixes as part of an ongoing SEO plan. We can also work alongside your developers."
    },
    {
      question: "Will fixing technical SEO improve rankings quickly?",
      answer: "Fixing indexing problems can help quickly because it lets existing pages compete. Other improvements, such as speed and architecture, support rankings over time alongside content and links. We don't promise specific ranking changes."
    },
    {
      question: "Can you help with a website migration?",
      answer: "Yes. We map old URLs to new ones, set up and test redirects, check that titles, canonicals and structured data carry over, and monitor Search Console after launch."
    },
    {
      question: "Do I need access to Google Search Console?",
      answer: "Yes, ideally with at least full user access. Search Console shows how Google actually sees your site, and we use it alongside our own crawl."
    },
  ],

  "services/ecommerce-seo": [
    {
      question: "How much does ecommerce SEO cost?",
      answer: "Our SEO plans start at ₹25,000/month (₹20,000/month billed annually) for 10 keywords. Most stores need a wider keyword set and regular content, which the Growth plan at ₹55,000/month includes. A technical SEO audit is ₹12,000 one-time."
    },
    {
      question: "Do you work with Shopify and WooCommerce?",
      answer: "Yes, as well as custom stores. Each platform has different limits on URLs, duplicates and speed, and we work within them and explain when a theme change, app or developer is needed."
    },
    {
      question: "Should I optimise category pages or product pages first?",
      answer: "Usually category pages, because broad buying searches are best answered by a category. Product pages matter for specific searches and need unique descriptions and product schema."
    },
    {
      question: "How do you handle filters and duplicate URLs?",
      answer: "We decide which filter combinations have genuine search demand and deserve indexable pages, and keep the rest out of the index with canonicals, noindex or robots rules as appropriate."
    },
    {
      question: "How long does ecommerce SEO take to show results?",
      answer: "Technical fixes can help within weeks once pages are recrawled, while rankings for competitive categories usually take several months. We report organic revenue by category so progress is visible."
    },
    {
      question: "Do you manage Google Shopping too?",
      answer: "Yes. Google Shopping setup is ₹20,000 one-time, and clean product feeds also help products appear in Google's free listings."
    },
  ],

  "services/wordpress-development": [
    {
      question: "How much does WordPress development cost?",
      answer: "It depends on the number of templates, custom blocks, integrations and whether it's a store, so WordPress projects are quoted after a free scoping call. You'll get an itemised quote before work starts."
    },
    {
      question: "Can you speed up my existing WordPress site?",
      answer: "Usually, yes. We measure first, then remove plugin bloat, optimise images, set up caching, clean the database and fix hosting bottlenecks, starting with the biggest causes."
    },
    {
      question: "Do you use page builders like Elementor?",
      answer: "We generally build custom themes and Gutenberg blocks instead, because they're faster and easier to maintain. If your site already uses a page builder, we can work with it or plan a move away from it."
    },
    {
      question: "Can you fix a hacked WordPress site?",
      answer: "Yes. We clean the malware, close the vulnerability that let it in, update everything, restore from clean backups where possible and request a review if search engines flagged the site."
    },
    {
      question: "Where should my WordPress site be hosted?",
      answer: "For most business sites we recommend Hostinger: TechGeekStudio is an official Hostinger partner and can set up hosting in an account you own. You keep ownership of hosting, domain and files."
    },
    {
      question: "Do you offer WordPress maintenance?",
      answer: "Yes, as an option: tested core, theme and plugin updates, backups, uptime monitoring and small content changes."
    },
  ],

  "free-google-ads-audit": [
    {
      question: "Is the Google Ads audit really free?",
      answer: "Yes. The scorecard is free and needs no login. If you ask for an expert review, that's free too, with no obligation to hire us."
    },
    {
      question: "Do you need my Google Ads password?",
      answer: "No, never. For an expert review we ask you to give read-only access to your account through Google Ads' own access settings, which you can remove at any time."
    },
    {
      question: "What does the scorecard check?",
      answer: "Conversion tracking, location targeting and networks, campaign structure, search terms and negative keywords, match types and bidding, ads and landing pages, and whether you know your cost per lead."
    },
    {
      question: "Is my score a measurement of my account?",
      answer: "No. It's a guide based on your answers to show where to look first. An expert review looks at the account data itself."
    },
    {
      question: "What happens after I request an expert review?",
      answer: "We reply within one business day to arrange read-only access, review the account and send you the problems we find and what we'd fix first."
    },
    {
      question: "What does Google Ads management cost if I want help?",
      answer: "Google Ads management is included in our plans from ₹25,000/month (₹20,000/month billed annually), covering up to ₹30K ad spend. Ad spend is paid to Google separately."
    },
  ],

  "free-local-seo-audit": [
    {
      question: "Is the local SEO audit really free?",
      answer: "Yes. The scorecard is free and needs no login, and your answers stay in your browser unless you ask for a review. The expert review is free too, with no obligation to hire us."
    },
    {
      question: "Do you need my Google Business Profile login?",
      answer: "No. We review your profile, reviews, listings and website the way a customer sees them. If you later hire us, you add us as a manager through Google's own settings and can remove us at any time."
    },
    {
      question: "What does the scorecard check?",
      answer: "Your Google Business Profile (verification, category, completeness and activity), reviews and replies, consistency of your name, address and phone number across listings, your website's service pages, contact details, mobile experience and structured data, and whether you track calls and enquiries."
    },
    {
      question: "Is my score a measurement of my local rankings?",
      answer: "No. It's a guide based on your answers to show where to look first. Local rankings also depend on your distance from the searcher and on competitors, which a checklist can't measure."
    },
    {
      question: "What happens after I request a review?",
      answer: "We reply within one business day, look at your profile, reviews, listings and website, and send you the problems we find and what we'd fix first."
    },
    {
      question: "What does local SEO cost if I want help?",
      answer: "Local SEO is quoted after a short call, because the work depends on how many locations and services you have. SEO is also included in all our monthly plans, which start at ₹25,000/month (₹20,000/month billed annually)."
    },
  ],

  "services/white-label": [
    {
      question: "How is white label priced?",
      answer: "Per account or per deliverable, quoted after we see the work. There's no published rate card because a brochure site and a 2,000-product store aren't the same job. Our published plan prices (from ₹25,000/month) are what a direct client pays — agencies buying several accounts pay less per account than that."
    },
    {
      question: "Will you contact our clients?",
      answer: "No. You own the relationship. We don't email them, don't appear in their inbox and don't pitch them anything. If you want us on a call, we join as part of your team and follow your lead on how we're introduced. We'll sign a non-solicitation clause so it isn't a matter of trust."
    },
    {
      question: "Whose branding goes on the reports?",
      answer: "Yours — logo, colours and tone, with the commentary written so your account manager can present it without rewriting it first. Reports land before your client reporting date, not on it."
    },
    {
      question: "Do you need our clients' passwords?",
      answer: "Never. You or your client invite us as users to the accounts we need — Google Ads, Analytics, Search Console, the CMS. Nothing is moved into our own manager account, and access is removed the day you ask."
    },
    {
      question: "What's the minimum commitment?",
      answer: "One account or one deliverable. We'd rather start with a pilot you can judge than a twelve-month agreement neither side has tested. Ongoing work runs month to month after that."
    },
    {
      question: "Do you subcontract the work?",
      answer: "No. It's our own team in Delhi. It's a fair question to ask any white-label supplier, and you should get the answer in writing — a chain of suppliers is where quality and confidentiality usually break down."
    },
    {
      question: "How fast are turnarounds?",
      answer: "We agree the cadence per account before starting — for example an audit within a set number of working days, and a fixed monthly deliverable. Rush work depends on what's already booked, so ask before you promise a date to your client."
    },
    {
      question: "Can you white label websites as well as SEO and ads?",
      answer: "Yes: WordPress, Shopify and custom builds from your designs or ours, handed over clean with documentation. Landing pages and tracking setup are the most common requests alongside campaign work."
    },
  ],

  "services/lead-generation": [
    {
      question: "How much do lead generation services cost?",
      answer: "Our plans start at ₹25,000/month (₹20,000/month billed annually), which covers SEO and Google Ads. Most lead generation programmes also need Meta Ads, landing pages and conversion work, which the Growth plan (₹55,000/month) includes. Ad spend is paid to the platforms separately, and landing pages are ₹15,000 one-time."
    },
    {
      question: "Do you guarantee a number of leads?",
      answer: "No. Lead volume depends on your market, offer, budget and how quickly leads are followed up, so nobody can honestly promise a number before testing. We agree a target cost per qualified lead from your own numbers, report against it every month, and move budget to what's working."
    },
    {
      question: "Which channels do you use for lead generation?",
      answer: "Google Ads and SEO for people actively searching, Meta and LinkedIn Ads for audiences who aren't searching yet, landing pages built for each offer, and email and WhatsApp follow-up. We usually start with one or two channels and add more once tracking shows what works."
    },
    {
      question: "How do you make sure the leads are qualified?",
      answer: "Landing pages and ads speak to the right buyer, and two-step forms ask for budget, timeline and goal after the first details. Every lead is scored, and we optimise campaigns for leads your team marks as qualified, not just form fills."
    },
    {
      question: "How will I know which channel produced a lead?",
      answer: "Each lead is saved with its source, campaign, landing page and the first page the visitor saw. Monthly reports show leads, qualified leads, meetings and sales by channel, so you can see where your budget works."
    },
    {
      question: "How long before lead generation starts working?",
      answer: "Paid campaigns can bring enquiries soon after launch once tracking is in place; the first weeks are for learning what converts. SEO for buying-intent searches takes longer, usually several months, and keeps working without paying for every click."
    },
    {
      question: "Do you work with businesses outside India?",
      answer: "Yes. We're based in Delhi and work remotely with businesses in the United States, the United Kingdom, the Middle East and Australia, adjusting channels, consent and follow-up to each market."
    },
  ],

  "services/web-development": [
    {
      question: "How much does website development cost?",
      answer: "It depends on the number of unique page templates, custom features, integrations and who provides the content, so full websites and web applications are quoted after a free scoping call. Landing pages are ₹15,000 one-time. You'll get an itemised quote before any work starts."
    },
    {
      question: "Which platform should my website use?",
      answer: "WordPress suits content-led sites that marketing teams update often. Next.js suits sites where speed and custom interactions matter. Laravel suits back ends, portals and custom business logic. We recommend the platform based on how your team will use and update the site."
    },
    {
      question: "Will I own my website and code?",
      answer: "Yes. Your domain, hosting, code, analytics and content belong to your business. We work in accounts you own or transfer everything at handover, with every login and documentation included."
    },
    {
      question: "Can you rebuild my site without losing Google rankings?",
      answer: "Yes. We map every existing URL to its new equivalent, set up redirects, carry over working titles and descriptions, and monitor Search Console after launch to fix any crawl errors quickly."
    },
    {
      question: "Can you integrate payments, CRM and WhatsApp?",
      answer: "Yes. We integrate Razorpay, Stripe and UPI payments, CRM and lead routing, WhatsApp and email notifications, and analytics with conversion tracking, and test each integration before launch."
    },
    {
      question: "What's the difference between website design and website development?",
      answer: "Design decides how the site looks and guides visitors to act; development decides how it works, how fast it is and what it connects to. If you mainly need a new look or landing pages, start with website design; for custom features, integrations or a new platform, start with website development."
    },
    {
      question: "Where will my website be hosted?",
      answer: "Wherever suits the site. For most business websites we recommend Hostinger: TechGeekStudio is an official Hostinger partner, so we can set up hosting in an account you own and tell you about partner offers when you sign up. Web applications with heavier needs can run on cloud hosting instead."
    },
    {
      question: "Do you offer maintenance after launch?",
      answer: "Yes, as an option: updates, security patches, backups, content changes and improvements. Your site doesn't depend on it, because you receive full access and documentation at handover."
    },
  ],

  "services/web-design": [
    {
      question: "What types of websites does TechGeekStudio build?",
      answer: "We build a wide range of websites: corporate websites, landing pages, e-commerce stores, SaaS platforms, portfolio websites, multi-location business sites, and custom web applications. We specialize in high-performance, conversion-optimized websites built with Next.js (React), Laravel, and Shopify for e-commerce."
    },
    {
      question: "Do you build mobile-responsive websites?",
      answer: "Every website we build is fully responsive and optimized for all devices — desktop, tablet, and mobile. With 70%+ of Indian web traffic coming from mobile devices, mobile-first design is our standard approach. We test across iOS and Android devices and all major browsers before launch."
    },
    {
      question: "How long does it take to build a website?",
      answer: "Timeline depends on project complexity: a landing page or simple brochure site takes 5–10 business days; a standard corporate website takes 2–4 weeks; a custom e-commerce store or complex web application takes 4–8 weeks. We provide a detailed project timeline at the start and use an agile process with regular milestone check-ins."
    },
    {
      question: "Do you provide website maintenance and support after launch?",
      answer: "Yes. All websites come with a 30-day free maintenance warranty post-launch. After that, we offer monthly maintenance plans that include hosting management, security updates, plugin updates, content edits (up to 5 hours/month), performance monitoring, uptime monitoring, and priority support."
    },
    {
      question: "What is a conversion-optimized website?",
      answer: "A conversion-optimized website is designed specifically to turn visitors into leads or customers. Every element — layout, copy, CTA button placement, color psychology, page speed, trust signals — is engineered to maximize the percentage of visitors who take a desired action. We use heatmap analysis, A/B testing, and conversion rate optimization (CRO) principles in every design."
    },
    {
      question: "Do you offer e-commerce website development?",
      answer: "Yes. We build high-performance e-commerce stores on platforms like Shopify, WooCommerce, and custom Next.js/Laravel stacks. Our e-commerce sites include product catalog management, payment gateway integration (Razorpay, PayU, Stripe), inventory management, order tracking, GST invoice generation, and SEO optimization built-in from day one."
    },
    {
      question: "What technologies do you use for web development?",
      answer: "Our primary tech stack includes Next.js (React) for fast, SEO-friendly frontends, Laravel (PHP) for robust backends and APIs, MySQL for databases, Tailwind CSS for styling, and Vercel or Hostinger for deployment. For e-commerce, we use Shopify and WooCommerce. We also work with custom CMS requirements using Strapi or Contentful."
    },
    {
      question: "Is website SEO included in your web design service?",
      answer: "Yes. SEO is baked into every website we build from day one — not added as an afterthought. This includes: proper semantic HTML structure, optimized page speed (90+ PageSpeed score), Schema markup implementation, meta tag setup, XML sitemap generation, robots.txt configuration, image alt tags, and a blog-ready CMS. Your site is primed for SEO from launch day."
    },
    {
      question: "Can I update my website content myself?",
      answer: "Absolutely. All websites we build come with a user-friendly CMS or dashboard that lets you update text, images, blog posts, pricing, team members, and other content without any coding knowledge. If you choose TechGeekStudio's full platform, you get our AI-powered Page Content Editor in the admin dashboard."
    },
    {
      question: "Do you integrate website forms with CRM systems?",
      answer: "Yes. We integrate contact forms, lead capture forms, and quote forms with popular CRM systems including HubSpot, Zoho CRM, Salesforce, and our own built-in lead management system. Leads are captured, auto-tagged by source, and can trigger automated email/WhatsApp follow-ups. This ensures no lead is ever missed."
    },
    {
      question: "What is the average cost of a website from TechGeekStudio?",
      answer: "Website pricing varies widely based on complexity: a professional landing page starts from ₹15,000; a standard corporate website (5–10 pages) is ₹35,000–80,000; a full e-commerce store is ₹80,000–2,50,000+; a custom web application is priced on scope. All prices include design, development, mobile optimization, basic SEO, and a 30-day warranty."
    },
    {
      question: "Will my website be fast enough to rank on Google?",
      answer: "Absolutely. Page speed is one of our obsessions. We build websites that consistently score 90+ on Google PageSpeed Insights (both mobile and desktop). We achieve this through code splitting, lazy loading of images, CDN delivery, server-side rendering (SSR) with Next.js, image optimization (WebP format), and minimal third-party script loading."
    },
    {
      question: "Do you redesign existing websites?",
      answer: "Yes. Website redesigns are one of our specialties. We audit your current site's performance, user experience, conversion rates, and SEO, then redesign it to address all identified weaknesses while improving on what's working. We handle the migration carefully to preserve your existing SEO rankings and traffic."
    },
    {
      question: "Do you integrate payment gateways for Indian websites?",
      answer: "Yes. We integrate all major Indian payment gateways including Razorpay, PayU, CCAvenue, Instamojo, and Cashfree. We also integrate international gateways like Stripe and PayPal for global businesses. All payment integrations are secure, PCI-DSS compliant, and support UPI, Net Banking, Credit/Debit Cards, and EMI options."
    },
    {
      question: "What hosting do you recommend for websites?",
      answer: "For most Indian businesses, we recommend Hostinger Business Hosting (excellent price-performance ratio) or Vercel for Next.js applications. For high-traffic e-commerce sites, we recommend AWS or Digital Ocean with managed server setups. We can also manage your hosting as part of our monthly maintenance plan, handling server configuration, security patches, and uptime monitoring."
    },
  ],

  "services/content-marketing": [
    {
      question: "What is content marketing and why does it matter?",
      answer: "Content marketing is the practice of creating and distributing valuable, relevant content to attract and engage your target audience — rather than interrupting them with ads. It builds trust, drives organic traffic, establishes your brand as an authority, and generates leads. Companies with strong content marketing generate 3x more leads at 62% lower cost than outbound marketing."
    },
    {
      question: "How does AI improve content marketing?",
      answer: "Our AI content system uses Claude and GPT-4 to research topics, generate comprehensive outlines, draft initial content, optimize for keywords, and score the final output for readability and SEO. AI handles the heavy lifting of research and structure while our human writers add creativity, brand voice, and real-world expertise. The result is better content, faster."
    },
    {
      question: "What types of content does TechGeekStudio create?",
      answer: "We create a wide range of content: SEO blog posts and long-form guides, landing page copy, email marketing sequences, social media captions, video scripts, case studies, whitepapers, infographics, product descriptions, press releases, and website copy. All content is crafted to serve both humans and search engines."
    },
    {
      question: "How do you ensure content is AI-undetectable and human?",
      answer: "Content generated with AI assistance goes through our 5-step humanization process: (1) AI generates a structured draft. (2) Human editors add brand voice, stories, and unique insights. (3) A second editor checks for AI-like patterns and rewrites robotic sentences. (4) We run through AI-detection tools and score above 95% human. (5) Final SEO optimization pass. The result reads completely naturally."
    },
    {
      question: "How many blog posts can TechGeekStudio produce per month?",
      answer: "Our AI-powered content pipeline can produce 4–20 long-form blog posts per month depending on your plan. Each post is typically 1,200–3,000 words, fully researched, keyword-optimized, and includes a featured image prompt. For high-volume content needs (e.g., e-commerce product descriptions), we can scale to 100+ pieces/month."
    },
    {
      question: "Do you handle content distribution and promotion?",
      answer: "Yes. Creating content is only half the job — distribution is what drives results. We distribute content across your social media channels, email newsletter, Google Discover optimization, content syndication platforms, and targeted outreach for backlink acquisition. We ensure every piece of content reaches its maximum potential audience."
    },
    {
      question: "What is a content strategy and do you create one?",
      answer: "A content strategy is a plan that defines what topics you'll cover, who you're writing for, what keywords you'll target, what content formats you'll use, and how content supports your business goals. We create a 3-month content roadmap for every client, organized by topic clusters that build topical authority in your niche."
    },
    {
      question: "How do you research topics for content creation?",
      answer: "Our research process combines multiple sources: Google Search Console data (what your audience already searches for), competitor analysis (what's working for similar brands), AI-powered trend analysis (rising topics in your industry), keyword research tools (volume, difficulty, intent), and our team's deep domain knowledge. Every content piece is backed by real data."
    },
    {
      question: "Do you optimize existing content or only create new content?",
      answer: "Both! Content optimization (updating existing pages) often delivers faster SEO wins than creating new content. We audit your existing content library, identify underperforming pages that have ranking potential, and refresh them with updated information, better keyword targeting, and improved structure. This is part of our Starter SEO + Content plan."
    },
    {
      question: "Can you create industry-specific technical content?",
      answer: "Yes. We've created highly technical content for industries including SaaS, fintech, healthcare, legal, engineering, real estate, and e-commerce. For specialized topics, we combine AI research capabilities with subject matter expert (SME) review to ensure accuracy while maintaining readability. We also work with your internal experts for fact-checking."
    },
    {
      question: "Do you write for us or do we need to provide a brief?",
      answer: "Both approaches work. Most clients prefer that we handle everything — including topic research, keyword selection, outlines, and writing. For clients who have specific topics or angles in mind, we welcome briefs and work from them. Either way, you review and approve all content before it's published or delivered."
    },
    {
      question: "How do you measure content marketing ROI?",
      answer: "We track multiple content performance metrics: organic traffic to each article, keyword rankings, dwell time and bounce rate (engagement signals), social shares and backlinks earned, lead attribution (how many leads found you via content), and revenue influenced. Monthly reports show the full picture of your content portfolio's business impact."
    },
    {
      question: "Do you write email marketing content?",
      answer: "Yes. Email marketing remains one of the highest-ROI channels — ₹42 return for every ₹1 spent on average. We write welcome sequences, nurture sequences, promotional campaigns, newsletters, and re-engagement campaigns. We also set up automation workflows in platforms like Mailchimp, Klaviyo, or your CRM of choice."
    },
    {
      question: "Can you create content in Hindi or other regional Indian languages?",
      answer: "Yes! We create content in English, Hindi, and can coordinate content in major regional languages including Tamil, Telugu, Kannada, Bengali, Marathi, and Gujarati through our network of regional language specialists. Multi-language content is especially powerful for reaching Tier-2 and Tier-3 Indian markets."
    },
    {
      question: "What makes good SEO content in 2025?",
      answer: "In 2025, great SEO content must: demonstrate real expertise and first-hand experience (Google's E-E-A-T signals), cover topics comprehensively with topic clusters, use natural conversational language that matches voice search, load fast on mobile, include structured data markup (FAQ, HowTo, Article schema), and genuinely answer the user's intent better than any competing result. Our AI helps us consistently achieve all of these."
    },
  ],

  portfolio: [
    {
      question: "What types of portfolio case studies does TechGeekStudio showcase?",
      answer: "Our portfolio includes case studies across all our service areas: SEO campaigns showing keyword ranking improvements and traffic growth, PPC campaigns demonstrating ROAS and cost-per-acquisition results, social media campaigns showing engagement and follower growth, web design projects with before/after comparisons, and content marketing campaigns with measurable organic traffic impact."
    },
    {
      question: "Can you share references from past clients?",
      answer: "Yes. We're happy to provide references from satisfied clients upon request, subject to client permission. Many of our case studies include verifiable results and client testimonials. We also encourage potential clients to read our Google Reviews and LinkedIn recommendations, where our clients share their unfiltered feedback."
    },
    {
      question: "Do you sign NDAs with clients?",
      answer: "Yes. We respect client confidentiality. We routinely sign NDAs for clients who require them, particularly for product launches, competitive campaigns, and sensitive industries. Portfolio case studies are only published with explicit client permission. Confidential client names are anonymized as 'a leading [industry] brand.'"
    },
    {
      question: "How do you select which projects go in your portfolio?",
      answer: "We select portfolio projects that best demonstrate transformative results and creative problem-solving across different industries and service types. We prioritize case studies that show the before-after transformation clearly — not just results, but the strategic thinking and challenges overcome to achieve them."
    },
    {
      question: "Do you work with clients long-term or as one-off projects?",
      answer: "While we do take on one-off projects like website builds or campaign audits, many client relationships work best as longer-term retainers. Long-term relationships allow us to deeply understand your brand and compound improvements over time."
    },
    {
      question: "What industries are featured in your portfolio?",
      answer: "Our portfolio features clients from e-commerce, SaaS, healthcare, real estate, hospitality, education, fintech, manufacturing, legal services, and consumer brands. This breadth of experience means we bring cross-industry insights to every client — what works in fintech often innovates in e-commerce and vice versa."
    },
    {
      question: "What results have you achieved for SEO clients?",
      answer: "SEO results depend on current technical health, content quality, competition, domain authority, and budget. We measure progress through indexation, rankings, organic traffic quality, content coverage, assisted conversions, and qualified leads."
    },
    {
      question: "What ROAS have your PPC clients achieved?",
      answer: "For PPC, we measure the metrics that match the business model: ROAS for e-commerce, cost per qualified lead for lead generation, and pipeline quality for B2B. We begin with tracking cleanup and realistic benchmarks before scaling spend."
    },
    {
      question: "Can you handle campaigns for large enterprise brands?",
      answer: "Yes. While we love working with SMEs and startups, we also manage large-scale digital marketing for enterprise brands with significant ad budgets and complex multi-market needs. We've managed Google Ads budgets exceeding ₹50 lakhs/month and SEO campaigns for sites with millions of pages."
    },
    {
      question: "Do your case studies show the strategies used?",
      answer: "Yes. Our detailed case studies include: the client's challenge and initial state, our strategic approach, the specific tactics and tools used, the timeline, key milestones, and measurable results. We believe transparency in methodology — not just final numbers — is what helps potential clients truly understand our capabilities."
    },
    {
      question: "Do you work with startups that have no existing digital presence?",
      answer: "Absolutely. We love working with startups building their digital presence from scratch. We offer comprehensive foundation packages: brand guidelines, website design & development, SEO foundation setup, social media account setup and strategy, and a content plan for the first 3 months. Several of our showcase case studies began with brands at zero."
    },
    {
      question: "How long does a typical campaign run before seeing portfolio-worthy results?",
      answer: "For SEO campaigns, portfolio-worthy results typically emerge within 6–9 months. For PPC, measurable ROAS improvements appear within 60–90 days. For social media campaigns, significant community growth and engagement metrics appear within 3–6 months. The longer we work with a client, the more compounding and impressive the results become."
    },
    {
      question: "Are the results in your case studies independently verifiable?",
      answer: "Yes. Case-study claims should be supported by real campaign data. For Google Ads, we can share anonymized performance screenshots where available. For SEO, we can use Google Search Console and analytics data to explain what changed and why."
    },
    {
      question: "Do you offer performance SLAs based on project scope?",
      answer: "Results depend on factors like current website authority, competition level, tracking quality, offer strength, and ad budget. For enterprise clients, we can define service-level expectations around delivery cadence, reporting, response times, and agreed optimization actions."
    },
    {
      question: "Can I speak with the team that managed a specific case study?",
      answer: "Yes. We encourage due diligence. If a specific case study resonates with you, we can arrange a call with the account manager or strategist who ran that campaign. They can walk you through the strategic decisions, challenges faced, and what they'd do differently in hindsight. We believe this transparency builds the trust needed for a successful partnership."
    },
  ],

  blog: [
    {
      question: "What topics does the TechGeekStudio blog cover?",
      answer: "Our blog covers everything at the intersection of AI and digital marketing: SEO strategies and algorithm updates, PPC and Google Ads tips, social media marketing trends, web design and development insights, AI tools for marketers, content marketing best practices, Indian digital marketing industry news, case studies, and how-to guides for business owners."
    },
    {
      question: "How often does TechGeekStudio publish new blog content?",
      answer: "We publish 2–4 new in-depth articles every week. Our AI-assisted content pipeline allows us to create comprehensive, well-researched posts at scale without sacrificing quality. Each post undergoes a 5-step quality and humanization review process before publication."
    },
    {
      question: "Who writes the blog content at TechGeekStudio?",
      answer: "Our blog content is created collaboratively by our AI systems (Claude and GPT-4) and our team of experienced digital marketing professionals. AI handles research, outline generation, and initial drafts; our human strategists add real-world insights, case study examples, and brand voice. Every post is reviewed by a senior team member before publishing."
    },
    {
      question: "Are the blog posts optimized for SEO?",
      answer: "Absolutely. Every blog post is fully optimized for SEO: target keyword research, proper heading structure (H1-H4), internal and external linking, meta title and description, image alt text, Schema markup (Article JSON-LD), and readability optimization. We practice what we preach — our blog itself is a showcase of our SEO capabilities."
    },
    {
      question: "Can I subscribe to the TechGeekStudio blog?",
      answer: "Yes! Subscribe to our weekly newsletter to receive the latest blog posts, AI marketing tips, and exclusive insights directly in your inbox. We send one curated email per week — no spam, just high-value content. Enter your email in the subscribe box on our blog or homepage."
    },
    {
      question: "Does TechGeekStudio accept guest blog posts?",
      answer: "We selectively accept guest contributions from genuine digital marketing experts, AI researchers, and tech entrepreneurs. All guest posts must meet our quality standards: original, data-backed content of 1,500+ words, no promotional links, and a real author bio. Contact us at blog@techgeekstudio.com with your pitch."
    },
    {
      question: "Are older blog posts regularly updated?",
      answer: "Yes. We update our best-performing blog posts quarterly to reflect algorithm changes, new data, and updated best practices. Content freshness is a positive SEO signal, and outdated advice can actively harm our readers. Every post includes a 'last updated' date so you always know how current the information is."
    },
    {
      question: "Can I share TechGeekStudio blog content on social media?",
      answer: "Absolutely! We encourage sharing. All blog posts have social sharing buttons for LinkedIn, Twitter/X, Facebook, and WhatsApp. If you quote or reference our content in your own writing, please link back to the original article. For commercial republishing, please contact us for permission."
    },
    {
      question: "Do blog posts include actionable takeaways?",
      answer: "Yes. Every TechGeekStudio blog post is written with a 'so what' mindset — we don't just explain concepts, we tell you exactly what to do with the information. Each post includes specific action steps, tool recommendations, templates where applicable, and real examples from our client work."
    },
    {
      question: "Are there free resources like templates or checklists on the blog?",
      answer: "Yes! Many of our blog posts include free downloadable resources: SEO audit checklists, content calendar templates, Google Ads QA checklists, competitor analysis frameworks, and more. Look for the download CTAs within relevant posts. Subscribers get access to our full resource library."
    },
    {
      question: "How do I find blog posts relevant to my specific industry?",
      answer: "Use the category filter on our blog page to browse posts by topic (SEO, PPC, Social Media, AI, Web Design) or by industry. You can also use the search bar to find posts on specific topics. We're regularly adding industry-specific content for e-commerce, healthcare, real estate, SaaS, and more."
    },
    {
      question: "Does TechGeekStudio create video content in addition to blog posts?",
      answer: "Yes! In addition to written blog content, we produce YouTube videos, LinkedIn articles, Instagram carousels, and Twitter/X threads covering the same topics with different formats. Subscribe to our YouTube channel and follow us on LinkedIn to get content in the format that works best for you."
    },
    {
      question: "Can TechGeekStudio create a similar blog strategy for my business?",
      answer: "Absolutely. Our content marketing service includes a complete blog strategy: keyword research, topic cluster planning, content calendar, AI-assisted writing, SEO optimization, and distribution. Many clients who read our blog and see its results then hire us to replicate the strategy for their own brand. Contact us for a free content strategy consultation."
    },
    {
      question: "Are the blog posts based on original research or just opinion?",
      answer: "We strive to ground every post in data and real experience. We cite credible sources (Google, Semrush, HubSpot, research papers), share anonymized client data where appropriate, and clearly distinguish between data-backed insights and our professional opinion. We don't publish click-bait or unsubstantiated claims."
    },
    {
      question: "What is the TechGeekStudio AI Lab section of the blog?",
      answer: "The AI Lab is a dedicated section of our blog covering the intersection of artificial intelligence and digital marketing. We cover topics like: how AI models like Claude and GPT-4 are changing content marketing, AI SEO tools reviews, prompt engineering for marketers, AI-generated content guidelines, and our own experiments with AI marketing automation. It's our most popular category."
    },
  ],

  pricing: [
    {
      question: "What plans does TechGeekStudio offer?",
      answer: "We offer three tiers: Starter (ideal for small businesses and startups), Growth (for scaling SMEs), and Scale (for businesses coordinating growth across every channel). Each plan is a bundled package of services with increasing levels of scope, frequency, and support. Custom plans are available for unique requirements."
    },
    {
      question: "What is included in the Starter plan?",
      answer: "The Starter plan is designed for businesses beginning their digital marketing journey. It includes SEO for 10 keywords, Google Ads management (up to ₹30K ad spend), social media on 2 platforms (8 posts/month), a monthly report, a dedicated account manager and email support. It costs ₹25,000/month, or ₹20,000/month billed annually."
    },
    {
      question: "What is included in the Growth plan?",
      answer: "The Growth plan is for businesses ready to scale. It includes SEO for 30 keywords plus content, Google and Meta Ads (up to ₹1L ad spend), social media on 3 platforms (20 posts/month), 4 blog posts/month, conversion rate optimization, bi-weekly strategy calls, a real-time dashboard and priority email and WhatsApp support. It costs ₹55,000/month, or ₹45,000/month billed annually."
    },
    {
      question: "What does the Scale plan include?",
      answer: "The Scale plan includes a full SEO suite, all relevant paid platforms, social media content systems, 12 blog posts/month, web design updates, AI SEO Autopilot, weekly strategy calls, custom dashboards, a dedicated senior strategist, priority WhatsApp support and custom roadmap and SLA options. It costs ₹1,20,000/month, or ₹99,000/month billed annually."
    },
    {
      question: "Do you offer monthly billing or annual contracts?",
      answer: "Monthly and annual billing are available. Annual rates are shown as a monthly equivalent and billed annually. " + businessTerms.cancellation
    },
    {
      question: "Are there any setup fees or onboarding charges?",
      answer: businessTerms.setup
    },
    {
      question: "Is the ad spend included in the pricing?",
      answer: "No. Our pricing covers our management, strategy, creative, and reporting services. Ad spend (what you pay to Google, Meta, YouTube) is separate and goes directly to the advertising platform. We help you manage and optimize every rupee of your ad budget, but we never take a cut of the ad spend itself."
    },
    {
      question: "Can I customize a plan based on my specific needs?",
      answer: "Absolutely. While our packaged plans cover the most common service combinations, we understand every business is unique. We offer custom plans where you choose specific services, scope, and frequency. Get in touch with our team for a custom quote tailored to your goals and budget."
    },
    {
      question: "Do you offer a free trial?",
      answer: "We don't offer a traditional free trial (digital marketing requires at least 30 days to show meaningful data), but we do offer a complimentary website SEO audit (worth ₹5,000), a free 30-minute strategy consultation, and detailed case studies so you can evaluate our work before committing. We're confident that once you see our approach, you'll want to work with us."
    },
    {
      question: "What is your cancellation policy?",
      answer: businessTerms.cancellation
    },
    {
      question: "Are there discounts for NGOs or startups?",
      answer: "Yes. We offer a 20% discount for registered NGOs, social enterprises, and bootstrapped startups (companies less than 1 year old with no institutional funding). We believe in contributing to India's growing startup ecosystem. Contact us with proof of eligibility to access the discount."
    },
    {
      question: "Do prices include GST?",
      answer: businessTerms.tax
    },
    {
      question: "Can I pay in installments for large projects?",
      answer: "For one-time projects like website design and development, we typically structure payment in two or three installments: 40–50% upfront, 30–40% at midpoint milestone, and the balance upon project completion and sign-off. For ongoing retainers, monthly billing is standard. We accept bank transfers, UPI, and credit cards."
    },
    {
      question: "What happens if I want to upgrade or downgrade my plan?",
      answer: "Contact us to change your plan. We confirm the scope, price adjustment and effective date in writing before the change takes effect."
    },
    {
      question: "Do you offer refunds if I'm not satisfied?",
      answer: "We don't offer refunds on services already delivered, as digital marketing work involves real time, resources, and third-party costs. However, if you're genuinely unhappy with our work quality, we'll review the issue, identify what went wrong, and agree on a practical resolution."
    },
  ],

  contact: [
    {
      question: "How can I contact TechGeekStudio?",
      answer: "You can reach us through multiple channels: our contact form on this page, email at hello@techgeekstudio.com, WhatsApp at +91 93542 23369, or phone at +91 93542 23369. Our AI chatbot Alex is available 24/7 on our website to answer initial questions and schedule consultations. Our enquiry response target is one business day."
    },
    {
      question: "What are TechGeekStudio's working hours?",
      answer: "Our team is available Monday to Saturday, 9 AM to 7 PM IST. For enterprise clients, we offer extended support including Sundays and after-hours emergency contact. Outside of business hours, our AI chatbot Alex can answer questions and capture your requirements, ensuring no enquiry is ever missed."
    },
    {
      question: "How quickly do you respond to enquiries?",
      answer: businessTerms.response
    },
    {
      question: "Do you offer a free consultation before I commit?",
      answer: "Yes — always. We offer a free 30-minute strategy consultation call for all prospective clients. During this call, we review your current digital presence, understand your goals, and outline how we'd approach growing your business. There's no pitch, no pressure — just a genuine strategic conversation. Book directly through our contact form."
    },
    {
      question: "Can I visit your office in person?",
      answer: "Yes! We welcome client visits. Our office is located in India and we host regular in-person strategy sessions for local clients. For outstation clients, we're fully equipped for video consultations via Zoom, Google Meet, or Microsoft Teams. Please schedule an appointment before visiting to ensure the right team members are available."
    },
    {
      question: "How do I get a quote for digital marketing services?",
      answer: "Fill out our contact form with details about your business, your goals, and your budget range. We'll review your website and current digital presence and come back with a tailored proposal within 24–48 business hours. For faster quotes, you can call or WhatsApp us directly."
    },
    {
      question: "Do you have a WhatsApp business number for enquiries?",
      answer: "Yes. You can reach us on WhatsApp at +91 93542 23369. We handle all types of enquiries via WhatsApp — new service enquiries, support for existing clients, quick questions, and consultation scheduling. WhatsApp is our fastest response channel during business hours."
    },
    {
      question: "What information should I include in my enquiry?",
      answer: "To get the most helpful response quickly, please include: (1) Your website URL. (2) Your business type and target market. (3) Which services you're interested in. (4) Your monthly budget range. (5) Your primary goal (more leads, more traffic, better brand awareness, etc.). The more context you give us, the more useful our initial response will be."
    },
    {
      question: "Do you work with clients outside India?",
      answer: "Yes. We serve clients in UAE, UK, Singapore, USA, and other countries. All communication is in English. We accommodate different time zones for calls. International payments are accepted via wire transfer, PayPal, or Stripe. GST is not applicable for international clients (services exported from India are zero-rated)."
    },
    {
      question: "How is the client onboarding process handled?",
      answer: "After you sign the agreement, our onboarding process typically takes 3–5 business days: (1) Access gathering (website, Google Analytics, Search Console, social media). (2) Discovery call with your dedicated account manager. (3) 30-day strategy document delivered. (4) Campaign or project kickoff. We provide a detailed onboarding checklist to make it seamless."
    },
    {
      question: "Do you work with just one client per industry to avoid conflicts of interest?",
      answer: "We maintain a maximum of 2–3 clients in the same niche and geography to avoid direct competitive conflicts. For industries where this matters most (local services, law firms, clinics), we maintain a stricter one-client-per-market policy. If you're concerned about a potential conflict, bring it up during the consultation and we'll address it transparently."
    },
    {
      question: "What is Alex — TechGeekStudio's AI chatbot?",
      answer: "Alex is our AI-powered website assistant, available 24/7 on our website. Alex can answer questions about our services, pricing, and processes; help you understand which services are right for your goals; collect your enquiry details and pass them to our human team; and schedule consultation calls. Alex is powered by Claude (Anthropic) and trained on our complete service knowledge base."
    },
    {
      question: "Can I request a custom proposal for my company?",
      answer: "Absolutely. For businesses with specific needs that don't fit our standard plans, we create fully custom proposals. These detail the recommended services, scope of work, deliverables, timelines, KPIs, and pricing. Custom proposals are typically delivered within 2–3 business days of our initial consultation call."
    },
    {
      question: "How do I escalate an issue if I'm unhappy with service?",
      answer: "We have a clear escalation path: (1) Raise the issue directly with your account manager. (2) If not resolved within 48 hours, escalate to our Head of Client Success. (3) If still unresolved, our co-founders are directly reachable and personally handle all escalated complaints. We take client satisfaction seriously and every complaint is reviewed at the leadership level."
    },
    {
      question: "Is there a referral program for existing clients?",
      answer: "Yes! We reward clients who refer new business to us. Referral terms may vary by plan and engagement type. Contact your account manager or hello@techgeekstudio.com to register a referral."
    },
  ],

  "services/graphic-design": [
    { question: "What graphic design services does TechGeekStudio offer?", answer: "We offer a full spectrum of graphic design services including logo and brand identity design, social media graphics, marketing collateral (brochures, flyers, pitch decks), UI mockups, infographics, packaging design, ad creative design, and motion graphics/reels." },
    { question: "How long does logo and brand identity design take?", answer: "A standard logo package takes 5–7 business days including 2–3 initial concepts and revision rounds. A full brand identity system (logo, color palette, typography, brand guidelines) takes 2–3 weeks. Rush delivery is available for urgent requirements." },
    { question: "What file formats are included in the final delivery?", answer: "All designs are delivered in full production-ready formats: PNG (transparent + white), SVG, PDF (print-ready), AI (Adobe Illustrator), EPS, and JPEG. Web-optimized WebP files are also included for digital use." },
    { question: "How do revisions work?", answer: "We include structured revision rounds within the project scope. Our feedback process keeps iterations efficient, and most projects are resolved in 2–3 focused rounds." },
    { question: "Can you create social media graphics in bulk?", answer: "Absolutely. We offer social media graphic packages with 15, 30, or 60+ designs per month — including post templates, story formats, carousel designs, and ad creatives — all sized perfectly for each platform." },
    { question: "Do you design for both print and digital?", answer: "Yes, our designers are experienced in both digital and print design. For print materials, we provide CMYK color profiles, bleed areas, crop marks, and high-resolution files (300 DPI+) ready for professional printing." },
    { question: "How do you handle brand consistency?", answer: "We create comprehensive brand guidelines that document every design element — exact color codes (HEX, RGB, CMYK, Pantone), typography specifications, spacing rules, logo usage guidelines, and do's/don'ts. These ensure consistency across every touchpoint." },
    { question: "What design tools do you use?", answer: "Our primary tools are Adobe Creative Suite (Illustrator, Photoshop, InDesign, After Effects) and Figma. We deliver Figma files for UI/digital work and AI/PDF files for brand and print work. We can also work in tools like Canva for client-editable templates." },
    { question: "Can you animate logos and create motion graphics?", answer: "Yes, our motion team creates animated logo intros (for videos/YouTube), GIF banner ads, social media Reel overlays, explainer video graphics, and After Effects-based motion graphics for digital campaigns." },
    { question: "What is your process for a new logo design project?", answer: "We start with a detailed design brief covering style preferences, competitors, and target audience. Then we deliver 2–3 initial concepts in different directions. Based on your feedback, we refine the chosen direction through structured revision rounds until the final design is approved." },
    { question: "Do you design infographics for blogs and reports?", answer: "Yes, we create custom infographics for blog posts, annual reports, data visualization, process explanations, and LinkedIn posts. Our infographics combine strong visual hierarchy with accurate data representation for maximum shareability." },
    { question: "Can I get an NDA for my design project?", answer: "Yes, we sign NDAs for all client projects upon request. We take intellectual property seriously — all designs created for you are 100% your property upon final payment, and we never reuse or share client work." },
    { question: "Do you offer packaging design for products?", answer: "Yes, we design product packaging including box design, label design, pouch/bag design, and shrink sleeve design. We provide print-ready files with proper bleed, dieline specifications, and work with your printer to ensure perfect output." },
    { question: "How much does graphic design cost at TechGeekStudio?", answer: "Pricing depends on the project scope. Logo design starts from ₹8,000. Social media graphic packages start from ₹5,000/month. Brand identity systems start from ₹25,000. UI/UX mockups are priced per screen. Contact us for a custom quote for your specific needs." },
    { question: "Can you redesign my existing brand identity?", answer: "Yes, brand refreshes and complete rebrands are a significant part of our work. We start by auditing your current brand, understanding what's working and what isn't, and then either evolve the existing identity or start fresh — based on your goals and market position." },
  ],

  "services/shopify": [
    { question: "What Shopify development services does TechGeekStudio provide?", answer: "We provide end-to-end Shopify development including custom theme design and development, store setup and configuration, app integration, Shopify SEO, Shopify Plus development, platform migrations, speed optimization, and ongoing maintenance." },
    { question: "How long does it take to build a Shopify store?", answer: "A basic Shopify store setup takes 1–2 weeks. A custom theme design and development takes 3–6 weeks depending on complexity. Full Shopify Plus implementations can take 6–12 weeks. We provide detailed timelines after reviewing your specific requirements." },
    { question: "Do you work with Shopify Plus?", answer: "Yes, we're experienced with Shopify Plus features including custom checkout extensions, Shopify Scripts, Flow automation, B2B/wholesale functionality, multi-currency storefronts, and Shopify Markets for international selling." },
    { question: "Can you migrate my existing store to Shopify?", answer: "Yes, we handle migrations from WooCommerce, Magento, BigCommerce, PrestaShop, Wix, Squarespace, and custom platforms to Shopify. We migrate all products, customer data, order history, and implement 301 redirects to preserve your SEO rankings." },
    { question: "What Shopify apps do you recommend and integrate?", answer: "We integrate all major Shopify apps based on your needs: Klaviyo/Omnisend (email marketing), Yotpo/Stamped (reviews), ReCharge (subscriptions), Gorgias (customer support), ShipBob/Easyship (shipping), Loox (photo reviews), Judge.me, and custom app development." },
    { question: "Do you optimize Shopify stores for SEO?", answer: "Yes, Shopify SEO is built into our development process. We optimize URL structures, add structured data/schema markup, optimize page titles and meta descriptions, implement canonical tags, compress images, and ensure Core Web Vitals scores above 90." },
    { question: "What is headless Shopify and do you offer it?", answer: "Headless Shopify separates the Shopify backend (product data, checkout) from the frontend presentation layer, allowing you to use Next.js or other frameworks for a custom, ultra-fast frontend. We build headless Shopify using Shopify Hydrogen and Remix." },
    { question: "How do you ensure Shopify store security?", answer: "We follow Shopify security best practices: SSL certificate verification, secure payment gateway configuration, app permission auditing, regular backups, fraud protection setup, and two-factor authentication enforcement for admin accounts." },
    { question: "Can you optimize my slow Shopify store?", answer: "Yes, Shopify speed optimization is one of our specialties. We audit your theme code, remove unused JavaScript/CSS, optimize images with lazy loading and WebP format, reduce app bloat, and implement caching strategies to achieve 90+ PageSpeed scores." },
    { question: "Do you provide post-launch Shopify support?", answer: "Yes, all Shopify projects include 30 days of free post-launch support for bug fixes and minor adjustments. We also offer ongoing maintenance retainers for app updates, security patches, performance monitoring, and new feature development." },
    { question: "How much does Shopify development cost?", answer: "Shopify store setup starts from ₹20,000. Custom theme development starts from ₹50,000. Full Shopify Plus implementations are priced from ₹1,50,000+. Pricing depends on design complexity, number of integrations, and custom functionality required." },
    { question: "Can you build Shopify stores for international markets?", answer: "Yes, we build Shopify stores with multi-currency support, multi-language content using Shopify Translate & Adapt, geo-location-based redirects, and Shopify Markets setup for selling in multiple countries with local pricing and checkout." },
    { question: "Do you build custom Shopify apps?", answer: "Yes, we develop custom Shopify apps (both public and private) using Shopify's App Bridge, Polaris design system, and REST/GraphQL Admin API. Custom apps are ideal for unique functionality that standard Shopify apps don't cover." },
    { question: "What makes TechGeekStudio different for Shopify development?", answer: "We combine Shopify technical expertise with digital marketing knowledge — meaning your store isn't just beautifully designed but also SEO-optimized, conversion-focused, and set up for paid advertising success from day one." },
    { question: "Do you offer A/B testing and CRO for Shopify?", answer: "Yes, we implement Shopify CRO through A/B testing (Google Optimize, Convert.com), heatmap analysis, funnel tracking, and systematic testing of product pages, checkout flow, cart recovery, and upsell/cross-sell strategies." },
  ],

  "services/app-development": [
    { question: "What mobile app development services do you offer?", answer: "We offer iOS app development (Swift/SwiftUI), Android app development (Kotlin), React Native cross-platform development, Flutter development, MVP/prototype development, app UI/UX design, backend API development, and App Store Optimization (ASO)." },
    { question: "Should I build a native app or a cross-platform app?", answer: "It depends on your priorities. Native apps (Swift for iOS, Kotlin for Android) offer the best performance and access to platform-specific features. React Native and Flutter offer 70–80% code reuse, faster development, and lower cost — ideal for most startups and SMBs. We'll recommend the right approach after understanding your specific requirements." },
    { question: "How long does it take to build a mobile app?", answer: "An MVP with core features typically takes 6–12 weeks. A full-featured app takes 3–6 months. Timeline depends on feature complexity, number of integrations, and whether UI/UX design is included. We provide a detailed project timeline after the discovery phase." },
    { question: "How much does mobile app development cost?", answer: "App development costs vary significantly based on complexity. An MVP starts from ₹2,50,000. A standard feature-rich app ranges from ₹5,00,000–₹20,00,000. Enterprise or complex apps start from ₹20,00,000+. We provide detailed quotes after scoping your requirements." },
    { question: "Do you handle App Store and Google Play submissions?", answer: "Yes, we handle the complete app submission process including App Store Connect setup, Google Play Console setup, app screenshot creation, listing copy optimization, review guidelines compliance review, and binary submission. We also handle any rejection responses." },
    { question: "What backend technologies do you use?", answer: "We build backends using Node.js, Laravel (PHP), Django (Python), or Ruby on Rails depending on the project needs. We use REST APIs or GraphQL, PostgreSQL or MySQL databases, AWS/Google Cloud infrastructure, and tools like Firebase for real-time features." },
    { question: "Do you offer maintenance and updates after launch?", answer: "Yes, all app projects include 60 days of free post-launch support. We also offer ongoing maintenance retainers covering OS compatibility updates, security patches, performance monitoring, bug fixes, and new feature development." },
    { question: "Can you build apps with offline functionality?", answer: "Yes, we build apps with offline-first architecture using local databases (SQLite, Realm, Core Data) and background sync strategies. This is important for apps used in low-connectivity environments like field service, logistics, or emerging markets." },
    { question: "How do you ensure app security?", answer: "Security best practices include: encrypted local storage, SSL certificate pinning, secure API authentication (OAuth2, JWT), input validation, code obfuscation, and compliance with GDPR/PDPA data handling requirements." },
    { question: "Do you build apps with AI/ML features?", answer: "Yes, we integrate AI/ML capabilities including image recognition (TensorFlow Lite, Core ML), natural language processing, personalization engines, recommendation systems, and on-device AI features using Apple's Core ML and Google's ML Kit." },
    { question: "How do you manage the app development project?", answer: "We use Agile methodology with 2-week sprints. You get a dedicated project manager, weekly video calls, a shared project tracker (Jira/Linear), daily standups for active sprints, and a staging app build for testing after every sprint." },
    { question: "Can you redesign and rebuild my existing app?", answer: "Yes, app rebuilds are common. We start with a UX audit of your existing app, identify pain points and technical debt, then plan a rebuild — sometimes incrementally feature-by-feature, or as a complete fresh build — depending on the scope." },
    { question: "Do you integrate third-party APIs and SDKs?", answer: "Yes, we integrate payment gateways (Razorpay, Stripe, PayPal), authentication (Firebase Auth, Auth0), analytics (Mixpanel, Amplitude), push notifications (FCM, APNs), maps (Google Maps, Mapbox), and virtually any third-party service with an SDK or API." },
    { question: "How do you test the app before launch?", answer: "Our QA process includes: functional testing on 20+ real device/OS combinations, performance testing, security testing, regression testing, accessibility testing, and beta testing with TestFlight (iOS) and Google Play Beta track (Android)." },
    { question: "What is App Store Optimization (ASO) and do you provide it?", answer: "ASO improves your app's visibility in App Store and Google Play search results. We optimize app titles, subtitles, keywords, descriptions, and screenshots — and analyze competitor ASO strategies to maximize your organic installs." },
  ],

  "services/crm": [
    { question: "What CRM development services does TechGeekStudio offer?", answer: "We offer custom CRM development, CRM integration and migration, Salesforce customization, HubSpot setup and automation, Zoho CRM customization, sales pipeline automation, reporting dashboards, and lead scoring/segmentation systems." },
    { question: "Should I build a custom CRM or use an existing platform?", answer: "It depends on your complexity and budget. For most SMBs, HubSpot or Zoho CRM (customized) is faster and more cost-effective. For unique workflows, high-volume operations, or tight integration requirements, a custom CRM delivers better ROI long-term. We'll help you decide after understanding your sales process." },
    { question: "How long does CRM development take?", answer: "A HubSpot or Zoho CRM setup and customization takes 2–4 weeks. A full custom CRM development takes 8–16 weeks depending on complexity. Salesforce customizations vary from 2 weeks to several months depending on scope." },
    { question: "Can you migrate data from our existing CRM?", answer: "Yes, we migrate data from any CRM — Salesforce, HubSpot, Zoho, Pipedrive, SugarCRM, or spreadsheets — to your new system. We validate all data before migration, run parallel systems briefly during transition, and ensure zero data loss." },
    { question: "What CRM integrations do you build?", answer: "We integrate CRMs with email platforms (Mailchimp, SendGrid), marketing automation (ActiveCampaign), telephony (Twilio), WhatsApp, websites, e-commerce platforms (Shopify, WooCommerce), accounting software (Tally, QuickBooks), and ERP systems." },
    { question: "How does lead scoring work?", answer: "Lead scoring assigns numerical values to leads based on behavior (email opens, page visits, form fills), demographics (company size, role, industry), and engagement patterns. High-scoring leads are automatically prioritized for sales follow-up, reducing time wasted on unqualified prospects." },
    { question: "Can the CRM automate follow-up emails and tasks?", answer: "Yes, automated workflows are a core CRM feature. We set up automated follow-up email sequences triggered by deal stage changes, time delays, or lead behavior. Automatic task creation ensures your sales team always knows the next action for every deal." },
    { question: "Do you provide CRM training for our team?", answer: "Yes, all CRM projects include comprehensive team training — live training sessions, video walkthroughs, and written documentation. We ensure your team can independently manage the CRM, create reports, and make minor customizations after handover." },
    { question: "What is Salesforce and do you do Salesforce development?", answer: "Salesforce is the world's leading enterprise CRM platform. We provide Salesforce customization including custom objects and fields, Lightning component development, Apex code customization, Flow/Process Builder automation, and integration with other enterprise systems." },
    { question: "How do CRM dashboards and reports work?", answer: "CRM dashboards give real-time visibility into sales pipeline value, deal stage distribution, team performance, conversion rates, and revenue forecasts. We build custom dashboards for sales managers, team leads, and executives — each showing the metrics relevant to their role." },
    { question: "Can we access the CRM on mobile?", answer: "Yes, modern CRMs have excellent mobile apps. HubSpot and Zoho have full-featured iOS and Android apps. For custom CRMs, we build responsive web-based interfaces optimized for mobile, and can develop dedicated native apps for heavy mobile users." },
    { question: "How much does CRM development cost?", answer: "CRM costs vary significantly. HubSpot setup and customization starts from ₹30,000. Zoho CRM implementation starts from ₹25,000. Custom CRM development starts from ₹2,00,000+. Salesforce implementations depend heavily on scope. We provide a detailed quote after a discovery call." },
    { question: "What is the difference between CRM and ERP?", answer: "CRM (Customer Relationship Management) focuses on managing customer interactions, sales pipelines, and marketing activities. ERP (Enterprise Resource Planning) manages internal business processes like inventory, finance, and HR. Many businesses use both, integrated together for a complete view of the business." },
    { question: "Can CRM help with WhatsApp marketing?", answer: "Yes, modern CRMs integrate with WhatsApp Business API. We set up WhatsApp-based lead capture, automated WhatsApp follow-up sequences, click-to-WhatsApp ad integration with your CRM, and WhatsApp message tracking within the CRM contact timeline." },
    { question: "Do you offer ongoing CRM maintenance and support?", answer: "Yes, we offer CRM maintenance retainers covering monthly data audits, workflow optimization, user addition/removal, report updates, integration troubleshooting, and minor customization requests. Support is available via email, WhatsApp, and video calls." },
  ],

  "services/cms-development": [
    { question: "What CMS development services does TechGeekStudio offer?", answer: "We offer WordPress theme and plugin development, headless CMS implementation (Sanity, Contentful, Strapi), custom CMS development on Laravel/Django, CMS migration services, multisite CMS setups, multilingual CMS, and ongoing CMS maintenance." },
    { question: "What is a headless CMS and should I use one?", answer: "A headless CMS stores and manages content separately from how it's displayed — the backend (content) is 'decoupled' from the frontend (presentation). It's ideal if you publish content across multiple channels (web, mobile app, digital signage), need ultra-fast page load speeds, or want full frontend flexibility with Next.js/Astro." },
    { question: "Which CMS do you recommend for most websites?", answer: "For most marketing websites and blogs, we recommend WordPress (most flexible, largest plugin ecosystem) or Sanity (headless, excellent developer experience, real-time collaboration). For e-commerce, Shopify or WooCommerce. For enterprise, Contentful or custom CMS. We recommend based on your specific content workflow." },
    { question: "How long does WordPress development take?", answer: "A WordPress site with a customized theme takes 2–4 weeks. A fully custom WordPress theme built from scratch takes 4–8 weeks. Complex WordPress platforms with custom plugins or WooCommerce integration take 8–16 weeks. We provide detailed timelines after scoping." },
    { question: "Can you build a custom WordPress theme?", answer: "Yes, we build 100% custom WordPress themes from Figma designs — no page builders, no bloated frameworks. Custom themes are faster, more secure, and exactly aligned with your design. We follow WordPress Coding Standards and best practices for maintainability." },
    { question: "Do you develop custom WordPress plugins?", answer: "Yes, we develop custom WordPress plugins for any functionality that existing plugins don't cover — custom post types, meta boxes, REST API extensions, Gutenberg blocks, admin panels, and third-party service integrations." },
    { question: "What is Sanity CMS and why should I use it?", answer: "Sanity is a headless CMS with a real-time, collaborative editing interface. It's highly customizable with a JavaScript-based schema, GROQ query language, and excellent developer experience. It's ideal for complex content models, developer-driven projects, and teams that need real-time content collaboration." },
    { question: "Can you migrate my existing website content to a new CMS?", answer: "Yes, we handle CMS migrations from any platform (Drupal, Joomla, Squarespace, Wix, old WordPress) to your new CMS. We migrate all content, media files, and implement proper 301 redirects to preserve your existing Google rankings." },
    { question: "How do you handle CMS security?", answer: "CMS security measures include: regular core and plugin updates, strong password policies and 2FA enforcement, web application firewall (WAF) setup, malware scanning, daily backups with off-site storage, and security headers configuration." },
    { question: "Can multiple team members edit content simultaneously?", answer: "Yes, modern headless CMSs like Sanity and Contentful support real-time collaborative editing with conflict resolution. WordPress supports multiple editors with role-based permissions (Admin, Editor, Author, Contributor) and editorial workflow plugins." },
    { question: "Do you build multilingual CMS websites?", answer: "Yes, we build multilingual websites with language switchers, localized URLs, and translated content management in both WordPress (using WPML or Polylang) and headless CMSs (Sanity Internationalization, Contentful locales)." },
    { question: "How much does CMS development cost?", answer: "WordPress site development starts from ₹30,000 for a basic site. Custom WordPress theme development starts from ₹80,000. Headless CMS implementation starts from ₹1,50,000. Custom CMS development starts from ₹3,00,000+. Prices depend on complexity and integrations." },
    { question: "Do you provide training for non-technical content editors?", answer: "Yes, training is included in all CMS projects. We create custom video tutorials, written guides, and conduct live training sessions with your content team. We also customize the CMS editor interface to be as simple as possible for non-technical users." },
    { question: "What is the difference between a CMS and a website builder?", answer: "A website builder (Wix, Squarespace) is a closed platform with design limitations — you're locked into their infrastructure. A CMS gives you full control over your content, design, and hosting. CMSs like WordPress are far more flexible, scalable, and SEO-friendly than website builders." },
    { question: "Do you offer ongoing CMS maintenance?", answer: "Yes, we offer CMS maintenance retainers covering core and plugin updates, security scans, backup monitoring, uptime alerts, performance optimization, and a monthly allocation of hours for content updates or minor changes. This ensures your site stays secure, fast, and up-to-date." },
  ],

  "services/ui-ux": [
    { question: "What UI/UX design services does TechGeekStudio provide?", answer: "We offer UX research and discovery, information architecture, wireframing and prototyping, visual UI design, design systems and component libraries, usability testing, mobile app UI/UX design, and conversion rate optimization (CRO) through UX improvements." },
    { question: "What is the difference between UI and UX design?", answer: "UX (User Experience) design focuses on the overall feel of the product — how it works, how users navigate it, how intuitive it is. UI (User Interface) design focuses on the visual appearance — colors, typography, icons, spacing. Great products need both — UX ensures it works well, UI ensures it looks great." },
    { question: "What design tools do you use?", answer: "Our primary design tool is Figma for all UI/UX work — wireframes, prototypes, component libraries, and design specs. We use Maze and Lookback for remote usability testing, Hotjar for behavior analytics, UserTesting.com for participant recruitment, and Miro for collaborative workshops." },
    { question: "How long does a UI/UX design project take?", answer: "Timeline depends on scope. A landing page UI takes 1–3 days. A website redesign takes 2–4 weeks. A mobile app full UI/UX with research and prototyping takes 4–8 weeks. Enterprise product design can take 3–6 months. We provide detailed timelines after the discovery phase." },
    { question: "What is usability testing and why is it important?", answer: "Usability testing means watching real users attempt to complete tasks on your product. It reveals where users get confused, frustrated, or abandon — problems that internal teams are too close to see. We conduct both moderated (facilitated sessions) and unmoderated (recorded task-based) tests." },
    { question: "What is a design system and do I need one?", answer: "A design system is a collection of reusable components, patterns, and guidelines that ensure consistent design across all your product's touchpoints. If you have a product with multiple features, or a team of developers building new screens regularly, a design system saves enormous time and prevents visual inconsistency." },
    { question: "Do you deliver Figma files with developer handoff specs?", answer: "Yes, all designs are delivered as organized Figma files with developer-ready specs — exact spacing values, color tokens, typography styles, and auto-layout components. We also provide Figma Dev Mode access and a design-to-development handoff document." },
    { question: "Can you redesign my existing website or app UX?", answer: "Yes, UX redesigns are a core part of our work. We start with a UX audit — analyzing user flows, heatmaps, session recordings, and conversion funnels — to identify the highest-impact problems. Then we redesign based on data, not assumptions." },
    { question: "How do you measure the success of a UI/UX project?", answer: "We define success metrics upfront: task completion rate, time-on-task, error rate, and satisfaction score from usability tests. Post-launch, we measure conversion rate improvement, bounce rate reduction, session depth increase, and business metrics like sign-up or purchase completion rates." },
    { question: "Do you conduct user research as part of the design process?", answer: "Yes, research is non-negotiable in our process. We conduct user interviews, surveys, card sorting, tree testing, and competitive analysis before designing a single screen. Good design is grounded in user understanding, not designer preference." },
    { question: "How much does UI/UX design cost?", answer: "UI/UX design starts from ₹15,000 for a single landing page. A website redesign starts from ₹50,000. A mobile app full UI/UX design starts from ₹1,00,000. Design systems and enterprise UX projects are priced based on scope. Contact us for a detailed quote." },
    { question: "Do you provide UI/UX for SaaS products?", answer: "Yes, SaaS product design is one of our specialties. We design for complex workflows, data-heavy dashboards, onboarding flows, and subscription billing UX. We understand the unique challenge of balancing feature richness with usability in SaaS products." },
    { question: "Can you work alongside our development team?", answer: "Absolutely. We often embed as a design partner within existing development teams — joining sprint planning, delivering designs within the development sprint cycle, and iterating based on technical constraints and user feedback." },
    { question: "What is conversion rate optimization (CRO) and how does UX help?", answer: "CRO is the systematic improvement of website or app conversion rates — more visitors completing desired actions (purchases, sign-ups, calls). UX improvements directly impact CRO by reducing friction, improving clarity, and building trust. Our UX-driven CRO typically delivers 50–180% conversion rate improvements." },
    { question: "Do you conduct accessibility audits?", answer: "Yes, we audit designs against WCAG 2.1 AA accessibility standards — checking color contrast ratios, keyboard navigation, screen reader compatibility, focus states, alt text, and form labels. Accessible design is good design and expands your potential audience significantly." },
  ],

  "services/ai-agents": [
    { question: "What is an AI agent and how is it different from a chatbot?", answer: "A chatbot follows scripted rules and answers questions. An AI agent can reason, use tools, take actions across your systems, and complete multi-step tasks on its own — for example qualifying a lead, updating your CRM, and booking a meeting. Agents do work; chatbots mostly talk." },
    { question: "What can a custom AI agent actually do for my business?", answer: "AI agents can qualify and route leads, answer support tickets, generate reports, monitor systems, orchestrate workflows across your tools, and act as copilots inside your existing software. They handle high-volume, repetitive, judgement-light work 24/7, freeing your team for higher-value tasks." },
    { question: "Which AI models and technologies do you build with?", answer: "We build on leading models such as Claude (Anthropic) and GPT-4, combined with frameworks like LangChain and LlamaIndex, vector databases for retrieval, and secure integrations to your systems. We choose the right model and architecture for accuracy, cost, and reliability rather than a one-size-fits-all approach." },
    { question: "How do you keep AI agents accurate and safe?", answer: "We ground agents in your own data using retrieval, constrain what tools and actions they can take, add human-in-the-loop checkpoints for sensitive steps, and test extensively before launch. The goal is an agent that is genuinely useful while staying within clear, safe boundaries." },
    { question: "How long does it take to build and deploy an AI agent?", answer: "A focused single-purpose agent can be live in a few weeks; more complex multi-agent or deeply integrated systems take longer. We typically start with a well-scoped first use case, prove the value, and then expand — so you see results quickly rather than waiting on a long build." },
    { question: "What is the ROI of an AI agent?", answer: "A single agent can take on work equivalent to several team members at a fraction of the cost, operating around the clock without fatigue. Most clients see payback within a couple of months once an agent is handling real volume, with the return compounding as you expand its scope." },
  ],

  "services/ai-automation": [
    { question: "What is business automation and what can it automate?", answer: "Business automation uses software and AI to handle repetitive, rules-based work without manual effort — lead capture and routing, follow-up sequences, data entry and syncing, invoicing, reporting, inventory updates, and cross-system workflows. If a task is repetitive and rules-based, it can usually be automated." },
    { question: "How is AI automation different from traditional automation?", answer: "Traditional automation follows fixed rules and breaks on anything unexpected. AI automation adds reasoning and language understanding, so it can handle unstructured inputs, make judgement calls, and adapt — automating work that rigid rule-based tools never could, like classifying messages or summarising documents." },
    { question: "What tools and systems can you connect?", answer: "We connect the tools you already use — CRMs, ERPs, e-commerce platforms, WhatsApp and email, Slack, payment gateways, analytics, HR and inventory systems, and cloud storage — using their APIs. Where a standard connector does not exist, we build a custom integration." },
    { question: "How much time and cost can automation save?", answer: "It varies by process, but automating a high-volume workflow commonly removes dozens of hours of manual work per week and reduces errors that cost time and money to fix. We start by identifying your highest-leverage processes so the first automations pay for themselves quickly." },
    { question: "Will automation replace my team's jobs?", answer: "Automation is best aimed at the repetitive, low-value tasks that frustrate your team and slow them down — not at replacing people. It frees your team to focus on work that needs human judgement, creativity, and relationships, which usually improves both output and job satisfaction." },
    { question: "How do you start an automation project?", answer: "We begin by mapping your current processes to find the highest-impact opportunities, then design and build automations for those first, test them thoroughly, and roll them out with your team. Starting with a clear, valuable use case proves the approach before we scale automation across your operation." },
  ],

  "services/ai-marketing": [
    { question: "What is AI marketing?", answer: "AI marketing uses artificial intelligence to make marketing faster, smarter, and more personalized — powering audience targeting, content research and creation, predictive analytics, campaign optimization, and automation. It augments human strategists rather than replacing them, handling analysis and execution at a scale and speed people cannot match." },
    { question: "How can AI improve my marketing results?", answer: "AI improves results by finding patterns in your data humans miss, predicting which leads and audiences are most valuable, optimizing campaigns in real time, personalizing messaging at scale, and accelerating content production. The outcome is typically lower acquisition costs and higher conversion from the same budget." },
    { question: "Does AI marketing replace human marketers?", answer: "No. AI handles research, analysis, and repetitive execution; humans provide strategy, creativity, brand judgement, and oversight. Our approach pairs AI-assisted workflows with senior human strategists, because the best results come from combining the speed of AI with the judgement of experienced marketers." },
    { question: "What AI marketing services do you offer?", answer: "We offer AI-assisted SEO and content, predictive lead scoring and audience targeting, campaign optimization, marketing automation and personalized nurture, AI-generated creative and copy testing, and analytics that turn data into clear recommendations — all reviewed by human specialists before anything goes live." },
    { question: "Is AI-generated content good for SEO?", answer: "AI-assisted content is excellent for SEO when it is researched, edited, and humanized properly. Mass-produced, unedited AI content hurts more than it helps. Our process uses AI to accelerate research and drafting, then human experts add expertise, voice, and accuracy so the content satisfies both readers and Google." },
    { question: "How do you measure AI marketing performance?", answer: "We track the metrics tied to your business — qualified leads, conversion rate, cost per acquisition, ROAS, and revenue — through full-funnel analytics. AI helps surface insights and optimization opportunities, and you get transparent reporting that connects every activity back to results." },
  ],
};
