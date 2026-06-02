import type { Metadata } from "next";
import FreeAuditClient from "./FreeAuditClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

const SITE = "https://techgeekstudio.com";

export const metadata: Metadata = {
  title: "Free Website SEO Audit | TechGeekStudio — Instant Analysis",
  description: "Get a free, in-depth audit of your website's SEO, speed, UX, and conversion potential. AI-powered analysis with actionable insights delivered in 24 hours.",
  keywords: "free seo audit, free website audit india, free seo analysis, website performance audit",
  alternates: { canonical: `${SITE}/free-audit` },
  openGraph: {
    type: "website",
    title: "Free Website SEO Audit — TechGeekStudio",
    description: "Free AI-powered SEO, speed & conversion audit. Actionable insights in 24 hours — no commitment.",
    url: `${SITE}/free-audit`,
    images: [{ url: `${SITE}/og/home.png`, width: 1200, height: 630, alt: "Free Website SEO Audit — TechGeekStudio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Website SEO Audit | TechGeekStudio",
    description: "Free AI-powered SEO, speed & conversion audit. Insights in 24 hours.",
    images: [`${SITE}/og/home.png`],
  },
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Free Website SEO Audit",
  "description": "A comprehensive AI-powered audit of your website covering SEO health, page speed, UX quality, conversion potential, and technical issues — delivered free in 24 hours.",
  "provider": {
    "@type": "Organization",
    "name": "TechGeekStudio",
    "url": SITE,
  },
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "INR",
    "availability": "https://schema.org/InStock",
    "description": "Free website SEO audit — no credit card required.",
  },
  "serviceType": "SEO Audit",
  "areaServed": "India",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Is the website audit really free?",
      "acceptedAnswer": { "@type": "Answer", "text": "Yes, completely free. No credit card or payment required. We audit your website and deliver a detailed report within 24 hours." },
    },
    {
      "@type": "Question",
      "name": "What does the free audit cover?",
      "acceptedAnswer": { "@type": "Answer", "text": "Our audit covers technical SEO, page speed (Core Web Vitals), on-page SEO issues, keyword opportunities, UX quality, and conversion bottlenecks." },
    },
    {
      "@type": "Question",
      "name": "How long does the audit take?",
      "acceptedAnswer": { "@type": "Answer", "text": "We deliver your audit report within 24 hours of submission. For most websites, results are ready in 2–4 hours." },
    },
  ],
};

export default function FreeAuditPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Free Website SEO Audit", url: `${SITE}/free-audit` },
      ]} />
      <FreeAuditClient />
    </>
  );
}
