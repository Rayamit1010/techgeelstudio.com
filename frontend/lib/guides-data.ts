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
  category: "SEO" | "PPC" | "Content" | "Conversion";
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
      { label: "Free SEO Checklist", href: "/free-seo-checklist" },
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
      { label: "Free PPC Budget Calculator", href: "/free-ppc-budget-template" },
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
      { label: "Free SEO Checklist", href: "/free-seo-checklist" },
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
    relatedGuides: ["how-to-do-keyword-research", "content-marketing-strategy"],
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
      { label: "Free SEO Checklist", href: "/free-seo-checklist" },
      { label: "Talk to Us", href: "/contact" },
    ],
    relatedGuides: ["content-marketing-strategy", "high-converting-landing-page"],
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
      { label: "Free SEO Checklist", href: "/free-seo-checklist" },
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
      { label: "Free PPC Budget Calculator", href: "/free-ppc-budget-template" },
      { label: "Social Media Marketing", href: "/services/social-media" },
    ],
    relatedGuides: ["google-ads-for-beginners", "reduce-cost-per-click"],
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
      { label: "Free PPC Budget Calculator", href: "/free-ppc-budget-template" },
      { label: "Free Website Audit Tool", href: "/free-website-audit" },
    ],
    relatedGuides: ["google-ads-for-beginners", "high-converting-landing-page"],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export function getAllGuideSlugs(): string[] {
  return GUIDES.map((g) => g.slug);
}

export const GUIDE_CATEGORIES = ["SEO", "PPC", "Content", "Conversion"] as const;

export const GUIDES_SITE = "https://techgeekstudio.com";
