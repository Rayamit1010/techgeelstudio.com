import type { Metadata } from "next";
import ToolsClient from "./ToolsClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

const SITE = "https://techgeekstudio.com";

export const metadata: Metadata = {
  title: "Free Marketing Tools & Calculators",
  description: "Free marketing tools from TechGeekStudio: marketing ROI, website cost, SEO ROI, cost-per-lead and AI savings calculators, audit scorecards, an instant website audit and more. No signup.",
  keywords: "free marketing tools, marketing roi calculator, website cost calculator, seo roi calculator, cost per lead calculator, free seo tools india",
  alternates: { canonical: `${SITE}/tools` },
  openGraph: {
    type: "website",
    title: "Free Marketing Tools & Calculators — TechGeekStudio",
    description: "Practical, free calculators and resources to plan your growth — SEO ROI, CPL, AI savings, website audit and more.",
    url: `${SITE}/tools`,
    images: [{ url: `${SITE}/og/home.png`, width: 1200, height: 630, alt: "Free Marketing Tools — TechGeekStudio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Marketing Tools & Calculators | TechGeekStudio",
    description: "Practical, free calculators and resources to plan your growth — SEO ROI, CPL, AI savings, website audit and more.",
    images: [`${SITE}/og/home.png`],
  },
};

const itemListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  "name": "Free Marketing Tools",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "SEO ROI Calculator", "url": `${SITE}/tools/seo-roi-calculator` },
    { "@type": "ListItem", "position": 2, "name": "Cost Per Lead Calculator", "url": `${SITE}/tools/cost-per-lead-calculator` },
    { "@type": "ListItem", "position": 3, "name": "AI Automation Savings Calculator", "url": `${SITE}/tools/ai-agent-savings-calculator` },
    { "@type": "ListItem", "position": 4, "name": "Ad Budget Split Calculator", "url": `${SITE}/tools/ad-budget-calculator` },
    { "@type": "ListItem", "position": 5, "name": "AI Website Audit", "url": `${SITE}/free-website-audit` },
    { "@type": "ListItem", "position": 6, "name": "50-Point SEO Checklist", "url": `${SITE}/free-seo-checklist` },
    { "@type": "ListItem", "position": 7, "name": "PPC Budget Template", "url": `${SITE}/free-ppc-budget-template` },
    { "@type": "ListItem", "position": 8, "name": "Google Ads Audit Scorecard", "url": `${SITE}/free-google-ads-audit` },
    { "@type": "ListItem", "position": 9, "name": "Local SEO Audit Scorecard", "url": `${SITE}/free-local-seo-audit` },
    { "@type": "ListItem", "position": 10, "name": "Marketing ROI Calculator", "url": `${SITE}/tools/marketing-roi-calculator` },
    { "@type": "ListItem", "position": 11, "name": "Website Cost Calculator", "url": `${SITE}/tools/website-cost-calculator` },
  ],
};

export default function ToolsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Free Tools", url: `${SITE}/tools` },
      ]} />
      <ToolsClient />
    </>
  );
}
