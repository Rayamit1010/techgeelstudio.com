import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import { serviceProofContent } from "@/lib/proof-data";

export const metadata: Metadata = {
  title: "PPC & Google Ads Management India | ROI-First", // template adds brand
  description: "Google Search, Shopping, Meta & YouTube Ads managed for maximum ROAS. Every rupee tracked. Bi-weekly reports included. Start with an account audit.",
  alternates: { canonical: "https://techgeekstudio.com/services/ppc" },
  openGraph: {
    title: "PPC & Google Ads Management India | ROI-First | TechGeekStudio",
    description: "Google Search, Shopping, Meta & YouTube Ads managed for maximum ROAS. Every rupee tracked. Bi-weekly reports included.",
    url: "https://techgeekstudio.com/services/ppc",
    images: [{ url: "https://techgeekstudio.com/og/ppc.png", width: 1200, height: 630, alt: "TechGeekStudio PPC Services" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PPC & Google Ads Management | TechGeekStudio",
    description: "Google Ads & Meta Ads management focused on tracking cleanup and wasted spend reduction.",
    images: ["https://techgeekstudio.com/og/ppc.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "PPC & Google Ads Management India",
  description: "PPC management for Google Ads, Meta Ads & more. Improve tracking, reduce wasted spend, test creatives, and scale what works.",
  url: "https://techgeekstudio.com/services/ppc",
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
    { "@type": "ListItem", position: 3, name: "PPC & Google Ads", item: "https://techgeekstudio.com/services/ppc" },
  ],
};

export default function PpcServicePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        color="#4338CA"
        badge="PPC & Paid Ads"
        title="Every Ad Rupee,"
        titleHighlight="Engineered for ROI."
        subtitle="Stop burning budget on underperforming campaigns. Our paid media system improves tracking, finds wasted spend, tests creative, and scales what works."
        heroStats={[
          { value: "Audit", label: "Tracking Baseline" },
          { value: "Waste", label: "Budget Cleanup" },
          { value: "Testing", label: "Creative Rhythm" },
        ]}
        services={[
          { title: "Google Search Ads", desc: "Intent-driven search campaigns with AI-optimized bid strategies, negative keyword sculpting, and ad copy testing." },
          { title: "Google Shopping", desc: "Product feed optimization, Smart Shopping campaigns, and Performance Max setup for e-commerce brands." },
          { title: "Meta (Facebook/Instagram) Ads", desc: "Audience strategy, creative testing frameworks, and pixel optimization for awareness through retargeting." },
          { title: "YouTube Advertising", desc: "Video ad strategy, targeting, and optimization for brand awareness and direct response campaigns." },
          { title: "Display & Remarketing", desc: "Strategic retargeting across Google Display Network to recapture lost visitors and push them to convert." },
          { title: "Landing Page Optimization", desc: "Conversion rate optimization for your ad landing pages — because getting clicks is only half the battle." },
          { title: "Competitor Ad Intelligence", desc: "We monitor competitor ads, keywords, and landing pages to find gaps you can exploit for lower CPA." },
          { title: "Bi-weekly Reporting", desc: "Detailed reports showing spend, conversions, CPA, ROAS where applicable, and actionable insights every two weeks." },
        ]}
        process={[
          { step: "01", title: "Account Audit", desc: "Deep analysis of current campaigns, wasted spend, quality scores, and audience gaps." },
          { step: "02", title: "Strategy Build", desc: "New campaign architecture, keyword themes, audience segments, and bid strategy selection." },
          { step: "03", title: "Launch & Test", desc: "Systematic A/B testing of ad copy, landing pages, and audience targeting." },
          { step: "04", title: "Optimize & Scale", desc: "AI-driven optimization. Scale winning ad sets, pause losers, reallocate budget dynamically." },
          { step: "05", title: "Report & Expand", desc: "Bi-weekly performance reviews with new opportunities identified each cycle." },
        ]}
        faq={[]}
        slug="ppc"
        longForm={[
          {
            heading: "What Separates Profitable PPC From Wasted Budget",
            body: [
              "Paid advertising is the fastest way to generate leads and sales — and the fastest way to burn money if it is run badly. The difference between profitable PPC and wasted budget is rarely the platform or the bid; it is the system around the ads. Profitable accounts are built on clean conversion tracking, tight account structure, disciplined search-term management, and relentless creative testing. Without those, even a generous budget quietly leaks into irrelevant clicks.",
              "Our PPC management starts by auditing exactly where your money is going today. We find the wasted spend — broad keywords with no intent, missing negative keywords, untracked conversions, and underperforming ad groups — before we touch the budget. Cutting waste is usually the single biggest lever we pull in the first month, and it costs nothing extra: the same spend simply works harder.",
              "From there, every rupee is measured against the outcome that matters to your business, whether that is return on ad spend for an e-commerce store or cost per qualified lead for a service business. We do not optimize for clicks or impressions — we optimize for revenue and pipeline.",
            ],
          },
          {
            heading: "Account Structure and Conversion Tracking Come First",
            body: [
              "Most underperforming accounts share two root problems: messy structure and broken tracking. If campaigns are disorganized, the algorithm cannot learn efficiently and your budget spreads thin across the wrong searches. If conversion tracking is incomplete or double-counting, every optimization decision after that is based on bad data.",
              "We rebuild the account around clear, intent-themed campaigns and ad groups, then implement comprehensive conversion tracking through Google Tag Manager — form submissions, calls, WhatsApp clicks, purchases, and meaningful micro-conversions. Accurate tracking is the foundation that lets smart bidding actually work, because the algorithm can only optimize toward conversions it can see.",
              "With structure and tracking right, the account becomes a system that compounds: clean data feeds better bidding, better bidding finds more of the right customers, and a tighter structure keeps spend focused on the searches that convert.",
            ],
          },
          {
            heading: "Google Search, Shopping, and Performance Max",
            body: [
              "Google is where intent lives — people actively searching for what you sell. We build search campaigns around high-intent keywords with careful negative-keyword sculpting so you stop paying for searches that will never convert. Ad copy is tested continuously, and landing pages are aligned to the promise of the ad to protect Quality Score and conversion rate.",
              "For e-commerce, Google Shopping and Performance Max turn your product feed into a powerful sales channel. We optimize the feed itself — titles, attributes, and imagery — because feed quality drives Shopping performance more than bids do. We then use Performance Max strategically, with the right asset groups and audience signals, rather than handing Google a blank cheque and hoping for the best.",
            ],
          },
          {
            heading: "Meta, YouTube, and the Full Funnel",
            body: [
              "Search captures existing demand; Meta and YouTube create it. We use Meta Ads (Facebook and Instagram) to reach the right audiences with scroll-stopping creative, then build retargeting funnels that re-engage people who visited your site or interacted with your brand but did not convert. Warm audiences convert several times more efficiently than cold traffic, so a well-built retargeting layer is often the highest-ROAS part of an account.",
              "YouTube extends reach for brand awareness and direct response, and across every platform we coordinate the funnel so awareness, consideration, and conversion campaigns reinforce each other instead of competing for the same budget.",
            ],
          },
          {
            heading: "Creative Testing Is the Real Growth Lever",
            body: [
              "Once tracking and structure are solid, creative becomes the biggest driver of performance — especially on Meta, where the algorithm is excellent at distribution but can only work with the creative you give it. We run systematic A/B tests on hooks, angles, formats, and calls to action, retire losers quickly, and scale winners. This is a rhythm, not a one-time setup: the best-performing ad today will fatigue, and a disciplined testing pipeline is what keeps results climbing.",
              "We treat ad copy and creative as a core deliverable, not an afterthought, producing and iterating on the assets that move click-through and conversion rates rather than just managing bids on stale ads.",
            ],
          },
          {
            heading: "Bidding, Budgets, and Scaling Profitably",
            body: [
              "Smart bidding strategies — Target CPA, Target ROAS, and Maximize Conversions — are powerful when they are fed clean data and the right signals. We choose the strategy that fits each campaign's goal and maturity, layer in audience signals, and adjust as the account accumulates conversion data. Scaling is done deliberately: we increase budget on proven winners while protecting efficiency, rather than doubling spend overnight and resetting the learning phase.",
              "We also advise honestly on budget. Starting too small starves the algorithm of the data it needs to optimize, while spreading budget across too many campaigns dilutes results. On a free account review we will recommend a realistic budget for your goals and margins before you commit a rupee.",
            ],
          },
          {
            heading: "Reporting You Can Actually Act On",
            body: [
              "You get a live dashboard showing spend, clicks, conversions, cost per acquisition, and ROAS where applicable, plus a clear bi-weekly report that explains what changed, what we learned, and what we are doing next. We focus on the metrics tied to your business outcome — qualified leads, sales, and return on ad spend — not vanity numbers like impressions.",
              "PPC is never finished; it is a continuous cycle of testing, learning, and reallocating budget toward what works. Our job is to make that cycle disciplined and transparent, so your paid media becomes a predictable, scalable engine for growth rather than a monthly gamble.",
            ],
          },
          {
            heading: "Remarketing That Turns Lost Visitors Into Customers",
            body: [
              "Most people do not convert on their first visit — they get distracted, comparison-shop, or simply are not ready to buy. Remarketing keeps your brand in front of those warm prospects across Google Display, YouTube, and Meta, and it is consistently one of the most cost-effective parts of a paid account because you are re-engaging people who already know you. We segment audiences by how they interacted — cart abandoners, pricing-page visitors, past customers — and tailor the message and offer to each, so the ad feels relevant rather than repetitive.",
              "Layered correctly on top of search and prospecting campaigns, remarketing lifts the efficiency of the entire account: it recovers revenue that would otherwise be lost, shortens the path from first click to conversion, and squeezes more return from the traffic your other campaigns already paid to generate.",
            ],
          },
        ]}
        {...serviceProofContent.ppc}
      />
      <section style={{ background: "var(--color-bg-card)", padding: "clamp(40px,6vw,64px) 0", borderTop: "1px solid var(--color-border)" }}>
        <div className="container" style={{ textAlign: "center", maxWidth: 640 }}>
          <span className="section-label">Free Tool</span>
          <h2 style={{ fontSize: "clamp(1.4rem,3vw,2rem)", fontWeight: 800, margin: "0.75rem 0" }}>Plan your ad budget with our free PPC calculator</h2>
          <p style={{ color: "var(--color-text-secondary)", margin: "0 auto 1.5rem", maxWidth: 520, lineHeight: 1.7 }}>See your recommended channel split, estimated leads, and cost per lead in seconds — then download the plan. Free and instant.</p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <a href="/free-ppc-budget-template" className="btn btn-primary">Open the PPC Calculator →</a>
            <a href="/free-google-ads-audit/" className="btn btn-outline">Audit My Google Ads</a>
          </div>
        </div>
      </section>
      <FAQSection pageSlug="services/ppc" title="PPC & Google Ads FAQs" subtitle="Everything you need to know about our PPC management, ROAS expectations, and ad platforms." />
    </>
  );
}
