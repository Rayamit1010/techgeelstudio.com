import USServiceLinks from "@/components/sections/USServiceLinks";
import type { Metadata } from "next";
import Link from "next/link";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import { serviceProofContent } from "@/lib/proof-data";

export const metadata: Metadata = {
  title: "SEO Agency | Technical, Local & Content SEO", // template adds brand
  description: "SEO services for businesses targeting the U.S. and other markets: technical audits, content, keyword strategy, and local search.",
  alternates: { canonical: "https://techgeekstudio.com/services/seo" },
  openGraph: {
    title: "SEO Agency | Technical, Local & Content SEO | TechGeekStudio",
    description: "Technical audits, keyword strategy, content and local SEO for U.S. businesses and other markets.",
    url: "https://techgeekstudio.com/services/seo",
    images: [{ url: "https://techgeekstudio.com/og/seo.png", width: 1200, height: 630, alt: "TechGeekStudio SEO Services" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SEO Agency | Technical, Local & Content SEO | TechGeekStudio",
    description: "AI-assisted SEO for technical cleanup, content strategy, internal links, and local SEO.",
    images: ["https://techgeekstudio.com/og/seo.png"],
  },
};

const seoData = {
  hideSchemas: true,
  color: "#2563EB",
  badge: "SEO Services",
  title: "Improve Search Visibility.",
  titleHighlight: "Win Better Demand.",
  subtitle: "AI-assisted SEO built around technical health, search intent, content depth, internal links, and qualified organic demand.",
  heroStats: [
    { value: "Audit", label: "Technical Baseline" },
    { value: "Intent", label: "Keyword Mapping" },
    { value: "90 Days", label: "Roadmap Horizon" },
  ],
  services: [
    { title: "Technical SEO Audit", desc: "80-point technical audit covering Core Web Vitals, crawlability, site architecture, schema markup, and mobile optimization." },
    { title: "Keyword Strategy & Research", desc: "AI-assisted keyword research identifying high-intent, commercially valuable terms and realistic content opportunities." },
    { title: "On-Page Optimization", desc: "Systematic optimization of every page — titles, meta descriptions, heading structure, internal linking, and content depth." },
    { title: "Content Strategy & Creation", desc: "SEO-driven content calendar with pillar pages, topic clusters, and long-form content that builds topical authority." },
    { title: "Link Building", desc: "White-hat link acquisition through digital PR, content promotion, and relationship-based outreach. Zero PBN links — ever." },
    { title: "Local SEO", desc: "Google Business Profile optimization, local citations, and geo-targeted content for location-based businesses." },
    { title: "E-Commerce SEO", desc: "Category optimization, product schema, faceted navigation, and Merchant Center integration for online stores." },
    { title: "AI SEO Autopilot", desc: "Our AI-assisted tool helps monitor rankings, identify opportunities, and recommend prioritized optimizations." },
  ],
  process: [
    { step: "01", title: "Full SEO Audit", desc: "Comprehensive technical, content, and competitive analysis to build the foundation." },
    { step: "02", title: "Strategy Blueprint", desc: "Custom SEO roadmap with priority actions, keyword targets, and 90-day planning assumptions." },
    { step: "03", title: "On-Page & Technical", desc: "Fix technical issues, optimize existing pages, and build content architecture." },
    { step: "04", title: "Content & Links", desc: "Publish optimized content and build high-authority backlinks continuously." },
    { step: "05", title: "Track & Scale", desc: "Weekly rank tracking, monthly reporting, continuous optimization and expansion." },
  ],
  faq: [],
  slug: "seo",
  longForm: [
    {
      heading: "What Goes Into SEO That Actually Moves Rankings",
      body: [
        "Search engine optimization is often sold as a checklist of tricks, but durable rankings come from getting three things right at the same time: technical health, topical relevance, and authority. Google has to be able to crawl and render your site, understand that a page genuinely answers a query, and trust that your brand is a credible source. Miss any one of those and rankings stall — which is why so many SEO campaigns plateau after a few quick wins.",
        "Our SEO services are built around that reality. We start every engagement with a full audit, then sequence the work so the foundation is solid before we invest in content and links. There is no point publishing brilliant articles on a site Google struggles to crawl, and no point earning backlinks to pages that do not match search intent. The order of operations is what separates SEO that compounds from SEO that fizzles.",
        "For Indian businesses competing in crowded categories, this disciplined approach matters even more. The brands that win organic search are rarely the ones spending the most — they are the ones who fixed the fundamentals, mapped real buyer intent, and stayed consistent for long enough to build authority.",
      ],
    },
    {
      heading: "Technical SEO: The Foundation Most Agencies Skip",
      body: [
        "Technical SEO is the unglamorous work that makes everything else possible. Our 80-point technical audit covers crawlability, indexation, site architecture, internal linking, structured data, canonicalization, redirect chains, and Core Web Vitals. We find the issues that quietly suppress rankings — orphaned pages, duplicate content, slow-loading templates, broken schema, and crawl budget wasted on low-value URLs.",
        "Core Web Vitals deserve special attention because Google uses real-world loading, interactivity, and visual stability as ranking signals. We measure Largest Contentful Paint, Interaction to Next Paint, and Cumulative Layout Shift on mobile, then fix the root causes: unoptimized images, render-blocking scripts, layout shift from late-loading elements, and bloated third-party tags. A fast, stable site does not just rank better — it converts better too.",
        "Once the technical foundation is clean, every other investment in SEO works harder. New content gets indexed faster, internal links pass authority efficiently, and the rankings you earn are far less likely to slip after an algorithm update.",
      ],
    },
    {
      heading: "Keyword Research Built Around Buyer Intent",
      body: [
        "Ranking for high-volume keywords is worthless if those visitors never become customers. Our keyword research starts with intent, not just volume. We separate informational queries (someone learning) from commercial and transactional queries (someone ready to act), then map each to the right type of page — a blog post for the former, a service or product page for the latter.",
        "Using a combination of search data, competitor gap analysis, and AI-assisted clustering, we group related terms into topic clusters. This tells us exactly what to create, what to optimize, and how pages should interlink to build topical authority. It also surfaces the realistic opportunities — the terms where your domain can actually compete in the next two to three quarters — so effort goes where it will pay back, not into keywords you have no chance of ranking for yet.",
      ],
    },
    {
      heading: "Content That Earns Rankings and Trust",
      body: [
        "Google rewards content that demonstrates genuine experience and expertise and satisfies intent better than the competing results. Mass-produced, thin content does the opposite — it dilutes your site and invites quality penalties. Our content strategy is built around pillar pages and supporting clusters, each piece targeting a clear primary keyword while comprehensively covering the surrounding topic.",
        "Every piece is structured for both readers and search engines: a logical heading hierarchy, descriptive internal links, relevant schema markup, and answers to the real questions people ask. We refresh and consolidate existing content too, because updating a page that already has some authority often delivers faster wins than publishing something brand new.",
        "The goal is a content library that works as a system — pages that rank individually, reinforce each other through internal links, and collectively establish your brand as a credible authority in your category.",
      ],
    },
    {
      heading: "Link Building and Authority — the White-Hat Way",
      body: [
        "Backlinks remain one of the strongest ranking signals, and they are also where most of the risk lives. We only build links through methods that are safe and durable: digital PR, original data and linkable assets, genuine guest contributions on relevant publications, broken-link reclamation, and earning mentions through useful content. We never touch private blog networks, paid link schemes, or spammy directories that can trigger penalties.",
        "Authority is a long game, which is why we pair link earning with a strong on-site foundation and a steady content cadence. As referring domains grow and your content proves its value, Google's trust in your site increases — and that trust lifts the rankings of every page, not just the ones you actively promoted.",
      ],
    },
    {
      heading: "Local SEO for Businesses That Serve a Region",
      body: [
        "If you serve customers in specific cities or service areas, local SEO is often the highest-ROI channel available. We optimize your Google Business Profile, build consistent local citations with identical name, address, and phone details, and create location-specific landing pages that rank for 'near me' and city-level searches.",
        "Reviews are a core part of the work — we help you generate a steady flow of recent, positive reviews, because rating and review velocity influence both ranking in the local map pack and the likelihood that a searcher chooses you. Combined with LocalBusiness structured data and geo-targeted content, this puts your business in front of high-intent local buyers at the exact moment they are deciding where to go.",
      ],
    },
    {
      heading: "How We Measure SEO and What to Expect Month by Month",
      body: [
        "SEO is a compounding investment, and we report on it transparently. You get a live dashboard for rankings, organic traffic, and conversions, plus a monthly report that explains what we did, what changed, and what comes next. We track the metrics that map to revenue — qualified organic traffic, keyword coverage, assisted conversions, and leads — rather than vanity numbers.",
        "Timelines vary with competition, domain authority, and starting technical health, but a realistic pattern looks like this: the first 30–60 days are foundation and quick technical wins; months three to six bring meaningful ranking and traffic gains as content and links mature; and beyond six months the compounding effect takes over, with authority and topical coverage producing durable, lower-cost growth.",
        "No ethical agency can guarantee a specific ranking — Google's algorithm has hundreds of factors and changes constantly. What we can commit to is a disciplined process, honest reporting, and measurable improvement in the organic visibility and qualified demand that actually grow your business.",
      ],
    },
    {
      heading: "Common SEO Mistakes We Fix First",
      body: [
        "Most websites we audit are losing rankings to the same handful of avoidable mistakes. Duplicate or near-duplicate pages competing for the same keyword — known as keyword cannibalization — split authority and confuse Google about which page to rank. Thin pages with little unique value drag down the perceived quality of the whole domain. Missing or duplicated title tags and meta descriptions waste prime ranking and click-through real estate.",
        "On the technical side, we routinely find slow mobile load times, render-blocking scripts, images served at the wrong size, broken internal links, and redirect chains that leak authority. Many sites also have orphaned pages that Google can barely find, and important pages buried four or five clicks deep in the navigation.",
        "We prioritize these fixes first because they deliver the fastest, most reliable wins. Cleaning up cannibalization, consolidating thin content, and resolving technical debt often lifts rankings within weeks — before a single new article is published or a single backlink is earned. It is the highest-leverage work in SEO, and it is exactly what most agencies skip in favour of flashier deliverables.",
      ],
    },
    {
      heading: "E-Commerce SEO vs. Lead-Generation SEO",
      body: [
        "SEO is not one-size-fits-all, and the right strategy depends on your business model. For e-commerce stores, the priorities are category and product page optimization, product schema and rich results, faceted-navigation control to avoid crawl bloat, fast page speed at scale, and Merchant Center integration. The aim is to capture buyers at the moment of high purchase intent and to make thousands of pages crawlable and competitive.",
        "For lead-generation and service businesses, the emphasis shifts to a smaller set of high-value pages: service pages mapped to commercial keywords, local SEO and Google Business Profile optimization, trust-building content, and conversion-focused design that turns organic visitors into enquiries. Authority and topical depth around your core services matter more than sheer page count.",
        "We tailor every engagement to your model — and for businesses that span both, such as a retailer with a B2B wholesale arm, we run parallel strategies under one coherent technical foundation.",
      ],
    },
    {
      heading: "Why Businesses Choose TechGeekStudio for SEO",
      body: [
        "We combine senior human strategy with AI-assisted research and reporting, which means faster analysis, clearer priorities, and more consistent execution without losing the judgement that good SEO requires. Our AI SEO Autopilot helps monitor rankings, surface opportunities, and draft prioritized recommendations — but a strategist reviews and owns the direction, because algorithms do not understand your business context the way a human partner does.",
        "We are transparent to a fault: real-time dashboards, honest monthly reporting, and no vanity metrics. We do not lock clients into long contracts or use risky tactics that can trigger penalties. We earn the relationship every month by moving the metrics that matter — qualified organic traffic, rankings for commercially valuable terms, and the leads or sales that follow.",
        "If you want an SEO partner who fixes the foundation first, targets real buyer intent, builds authority the safe way, and reports the truth, start with a free audit and a conversation about your goals. We will show you exactly where the opportunities are before you commit to anything.",
      ],
    },
  ],
  ...serviceProofContent.seo,
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "SEO Services India",
  description: "AI-assisted SEO services for technical cleanup, content strategy, internal linking, link earning, and local SEO growth.",
  url: "https://techgeekstudio.com/services/seo",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: "25000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "SEO Services", item: "https://techgeekstudio.com/services/seo" },
  ],
};

export default function SeoServicePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {/* FAQPage schema is emitted by <FAQSection> below — do not duplicate it here */}
      <ServiceDetailTemplate {...seoData} />
      <section className="section-padding" aria-labelledby="autopilot-roadmap">
        <div className="container" style={{ maxWidth: 850 }}>
          <h2 id="autopilot-roadmap">How AI SEO Autopilot turns ranking changes into a monthly roadmap</h2>
          <p>AI SEO Autopilot monitors search rankings and drafts prioritized monthly recommendations. A TechGeekStudio strategist reviews each finding against your business goals and helps decide what to tackle first.</p>
          <h3>Sample monthly roadmap</h3>
          <p>These fictional observations illustrate what the roadmap contains.</p>
          <ul>
            <li><strong>High priority:</strong> A service page gained impressions but clicks stayed flat. Review the pages appearing for the same buyer queries and clarify the offer. Track clicks and qualified enquiries from that page.</li>
            <li><strong>High priority:</strong> Two pages surfaced for the same service query. Assign a primary page and update relevant internal links. Review which page earns clicks next month.</li>
            <li><strong>Medium priority:</strong> Prospects keep asking about fees. Add an approved answer and link to pricing. Check whether subsequent enquiries better match the scope.</li>
          </ul>
          <p><Link href="/services/ai-search-visibility/">Assess visibility in AI-assisted search</Link> or <Link href="/contact/?service=SEO">request an SEO audit</Link>.</p>
        </div>
      </section>
      <section style={{ background: "var(--color-bg-card)", padding: "clamp(40px,6vw,64px) 0", borderTop: "1px solid var(--color-border)" }}>
        <div className="container" style={{ textAlign: "center", maxWidth: 640 }}>
          <span className="section-label">Free Tool</span>
          <h2 style={{ fontSize: "clamp(1.4rem,3vw,2rem)", fontWeight: 800, margin: "0.75rem 0" }}>Grab the free 50-Point SEO Audit Checklist</h2>
          <p style={{ color: "var(--color-text-secondary)", margin: "0 auto 1.5rem", maxWidth: 520, lineHeight: 1.7 }}>The exact framework our team runs before any engagement — tick off what you have and your gaps become your roadmap. No cost.</p>
          <a href="/free-seo-checklist/" className="btn btn-primary">Get the SEO Checklist →</a>
        </div>
      </section>
      <FAQSection pageSlug="services/seo" title="SEO Services FAQs" subtitle="Detailed answers about our AI-powered SEO services, timelines, and what to expect." />
      <USServiceLinks type="search" />
    </>
  );
}
