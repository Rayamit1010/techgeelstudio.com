import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import { serviceProofContent } from "@/lib/proof-data";
import { generateFAQPageSchema, generateBreadcrumbSchema, generateServiceSchema } from "@/lib/schema-utils";
import { faqData } from "@/lib/faq-data";

export const metadata: Metadata = {
  title: "SEO Services India | Rank Higher, Drive More Leads", // template adds brand
  description: "Data-driven SEO services across technical audits, keyword strategy, on-page optimization, link building, and local SEO. Clients see ranking results within 90 days.",
  alternates: { canonical: "https://techgeekstudio.com/services/seo" },
  openGraph: {
    title: "SEO Services India | Rank Higher, Drive More Leads | TechGeekStudio",
    description: "Data-driven SEO services across technical audits, keyword strategy, on-page optimization, and local SEO. Ranking results within 90 days.",
    url: "https://techgeekstudio.com/services/seo",
    images: [{ url: "https://techgeekstudio.com/og/seo.png", width: 1200, height: 630, alt: "TechGeekStudio SEO Services" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SEO Services India | Technical SEO, Content & Local SEO | TechGeekStudio",
    description: "AI-assisted SEO for technical cleanup, content strategy, internal links, and local SEO.",
    images: ["https://techgeekstudio.com/og/seo.png"],
  },
};

const seoData = {
  hideSchemas: true,
  color: "#0AFF9D",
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
  offers: { "@type": "Offer", price: "15000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = generateBreadcrumbSchema([
  { name: "Home", url: "https://techgeekstudio.com" },
  { name: "Services", url: "https://techgeekstudio.com/services" },
  { name: "SEO Services", url: "https://techgeekstudio.com/services/seo" },
]);

const faqJsonLd = generateFAQPageSchema(
  faqData["services/seo"] || [],
  "https://techgeekstudio.com/services/seo"
);

export default function SeoServicePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <ServiceDetailTemplate {...seoData} />
      <FAQSection pageSlug="services/seo" title="SEO Services FAQs" subtitle="Detailed answers about our AI-powered SEO services, timelines, and what to expect." />
    </>
  );
}
