import { getCityData, getAllCitySlugs, type CityData } from "./location-data";

/**
 * Programmatic SEO engine — service × city long-tail pages.
 *
 * Each page combines a service definition (below) with a city's rich profile from
 * location-data (marketInsight, localChallenges, commercialHubs, industries,
 * stats) so every combination is genuinely differentiated — not thin boilerplate.
 *
 * URL: /services/[service]/[city]   e.g. /services/seo/mumbai
 */

export interface ProgDeliverable { title: string; desc: string }
export interface ProgStep { title: string; desc: string }

export interface ProgService {
  slug: string;        // matches an existing /services/[slug] page
  name: string;        // short, e.g. "SEO"
  label: string;       // headline noun phrase, e.g. "SEO Services"
  fullName: string;    // expanded, e.g. "Search Engine Optimization"
  emoji: string;
  keyword: string;     // primary keyword stem
  /** Published price only (see /pricing/); null = quoted after a scoping call. */
  priceFrom: string | null;
  tagline: string;     // one-line value prop
  intro: string;       // service-level intro (city woven in at render)
  deliverables: ProgDeliverable[];
  process: ProgStep[];
  why: string[];       // service-specific reasons
}

export const PROG_SERVICES: ProgService[] = [
  {
    slug: "seo",
    name: "SEO",
    label: "SEO Services",
    fullName: "Search Engine Optimization",
    emoji: "🔍",
    keyword: "SEO services",
    priceFrom: "₹25,000/mo",
    tagline: "Rank higher, get found by ready-to-buy customers, and grow organic revenue.",
    intro:
      "Search is where buying decisions start. Our SEO programmes combine technical fixes, content that answers real queries, and authority-building links to put your business in front of high-intent searchers — and keep it there.",
    deliverables: [
      { title: "Technical SEO Audit & Fixes", desc: "Crawlability, Core Web Vitals, indexation, schema and site architecture sorted so search engines can reward your pages." },
      { title: "Keyword & Intent Research", desc: "We map the exact terms your customers use across the funnel and prioritise by opportunity and commercial value." },
      { title: "On-Page Optimisation", desc: "Titles, meta, headings, internal links and content depth tuned to win the SERP features that matter." },
      { title: "Content That Ranks", desc: "Search-led articles and landing pages written for humans first, structured for algorithms second." },
      { title: "Authority & Link Building", desc: "White-hat digital PR and outreach that earns the backlinks that move competitive rankings." },
      { title: "Transparent Reporting", desc: "Live dashboards tracking rankings, traffic, and the leads and revenue SEO actually drives." },
    ],
    process: [
      { title: "Audit & Strategy", desc: "We benchmark your current visibility, study competitors, and build a prioritised roadmap." },
      { title: "Foundation Fixes", desc: "Technical and on-page issues holding you back get cleared first for quick early wins." },
      { title: "Content & Authority", desc: "We publish search-led content and earn links on a steady, compounding cadence." },
      { title: "Measure & Scale", desc: "We double down on what converts and report on rankings, traffic and pipeline monthly." },
    ],
    why: [
      "Years of ranking competitive terms across India and global markets",
      "Revenue-focused — we optimise for leads and sales, not vanity keywords",
      "Full transparency: you see every change, ranking and result",
    ],
  },
  {
    slug: "ppc",
    name: "PPC",
    label: "PPC & Google Ads Management",
    fullName: "Pay-Per-Click Advertising",
    emoji: "📣",
    keyword: "PPC services",
    priceFrom: "₹25,000/mo",
    tagline: "Profitable paid campaigns on Google & Meta that turn ad spend into measurable revenue.",
    intro:
      "Paid media is the fastest way to put your offer in front of ready buyers — but only with the right structure, targeting and creative. We build and manage campaigns engineered for return on ad spend, not just clicks.",
    deliverables: [
      { title: "Account Build & Restructure", desc: "Tight campaign architecture, clean conversion tracking and a measurement setup you can trust." },
      { title: "Google Search, PMax & Shopping", desc: "High-intent search capture plus Performance Max and Shopping for scalable, profitable growth." },
      { title: "Meta & Social Ads", desc: "Instagram, Facebook and LinkedIn campaigns that build demand and retarget warm audiences." },
      { title: "Conversion-Led Creative", desc: "Ad copy, hooks and landing experiences A/B tested to lift conversion rate, not just CTR." },
      { title: "Bid & Budget Management", desc: "Daily optimisation of bids, budgets and audiences to protect and grow your ROAS." },
      { title: "ROI Reporting", desc: "Clear dashboards tying every rupee of spend to leads, sales and cost per acquisition." },
    ],
    process: [
      { title: "Discovery & Tracking", desc: "We set up airtight conversion tracking and define target CPA/ROAS before spending a rupee." },
      { title: "Launch & Learn", desc: "We launch tightly-themed campaigns and gather conversion data fast." },
      { title: "Optimise", desc: "We cut waste, scale winners, and refine targeting, creative and bids continuously." },
      { title: "Scale Profitably", desc: "We expand budget only where the maths works and report on profit, not just clicks." },
    ],
    why: [
      "Google & Meta certified media buyers managing budgets of every size",
      "Obsessive about ROAS — we optimise to revenue, not impressions",
      "Creative + media + landing pages handled under one roof",
    ],
  },
  {
    slug: "social-media",
    name: "Social Media Marketing",
    label: "Social Media Marketing",
    fullName: "Social Media Marketing & Management",
    emoji: "📱",
    keyword: "social media marketing",
    priceFrom: "₹25,000/mo",
    tagline: "Build a brand people follow, trust and buy from across Instagram, LinkedIn & more.",
    intro:
      "Social media is where brands are discovered, judged and chosen. We craft a content engine — strategy, creative and community — that grows an engaged audience and turns attention into customers.",
    deliverables: [
      { title: "Content Strategy", desc: "A platform-specific plan built around your audience, goals and brand voice." },
      { title: "Creative & Production", desc: "Scroll-stopping reels, carousels and graphics produced on a consistent calendar." },
      { title: "Community Management", desc: "Timely replies, DMs and engagement that build relationships and trust." },
      { title: "Paid Social Amplification", desc: "Boosting and targeted campaigns to extend reach and drive conversions." },
      { title: "Influencer & UGC", desc: "Creator partnerships and user-generated content that add authenticity and reach." },
      { title: "Analytics & Growth", desc: "Reporting on reach, engagement, followers and the leads social actually drives." },
    ],
    process: [
      { title: "Brand & Audience Audit", desc: "We define your voice, audience and the platforms worth investing in." },
      { title: "Content Engine Setup", desc: "We build a repeatable calendar and creative system tuned to each platform." },
      { title: "Publish & Engage", desc: "We post consistently and manage community to compound reach and trust." },
      { title: "Optimise & Report", desc: "We learn from the data, double down on what resonates and report monthly." },
    ],
    why: [
      "Creative-led team that understands platform-native formats",
      "Strategy tied to business goals, not just likes and follows",
      "Organic and paid social managed together for maximum impact",
    ],
  },
  {
    slug: "web-design",
    name: "Web Design",
    label: "Web Design & Development",
    fullName: "Web Design & Development",
    emoji: "🌐",
    keyword: "web design services",
    priceFrom: "₹15,000 (landing page)",
    tagline: "Fast, beautiful, conversion-focused websites that turn visitors into customers.",
    intro:
      "Your website is your hardest-working salesperson. We design and build fast, modern, mobile-first sites that look stunning, rank well, and are engineered to convert visitors into enquiries and sales.",
    deliverables: [
      { title: "Conversion-Focused Design", desc: "UX and visual design built around the actions you want visitors to take." },
      { title: "Fast, Modern Build", desc: "Performance-first development with great Core Web Vitals out of the box." },
      { title: "Mobile-First & Responsive", desc: "Flawless experiences on every device, where most of your traffic lives." },
      { title: "SEO-Ready Foundation", desc: "Clean markup, schema and speed so the site is built to rank from day one." },
      { title: "CMS & Easy Editing", desc: "A content system your team can update without touching code." },
      { title: "Analytics & Conversion Tracking", desc: "Set up so you can measure and improve performance from launch." },
    ],
    process: [
      { title: "Discovery & Wireframes", desc: "We map goals, content and structure before any pixels are pushed." },
      { title: "Design", desc: "We craft a distinctive, on-brand interface focused on conversion." },
      { title: "Build & QA", desc: "We develop fast, accessible pages and test rigorously across devices." },
      { title: "Launch & Optimise", desc: "We ship, measure real behaviour, and refine for better conversion." },
    ],
    why: [
      "Design and engineering under one roof — no handoff gaps",
      "Built for speed, SEO and conversion, not just looks",
      "Sites that are easy for your team to maintain and grow",
    ],
  },
  {
    slug: "content-marketing",
    name: "Content Marketing",
    label: "Content Marketing Services",
    fullName: "Content Marketing & Strategy",
    emoji: "✍️",
    keyword: "content marketing",
    priceFrom: "₹3,500/post",
    tagline: "Content that earns trust, ranks on Google, and quietly compounds into pipeline.",
    intro:
      "Great content attracts, educates and converts — long after it's published. We build a content engine that answers your customers' real questions, ranks in search, and turns readers into qualified leads.",
    deliverables: [
      { title: "Content Strategy", desc: "A topic and funnel map built from search demand and your buyers' questions." },
      { title: "SEO Articles & Guides", desc: "In-depth, search-led content written to rank and to genuinely help." },
      { title: "Landing & Sales Pages", desc: "Persuasive pages that turn content traffic into enquiries." },
      { title: "Lead Magnets", desc: "Checklists, templates and tools that capture and nurture demand." },
      { title: "Distribution", desc: "Repurposing across email, social and search to maximise each asset." },
      { title: "Performance Reporting", desc: "Tracking rankings, traffic, and the leads content drives." },
    ],
    process: [
      { title: "Research & Strategy", desc: "We find the topics with demand and intent worth owning." },
      { title: "Create", desc: "We produce genuinely useful, well-optimised content on a steady cadence." },
      { title: "Distribute", desc: "We repurpose and promote each asset across the right channels." },
      { title: "Measure & Iterate", desc: "We refresh and expand what works and report on pipeline impact." },
    ],
    why: [
      "Writers who pair subject depth with real SEO skill",
      "Content mapped to the buyer journey, not random blogging",
      "Every asset built to compound traffic and leads over time",
    ],
  },
  {
    slug: "shopify",
    name: "Shopify Development",
    label: "Shopify & E-commerce Development",
    fullName: "Shopify Store Design & Development",
    emoji: "🛍️",
    keyword: "Shopify development",
    priceFrom: null,
    tagline: "High-converting Shopify stores built to sell, scale and run themselves.",
    intro:
      "Your store is your storefront, salesperson and checkout in one. We design and build fast, conversion-focused Shopify stores — and the marketing engine around them — so you turn browsers into buyers and one-time shoppers into repeat customers.",
    deliverables: [
      { title: "Custom Store Design", desc: "On-brand, mobile-first storefronts designed to build trust and drive add-to-carts." },
      { title: "Theme & Custom Development", desc: "Custom themes, sections and Liquid work tailored to how your products actually sell." },
      { title: "Conversion Rate Optimisation", desc: "Product pages, cart and checkout tuned to lift conversion and average order value." },
      { title: "App & Payment Integration", desc: "Reviews, subscriptions, upsells, and Razorpay/Stripe/COD set up cleanly." },
      { title: "Migration & Setup", desc: "Smooth migration from WooCommerce, Magento or a legacy store with no data loss." },
      { title: "Store Marketing", desc: "Email flows, Meta/Google Shopping and SEO so the store actually gets traffic." },
    ],
    process: [
      { title: "Discovery & Plan", desc: "We map your catalogue, customers and goals into a store blueprint." },
      { title: "Design & Build", desc: "We design and develop a fast, on-brand store optimised to convert." },
      { title: "Integrate & QA", desc: "Payments, apps and shipping wired up and tested end to end." },
      { title: "Launch & Grow", desc: "We launch, track conversion, and layer on marketing to scale sales." },
    ],
    why: [
      "Design, development and store marketing under one roof",
      "Built for conversion and speed, not just a pretty theme",
      "Experience across fashion, D2C, beauty and electronics catalogues",
    ],
  },
  {
    slug: "app-development",
    name: "App Development",
    label: "Mobile App Development",
    fullName: "Mobile & Web App Development",
    emoji: "📲",
    keyword: "app development",
    priceFrom: null,
    tagline: "Native-quality iOS, Android & web apps that users love and businesses scale on.",
    intro:
      "A great app is fast, intuitive and reliable. We design and build cross-platform mobile and web apps — from MVP to scale — with clean architecture, polished UX, and the analytics to keep improving after launch.",
    deliverables: [
      { title: "Product & UX Strategy", desc: "We turn your idea into a validated scope, user flows and a build roadmap." },
      { title: "iOS & Android Apps", desc: "Cross-platform builds (React Native / Flutter) for native-quality on both stores." },
      { title: "Backend & APIs", desc: "Secure, scalable APIs, databases and integrations powering your app." },
      { title: "Polished UI Design", desc: "Interfaces that feel effortless and reflect your brand." },
      { title: "Testing & App Store Launch", desc: "QA, store submission and a smooth path to production." },
      { title: "Maintenance & Growth", desc: "Monitoring, updates and feature velocity after launch." },
    ],
    process: [
      { title: "Scope & Design", desc: "We define the MVP, design the experience and lock the architecture." },
      { title: "Build in Sprints", desc: "Two-week sprints with demos so you see progress continuously." },
      { title: "Test & Launch", desc: "Rigorous QA, store submission and a controlled rollout." },
      { title: "Iterate", desc: "We measure real usage and ship improvements that move metrics." },
    ],
    why: [
      "Cross-platform expertise — one codebase, both app stores",
      "Product thinking, not just coding to spec",
      "Built to scale with clean architecture and real testing",
    ],
  },
  {
    slug: "graphic-design",
    name: "Graphic Design",
    label: "Graphic Design Services",
    fullName: "Graphic Design & Branding",
    emoji: "🎨",
    keyword: "graphic design services",
    priceFrom: null,
    tagline: "Standout brand identity and creative that makes your business impossible to ignore.",
    intro:
      "Design is how your brand earns trust in seconds. We craft cohesive visual identities and a steady stream of scroll-stopping creative — logos, social, ads and collateral — that make your business look as good as it is.",
    deliverables: [
      { title: "Brand Identity", desc: "Logo, colour, type and guidelines that give your brand a consistent, premium feel." },
      { title: "Social Media Creative", desc: "On-brand posts, reels covers and stories produced on a reliable calendar." },
      { title: "Ad Creative", desc: "Thumb-stopping static and motion creative built to convert on Meta & Google." },
      { title: "Marketing Collateral", desc: "Brochures, decks, packaging and print — designed to impress." },
      { title: "Motion & Video Graphics", desc: "Short-form motion and animation that lifts engagement." },
      { title: "Design System", desc: "Templates and assets so your brand stays consistent everywhere." },
    ],
    process: [
      { title: "Brand Discovery", desc: "We understand your brand, audience and the impression you want to make." },
      { title: "Concept & Direction", desc: "We define a visual direction and get alignment before scaling output." },
      { title: "Design & Deliver", desc: "We produce polished creative on a dependable turnaround." },
      { title: "Refine & Systemise", desc: "We build templates and systems so quality stays high at volume." },
    ],
    why: [
      "Senior designers with a brand-first, strategic eye",
      "Consistent quality and turnaround you can plan around",
      "Creative tied to marketing goals, not art for art's sake",
    ],
  },
];

