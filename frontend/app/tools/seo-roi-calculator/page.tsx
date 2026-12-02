import type { Metadata } from "next";
import SeoRoiClient from "./SeoRoiClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import EmbedSnippet from "@/components/tools/EmbedSnippet";
import CalcExtras from "@/components/tools/CalcExtras";

const SITE = "https://techgeekstudio.com";

export const metadata: Metadata = {
  title: "SEO ROI Calculator (Free) — Estimate Your Return",
  description: "Free SEO ROI calculator for India. Enter your keyword volume, conversion rate and customer value to estimate the leads, customers, revenue and ROI organic search can deliver on your SEO spend.",
  keywords: "seo roi calculator, seo return on investment, seo revenue calculator, seo cost calculator india, seo roi tool",
  alternates: { canonical: `${SITE}/tools/seo-roi-calculator` },
  openGraph: {
    type: "website",
    title: "Free SEO ROI Calculator — TechGeekStudio",
    description: "Estimate the leads, customers and revenue SEO can return on your investment. Free, instant, no signup.",
    url: `${SITE}/tools/seo-roi-calculator`,
    images: [{ url: `${SITE}/og/seo.png`, width: 1200, height: 630, alt: "Free SEO ROI Calculator — TechGeekStudio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free SEO ROI Calculator | TechGeekStudio",
    description: "Estimate the leads, customers and revenue SEO can return on your investment. Free, instant, no signup.",
    images: [`${SITE}/og/seo.png`],
  },
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "SEO ROI Calculator",
  "url": `${SITE}/tools/seo-roi-calculator`,
  "applicationCategory": "BusinessApplication",
  "operatingSystem": "Any (web browser)",
  "description": "A free calculator that estimates the leads, customers, revenue and ROI organic SEO can deliver based on keyword volume, conversion rate, close rate and customer value.",
  "provider": { "@type": "Organization", "name": "TechGeekStudio", "url": SITE },
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "INR" },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    { "@type": "Question", "name": "How is SEO ROI calculated?", "acceptedAnswer": { "@type": "Answer", "text": "SEO ROI is (revenue generated from organic search minus SEO investment) divided by SEO investment, expressed as a percentage. This tool models it by chaining searches → clicks → leads → customers → revenue using your click-through rate, conversion rate, close rate and average customer value." } },
    { "@type": "Question", "name": "Is this SEO ROI calculator free?", "acceptedAnswer": { "@type": "Answer", "text": "Yes, it is completely free and runs instantly in your browser with no signup. Your inputs never leave your device." } },
    { "@type": "Question", "name": "How long before SEO shows ROI?", "acceptedAnswer": { "@type": "Answer", "text": "SEO usually takes months rather than weeks to move rankings, depending on competition and where your site starts. The calculator shows the monthly return once your target rankings are reached, so use conservative inputs for the early months." } },
    { "@type": "Question", "name": "What is a good SEO ROI?", "acceptedAnswer": { "@type": "Answer", "text": "It varies widely by market and starting point. Because organic clicks are unpaid, the return can grow as rankings improve, but that takes time. If the calculator shows a positive ROI on conservative inputs, SEO is worth a closer look for your business." } },
  ],
};

export default function SeoRoiPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Free Tools", url: `${SITE}/tools` },
        { name: "SEO ROI Calculator", url: `${SITE}/tools/seo-roi-calculator` },
      ]} />
      <SeoRoiClient />
      <EmbedSnippet slug="seo-roi-calculator" />
      <CalcExtras current="/tools/seo-roi-calculator/" faqs={faqSchema.mainEntity} />
    </>
  );
}
