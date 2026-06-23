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
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export function getAllGuideSlugs(): string[] {
  return GUIDES.map((g) => g.slug);
}

export const GUIDE_CATEGORIES = ["SEO", "PPC", "Content", "Conversion"] as const;

export const GUIDES_SITE = "https://techgeekstudio.com";
