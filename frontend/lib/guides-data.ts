/**
 * Content hub — educational pillar guides at /guides/[slug].
 *
 * These are deliberately TOP-OF-FUNNEL / informational (how-to, what-is) so they
 * target different keywords and intent than the commercial /services pages — no
 * cannibalisation. Each guide links *down* to the relevant service + free-tool
 * pages, capturing early-stage searchers and passing internal link equity.
 */

export interface GuideSection {
  id: string;
  heading: string;
  body: string[];     // paragraphs
  list?: string[];    // optional bullet list rendered after the paragraphs
}

export interface Guide {
  slug: string;
  title: string;
  category: "SEO" | "PPC" | "Content" | "Conversion" | "AI" | "Hiring";
  excerpt: string;
  readingTime: number; // minutes
  updated: string;     // ISO date
  intro: string;
  sections: GuideSection[];
  faqs: { question: string; answer: string }[];
  related: { label: string; href: string }[]; // service / tool pages
  relatedGuides: string[]; // slugs
}

export const GUIDES: Guide[] = [
  {
    slug: "how-to-do-keyword-research",
    title: "How to Do Keyword Research: A Step-by-Step Guide",
    category: "SEO",
    excerpt: "A practical, no-jargon process for finding the search terms your customers actually use — and prioritising the ones worth targeting.",
    readingTime: 8,
    updated: "2026-06-20",
    intro:
      "Keyword research is the foundation of every successful SEO and content programme. Get it right and you create pages people are actively searching for; get it wrong and you pour effort into content nobody reads. This guide walks through a repeatable process you can run yourself — no expensive tools required to start.",
    sections: [
      {
        id: "what-is-keyword-research",
        heading: "What keyword research actually is",
        body: [
          "Keyword research is the process of discovering the words and phrases people type into search engines, then deciding which of them your business can realistically rank for and benefit from. It is equal parts discovery (finding terms) and prioritisation (choosing the right ones).",
          "The goal isn't to find the highest-volume keyword — it's to find the terms with genuine commercial or strategic value that you have a real chance of ranking for.",
        ],
      },
      {
        id: "seed-keywords",
        heading: "Step 1 — Start with seed keywords",
        body: [
          "Seed keywords are the obvious, broad terms that describe what you do. If you run a bakery, your seeds are things like \"sourdough bread\", \"birthday cakes\", and \"bakery near me\". List 5–10 of them — they're the launch point, not the destination.",
          "Think like your customer, not like an insider. Customers rarely search using your internal product names; they search using the problem they have.",
        ],
      },
      {
        id: "expand",
        heading: "Step 2 — Expand into the long tail",
        body: [
          "Each seed branches into dozens of longer, more specific phrases — the \"long tail\". These have lower volume individually but are far easier to rank for and usually convert better because the intent is clearer.",
          "Free ways to expand your list:",
        ],
        list: [
          "Google autocomplete — start typing a seed and note the suggestions.",
          "\"People also ask\" and \"Related searches\" on the results page.",
          "Answer-style tools and forums (Reddit, Quora) for the exact questions people ask.",
          "Your own site search and sales-call notes — real customer language.",
        ],
      },
      {
        id: "intent",
        heading: "Step 3 — Sort by search intent",
        body: [
          "Every query has an intent. Group your keywords into four buckets so you build the right kind of page for each:",
        ],
        list: [
          "Informational — \"how to proof dough\" → a guide or blog post.",
          "Commercial — \"best bakery in Mumbai\" → a comparison or service page.",
          "Transactional — \"order birthday cake online\" → a product or checkout page.",
          "Navigational — \"[brand] menu\" → your existing pages.",
        ],
      },
      {
        id: "prioritise",
        heading: "Step 4 — Prioritise by opportunity",
        body: [
          "For each keyword, weigh three things: search volume (how many people search it), difficulty (how strong the competition is), and value (how likely it is to lead to revenue). A medium-volume, low-difficulty, high-value term beats a high-volume term you'll never rank for.",
          "A simple rule for a newer site: chase specific long-tail terms first to build momentum and authority, then move up to the more competitive head terms as your site strengthens.",
        ],
      },
    ],
    faqs: [
      { question: "Do I need paid tools to do keyword research?", answer: "No. You can build a strong initial list using Google autocomplete, \"People also ask\", related searches, and customer language from sales calls and reviews. Paid tools (Ahrefs, Semrush) add volume and difficulty data that speed things up, but they're not required to start." },
      { question: "How many keywords should one page target?", answer: "One primary keyword and a handful of closely related variations. Don't try to rank a single page for many unrelated terms — build separate pages for separate intents instead." },
      { question: "How often should I redo keyword research?", answer: "Revisit it every quarter, and whenever you launch a new product or notice search trends shifting. SEO is a moving target, so your keyword map should evolve with it." },
    ],
    related: [
      { label: "SEO Services", href: "/services/seo" },
      { label: "Free Website Audit Tool", href: "/free-website-audit" },
      { label: "Free SEO Checklist", href: "/free-seo-checklist/" },
    ],
    relatedGuides: ["content-marketing-strategy", "improve-website-conversion-rate"],
  },
  {
    slug: "google-ads-for-beginners",
    title: "Google Ads for Beginners: A Complete Guide",
    category: "PPC",
    excerpt: "Everything a first-time advertiser needs to launch a profitable Google Ads campaign — structure, budgets, targeting and the mistakes to avoid.",
    readingTime: 9,
    updated: "2026-06-20",
    intro:
      "Google Ads can put your business in front of ready-to-buy customers within hours — but it can also quietly waste your budget if it's set up wrong. This beginner's guide covers the essentials: how the auction works, how to structure an account, how much to spend, and the rookie mistakes that drain budgets.",
    sections: [
      {
        id: "how-it-works",
        heading: "How Google Ads actually works",
        body: [
          "Google Ads is an auction. When someone searches, Google runs an instant auction among advertisers bidding on that term. But it isn't just the highest bid that wins — Google multiplies your bid by your \"Quality Score\" (how relevant and useful your ad and landing page are). Better relevance means you can win higher positions for lower cost.",
          "You only pay when someone clicks (pay-per-click), so the whole game is getting the right people to click and then convert.",
        ],
      },
      {
        id: "account-structure",
        heading: "Get the account structure right",
        body: [
          "A clean structure is the single biggest lever for performance. Group tightly related keywords into small ad groups, each with ads and a landing page that match that exact theme. Tight themes lift Quality Score and conversion rate.",
          "A simple, effective structure:",
        ],
        list: [
          "Campaign — by goal or budget (e.g. \"Search — Lead Gen\").",
          "Ad group — by tight keyword theme (e.g. \"emergency plumber\").",
          "Keywords — a handful of closely-related terms per ad group.",
          "Ads + landing page — that speak to that exact theme.",
        ],
      },
      {
        id: "budget",
        heading: "How much should you spend?",
        body: [
          "Start with a budget you can sustain for at least 4–6 weeks — the algorithm needs conversion data to optimise. As a rough floor, a focused local lead-gen campaign often needs around ₹30,000/month to gather enough data to optimise meaningfully.",
          "Work backwards from economics: if a customer is worth ₹10,000 and 1 in 5 leads closes, you can afford up to ₹2,000 per lead and still profit. That target cost-per-lead drives your bids — not a guess.",
        ],
      },
      {
        id: "tracking",
        heading: "Set up conversion tracking first",
        body: [
          "Never run ads without conversion tracking. If you can't see which clicks turn into leads or sales, you're optimising blind and Google can't optimise for you either. Set up conversion tracking (and link Google Analytics) before you spend a rupee.",
        ],
      },
      {
        id: "mistakes",
        heading: "Common beginner mistakes",
        body: ["Avoid the errors that quietly burn budget:"],
        list: [
          "No negative keywords — you pay for irrelevant searches.",
          "Broad match without close monitoring — too wide, too soon.",
          "Sending all clicks to the homepage instead of a matching landing page.",
          "Judging too early — give campaigns weeks, not days, to learn.",
          "Optimising for clicks (CTR) instead of conversions and ROAS.",
        ],
      },
    ],
    faqs: [
      { question: "How quickly will I see results from Google Ads?", answer: "Traffic and clicks start within hours of going live. Meaningful optimisation, though, takes a few weeks while the campaign gathers conversion data — so plan for a 4–6 week learning window before judging performance." },
      { question: "What's a good budget to start with?", answer: "Enough to gather data without overspending. For a focused local lead-gen campaign, roughly ₹30,000/month is a common starting point. Anchor it to your target cost per lead rather than a round number." },
      { question: "Google Ads vs SEO — which should I do?", answer: "They complement each other. Ads deliver fast, controllable traffic today; SEO compounds into cheaper, durable traffic over months. Most businesses run ads for immediate leads while building SEO for the long term." },
    ],
    related: [
      { label: "PPC & Google Ads Management", href: "/services/ppc" },
      { label: "Free PPC Budget Calculator", href: "/free-ppc-budget-template/" },
      { label: "Free Website Audit Tool", href: "/free-website-audit" },
    ],
    relatedGuides: ["how-to-do-keyword-research", "improve-website-conversion-rate"],
  },
  {
    slug: "content-marketing-strategy",
    title: "How to Build a Content Marketing Strategy",
    category: "Content",
    excerpt: "A clear framework for turning content from random blogging into a system that attracts, educates and converts the right customers.",
    readingTime: 7,
    updated: "2026-06-20",
    intro:
      "Most businesses publish content with no strategy — and wonder why it doesn't drive results. A real content strategy connects what you publish to who you want to reach and what you want them to do. Here's a practical framework you can apply this week.",
    sections: [
      {
        id: "audience",
        heading: "Start with the audience and their questions",
        body: [
          "Effective content answers real questions your ideal customers are asking. Before writing anything, map the questions buyers have at each stage — from \"is this even a problem worth solving?\" to \"which provider should I pick?\".",
          "Talk to sales and support, read reviews, and watch search suggestions. The exact phrasing customers use is your content brief.",
        ],
      },
      {
        id: "funnel",
        heading: "Map content to the buyer journey",
        body: [
          "Different content does different jobs. A healthy mix covers all three stages so you nurture people from stranger to customer:",
        ],
        list: [
          "Top of funnel — educational guides and how-tos that build awareness and trust.",
          "Middle — comparisons, case studies and frameworks that help evaluation.",
          "Bottom — service pages, pricing and demos that drive the decision.",
        ],
      },
      {
        id: "pillars",
        heading: "Organise around topic clusters",
        body: [
          "Instead of one-off posts, build clusters: a comprehensive \"pillar\" page on a core topic, surrounded by focused articles that each cover a sub-topic and link back to the pillar. This structure signals topical authority to search engines and keeps readers moving through your site.",
          "This very page is part of a cluster — notice how it links to related guides and to the services that deliver on the topic.",
        ],
      },
      {
        id: "consistency",
        heading: "Win with consistency, not volume",
        body: [
          "One genuinely useful, well-optimised article a week beats five thin ones. Consistency compounds: each quality piece keeps attracting traffic and links long after it's published. Build a realistic cadence you can sustain and protect the quality bar.",
        ],
      },
      {
        id: "distribute",
        heading: "Distribute and repurpose",
        body: [
          "Publishing is half the job. Repurpose every piece across email, social and search so one effort works many times — turn a guide into a newsletter, a carousel, and a short video. The best content programmes get more mileage from less content.",
        ],
      },
    ],
    faqs: [
      { question: "How long until content marketing shows results?", answer: "Content compounds over 3–6 months as pages gain authority and rankings. It's a long-term channel — but unlike ads, the traffic keeps coming without ongoing spend once a piece ranks." },
      { question: "How often should I publish?", answer: "Prioritise consistency and quality over volume. One strong, well-researched piece per week, sustained, outperforms sporadic bursts of thin content." },
      { question: "Should I use AI to write content?", answer: "AI is a useful drafting and research aid, but mass-produced AI content without human expertise and editing tends to be generic and underperforms. Use it to accelerate, not to replace, genuine insight." },
    ],
    related: [
      { label: "Content Marketing Services", href: "/services/content-marketing" },
      { label: "SEO Services", href: "/services/seo" },
      { label: "Free SEO Checklist", href: "/free-seo-checklist/" },
    ],
    relatedGuides: ["how-to-do-keyword-research", "improve-website-conversion-rate"],
  },
  {
    slug: "improve-website-conversion-rate",
    title: "How to Improve Your Website's Conversion Rate",
    category: "Conversion",
    excerpt: "Traffic is only half the battle. These practical conversion-rate optimisation principles turn more of your existing visitors into leads and customers.",
    readingTime: 7,
    updated: "2026-06-20",
    intro:
      "Doubling your conversion rate has the same effect as doubling your traffic — at a fraction of the cost. Yet most businesses obsess over getting more visitors while ignoring how many of them actually act. This guide covers the highest-impact ways to convert more of the traffic you already have.",
    sections: [
      {
        id: "what-is-cro",
        heading: "What conversion rate optimisation means",
        body: [
          "Conversion rate is the percentage of visitors who take the action you want — buy, enquire, sign up. CRO is the systematic process of increasing that percentage by removing friction and strengthening motivation.",
          "Because it works on traffic you've already paid for or earned, CRO is one of the highest-ROI activities in marketing.",
        ],
      },
      {
        id: "clarity",
        heading: "Lead with clarity, not cleverness",
        body: [
          "Within seconds, a visitor should understand what you offer, who it's for, and what to do next. Confused visitors leave. Make your headline state the outcome you deliver, not a clever slogan, and keep one obvious primary action per page.",
        ],
      },
      {
        id: "friction",
        heading: "Remove friction from the path to action",
        body: [
          "Every extra field, step and second of load time costs you conversions. Audit the path to your main action and strip anything non-essential:",
        ],
        list: [
          "Shorten forms — ask only for what you truly need now.",
          "Speed up the page — slow sites bleed conversions, especially on mobile.",
          "Make the call-to-action obvious, specific and repeated.",
          "Remove distractions and competing links near the key action.",
        ],
      },
      {
        id: "trust",
        heading: "Build trust at the decision point",
        body: [
          "People convert when they feel safe. Place proof right where doubt creeps in — near forms and buttons. Testimonials, client logos, results, guarantees and clear contact details all reduce perceived risk and lift conversions.",
        ],
      },
      {
        id: "test",
        heading: "Test, don't guess",
        body: [
          "Opinions about what \"should\" convert are often wrong. Run A/B tests on high-impact elements — headlines, calls-to-action, page layouts — and let real visitor behaviour decide. Small, evidence-based changes compound into big gains over time.",
        ],
      },
    ],
    faqs: [
      { question: "What's a good conversion rate?", answer: "It varies widely by industry and traffic type, but many lead-gen sites land somewhere around 2–5%. Rather than chasing a benchmark, focus on steadily improving your own rate from its current baseline." },
      { question: "What should I optimise first?", answer: "Start where the most traffic and intent meet — usually your homepage, top landing pages, and the forms or checkout. Fixing friction on high-traffic pages delivers the fastest wins." },
      { question: "How do I know if a change actually helped?", answer: "Run an A/B test: show the old and new versions to comparable visitors and compare conversion rates. That's the only reliable way to separate a real improvement from random fluctuation." },
    ],
    related: [
      { label: "Web Design & Development", href: "/services/web-design" },
      { label: "Free Website Audit Tool", href: "/free-website-audit" },
      { label: "UI/UX Design", href: "/services/ui-ux" },
    ],
    relatedGuides: ["google-ads-for-beginners", "content-marketing-strategy"],
  },
  {
    slug: "local-seo-guide",
    title: "Local SEO: A Complete Guide for Small Businesses",
    category: "SEO",
    excerpt: "How to get your business found by nearby customers — Google Business Profile, local rankings, reviews and the signals that actually move the needle.",
    readingTime: 8,
    updated: "2026-06-20",
    intro:
      "When someone searches \"near me\" or for a service in your city, local SEO decides whether your business shows up. For any company that serves a geographic area — a clinic, a shop, an agency — it's often the highest-ROI marketing you can do. This guide covers the essentials.",
    sections: [
      {
        id: "what-is-local-seo",
        heading: "What local SEO is",
        body: [
          "Local SEO is the practice of optimising your online presence to rank for location-based searches — the map pack and local results Google shows for queries with local intent. It overlaps with regular SEO but adds signals specific to place: proximity, your Google Business Profile, reviews and local citations.",
        ],
      },
      {
        id: "gbp",
        heading: "Claim and optimise your Google Business Profile",
        body: [
          "Your Google Business Profile (GBP) is the single most important local asset — it powers the map pack and the panel that appears when people search your name. Claim it, verify it, and fill in every field.",
          "The highest-impact GBP steps:",
        ],
        list: [
          "Accurate name, address and phone (NAP) — exactly consistent everywhere.",
          "The right primary category, plus relevant secondary categories.",
          "Real photos, hours, services and a keyword-aware description.",
          "Regular posts and prompt replies to questions and reviews.",
        ],
      },
      {
        id: "reviews",
        heading: "Make reviews a system",
        body: [
          "Reviews are both a ranking factor and the biggest driver of whether someone chooses you. Don't leave them to chance — build a simple, consistent process to ask every happy customer, and respond to every review (positive and negative) professionally.",
          "Quantity, recency, and your responses all matter. A steady trickle of genuine reviews beats a one-time burst.",
        ],
      },
      {
        id: "citations",
        heading: "Build consistent local citations",
        body: [
          "Citations are mentions of your business NAP on directories and local sites. Search engines use them to confirm your business is real and located where you say. Get listed on the major directories with identical NAP details — inconsistencies (old addresses, different phone formats) actively hurt you.",
        ],
      },
      {
        id: "local-pages",
        heading: "Create location-relevant pages",
        body: [
          "If you serve multiple areas, dedicated, genuinely useful pages for each location help you rank for \"[service] in [city]\" searches. The key word is useful — each page should have real, area-specific content, not the same text with the city name swapped.",
        ],
      },
    ],
    faqs: [
      { question: "How long does local SEO take to work?", answer: "Google Business Profile optimisations can show effects within weeks, while building reviews, citations and local authority compounds over a few months. Local SEO is usually faster to move than national SEO because there's less competition for any given area." },
      { question: "Is Google Business Profile free?", answer: "Yes, creating and managing a Google Business Profile is completely free, and it's the foundation of local SEO. There's no paid tier needed to rank in the map pack." },
      { question: "Do reviews really affect rankings?", answer: "Yes. Review quantity, quality, recency and your responses are local ranking signals — and they heavily influence click-through and conversion, so they pay off twice." },
    ],
    related: [
      { label: "SEO Services", href: "/services/seo" },
      { label: "Locations We Serve", href: "/locations" },
      { label: "Free Website Audit Tool", href: "/free-website-audit" },
    ],
    relatedGuides: ["how-much-does-seo-cost-in-india", "seo-vs-ppc", "how-to-do-keyword-research"],
  },
  {
    slug: "email-marketing-guide",
    title: "Email Marketing: How to Build a List That Converts",
    category: "Content",
    excerpt: "Email remains the highest-ROI channel in marketing. Here's how to build a list of the right people and send emails they actually open and act on.",
    readingTime: 7,
    updated: "2026-06-20",
    intro:
      "Despite every new channel, email consistently delivers some of the best returns in marketing — because you own the audience and reach them directly. This guide covers how to grow a quality list and turn it into a reliable source of repeat business.",
    sections: [
      {
        id: "why-email",
        heading: "Why email still wins",
        body: [
          "Unlike social or search, your email list is an audience you own — no algorithm sits between you and them. That direct line, sent to people who already raised their hand, is why email routinely outperforms other channels on return per rupee.",
        ],
      },
      {
        id: "build-list",
        heading: "Build the list the right way",
        body: [
          "Never buy lists — they tank deliverability and trust. Grow an opt-in list by offering something genuinely valuable in exchange for an email: a useful checklist, calculator, guide or discount.",
          "High-converting list-building tactics:",
        ],
        list: [
          "A clear lead magnet (e.g. a checklist or template) tied to your audience's problem.",
          "Simple signup forms on high-traffic pages — ask for as little as possible.",
          "A welcome email that delivers value immediately and sets expectations.",
        ],
      },
      {
        id: "segment",
        heading: "Segment and personalise",
        body: [
          "Sending everyone the same email wastes your best asset. Group subscribers by what they care about — what they signed up for, what they've bought, how engaged they are — and tailor your sends. Relevant emails get opened; generic blasts get ignored or unsubscribed.",
        ],
      },
      {
        id: "deliverability",
        heading: "Protect your deliverability",
        body: [
          "An email that lands in spam may as well not exist. Keep your list clean, make unsubscribing easy and instant, and re-engage or remove people who stop opening. Good list hygiene keeps you in the inbox and protects your sender reputation.",
        ],
      },
      {
        id: "value",
        heading: "Lead with value, not constant selling",
        body: [
          "The fastest way to kill a list is to only ever sell. Mix genuinely useful content — tips, insights, stories — with your offers. When you've consistently helped, your occasional promotions land far better.",
        ],
      },
    ],
    faqs: [
      { question: "How often should I email my list?", answer: "Consistency matters more than frequency. A reliable weekly or fortnightly email that people look forward to beats sporadic bursts. Watch your open and unsubscribe rates and adjust to what your audience responds to." },
      { question: "What's a good open rate?", answer: "It varies by industry, but many lists see open rates somewhere around 20–35%. Focus on improving your own baseline through better subject lines, segmentation and list hygiene rather than chasing a benchmark." },
      { question: "Do I need an expensive email platform?", answer: "Not to start. The fundamentals — a clean opt-in list, a welcome email, consistent value and easy unsubscribe — matter far more than the tool. Choose a platform that handles deliverability well and grow into its features." },
    ],
    related: [
      { label: "Content Marketing Services", href: "/services/content-marketing" },
      { label: "Free SEO Checklist", href: "/free-seo-checklist/" },
      { label: "Talk to Us", href: "/contact" },
    ],
    relatedGuides: ["ai-automation-for-small-business", "content-marketing-strategy", "high-converting-landing-page"],
  },
  {
    slug: "high-converting-landing-page",
    title: "How to Build a High-Converting Landing Page",
    category: "Conversion",
    excerpt: "A landing page has one job: turn a visitor into a lead or sale. Here's the anatomy of pages that convert — and the mistakes that quietly cost you.",
    readingTime: 6,
    updated: "2026-06-20",
    intro:
      "Whether you're running ads or sending email traffic, where people land decides whether the effort pays off. A focused landing page can multiply your results from the exact same traffic. This guide breaks down what makes one convert.",
    sections: [
      {
        id: "one-goal",
        heading: "One page, one goal",
        body: [
          "The defining feature of a landing page is focus: it exists to drive a single action. Strip away the main navigation and competing links so there's nothing to do but the one thing you want. Every element should support that goal or be removed.",
        ],
      },
      {
        id: "headline",
        heading: "Nail the headline and offer",
        body: [
          "Your headline must instantly answer \"what's in it for me?\". Lead with the outcome or benefit, matched to whatever the visitor clicked to get here — if your ad promised a free audit, the headline should reinforce exactly that. Message match builds trust and stops bounces.",
        ],
      },
      {
        id: "proof",
        heading: "Back it up with proof",
        body: [
          "Claims need evidence. Place trust signals close to your call-to-action where hesitation peaks:",
        ],
        list: [
          "Testimonials and real results from similar customers.",
          "Client logos, ratings or recognisable names.",
          "Guarantees or risk-reversal that lower perceived risk.",
          "Clear contact details so you look real and reachable.",
        ],
      },
      {
        id: "cta",
        heading: "Make the call-to-action obvious",
        body: [
          "One primary CTA, repeated, with specific copy. \"Get my free audit\" beats \"Submit\". Make the button visually prominent and remove friction in the form behind it — ask only for what you genuinely need at this stage.",
        ],
      },
      {
        id: "speed-mobile",
        heading: "Be fast and flawless on mobile",
        body: [
          "Most traffic is mobile, and every second of load time costs conversions. A landing page that's slow or awkward on a phone leaks the very leads you paid to attract. Test it on a real device before you send traffic.",
        ],
      },
    ],
    faqs: [
      { question: "How is a landing page different from a homepage?", answer: "A homepage serves many audiences and goals; a landing page serves one. It removes navigation and distractions to focus the visitor on a single action, which is why it converts campaign traffic far better than sending people to the homepage." },
      { question: "Should each campaign have its own landing page?", answer: "Ideally yes. Matching the page to the specific ad or offer (message match) lifts conversion significantly. At minimum, group similar campaigns onto tightly themed pages rather than a generic catch-all." },
      { question: "How do I know if my landing page is good?", answer: "Measure its conversion rate and A/B test the high-impact elements — headline, CTA, layout. Let real visitor behaviour, not opinion, tell you what works." },
    ],
    related: [
      { label: "Web Design & Development", href: "/services/web-design" },
      { label: "Free Website Audit Tool", href: "/free-website-audit" },
      { label: "PPC & Google Ads Management", href: "/services/ppc" },
    ],
    relatedGuides: ["improve-website-conversion-rate", "google-ads-for-beginners"],
  },
  {
    slug: "technical-seo-basics",
    title: "Technical SEO Basics: A Beginner's Checklist",
    category: "SEO",
    excerpt: "The behind-the-scenes fundamentals that let search engines crawl, understand and reward your site — explained without the jargon.",
    readingTime: 7,
    updated: "2026-06-20",
    intro:
      "You can have the best content in your market and still not rank if search engines can't crawl, render and trust your site. Technical SEO is the foundation everything else sits on. This checklist covers the essentials every site should get right.",
    sections: [
      {
        id: "crawlability",
        heading: "Make sure search engines can crawl and index you",
        body: [
          "Before you can rank, Google has to find and store your pages. Two files control this: robots.txt (what crawlers are allowed to access) and your XML sitemap (the list of pages you want indexed). Misconfigure robots.txt and you can accidentally block your whole site.",
          "Check that important pages aren't set to noindex, aren't blocked in robots.txt, and appear in your sitemap — which should be submitted in Google Search Console.",
        ],
      },
      {
        id: "speed",
        heading: "Get your Core Web Vitals in order",
        body: [
          "Page experience is a ranking factor, and slow pages lose both rankings and conversions. Google measures three Core Web Vitals — loading (LCP), interactivity (INP) and visual stability (CLS).",
          "Common wins:",
        ],
        list: [
          "Compress and correctly size images (they're usually the biggest culprit).",
          "Reduce and defer non-critical JavaScript.",
          "Reserve space for images/embeds so the layout doesn't jump.",
          "Use caching and a good host.",
        ],
      },
      {
        id: "mobile",
        heading: "Be genuinely mobile-friendly",
        body: [
          "Google indexes the mobile version of your site first. If your mobile experience is cramped, slow, or missing content that's on desktop, your rankings suffer. Test key pages on a real phone, not just a resized browser.",
        ],
      },
      {
        id: "https-structure",
        heading: "Secure, clean URLs and structure",
        body: [
          "Serve everything over HTTPS, use readable URLs, and give your site a logical hierarchy so both users and crawlers understand how pages relate. A flat, sensible structure with strong internal linking spreads authority to the pages that matter.",
        ],
      },
      {
        id: "schema",
        heading: "Help Google understand with structured data",
        body: [
          "Schema.org markup (JSON-LD) tells search engines exactly what a page is — an article, a product, an FAQ, a local business. It doesn't directly boost rankings, but it unlocks rich results (stars, FAQs, prices) that lift click-through rates. Add the schema types that fit your content.",
        ],
      },
    ],
    faqs: [
      { question: "Do I need to be technical to do technical SEO?", answer: "The basics — checking indexing, compressing images, adding schema — are approachable for most site owners, especially on modern platforms. Deeper issues (render-blocking resources, crawl budget, JavaScript SEO) are where a specialist earns their keep." },
      { question: "What's the single most impactful technical fix?", answer: "It depends on the site, but for most businesses it's page speed (Core Web Vitals) and making sure important pages are actually indexable. A fast, crawlable site is the baseline everything else builds on." },
      { question: "How do I check my site's technical health?", answer: "Google Search Console (indexing + Core Web Vitals) and a quick on-page audit are the fastest starting points. Our free website audit tool flags many of these issues automatically." },
    ],
    related: [
      { label: "SEO Services", href: "/services/seo" },
      { label: "Free Website Audit Tool", href: "/free-website-audit" },
      { label: "Free SEO Checklist", href: "/free-seo-checklist/" },
    ],
    relatedGuides: ["how-to-do-keyword-research", "improve-website-conversion-rate"],
  },
  {
    slug: "retargeting-ads-guide",
    title: "Retargeting Ads: How to Win Back Lost Visitors",
    category: "PPC",
    excerpt: "Most people don't buy on their first visit. Retargeting brings them back — here's how to set it up without annoying your audience.",
    readingTime: 6,
    updated: "2026-06-20",
    intro:
      "The vast majority of first-time visitors leave without converting. Retargeting (also called remarketing) shows ads to people who've already visited your site, keeping you top-of-mind until they're ready to act. Done well, it's one of the highest-ROI ad tactics there is.",
    sections: [
      {
        id: "what-is-retargeting",
        heading: "What retargeting is and why it works",
        body: [
          "Retargeting serves ads specifically to people who have already interacted with your brand — visited a page, added to cart, watched a video. Because these people already know you, they convert at far higher rates and lower cost than cold audiences.",
          "It works because buying decisions take time and multiple touches. Retargeting supplies those touches at low cost.",
        ],
      },
      {
        id: "setup",
        heading: "Set up your tracking first",
        body: [
          "Retargeting depends on a pixel/tag on your site (Meta Pixel, Google Ads tag) that builds audiences of your visitors. Install it early — audiences only include people tracked from the day the pixel goes live, so the sooner it's on, the bigger your remarketing pool.",
        ],
      },
      {
        id: "segment",
        heading: "Segment by intent",
        body: [
          "Not all visitors are equal. Someone who reached checkout is far warmer than someone who bounced off a blog post. Build separate audiences and tailor the message and budget to each:",
        ],
        list: [
          "Cart/checkout abandoners — your hottest audience; a reminder or small incentive often closes them.",
          "Product/service page viewers — show the specific thing they looked at.",
          "General visitors — softer brand and value-led messaging.",
        ],
      },
      {
        id: "frequency",
        heading: "Cap frequency and refresh creative",
        body: [
          "The fastest way to make retargeting backfire is to show the same ad to the same person dozens of times. Set frequency caps, exclude people who've already converted, and rotate creative so it stays fresh rather than becoming wallpaper.",
        ],
      },
    ],
    faqs: [
      { question: "How soon should I start retargeting?", answer: "Install your tracking pixel today, even before you run ads — it starts building your audience immediately. You generally need a minimum audience size before campaigns can run, so the earlier the pixel is live, the sooner you can launch." },
      { question: "Isn't retargeting creepy?", answer: "It can be if overdone. With sensible frequency caps, converted-customer exclusions and genuinely useful messaging, it feels like a helpful reminder rather than stalking. Restraint is what separates effective retargeting from annoying." },
      { question: "What budget does retargeting need?", answer: "Usually a modest share of your total ad spend, because the audiences are small and warm. It's typically the most efficient part of a paid-media mix on a cost-per-conversion basis." },
    ],
    related: [
      { label: "PPC & Google Ads Management", href: "/services/ppc" },
      { label: "Free PPC Budget Calculator", href: "/free-ppc-budget-template/" },
      { label: "Social Media Marketing", href: "/services/social-media" },
    ],
    relatedGuides: ["google-ads-vs-meta-ads", "google-ads-for-beginners", "reduce-cost-per-click"],
  },
  {
    slug: "reduce-cost-per-click",
    title: "How to Lower Your Cost Per Click (Without Losing Volume)",
    category: "PPC",
    excerpt: "Paying too much per click quietly kills ad profitability. These levers cut your CPC while keeping — or growing — the traffic that converts.",
    readingTime: 6,
    updated: "2026-06-20",
    intro:
      "Every rupee you shave off your cost per click (CPC) is a rupee that goes toward more clicks or more profit. But cutting CPC blindly can also cut the traffic that actually converts. This guide covers how to lower CPC the right way — by earning cheaper clicks, not just chasing them.",
    sections: [
      {
        id: "quality-score",
        heading: "Raise your Quality Score",
        body: [
          "On Google Ads, your cost is your bid divided (roughly) by your Quality Score — Google's rating of how relevant and useful your ad and landing page are. A higher Quality Score literally lowers what you pay for the same position. It's the single biggest lever on CPC.",
          "Improve it by tightening the match between keyword → ad → landing page, so each ad group is laser-focused on one theme.",
        ],
      },
      {
        id: "negatives",
        heading: "Cut waste with negative keywords",
        body: [
          "You're often paying for searches that will never convert — wrong intent, wrong audience, freebie-seekers. Negative keywords stop your ads showing for those terms, so your budget concentrates on clicks that can actually pay off. Review your search-terms report regularly and add negatives.",
        ],
      },
      {
        id: "targeting",
        heading: "Refine targeting and long-tail keywords",
        body: [
          "Broad, high-competition head terms are expensive. More specific long-tail keywords usually cost less per click and convert better because the intent is clearer. Layer in location, schedule and audience targeting so you're only paying to reach people likely to buy.",
        ],
      },
      {
        id: "landing-pages",
        heading: "Fix the landing page, not just the bid",
        body: [
          "A faster, more relevant landing page improves Quality Score (lowering CPC) and conversion rate (lowering cost per acquisition) at the same time. Often the cheapest way to improve ad economics isn't in the ad account at all — it's the page the click lands on.",
        ],
      },
    ],
    faqs: [
      { question: "Will lowering CPC reduce my traffic?", answer: "Not if you do it through Quality Score, negatives and better targeting — those cut wasteful spend while keeping (or improving) the clicks that convert. Simply slashing bids, on the other hand, can reduce volume; that's why the how matters." },
      { question: "What's a good cost per click?", answer: "It varies enormously by industry and competition, so there's no universal number. Focus on cost per conversion and return on ad spend rather than CPC alone — a higher CPC that converts well beats a cheap click that never buys." },
      { question: "How quickly can I lower my CPC?", answer: "Adding negative keywords and tightening ad groups can show effects within a week or two. Quality Score and landing-page improvements compound over a few weeks as the account gathers data." },
    ],
    related: [
      { label: "PPC & Google Ads Management", href: "/services/ppc" },
      { label: "Free PPC Budget Calculator", href: "/free-ppc-budget-template/" },
      { label: "Free Website Audit Tool", href: "/free-website-audit" },
    ],
    relatedGuides: ["google-ads-vs-meta-ads", "google-ads-for-beginners", "high-converting-landing-page"],
  },
  {
    slug: "how-much-does-seo-cost-in-india",
    title: "How Much Does SEO Cost in India? (2026 Pricing Guide)",
    category: "SEO",
    excerpt: "A straight answer on SEO pricing in India — real market ranges for freelancers, agencies and enterprise, what actually drives the cost, and how to budget without getting burned.",
    readingTime: 9,
    updated: "2026-07-30",
    intro:
      "\"How much does SEO cost?\" is the first question every business owner asks — and most agencies dodge it. This guide gives you honest market ranges for India in 2026, explains what you're actually paying for, and shows you how to tell a fair quote from a waste of money. SEO is an investment with a lag, not a switch you flip, so understanding the pricing helps you budget for results rather than disappointment.",
    sections: [
      {
        id: "compare-seo-quotes",
        heading: "What should you compare in an SEO quote?",
        body: ["Ask each agency to separate the audit, ongoing implementation, content production, and reporting. Find out who implements fixes, which pages are in scope, who approves content, and how enquiries are attributed. If the quote includes Google Ads, confirm the management fee and media spend separately."],
      },
      {
        id: "short-answer",
        heading: "The short answer",
        body: [
          "In India, most small-to-mid businesses pay somewhere between ₹15,000 and ₹75,000 per month for a genuine, ongoing SEO retainer in 2026. Freelancers and very small packages can start lower; competitive niches and enterprise programmes run well above it. One-off project work (an audit, a technical fix, a migration) is usually quoted as a fixed fee rather than monthly.",
          "Those are ranges, not a quote — the right number for you depends on your market, your competition and how fast you want to move. The section below explains what moves the needle.",
        ],
      },
      {
        id: "models",
        heading: "The three ways SEO is priced",
        body: [
          "Agencies and freelancers typically price SEO one of three ways. Knowing which model you're being sold helps you compare like with like:",
        ],
        list: [
          "Monthly retainer — the most common. You pay a fixed monthly fee for an ongoing programme (strategy, content, technical work, links, reporting). Best for sustained growth.",
          "Project / fixed-scope — a defined piece of work for a fixed price: a technical audit, a site migration, a one-time on-page overhaul. Best when you need a specific problem solved.",
          "Performance / commission — you pay partly based on rankings or traffic. Sounds attractive but often comes with thin fundamentals and short-term tactics; treat with caution.",
        ],
      },
      {
        id: "what-drives-cost",
        heading: "What actually drives the price",
        body: [
          "Two businesses can get quotes 3× apart for good reason. The main factors:",
        ],
        list: [
          "Competition — ranking a local service in a small town is far cheaper than ranking a national e-commerce brand against deep-pocketed competitors.",
          "Current site health — a fast, well-structured site needs less remedial work than a slow, broken one carrying years of technical debt.",
          "Scope — national and multi-city SEO, or large product catalogues, need more content and more links than a single-location business.",
          "Content volume — content is where a lot of SEO budget goes; more pages and more depth cost more to produce and maintain.",
          "Speed — moving fast (more content and links per month) costs more than a slow, steady programme.",
        ],
      },
      {
        id: "cheap-seo",
        heading: "Why ₹5,000-a-month SEO usually fails",
        body: [
          "If a quote looks too good to be true, it almost always is. At the very bottom of the market, the economics simply don't allow for real strategy, quality content or genuine links — so the \"work\" tends to be automated reports, spun articles and spammy backlinks that can actively harm your site.",
          "Cheap SEO is the most expensive kind, because you pay for it twice: once for the service, and again to undo the damage. If budget is tight, it's better to buy a smaller scope of real work than a large scope of fake work.",
        ],
      },
      {
        id: "budget",
        heading: "How to budget sensibly",
        body: [
          "Think of SEO as a share of the revenue you expect it to generate, not a cost to minimise. Start from the value of a customer: if a new client is worth ₹50,000 to you and SEO can realistically bring a handful a month, a ₹30–40k retainer is a strong return, not an expense.",
          "Use the SEO ROI calculator below to sanity-check any quote against the traffic and revenue it could return — that turns \"is this expensive?\" into \"does this pay back?\", which is the only question that matters.",
        ],
      },
    ],
    faqs: [
      { question: "How much does SEO cost per month in India?", answer: "For most small-to-mid businesses, a genuine ongoing SEO retainer commonly ranges from about ₹15,000 to ₹75,000 per month in 2026. Freelancers and starter packages can be lower; competitive or national campaigns run higher. The right figure depends on your competition, site health and how fast you want results." },
      { question: "Is SEO cheaper than Google Ads?", answer: "Over time, usually yes. Ads stop the moment you stop paying, while SEO builds an asset that keeps returning traffic after the work is done. SEO costs more upfront in patience — it takes months to compound — but the cost per lead typically falls over time, whereas ad costs tend to rise." },
      { question: "How long before SEO pays off?", answer: "Most businesses see meaningful movement in 3–6 months and stronger compounding returns by 9–12 months, depending on competition and starting point. Anyone promising first-page rankings in a few weeks is either targeting terms nobody searches or using tactics that risk a penalty." },
      { question: "Should I hire a freelancer or an agency?", answer: "A skilled freelancer can be great value for a focused scope; an agency brings a team across strategy, content, technical and links, which matters for larger or faster programmes. Judge either on the quality of their thinking and past work, not just the price." },
    ],
    related: [
      { label: "SEO Services", href: "/services/seo" },
      { label: "SEO ROI Calculator", href: "/tools/seo-roi-calculator" },
      { label: "See Our Pricing", href: "/pricing" },
    ],
    relatedGuides: ["seo-vs-ppc", "technical-seo-basics"],
  },
  {
    slug: "seo-vs-ppc",
    title: "SEO vs Google Ads for Small Businesses: Where to Put Your Budget",
    category: "SEO",
    excerpt: "Organic search or paid ads? A clear-eyed comparison of speed, cost, longevity and risk — and why the smartest businesses rarely choose just one.",
    readingTime: 8,
    updated: "2026-07-30",
    intro:
      "SEO and PPC both put you in front of people searching on Google — but they work very differently, cost very differently, and suit different moments in a business's life. This guide compares them honestly so you can decide where your next rupee should go, rather than following whoever shouted loudest in your inbox.",
    sections: [
      {
        id: "where-to-start",
        heading: "What should a small business start with?",
        body: ["If you need to test demand quickly and can track qualified enquiries, Google Ads can help you learn which offers and landing pages convert. If buyers already search for your service and your organic pages are weak, improve those pages through SEO. If neither channel can produce measurable enquiries, fix tracking or the landing page first."],
        list: ["Testing a new service: measure cost per qualified enquiry from a narrow campaign.", "Improving an established service: measure qualified organic enquiries by landing page.", "Running both: use the same qualification criteria for both channels and compare cost per qualified lead."],
      },
      {
        id: "difference",
        heading: "The core difference",
        body: [
          "PPC (pay-per-click) buys your way to the top of the results instantly — you pay each time someone clicks. SEO (search engine optimisation) earns your way there over time by making your site the most relevant, trustworthy answer — the clicks are then free.",
          "One is renting attention; the other is owning an asset. Neither is universally better — they trade off speed against durability.",
        ],
      },
      {
        id: "speed",
        heading: "Speed: PPC wins",
        body: [
          "PPC can drive qualified traffic within hours of launching. That makes it ideal when you need results now — a product launch, a seasonal push, a new location, or simply testing whether a market responds before committing to a longer play.",
          "SEO is a slow build. Expect months before it compounds. What you're buying with that patience is traffic that doesn't switch off when the budget does.",
        ],
      },
      {
        id: "cost",
        heading: "Cost over time: SEO wins",
        body: [
          "With PPC, your cost per lead is roughly flat — and often rises as competition bids up the auction. Stop paying and the traffic stops the same day.",
          "With SEO, the cost is front-loaded: you invest before you see returns. But as rankings compound, your effective cost per lead falls, and a page that ranks keeps working for months or years after the work is done. Over a long enough horizon, organic is almost always the cheaper channel.",
        ],
      },
      {
        id: "when-each",
        heading: "When to choose which",
        body: [
          "There's no universal answer, but these patterns hold for most businesses:",
        ],
        list: [
          "Choose PPC first if you need leads immediately, are testing a new offer or market, or sell something high-margin where paid clicks pay back fast.",
          "Lean into SEO if you're building for the long term, operate in a content-rich space, or want to reduce dependence on ever-rising ad costs.",
          "Do both if you can: use PPC for immediate flow and to learn which keywords convert, then use that data to prioritise the SEO that makes those same clicks free over time.",
        ],
      },
      {
        id: "together",
        heading: "Why the two work best together",
        body: [
          "SEO and PPC aren't rivals — they compound. PPC gives you fast conversion data that tells your SEO team exactly which terms are worth the multi-month investment. SEO, in turn, lowers your reliance on paid traffic so your ad budget can chase growth instead of just keeping the lights on. Owning both the paid and organic result for a key term also squeezes out competitors and lifts total clicks.",
        ],
      },
    ],
    faqs: [
      { question: "Is SEO or PPC better for a small business?", answer: "If you need leads this month, start with a tightly-targeted PPC campaign — it's the fastest way to test demand. In parallel, invest in SEO so that over 6–12 months your cost per lead falls and you're not paying for every click forever. Most successful small businesses run a small amount of both." },
      { question: "Can I do SEO and PPC at the same time?", answer: "Yes, and it's usually the strongest approach. PPC delivers immediate traffic and conversion data; SEO builds durable, lower-cost traffic over time. Running both lets each inform the other — paid data guides your SEO priorities, and organic wins free up ad budget for growth." },
      { question: "Which is cheaper, SEO or PPC?", answer: "PPC is cheaper to start but costs the same (or more) per lead forever. SEO costs more upfront and takes time, but its cost per lead falls as rankings compound. Over the long run, SEO is typically the cheaper channel; over the first few weeks, PPC is." },
    ],
    related: [
      { label: "SEO Services", href: "/services/seo" },
      { label: "PPC & Google Ads Management", href: "/services/ppc" },
      { label: "SEO ROI Calculator", href: "/tools/seo-roi-calculator" },
    ],
    relatedGuides: ["how-much-does-seo-cost-in-india", "google-ads-vs-meta-ads"],
  },
  {
    slug: "google-ads-vs-meta-ads",
    title: "Google Ads vs Meta Ads: Where Should Your Budget Go?",
    category: "PPC",
    excerpt: "Search intent or scroll-stopping discovery? A practical comparison of Google Ads and Meta (Facebook/Instagram) ads — and how to split budget between them.",
    readingTime: 8,
    updated: "2026-07-30",
    intro:
      "Google Ads and Meta Ads are the two giants of paid marketing, but they solve different problems. Google captures people already searching for what you sell; Meta creates demand by putting you in front of people who weren't looking yet. Pouring your whole budget into the wrong one is one of the most common — and expensive — mistakes we see. Here's how to choose.",
    sections: [
      {
        id: "intent-vs-discovery",
        heading: "Intent vs discovery",
        body: [
          "Google Ads is intent-based: someone types \"emergency plumber near me\" and you appear at the moment of need. The demand already exists — you're competing to capture it. Conversion rates are high because intent is high.",
          "Meta Ads (Facebook and Instagram) is discovery-based: people aren't searching, they're scrolling. You interrupt with something compelling to create demand that wasn't there a second ago. It's unmatched for building awareness and selling visual, impulse-friendly products.",
        ],
      },
      {
        id: "targeting",
        heading: "How each finds your customer",
        body: [
          "Google targets keywords — the words people search — plus location and device. You reach people by what they want right now.",
          "Meta targets people — interests, behaviours, demographics, lookalikes of your existing customers. You reach people by who they are. That makes Meta powerful for reaching a defined audience before they're actively shopping.",
        ],
      },
      {
        id: "cost",
        heading: "Cost and conversion",
        body: [
          "Meta typically has a lower cost per click, because you're buying attention rather than intent — but those clicks convert at a lower rate, since many viewers weren't looking to buy. Google's clicks cost more but usually convert better, because the person is already in-market.",
          "Neither is \"cheaper\" in isolation — what matters is cost per acquisition and return on ad spend. A pricier Google click that converts can easily beat a cheap Meta click that doesn't, and vice-versa for the right product.",
        ],
      },
      {
        id: "which",
        heading: "Which fits your business",
        body: [
          "As a rule of thumb:",
        ],
        list: [
          "Lean Google if you sell a service people actively search for (legal, medical, repairs, B2B software, \"near me\" trades) or need demand you can capture today.",
          "Lean Meta if you sell visually-driven or impulse products (fashion, food, D2C, lifestyle), are launching something new, or need to build brand awareness and demand.",
          "Run both if budget allows — Meta to create demand and warm an audience, Google to capture that demand when they later search for you by name or category.",
        ],
      },
      {
        id: "split",
        heading: "How to split the budget",
        body: [
          "Start where the intent is. For most lead-gen and service businesses, begin with Google to capture existing demand, then add Meta to expand reach once you know your economics. For D2C and visual brands, flip it: build demand on Meta, then capture branded searches on Google.",
          "Whatever the split, test with a real budget for long enough to gather data, judge on cost per acquisition rather than clicks, and shift spend toward whichever channel returns more. The cost-per-lead calculator below helps you compare the two on equal terms.",
        ],
      },
    ],
    faqs: [
      { question: "Should I use Google Ads or Facebook Ads?", answer: "Use Google Ads when people actively search for what you sell — it captures existing, high-intent demand. Use Meta (Facebook/Instagram) Ads to create demand for visual or impulse products and to build awareness. Many businesses do best running both: Meta to warm an audience, Google to capture them when they search." },
      { question: "Which is cheaper, Google or Meta ads?", answer: "Meta usually has a lower cost per click, while Google clicks cost more but tend to convert better because the intent is higher. The channel that's actually cheaper is the one with the lower cost per acquisition for your business — which you only learn by testing both with proper tracking." },
      { question: "How much budget do I need to test both?", answer: "Give each platform enough budget and time to exit the learning phase and produce statistically meaningful results — typically a few weeks of consistent spend per channel. Testing too little for too short a time is the most common reason paid campaigns are wrongly judged a failure." },
    ],
    related: [
      { label: "PPC & Google Ads Management", href: "/services/ppc" },
      { label: "Cost Per Lead Calculator", href: "/tools/cost-per-lead-calculator" },
      { label: "PPC Budget Template", href: "/free-ppc-budget-template/" },
    ],
    relatedGuides: ["google-ads-for-beginners", "seo-vs-ppc"],
  },
  {
    slug: "ai-agents-for-business",
    title: "AI Agents for Business: What They Are and How to Use Them",
    category: "AI",
    excerpt: "A plain-English guide to AI agents — what makes them different from chatbots, the jobs they do well, and how to tell where one would actually pay off.",
    readingTime: 8,
    updated: "2026-07-30",
    intro:
      "\"AI agent\" is one of the most over-used phrases in tech right now, which makes it hard to know what's real. This guide cuts through it: what an AI agent actually is, where it genuinely helps a business, where it doesn't, and how to spot a use case worth investing in. No hype — just how to think about it as an owner.",
    sections: [
      {
        id: "what-is-an-agent",
        heading: "What an AI agent actually is",
        body: [
          "An AI agent is software that can take a goal, reason through the steps to reach it, use tools (your CRM, email, a database, an API), and act — not just answer a question. A chatbot replies; an agent gets things done: it qualifies a lead, updates a record, drafts and sends a follow-up, or pulls a report across systems.",
          "The practical difference is autonomy. A chatbot waits to be asked. An agent works a process end-to-end with a human checking the important moments.",
        ],
      },
      {
        id: "good-jobs",
        heading: "The jobs AI agents do well",
        body: [
          "Agents shine on high-volume, rules-ish work where the inputs are digital and the steps repeat. The strongest use cases we see:",
        ],
        list: [
          "Lead qualification — scoring and routing inbound enquiries so your team only touches the ones worth their time.",
          "Customer support — resolving common questions instantly, 24/7, and escalating the rest with full context.",
          "Follow-up and nurture — sending timely, personalised follow-ups that a busy team forgets.",
          "Reporting — pulling numbers from several tools into one plain-English summary on demand.",
          "Back-office ops — moving data between systems that don't talk to each other.",
        ],
      },
      {
        id: "not-good",
        heading: "Where agents fall short",
        body: [
          "Agents are not magic, and pretending otherwise is how projects fail. They struggle where judgement, relationships or messy offline context dominate — high-stakes negotiation, sensitive complaints, creative strategy, anything requiring real accountability.",
          "The right mental model is a capable junior teammate who works tirelessly on well-defined tasks and hands the hard calls to a human. Keep a human in the loop on anything that touches money, legal risk or a key relationship.",
        ],
      },
      {
        id: "roi",
        heading: "How to spot a use case worth it",
        body: [
          "Look for a task that is repetitive, happens often, follows rules, and runs on data your systems already hold. If a task is done dozens of times a week the same way, it's a candidate. If it's rare or highly bespoke, it usually isn't — the build cost won't pay back.",
          "Put a number on it before you build: how many hours a week the task takes, what that costs, and what an agent's running cost would be. The AI savings calculator below does exactly this, so you invest in automation that pays back rather than automation for its own sake.",
        ],
      },
    ],
    faqs: [
      { question: "What is the difference between an AI agent and a chatbot?", answer: "A chatbot answers questions in a conversation. An AI agent goes further — it can reason through a multi-step goal, use your tools (CRM, email, databases) and take actions to complete a task, such as qualifying a lead and booking a meeting, with a human overseeing the important steps." },
      { question: "Will an AI agent replace my staff?", answer: "Usually it augments them rather than replacing them. Agents take over repetitive, rules-based tasks so your team focuses on judgement, relationships and growth. The best results come from pairing an agent with people, not swapping one for the other." },
      { question: "How do I know if my business needs an AI agent?", answer: "Look for tasks that are repetitive, frequent, rules-based and run on data your systems already hold — lead qualification, support, follow-ups, reporting. If a task is done many times a week the same way, it's a strong candidate. Rare or highly bespoke work usually isn't." },
    ],
    related: [
      { label: "AI Agent Development", href: "/services/ai-agents" },
      { label: "AI Automation Savings Calculator", href: "/tools/ai-agent-savings-calculator" },
      { label: "AI Marketing Automation", href: "/services/ai-automation" },
    ],
    relatedGuides: ["ai-automation-for-small-business", "ai-in-digital-marketing"],
  },
  {
    slug: "ai-automation-for-small-business",
    title: "AI Automation for Small Business: A Practical Starting Guide",
    category: "AI",
    excerpt: "You don't need a big budget or a data team to benefit from AI automation. Here's where small businesses get the fastest, safest wins — and how to start small.",
    readingTime: 7,
    updated: "2026-07-30",
    intro:
      "AI automation sounds like something only big companies can afford. It isn't. For a small business, the right automation removes the repetitive admin that eats your evenings and slows your response times — often for less than the cost of a part-time hire. This guide shows where to start, how to keep it safe, and how to avoid over-engineering.",
    sections: [
      {
        id: "start-small",
        heading: "Start with one painful, repetitive task",
        body: [
          "The mistake is trying to automate everything at once. Pick the single task that is most repetitive and most annoying — the one you or your team do the same way, over and over. Automating one thing well beats automating ten things badly, and it builds confidence for the next step.",
          "Good first candidates: replying to routine enquiries, following up with leads, chasing invoices, sending appointment reminders, or turning form submissions into CRM records.",
        ],
      },
      {
        id: "quick-wins",
        heading: "The fastest wins for small businesses",
        body: [
          "These deliver value quickly and carry low risk because a human still approves anything sensitive:",
        ],
        list: [
          "Instant lead response — an AI agent answers and qualifies enquiries the moment they arrive, so you never lose a hot lead to a slow reply.",
          "Automated follow-ups — timely, personalised nudges that convert leads you'd otherwise forget.",
          "Support deflection — instant answers to your most common customer questions, freeing your time.",
          "Admin automation — moving data between your forms, CRM, email and spreadsheets without copy-paste.",
        ],
      },
      {
        id: "keep-safe",
        heading: "Keep a human in the loop",
        body: [
          "Automation goes wrong when it acts unsupervised on things that matter. Keep a person approving anything involving money, contracts or a delicate customer relationship. Let the automation handle the volume; let people handle the judgement.",
          "Start each automation in \"suggest\" mode — it drafts, a human approves — then loosen the reins on the low-risk parts once you trust it.",
        ],
      },
      {
        id: "cost",
        heading: "What it costs and how to justify it",
        body: [
          "Small-business automation is far cheaper than most owners expect, because you're automating specific tasks, not building a robot workforce. The way to justify any automation is simple: estimate the hours it saves each month, multiply by what that time is worth, and compare it to the running cost.",
          "Use the AI savings calculator below to run that maths before you commit — it turns \"should I automate this?\" into a payback number you can trust.",
        ],
      },
    ],
    faqs: [
      { question: "Is AI automation affordable for a small business?", answer: "Yes — because you automate specific tasks rather than building a large system. Many small-business automations cost less per month than a part-time hire while working 24/7. The way to check is to compare the hours saved (times their value) against the running cost, which the AI savings calculator does for you." },
      { question: "What should a small business automate first?", answer: "Start with your single most repetitive, most annoying task — usually instant lead response, follow-ups, invoice chasing, appointment reminders or turning form entries into CRM records. Automate one thing well before adding more." },
      { question: "Is AI automation risky?", answer: "It's low-risk when you keep a human approving anything involving money, contracts or sensitive relationships, and start automations in a 'suggest, then approve' mode. Let automation handle the volume and people handle the judgement." },
    ],
    related: [
      { label: "AI Marketing Automation", href: "/services/ai-automation" },
      { label: "AI Automation Savings Calculator", href: "/tools/ai-agent-savings-calculator" },
      { label: "AI Agent Development", href: "/services/ai-agents" },
    ],
    relatedGuides: ["ai-agents-for-business", "ai-in-digital-marketing"],
  },
  {
    slug: "ai-in-digital-marketing",
    title: "How AI Is Changing Digital Marketing (and How to Use It)",
    category: "AI",
    excerpt: "AI is reshaping SEO, ads and content — but the winners aren't the ones who use it most, they're the ones who use it well. Here's what's actually changing and how to adapt.",
    readingTime: 8,
    updated: "2026-07-30",
    intro:
      "AI has gone from novelty to normal in digital marketing in barely two years. It's changing how people search, how ads are optimised, and how content is made. But the businesses winning with AI aren't the ones generating the most content — they're the ones using AI to work faster while keeping the human judgement that earns trust. Here's what's changing and how to use it sensibly.",
    sections: [
      {
        id: "search",
        heading: "Search itself is changing",
        body: [
          "AI overviews and answer engines now sit above the traditional results, answering many questions directly. That means fewer clicks for thin, generic content — and more value for genuinely helpful, trustworthy pages that AI cites as a source. The response isn't to panic; it's to be the clear, credible answer worth citing.",
          "Practically: write content that demonstrates real expertise, structure it so machines can parse it, and make sure your entity (your brand, your people) is well-defined across the web.",
        ],
      },
      {
        id: "content",
        heading: "Content: speed up, don't sell out",
        body: [
          "AI can draft, outline, research and repurpose content at a pace no team could match manually. Used well, it removes the blank-page grind so your experts spend their time adding the insight, examples and judgement that AI can't.",
          "Used badly, it floods the web with generic filler that ranks for nothing and erodes trust. The rule: AI for the first draft and the donkey-work; humans for the expertise, the fact-checking and the final say.",
        ],
      },
      {
        id: "ads",
        heading: "Ads are increasingly AI-run",
        body: [
          "Google and Meta now lean heavily on AI to optimise bidding, targeting and even creative. That shifts the marketer's job from manual dial-turning to feeding the machine well — clean conversion data, strong creative variety and clear goals — and steering it away from wasting budget.",
          "The advertisers who win give the algorithms good inputs and watch the outputs closely; they don't hand over the credit card and hope.",
        ],
      },
      {
        id: "how-to-use",
        heading: "How to actually put AI to work",
        body: [
          "Don't adopt AI for its own sake. Start where it removes a real bottleneck — faster content production, instant lead response, always-on support, sharper reporting — and measure whether it moves a number that matters.",
          "The through-line across every use case is the same: AI handles scale and speed; people supply expertise and accountability. Get that division of labour right and AI becomes a genuine advantage rather than a source of generic noise.",
        ],
      },
    ],
    faqs: [
      { question: "Will AI replace digital marketers?", answer: "No — it's changing the job rather than removing it. AI handles scale and speed (drafting, bidding, reporting) while marketers supply strategy, expertise and judgement. The marketers who thrive are the ones who use AI to work faster while keeping the human quality that earns trust." },
      { question: "Is AI-generated content bad for SEO?", answer: "Not inherently — search engines reward helpful, trustworthy content regardless of how it's produced. The problem is generic AI filler with no real expertise, which ranks for nothing and erodes trust. Use AI for the first draft and the grunt work; add genuine human insight, examples and fact-checking before publishing." },
      { question: "How should a business start using AI in marketing?", answer: "Start where it removes a real bottleneck — faster content, instant lead response, 24/7 support, or better reporting — and measure whether it moves a metric that matters. Avoid adopting AI for its own sake; let it handle scale while your team keeps the strategy and accountability." },
    ],
    related: [
      { label: "AI-Powered Marketing", href: "/services/ai-marketing" },
      { label: "AI Automation Savings Calculator", href: "/tools/ai-agent-savings-calculator" },
      { label: "Free Marketing Tools", href: "/tools" },
    ],
    relatedGuides: ["ai-agents-for-business", "ai-automation-for-small-business"],
  },
  {
    slug: "outsource-digital-marketing-to-india",
    title: "How to Outsource Digital Marketing to India: A Buyer's Guide",
    category: "Hiring",
    excerpt:
      "What travels well offshore and what doesn't, how to vet an agency you'll never meet, who should own your accounts, and the data-protection and contract terms to settle before you sign.",
    readingTime: 12,
    updated: "2026-09-18",
    intro:
      "We're an Indian agency, so treat this as a guide written by an interested party — and judge it on whether the advice protects you. Most of it is about how to avoid a bad arrangement, including with us. Outsourcing marketing works when the work is well defined, you keep control of your own accounts, and the reporting shows leads rather than activity. It goes wrong in predictable ways, and almost all of them are avoidable at the contract stage.",
    sections: [
      {
        id: "what-travels-well",
        heading: "What works offshore, and what doesn't",
        body: [
          "Distance matters less for work that is measurable and system-based, and more for work that depends on being in the room. Before you look for a supplier, decide which parts of your marketing are which.",
          "If a job needs someone to attend an event, walk into a shop, meet a journalist or answer a local phone number as your business, keep it at home. Most other marketing work is done in the same tools wherever the person sits.",
        ],
        list: [
          "Travels well: technical SEO, content production, Google and Meta campaign management, website and store builds, analytics and tracking, reporting, automation.",
          "Travels with care: content in your voice (agree a style guide and a named reviewer), design (agree references early), anything regulated where wording carries legal risk.",
          "Keep local: in-person events, local PR and media relationships, sales calls in your accent and time zone, anything requiring physical presence.",
        ],
      },
      {
        id: "cost",
        heading: "What the cost difference does and doesn't buy",
        body: [
          "The saving is real and it is mostly about salaries, not effort. The useful way to think about it is hours: for the same monthly fee you usually get more experienced hours on your account than you would at home. That's the whole trade.",
          "What it doesn't buy is a supplier in your time zone, or someone who knows your local market instinctively. Good agencies close that gap with research and questions; bad ones paper over it with templates.",
          "Be suspicious of prices far below the rest of the market. Marketing is labour, and a fee that can't fund the hours usually buys automated output, a shared junior, or work that quietly stops.",
          "Agree the currency, payment method, schedule and who bears transfer fees before you sign. Indian agencies invoice from India; how VAT or GST applies to services you buy from overseas depends on your own registration and the reverse-charge rules, so confirm it with your accountant rather than your agency.",
        ],
      },
      {
        id: "vetting",
        heading: "How to vet an agency you'll never meet",
        body: [
          "The aim is to replace claims with things you can check yourself. Anyone can write \"500+ projects\" on a homepage; very few can hand you five live URLs and two clients who'll take your call.",
          "Ask these, and treat hesitation as an answer:",
        ],
        list: [
          "Show me live client sites I can open right now, and tell me what you did on each.",
          "Who will actually do the work, and will I speak to them or only to a manager?",
          "Do you subcontract any of this? To whom?",
          "Which of your case study results can you evidence in an analytics or ads account?",
          "What would you do in the first 30 days, and what would you deliberately not do?",
          "Can I speak to two current clients, including one who's been with you over a year?",
          "What's your notice period, and what do I get if we stop — files, accounts, documentation?",
        ],
      },
      {
        id: "red-flags",
        heading: "Red flags worth walking away from",
        body: [
          "These are not quirks of offshore suppliers; you'll meet them everywhere. They're just easier to miss when you can't drop by an office.",
        ],
        list: [
          "Guaranteed rankings or guaranteed lead numbers. Nobody controls the search results, and a guarantee usually hides low-value keywords nobody searches.",
          "Wanting your passwords instead of user access to your accounts.",
          "Case studies with no client name, no URL and no way to verify the numbers.",
          "A proposal with a price but no scope: no deliverables, no hours, no definition of done.",
          "Reporting that shows impressions, rankings and \"activities completed\" but never leads or revenue.",
          "Pressure to sign a twelve-month contract before any work has been done.",
          "Vague answers about who owns the work and the accounts when the contract ends.",
        ],
      },
      {
        id: "access",
        heading: "Access and ownership: the part people get wrong",
        body: [
          "This single decision prevents most horror stories. Every account should be created by you, in your name, with the agency added as a user. It costs nothing at the start and is painful to fix later.",
          "If an agency creates your Google Ads account inside their own manager account, or registers your domain in their name, leaving them can mean losing your history, your data, or your website address.",
        ],
        list: [
          "You own: the domain, hosting, website files, Google Analytics, Search Console, Google Ads, Meta Business Manager, your Google Business Profile, and your email platform.",
          "The agency gets: user or manager access you can remove in one click.",
          "Never share passwords. Every one of those platforms has a way to invite another user.",
          "Agree in writing that content, designs and code produced for you belong to you on payment.",
          "On exit: access removed, files handed over, and no 'setup fee' to get your own assets back.",
        ],
      },
      {
        id: "data-protection",
        heading: "Data protection when the supplier is overseas",
        body: [
          "If you're sending personal data — customer lists, enquiry details, CRM exports — the responsibility stays with you, and the rules care about where the data goes. This is a summary of what usually applies, not legal advice; check it with your own adviser.",
          "In the UK, personal data is covered by UK GDPR. India is not covered by the UK's adequacy regulations, so a transfer needs appropriate safeguards, typically the International Data Transfer Agreement or the UK addendum to the EU standard contractual clauses, plus a data processing agreement. The EU position is similar, using the EU clauses.",
          "In Australia, Australian Privacy Principle 8 makes you accountable for what an overseas recipient does with personal information, so you need reasonable steps and usually a written agreement covering how it's handled.",
          "The simplest risk reduction is to send less: give the agency access to your tools rather than exporting your customer database to them.",
        ],
        list: [
          "Sign a data processing agreement, with the transfer mechanism your regulator expects.",
          "Grant user access to your systems rather than sending exports.",
          "Agree where data is stored and who can see it, including any subprocessors.",
          "Set a rule for what happens to any data they do hold when the contract ends.",
        ],
      },
      {
        id: "communication",
        heading: "Making the time difference a non-issue",
        body: [
          "India is on IST (UTC+5:30) all year and doesn't observe daylight saving. From the UK that's four and a half hours ahead in summer and five and a half in winter, so a UK morning is an Indian afternoon. From eastern Australia it's four and a half hours behind on AEST, so an Australian afternoon is an Indian morning; Perth is closer still, at two and a half hours.",
          "In practice the gap causes delay through approvals, not through work. Decide who can say yes, and give that person a way to say it without a meeting.",
        ],
        list: [
          "One standing weekly call at a time that suits you, same slot every week.",
          "A written update that lands before your working day, so questions are ready when you start.",
          "One named decision-maker on each side.",
          "A shared board or document where work in progress is visible without asking.",
          "An agreed response time for urgent issues, and a channel for them that isn't email.",
        ],
      },
      {
        id: "contract",
        heading: "What to settle in the contract",
        body: [
          "A short, specific agreement protects both sides. The clauses below are the ones that matter when something goes wrong, which is the only time anyone reads a contract.",
        ],
        list: [
          "Scope: the deliverables each month, and what counts as out of scope.",
          "Ownership: accounts, content, designs and code are yours on payment.",
          "Notice: a month either way is normal; be wary of long lock-ins early on.",
          "Confidentiality and data processing, including subprocessors.",
          "Payment: amount, currency, method, schedule, and who pays transfer charges.",
          "Reporting: what you'll receive, how often, and which metrics define success.",
          "Governing law and how disputes are handled, which matters more across borders.",
        ],
      },
      {
        id: "first-90-days",
        heading: "What good looks like in the first 90 days",
        body: [
          "Set expectations by phase rather than by promised numbers. If an agency can't describe its first month in concrete tasks, it doesn't have a plan.",
        ],
        list: [
          "Days 1–30: access granted, tracking and conversions verified, an audit of what exists, and a prioritised list of fixes with reasons.",
          "Days 31–60: the fixes shipped, the first content or campaigns live, and reporting that already shows lead sources.",
          "Days 61–90: results reviewed honestly, weak areas dropped, budget moved to what works, and a plan for the next quarter.",
          "Throughout: you should be able to see what changed on your site and in your accounts without asking.",
        ],
      },
      {
        id: "start-small",
        heading: "Start small, then commit",
        body: [
          "The cheapest way to test any agency, anywhere, is a small paid project with a clear deliverable: an audit, a landing page, a month of campaign management. You learn how they communicate, how they handle feedback and whether the work is any good, for a fraction of the cost of a bad year.",
          "If the trial goes well, commit properly. Marketing rewards continuity, and switching supplier every few months resets the compounding that makes it work.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is outsourcing marketing to India cheaper?",
        answer:
          "Usually yes, because salaries are lower, and the practical effect is more experienced hours for the same monthly fee. The saving is not free: you give up a supplier in your own time zone, and you need to be clearer about scope and reporting than you would with someone down the road.",
      },
      {
        question: "What should I never hand over to an agency?",
        answer:
          "Passwords, ownership of your domain, and ownership of your ad and analytics accounts. Create them yourself and add the agency as a user. Everything else is negotiable; those three cause the most damage when a relationship ends badly.",
      },
      {
        question: "How do I check an agency's case studies are real?",
        answer:
          "Ask for live URLs you can open, then look for evidence of the work on the page itself. Ask which numbers can be shown inside an analytics or ads account, and ask to speak to two clients. An agency that can't produce any of that is asking you to take results on trust.",
      },
      {
        question: "Does UK GDPR allow using an agency in India?",
        answer:
          "Yes, with safeguards. India isn't covered by the UK's adequacy regulations, so transfers of personal data normally need the International Data Transfer Agreement or the UK addendum to the EU clauses, along with a data processing agreement. Sending less data in the first place — access instead of exports — reduces the exposure. Confirm the details with your own adviser.",
      },
      {
        question: "How do we handle the time difference day to day?",
        answer:
          "Fix one weekly call in your working hours, get a written update before your day starts, and name one decision-maker on each side. Most delays come from waiting for approvals, not from the work itself.",
      },
      {
        question: "How long before we can judge the results?",
        answer:
          "Paid campaigns show signal within weeks, once conversion tracking is right. SEO and content take months, and how long depends on competition and where your site starts. What you can judge quickly is the quality of the work: audits, fixes shipped, reporting that shows lead sources.",
      },
    ],
    related: [
      { label: "Digital marketing for UK businesses", href: "/uk" },
      { label: "Digital marketing for Australian businesses", href: "/australia" },
      { label: "Marketing ROI Calculator", href: "/tools/marketing-roi-calculator" },
      { label: "Free website audit", href: "/free-website-audit" },
      { label: "Our pricing", href: "/pricing" },
    ],
    relatedGuides: ["how-much-does-seo-cost-in-india", "seo-vs-ppc", "technical-seo-basics"],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export function getAllGuideSlugs(): string[] {
  return GUIDES.map((g) => g.slug);
}

export const GUIDE_CATEGORIES = ["SEO", "PPC", "Content", "Conversion", "AI", "Hiring"] as const;

export const GUIDES_SITE = "https://techgeekstudio.com";
