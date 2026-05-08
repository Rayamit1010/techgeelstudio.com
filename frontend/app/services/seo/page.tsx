import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "SEO Services India | Rank #1 on Google | TechGeekStudio",
  description: "AI-powered SEO services that guarantee 40% organic traffic growth in 90 days. Technical SEO, content strategy, link building & local SEO.",
  openGraph: {
    title: "SEO Services India | Rank #1 on Google | TechGeekStudio",
    description: "AI-powered SEO services that guarantee 40% organic traffic growth in 90 days. Technical SEO, content strategy, link building & local SEO.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "SEO Services India | Rank #1 on Google | TechGeekStudio" }],
  },
  alternates: { canonical: "https://techgeekstudio.com/services/seo" },
};

const seoData = {
  color: "#0AFF9D",
  badge: "SEO Services",
  title: "Rank #1 on Google.",
  titleHighlight: "Own Your Niche.",
  subtitle: "AI-driven SEO that delivers measurable rankings, organic traffic, and revenue — not just rankings for keywords nobody searches.",
  heroStats: [
    { value: "+340%", label: "Avg. Traffic Increase" },
    { value: "127+", label: "#1 Rankings Delivered" },
    { value: "90 Days", label: "Results Timeline" },
  ],
  services: [
    { title: "Technical SEO Audit", desc: "80-point technical audit covering Core Web Vitals, crawlability, site architecture, schema markup, and mobile optimization." },
    { title: "Keyword Strategy & Research", desc: "AI-powered keyword research identifying high-intent, commercially-valuable terms your competitors haven't found yet." },
    { title: "On-Page Optimization", desc: "Systematic optimization of every page — titles, meta descriptions, heading structure, internal linking, and content depth." },
    { title: "Content Strategy & Creation", desc: "SEO-driven content calendar with pillar pages, topic clusters, and long-form content that builds topical authority." },
    { title: "Link Building", desc: "White-hat link acquisition through digital PR, content promotion, and relationship-based outreach. Zero PBN links — ever." },
    { title: "Local SEO", desc: "Google Business Profile optimization, local citations, and geo-targeted content for location-based businesses." },
    { title: "E-Commerce SEO", desc: "Category optimization, product schema, faceted navigation, and Merchant Center integration for online stores." },
    { title: "AI SEO Autopilot", desc: "Our proprietary tool monitors rankings daily, identifies opportunities, and recommends optimizations in real-time." },
  ],
  process: [
    { step: "01", title: "Full SEO Audit", desc: "Comprehensive technical, content, and competitive analysis to build the foundation." },
    { step: "02", title: "Strategy Blueprint", desc: "Custom SEO roadmap with priority actions, keyword targets, and 90-day projections." },
    { step: "03", title: "On-Page & Technical", desc: "Fix technical issues, optimize existing pages, and build content architecture." },
    { step: "04", title: "Content & Links", desc: "Publish optimized content and build high-authority backlinks continuously." },
    { step: "05", title: "Track & Scale", desc: "Weekly rank tracking, monthly reporting, continuous optimization and expansion." },
  ],
  faq: [],
};

export default function SeoServicePage() {
  return (
    <>
      <ServiceDetailTemplate {...seoData} />
      <FAQSection pageSlug="services/seo" title="SEO Services FAQs" subtitle="Detailed answers about our AI-powered SEO services, timelines, and what to expect." />
    </>
  );
}
