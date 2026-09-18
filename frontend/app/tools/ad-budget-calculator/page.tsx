import type { Metadata } from "next";
import AdBudgetClient from "./AdBudgetClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import EmbedSnippet from "@/components/tools/EmbedSnippet";
import CalcExtras from "@/components/tools/CalcExtras";

const SITE = "https://techgeekstudio.com";

export const metadata: Metadata = {
  title: "Ad Budget Calculator (Free) — Google vs Meta Split",
  description: "Free ad budget split calculator. Split your monthly budget between Google Ads and Meta (Facebook/Instagram) and compare the leads, clicks and cost per lead each channel returns.",
  keywords: "ad budget calculator, google vs meta ads budget, ppc budget calculator, facebook ads budget calculator, ad spend split calculator",
  alternates: { canonical: `${SITE}/tools/ad-budget-calculator` },
  openGraph: {
    type: "website",
    title: "Free Ad Budget Split Calculator — TechGeekStudio",
    description: "Split your budget between Google and Meta and compare leads and cost per lead. Free, instant.",
    url: `${SITE}/tools/ad-budget-calculator`,
    images: [{ url: `${SITE}/og/ppc.png`, width: 1200, height: 630, alt: "Free Ad Budget Split Calculator — TechGeekStudio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Ad Budget Split Calculator | TechGeekStudio",
    description: "Split your budget between Google and Meta and compare leads and cost per lead. Free, instant.",
    images: [`${SITE}/og/ppc.png`],
  },
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Ad Budget Split Calculator",
  "url": `${SITE}/tools/ad-budget-calculator`,
  "applicationCategory": "BusinessApplication",
  "operatingSystem": "Any (web browser)",
  "description": "A free calculator that splits a monthly advertising budget between Google Ads and Meta Ads and estimates the clicks, leads and cost per lead for each channel plus a blended figure.",
  "provider": { "@type": "Organization", "name": "TechGeekStudio", "url": SITE },
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "INR" },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    { "@type": "Question", "name": "How should I split my budget between Google and Meta ads?", "acceptedAnswer": { "@type": "Answer", "text": "Start where the intent is. Lead-gen and service businesses often begin around 60% Google / 40% Meta because Google captures existing demand; D2C and visual brands frequently flip it. Then shift budget toward whichever channel returns the lower cost per lead in your account." } },
    { "@type": "Question", "name": "How do I calculate cost per lead by channel?", "acceptedAnswer": { "@type": "Answer", "text": "For each channel, divide its spend by the leads it produces. This tool derives leads from spend ÷ cost-per-click × landing-page conversion rate, then divides each channel's spend by its leads to give a per-channel and blended cost per lead." } },
    { "@type": "Question", "name": "Is Meta cheaper than Google Ads?", "acceptedAnswer": { "@type": "Answer", "text": "Meta usually has a lower cost per click but a lower conversion rate, while Google costs more per click but converts higher intent. The cheaper channel is the one with the lower cost per lead for your business, which this calculator lets you compare directly." } },
    { "@type": "Question", "name": "Is this ad budget calculator free?", "acceptedAnswer": { "@type": "Answer", "text": "Yes, it is completely free and runs instantly in your browser with no signup, and your inputs never leave your device." } },
  ],
};

export default function AdBudgetPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Free Tools", url: `${SITE}/tools` },
        { name: "Ad Budget Calculator", url: `${SITE}/tools/ad-budget-calculator` },
      ]} />
      <AdBudgetClient />
      <EmbedSnippet slug="ad-budget-calculator" />
      <CalcExtras current="/tools/ad-budget-calculator/" faqs={faqSchema.mainEntity} />
    </>
  );
}
