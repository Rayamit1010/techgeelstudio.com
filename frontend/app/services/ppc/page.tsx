import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import { serviceProofContent } from "@/lib/proof-data";

export const metadata: Metadata = {
  title: "Multichannel PPC Management India | Paid Media Strategy", // template adds brand
  description: "Multichannel PPC management across Google and Meta: channel strategy, budget allocation, creative testing and qualified-lead reporting. Start with a paid media review.",
  alternates: { canonical: "https://techgeekstudio.com/services/ppc" },
  openGraph: {
    title: "Multichannel PPC Management India | Paid Media Strategy | TechGeekStudio",
    description: "Paid media planning across Google and Meta: budget allocation, creative testing and reporting against agreed business outcomes.",
    url: "https://techgeekstudio.com/services/ppc",
    images: [{ url: "https://techgeekstudio.com/og/ppc.png", width: 1200, height: 630, alt: "TechGeekStudio PPC Services" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Multichannel PPC Management | TechGeekStudio",
    description: "Google Ads & Meta Ads management focused on tracking cleanup and wasted spend reduction.",
    images: ["https://techgeekstudio.com/og/ppc.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Multichannel PPC Management India",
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
          { title: "Google Shopping", desc: "Product feed optimization, Standard Shopping campaigns, and Performance Max setup for e-commerce brands." },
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
                    "heading": "One paid-media plan across channels",
                    "body": [
                              "Multichannel PPC connects demand capture, paid social, creative testing and remarketing to one business goal. We agree which audiences and offers belong on each channel, how budgets are allocated and which outcomes count as qualified demand.",
                              "Google campaign execution has its own service page. This programme focuses on the decisions between channels: where to test, what to stop, and how to avoid paying twice for the same apparent result."
                    ]
          },
          {
                    "heading": "Budget allocation starts with business economics",
                    "body": [
                              "Agree allowable acquisition cost, order margin or lead value before setting channel targets. Platform dashboards can credit the same customer differently, so a cross-channel total needs an explained attribution method and CRM context.",
                              "A test budget and review cadence should fit the sales cycle. We propose changes from observed performance rather than move money solely because a platform reports more conversions."
                    ]
          },
          {
                    "heading": "Creative, landing pages and lead quality",
                    "body": [
                              "Paid media is a system of offers, creative, destination pages and follow-up. Tests should identify a specific question and a meaningful success measure. Form completions alone do not tell you whether a sales team can close the enquiries.",
                              "Landing-page changes and specialist tracking repairs are scoped separately when needed. We define ownership so campaign work, site changes and sales follow-up do not fall between teams."
                    ]
          },
          {
                    "heading": "Reporting that explains the next decision",
                    "body": [
                              "A review records spend, the agreed business outcomes, experiments and limitations. It should explain what changed and what the evidence supports doing next, including when there is not enough data.",
                              "Campaign management fees, ad spend and any additional creative, development or measurement work are identified in the proposal. Your business retains ownership of its advertising accounts."
                    ]
          }
]}
        {...serviceProofContent.ppc}
      />
      <section style={{ background: "var(--color-bg-card)", padding: "clamp(40px,6vw,64px) 0", borderTop: "1px solid var(--color-border)" }}>
        <div className="container" style={{ textAlign: "center", maxWidth: 640 }}>
          <span className="section-label">Free Tool</span>
          <h2 style={{ fontSize: "clamp(1.4rem,3vw,2rem)", fontWeight: 800, margin: "0.75rem 0" }}>Plan your ad budget with our free PPC calculator</h2>
          <p style={{ color: "var(--color-text-secondary)", margin: "0 auto 1.5rem", maxWidth: 520, lineHeight: 1.7 }}>See your recommended channel split, estimated leads, and cost per lead in seconds — then download the plan. Free and instant.</p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <a href="/free-ppc-budget-template/" className="btn btn-primary">Open the PPC Calculator →</a>
            <a href="/free-google-ads-audit/" className="btn btn-outline">Audit My Google Ads</a>
          </div>
        </div>
      </section>
      <FAQSection pageSlug="services/ppc" title="PPC & Google Ads FAQs" subtitle="Everything you need to know about our PPC management, ROAS expectations, and ad platforms." />
    </>
  );
}
