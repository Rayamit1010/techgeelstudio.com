import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "AI Marketing Services India | GEO, AEO & AI SEO", // template adds brand
  description: "Rank in ChatGPT, Perplexity, and Google AI Overviews. Our AI marketing stack covers GEO, AEO, predictive analytics, and automated campaign optimization.",
  alternates: { canonical: "https://techgeekstudio.com/services/ai-marketing" },
  openGraph: {
    title: "AI Marketing Services India | GEO, AEO & AI SEO | TechGeekStudio",
    description: "Rank in ChatGPT, Perplexity, and Google AI Overviews. GEO, AEO, predictive analytics, and automated campaign optimization.",
    url: "https://techgeekstudio.com/services/ai-marketing",
    images: [{ url: "https://techgeekstudio.com/og/ai-marketing.png", width: 1200, height: 630, alt: "TechGeekStudio AI Marketing" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Marketing Services India | GEO, AEO & AI SEO | TechGeekStudio",
    description: "Rank in ChatGPT, Perplexity, and Google AI Overviews. GEO, AEO & automated campaign optimization.",
    images: ["https://techgeekstudio.com/og/ai-marketing.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "AI Marketing Services",
  description: "AI-assisted audience research, ad creative testing, dynamic email personalization, and cross-channel reporting.",
  url: "https://techgeekstudio.com/services/ai-marketing",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: "30000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "AI Marketing", item: "https://techgeekstudio.com/services/ai-marketing" },
  ],
};

const data = {
  hideSchemas: true,
  color: "#FF3CAC",
  badge: "AI Marketing",
  title: "Marketing That",
  titleHighlight: "Thinks & Learns.",
  subtitle: "Stop guessing. Start learning faster. Our AI-assisted marketing workflows analyze your data, surface useful audiences, personalize touchpoints, and support campaign optimization.",
  heroStats: [
    { value: "AI", label: "Audience Research" },
    { value: "Variants", label: "Creative Testing" },
    { value: "Reports", label: "Insight Summaries" },
  ],
  services: [
    { title: "Predictive Audience Targeting", desc: "ML models that identify your highest-converting audience segments before you spend a single rupee on ads." },
    { title: "AI Ad Creative Optimization", desc: "AI-assisted A/B testing of ad creatives, headlines, and CTAs so your team can identify winners faster." },
    { title: "Personalized Email Marketing", desc: "Dynamic email content that changes based on each subscriber's behavior, preferences, and stage in the buyer journey." },
    { title: "AI-Powered Retargeting", desc: "Smart retargeting that shows the right ad to the right person at the right moment — not just everyone who visited your site." },
    { title: "Customer Lifetime Value Prediction", desc: "Identify your highest-LTV customers early and allocate marketing budget where it will generate the most long-term revenue." },
    { title: "Churn Prediction & Prevention", desc: "AI detects early churn signals and triggers personalized retention campaigns before customers leave." },
    { title: "Dynamic Pricing & Promotions", desc: "AI-driven pricing that responds to demand, competition, and customer segments to maximize revenue and conversion." },
    { title: "Cross-Channel Attribution", desc: "True multi-touch attribution using ML — understand exactly which channels and touchpoints drive revenue, not just last click." },
  ],
  process: [
    { step: "01", title: "Data Audit & Integration", desc: "Connect all your data sources — CRM, ads, website, email — into a unified customer data platform." },
    { step: "02", title: "AI Model Setup", desc: "Build and train predictive models specific to your business: conversion prediction, churn, LTV, and segment clustering." },
    { step: "03", title: "Campaign Architecture", desc: "Design AI-driven campaign structures with dynamic creative, automated rules, and budget optimization logic." },
    { step: "04", title: "Launch & Learn", desc: "Deploy campaigns with AI-assisted optimization support from day one, then refine based on real performance signals." },
    { step: "05", title: "Insights & Scale", desc: "Weekly AI-generated reports with actionable insights, plus continuous budget reallocation to maximize returns." },
  ],
  faq: [],
};

export default function AiMarketingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate {...data} />
      <FAQSection pageSlug="services/ai-marketing" title="AI Marketing FAQs" subtitle="Questions about AI-powered marketing, predictive targeting, and campaign optimization." />
    </>
  );
}
