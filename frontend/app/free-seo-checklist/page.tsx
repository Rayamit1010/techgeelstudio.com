import type { Metadata } from "next";
import FreeSeoChecklistClient from "./FreeSeoChecklistClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

const SITE = "https://techgeekstudio.com";

export const metadata: Metadata = {
  title: "Free SEO Audit Checklist (50-Point PDF) | TechGeekStudio",
  description: "Download our free 50-point SEO audit checklist — the exact framework we use before client engagements. Technical SEO, on-page, content, links, local SEO & conversion. Instant PDF.",
  keywords: "free seo checklist, seo audit checklist pdf, seo checklist 2026, website seo checklist, on-page seo checklist",
  alternates: { canonical: `${SITE}/free-seo-checklist` },
  openGraph: {
    type: "website",
    title: "Free 50-Point SEO Audit Checklist (PDF) — TechGeekStudio",
    description: "The exact 50-point framework our team uses to audit websites. Free, printable PDF — instant download.",
    url: `${SITE}/free-seo-checklist`,
    images: [{ url: `${SITE}/og/seo.png`, width: 1200, height: 630, alt: "Free 50-Point SEO Audit Checklist — TechGeekStudio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free 50-Point SEO Audit Checklist (PDF) | TechGeekStudio",
    description: "The exact framework our team uses to audit websites. Free printable PDF — instant download.",
    images: [`${SITE}/og/seo.png`],
  },
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Free 50-Point SEO Audit Checklist",
  "description": "A free, printable 50-point SEO audit checklist covering technical SEO, on-page SEO, content, off-page authority, local SEO, and conversion — the framework TechGeekStudio uses before client engagements.",
  "provider": { "@type": "Organization", "name": "TechGeekStudio", "url": SITE },
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "INR", "availability": "https://schema.org/InStock", "description": "Free downloadable SEO checklist — no payment required." },
  "serviceType": "SEO Checklist",
  "areaServed": "India",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Is the SEO checklist really free?",
      "acceptedAnswer": { "@type": "Answer", "text": "Yes — it is completely free. Enter your name and email and the 50-point checklist PDF downloads instantly. No payment or credit card required." },
    },
    {
      "@type": "Question",
      "name": "What does the SEO checklist cover?",
      "acceptedAnswer": { "@type": "Answer", "text": "It covers 50 actionable checks across six areas: technical SEO, on-page SEO, content and keywords, off-page authority and links, local SEO, and UX/speed/conversion — plus a scoring guide to benchmark your site." },
    },
    {
      "@type": "Question",
      "name": "What format is the checklist in?",
      "acceptedAnswer": { "@type": "Answer", "text": "It is a clean, printable PDF. You can print it, tick the boxes by hand, and share it with your team or marketing agency." },
    },
    {
      "@type": "Question",
      "name": "Can you audit my website for me instead?",
      "acceptedAnswer": { "@type": "Answer", "text": "Yes. If you would rather we run the audit, request a free professional SEO and growth audit at techgeekstudio.com/free-audit and we will deliver detailed findings and a prioritised 90-day plan." },
    },
  ],
};

export default function FreeSeoChecklistPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Free SEO Audit Checklist", url: `${SITE}/free-seo-checklist` },
      ]} />
      <FreeSeoChecklistClient />
    </>
  );
}