export function getProgService(slug: string): ProgService | undefined {
  return PROG_SERVICES.find((s) => s.slug === slug);
}

export function getAllProgServiceSlugs(): string[] {
  return PROG_SERVICES.map((s) => s.slug);
}

/**
 * Service × city pairs consolidated in Sept 2026: zero Search Console
 * impressions in the 90 days to 2026-09-12 (docs/city-pages-review-2026-09.md).
 * Their pages still build so old links resolve, but they are noindex, left out
 * of the sitemap and the internal link mesh, and city pages link to the main
 * service page instead. Delhi and Noida are priority markets and are exempt.
 * Delete a line to bring a pair back once there is demand for it.
 */
const CONSOLIDATED_PAIRS = new Set([
  "seo/pune",
  "ppc/mumbai", "ppc/ahmedabad",
  "social-media/mumbai", "social-media/bangalore", "social-media/hyderabad",
  "social-media/chennai", "social-media/pune", "social-media/kolkata",
  "web-design/mumbai", "web-design/bangalore", "web-design/hyderabad",
  "web-design/chennai", "web-design/pune", "web-design/ahmedabad", "web-design/kolkata",
  "content-marketing/mumbai", "content-marketing/bangalore", "content-marketing/chennai",
  "content-marketing/pune", "content-marketing/ahmedabad",
  "shopify/chennai", "shopify/pune", "shopify/ahmedabad",
  "app-development/bangalore", "app-development/pune",
  "graphic-design/pune", "graphic-design/kolkata",
]);

