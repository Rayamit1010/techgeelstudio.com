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
  offers: { "@type": "Offer", price: "20000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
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
        color="#7B2FFF"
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
        {...serviceProofContent.ppc}
      />
      <FAQSection pageSlug="services/ppc" title="PPC & Google Ads FAQs" subtitle="Everything you need to know about our PPC management, ROAS expectations, and ad platforms." />
    </>
  );
}
