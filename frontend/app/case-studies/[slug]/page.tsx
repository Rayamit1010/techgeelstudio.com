import type { Metadata } from "next";
import CaseStudyDetailClient from "./CaseStudyDetailClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

const SITE = "https://techgeekstudio.com";

const caseStudyMeta: Record<string, {
  title: string;
  description: string;
  keyword: string;
  result: string;
  industry: string;
  service: string;
  og: string;
}> = {
  "d2c-skincare-revenue-growth": {
    title: "340% Revenue Growth for D2C Skincare Brand | TechGeekStudio",
    description: "How TechGeekStudio helped a D2C skincare brand achieve 340% revenue growth with Shopify, CRM integration, and WhatsApp automation.",
    keyword: "d2c shopify ecommerce growth india",
    result: "340% Revenue Growth",
    industry: "D2C / E-commerce",
    service: "Shopify Development, CRM, WhatsApp Automation",
    og: "/og/portfolio.png",
  },
  "real-estate-saas-lead-generation": {
    title: "8× ROAS Real Estate Lead Generation Case Study | TechGeekStudio",
    description: "How we drove CPL from ₹4,200 to ₹680 and achieved 8× ROAS for a real estate SaaS platform using Google Ads and conversion optimisation.",
    keyword: "real estate digital marketing india",
    result: "8× ROAS, CPL ₹4,200 → ₹680",
    industry: "Real Estate / SaaS",
    service: "PPC, Google Ads, Conversion Optimisation",
    og: "/og/ppc.png",
  },
  "b2b-saas-pipeline-growth": {
    title: "754% MQL Growth for B2B SaaS Startup | TechGeekStudio",
    description: "Marketing automation and AI-powered retention helped this B2B SaaS startup achieve 754% MQL growth and a full sales pipeline rebuild in 8 months.",
    keyword: "b2b saas marketing automation india",
    result: "754% MQL Growth",
    industry: "B2B SaaS",
    service: "Marketing Automation, AI Content, CRM Integration",
    og: "/og/ai-automation.png",
  },
  "ecommerce-fashion-brand-seo": {
    title: "85K Monthly Organic Visitors for Fashion Brand | TechGeekStudio",
    description: "From zero SEO presence to 85,000 monthly organic visitors in 9 months for an Indian fashion e-commerce brand through content and technical SEO.",
    keyword: "ecommerce seo india fashion brand",
    result: "0 → 85,000 Monthly Organic Visitors",
    industry: "Fashion E-commerce",
    service: "SEO, Content Marketing, Technical SEO",
    og: "/og/seo.png",
  },
  "healthcare-clinic-local-seo": {
    title: "3× Clinic Bookings via Local SEO | TechGeekStudio",
    description: "Local SEO and Google Business Profile optimisation strategy that tripled clinic bookings for a multi-city healthcare chain across India.",
    keyword: "local seo healthcare india",
    result: "3× Clinic Bookings",
    industry: "Healthcare",
    service: "Local SEO, GMB Optimisation, Content",
    og: "/og/seo.png",
  },
  "automotive-ppc-campaign": {
    title: "12× Ad ROI for Luxury Car Detailing | TechGeekStudio",
    description: "Google Ads management and conversion rate optimisation achieving 12× ROI for a premium car detailing and automotive services brand in India.",
    keyword: "google ads automotive india",
    result: "12× Ad ROI",
    industry: "Automotive",
    service: "Google Ads, PPC, Conversion Optimisation",
    og: "/og/ppc.png",
  },
};

export async function generateStaticParams() {
  return Object.keys(caseStudyMeta).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const m = caseStudyMeta[slug] ?? {
    title: "Case Study | TechGeekStudio",
    description: "A TechGeekStudio client success story — real results, real growth.",
    keyword: "digital marketing case study india",
    result: "", industry: "", service: "",
    og: "/og/portfolio.png",
  };
  const ogImg = `${SITE}${m.og}`;
  return {
    title: m.title,
    description: m.description,
    keywords: m.keyword,
    alternates: { canonical: `${SITE}/case-studies/${slug}` },
    openGraph: {
      type: "article",
      title: m.title,
      description: m.description,
      url: `${SITE}/case-studies/${slug}`,
      images: [{ url: ogImg, width: 1200, height: 630, alt: m.title }],
    },
    twitter: { card: "summary_large_image", title: m.title, description: m.description, images: [ogImg] },
  };
}

export default async function CaseStudyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = caseStudyMeta[slug];
  const shortTitle = (m?.title || "Case Study").split("|")[0].trim();
  const pageUrl = `${SITE}/case-studies/${slug}`;

  // Article + CaseStudy structured data
  const articleSchema = m ? {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": m.title,
    "description": m.description,
    "image": `${SITE}${m.og}`,
    "author": {
      "@type": "Organization",
      "name": "TechGeekStudio",
      "url": SITE,
    },
    "publisher": {
      "@type": "Organization",
      "name": "TechGeekStudio",
      "logo": { "@type": "ImageObject", "url": `${SITE}/favicon-192x192.png` },
    },
    "mainEntityOfPage": { "@type": "WebPage", "@id": pageUrl },
    "about": {
      "@type": "Thing",
      "name": m.industry,
      "description": m.service,
    },
    "keywords": `${m.keyword}, case study, ${m.industry}, ${m.service}`,
  } : null;

  return (
    <>
      {articleSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
        />
      )}
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Case Studies", url: `${SITE}/case-studies` },
        { name: shortTitle, url: pageUrl },
      ]} />
      <CaseStudyDetailClient slug={slug} />
    </>
  );
}
