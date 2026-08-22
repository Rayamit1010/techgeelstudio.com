import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "PPC & Google Ads Management | TechGeekStudio",
  description: "Expert PPC management for Google Ads, Meta Ads & more. Average 12.4x ROAS. Certified experts managing ₹15Cr+ in ad spend.",
  openGraph: {
    title: "PPC & Google Ads Management | TechGeekStudio",
    description: "Expert PPC management for Google Ads, Meta Ads & more. Average 12.4x ROAS. Certified experts managing ₹15Cr+ in ad spend.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "PPC & Google Ads Management | TechGeekStudio" }],
  },
  alternates: { canonical: "https://techgeekstudio.com/services/ppc/" },
};

export default function PpcServicePage() {

  const serviceSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "name": "PPC & Google Ads Management",
      "description": "Expert PPC management on Google, Meta, LinkedIn and YouTube to maximise your ROAS and reduce cost per lead.",
      "serviceType": "AdvertisingService",
      "provider": {
        "@type": "LocalBusiness",
        "name": "TechGeekStudio",
        "url": "https://techgeekstudio.com",
        "telephone": "+91-9354223369",
        "address": {
          "@type": "PostalAddress",
          "addressCountry": "IN",
          "addressRegion": "Delhi"
        }
      },
      "areaServed": {
        "@type": "Country",
        "name": "India"
      },
      "url": "https://techgeekstudio.com/services/ppc/",
      "offers": {
        "@type": "Offer",
        "priceCurrency": "INR",
        "availability": "https://schema.org/InStock"
      }
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://techgeekstudio.com/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Services",
          "item": "https://techgeekstudio.com/services/"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "PPC & Google Ads Management",
          "item": "https://techgeekstudio.com/services/ppc/"
        }
      ]
    }
  ]
};

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <ServiceDetailTemplate
        color="#7B2FFF"
        badge="PPC & Paid Ads"
        title="Every Ad Rupee,"
        titleHighlight="Engineered for ROI."
        subtitle="Stop burning budget on underperforming campaigns. Our AI-powered paid media system finds winning audiences, eliminates waste, and scales what works."
        heroStats={[
          { value: "12.4x", label: "Peak ROAS Achieved" },
          { value: "-61%", label: "Avg. CPA Reduction" },
          { value: "₹15Cr+", label: "Ad Spend Managed" },
        ]}
        services={[
          { title: "Google Search Ads", desc: "Intent-driven search campaigns with AI-optimized bid strategies, negative keyword sculpting, and ad copy testing." },
          { title: "Google Shopping", desc: "Product feed optimization, Smart Shopping campaigns, and Performance Max setup for e-commerce brands." },
          { title: "Meta (Facebook/Instagram) Ads", desc: "Audience strategy, creative testing frameworks, and pixel optimization for awareness through retargeting." },
          { title: "YouTube Advertising", desc: "Video ad strategy, targeting, and optimization for brand awareness and direct response campaigns." },
          { title: "Display & Remarketing", desc: "Strategic retargeting across Google Display Network to recapture lost visitors and push them to convert." },
          { title: "Landing Page Optimization", desc: "Conversion rate optimization for your ad landing pages — because getting clicks is only half the battle." },
          { title: "Competitor Ad Intelligence", desc: "We monitor competitor ads, keywords, and landing pages to find gaps you can exploit for lower CPA." },
          { title: "Bi-weekly Reporting", desc: "Detailed reports showing spend, ROAS, conversions, CPA, and actionable insights every two weeks." },
        ]}
        process={[
          { step: "01", title: "Account Audit", desc: "Deep analysis of current campaigns, wasted spend, quality scores, and audience gaps." },
          { step: "02", title: "Strategy Build", desc: "New campaign architecture, keyword themes, audience segments, and bid strategy selection." },
          { step: "03", title: "Launch & Test", desc: "Systematic A/B testing of ad copy, landing pages, and audience targeting." },
          { step: "04", title: "Optimize & Scale", desc: "AI-driven optimization. Scale winning ad sets, pause losers, reallocate budget dynamically." },
          { step: "05", title: "Report & Expand", desc: "Bi-weekly performance reviews with new opportunities identified each cycle." },
        ]}
        faq={[]}
      />
      <FAQSection pageSlug="services/ppc" title="PPC & Google Ads FAQs" subtitle="Everything you need to know about our PPC management, ROAS expectations, and ad platforms." />
    </>
  );
}