/** Cities that get service × city pages (hub-only cities don't). */
function progCitySlugs(): string[] {
  return getAllCitySlugs().filter((slug) => !getCityData(slug)?.hubOnly);
}

/** Every service × city combination that builds, for generateStaticParams. */
export function getAllProgParams(): { service: string; city: string }[] {
  const cities = progCitySlugs();
  return PROG_SERVICES.flatMap((s) => cities.map((city) => ({ service: s.slug, city })));
}

/** True when a pair has its own indexable page. */
export function isIndexedPair(serviceSlug: string, citySlug: string): boolean {
  if (!progCitySlugs().includes(citySlug)) return false;
  return !CONSOLIDATED_PAIRS.has(`${serviceSlug}/${citySlug}`);
}

/** Pairs for the sitemap and internal links. */
export function getIndexedProgParams(): { service: string; city: string }[] {
  return getAllProgParams().filter(({ service, city }) => isIndexedPair(service, city));
}

/** Resolve a service+city pair to its data, or null if either is unknown. */
export function getProgPage(serviceSlug: string, citySlug: string): { service: ProgService; city: CityData } | null {
  const service = getProgService(serviceSlug);
  const city = getCityData(citySlug);
  if (!service || !city) return null;
  return { service, city };
}

/** Service + city aware FAQs (drives FAQPage schema + on-page accordion). */
export function progFaqs(service: ProgService, city: CityData): { question: string; answer: string }[] {
  const ind = city.industries?.slice(0, 3).join(", ") || "local";
  return [
    {
      question: `How much do ${service.keyword} cost in ${city.name}?`,
      answer: `${service.priceFrom ? `Our ${service.label.toLowerCase()} in ${city.name} start from ${service.priceFrom}.` : `We quote ${service.label.toLowerCase()} in ${city.name} per project rather than from a price list.`} The right investment depends on your goals, competition and timeline — we'll recommend a scope and budget after a free consultation, with no obligation.`,
    },
    {
      question: `Why choose TechGeekStudio for ${service.keyword} in ${city.name}?`,
      answer: `We pair ${service.fullName.toLowerCase()} expertise with a real understanding of the ${city.name} market — its ${ind} sectors and buyer behaviour. You get a senior team, transparent reporting, and a focus on the leads and revenue that matter, not vanity metrics.`,
    },
    {
      question: `How soon will we see results from ${service.keyword}?`,
      answer: `Paid channels can drive enquiries within days, while SEO and content compound over 3–6 months. We set clear expectations up front and report progress against agreed goals every month so you always know where things stand.`,
    },
    {
      question: `Do you work with ${city.name} businesses of our size?`,
      answer: `Yes. We work with startups, SMEs and established brands across ${city.name} and beyond. Scope and budget are tailored to your stage — book a free consultation and we'll show you exactly what's possible.`,
    },
  ];
}

export const PROG_SITE = "https://techgeekstudio.com";
