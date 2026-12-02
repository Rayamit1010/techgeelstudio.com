import type { Metadata } from "next";
import CplClient from "./CplClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import EmbedSnippet from "@/components/tools/EmbedSnippet";
import CalcExtras from "@/components/tools/CalcExtras";

const SITE = "https://techgeekstudio.com";

export const metadata: Metadata = {
  title: "Cost Per Lead Calculator (Free) — CPL, CAC & ROAS",
  description: "Free cost-per-lead calculator. Enter your ad spend, clicks, conversion rate and customer value to get your CPL, cost per customer (CAC), ROAS and gross profit instantly.",
  keywords: "cost per lead calculator, cpl calculator, cac calculator, roas calculator, ad spend calculator india",
  alternates: { canonical: `${SITE}/tools/cost-per-lead-calculator` },
  openGraph: {
    type: "website",
    title: "Free Cost Per Lead Calculator — TechGeekStudio",
    description: "Work out your CPL, cost per customer and return on ad spend in seconds. Free, no signup.",
    url: `${SITE}/tools/cost-per-lead-calculator`,
    images: [{ url: `${SITE}/og/ppc.png`, width: 1200, height: 630, alt: "Free Cost Per Lead Calculator — TechGeekStudio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Cost Per Lead Calculator | TechGeekStudio",
    description: "Work out your CPL, cost per customer and return on ad spend in seconds. Free, no signup.",
    images: [`${SITE}/og/ppc.png`],
  },
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Cost Per Lead Calculator",
  "url": `${SITE}/tools/cost-per-lead-calculator`,
  "applicationCategory": "BusinessApplication",
  "operatingSystem": "Any (web browser)",
  "description": "A free calculator for cost per lead (CPL), cost per customer (CAC), return on ad spend (ROAS) and gross profit based on ad spend, clicks, conversion rate, close rate and customer value.",
  "provider": { "@type": "Organization", "name": "TechGeekStudio", "url": SITE },
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "INR" },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    { "@type": "Question", "name": "How do you calculate cost per lead?", "acceptedAnswer": { "@type": "Answer", "text": "Cost per lead equals total ad spend divided by the number of leads generated. This tool derives leads from your clicks and landing-page conversion rate, so CPL = ad spend ÷ (clicks × conversion rate)." } },
    { "@type": "Question", "name": "What is the difference between CPL and CAC?", "acceptedAnswer": { "@type": "Answer", "text": "CPL (cost per lead) is what you pay for an enquiry. CAC (customer acquisition cost) is what you pay for a paying customer, so it accounts for your lead-to-customer close rate. CAC is always higher than CPL." } },
    { "@type": "Question", "name": "What is a good ROAS?", "acceptedAnswer": { "@type": "Answer", "text": "A break-even ROAS depends on your margins, but many businesses target 3× or higher on cold traffic. Below roughly 1.5–2× the campaign often loses money after delivery costs unless customers repeat-purchase." } },
    { "@type": "Question", "name": "Is this cost per lead calculator free?", "acceptedAnswer": { "@type": "Answer", "text": "Yes, it is completely free and runs instantly in your browser with no signup, and your inputs never leave your device." } },
  ],
};

export default function CplPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Free Tools", url: `${SITE}/tools` },
        { name: "Cost Per Lead Calculator", url: `${SITE}/tools/cost-per-lead-calculator` },
      ]} />
      <CplClient />
      <EmbedSnippet slug="cost-per-lead-calculator" />
      <CalcExtras current="/tools/cost-per-lead-calculator/" faqs={faqSchema.mainEntity} />
    </>
  );
}
