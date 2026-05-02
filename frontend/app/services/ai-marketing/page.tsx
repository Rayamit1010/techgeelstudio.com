import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "AI Marketing Services India | Predictive & Personalized Marketing", // template adds brand
  description: "AI-powered marketing that predicts customer behavior, personalizes campaigns at scale, and optimizes spend in real time. Smarter targeting, higher ROAS, less waste.",
  alternates: { canonical: "https://techgeekstudio.com/services/ai-marketing" },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "AI Marketing Services",
  description: "Predictive audience targeting, AI ad creative optimization, dynamic email personalization, and cross-channel attribution for maximum marketing ROAS.",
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
  color: "#FF3CAC",
  badge: "AI Marketing",
  title: "Marketing That",
  titleHighlight: "Thinks & Learns.",
  subtitle: "Stop guessing. Start predicting. Our AI marketing systems analyze your data, identify high-intent audiences, personalize every touchpoint, and optimize campaigns in real time — automatically.",
  heroStats: [
    { value: "4.8×", label: "Average ROAS Improvement" },
    { value: "-52%", label: "Cost Per Acquisition" },
    { value: "300%", label: "Campaign Personalization Scale" },
  ],
  services: [
    { title: "Predictive Audience Targeting", desc: "ML models that identify your highest-converting audience segments before you spend a single rupee on ads." },
    { title: "AI Ad Creative Optimization", desc: "Automated A/B testing of ad creatives, headlines, and CTAs — AI picks winners and shifts budget in real time." },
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
    { step: "04", title: "Launch & Learn", desc: "Deploy campaigns with AI optimization active from day one — the system learns and improves with every impression." },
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
