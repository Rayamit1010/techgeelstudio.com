import type { Metadata } from "next";
import PpcBudgetClient from "./PpcBudgetClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

const SITE = "https://techgeekstudio.com";

export const metadata: Metadata = {
  title: "Free PPC Budget Calculator & Template | TechGeekStudio",
  description:
    "Free PPC budget calculator for Google & Meta Ads. Enter your budget, CPC and conversion rate to get a recommended channel split, estimated leads, and cost per lead — then download the plan.",
  keywords: "ppc budget calculator, google ads budget calculator, ppc budget template, meta ads budget, cost per lead calculator",
  alternates: { canonical: `${SITE}/free-ppc-budget-template` },
  openGraph: {
    type: "website",
    title: "Free PPC Budget Calculator & Template — TechGeekStudio",
    description: "Plan your Google & Meta ad budget in seconds: channel split, estimated leads, and cost per lead. Free, instant.",
    url: `${SITE}/free-ppc-budget-template`,
    images: [{ url: `${SITE}/og/ppc.png`, width: 1200, height: 630, alt: "Free PPC Budget Calculator — TechGeekStudio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free PPC Budget Calculator & Template | TechGeekStudio",
    description: "Channel split, estimated leads & cost per lead for your Google/Meta ad budget — free and instant.",
    images: [`${SITE}/og/ppc.png`],
  },
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Free PPC Budget Calculator & Template",
  "description": "A free calculator that recommends a Google/Meta ad channel split and estimates clicks, leads, and cost per lead from your budget, CPC, and conversion rate.",
  "provider": { "@type": "Organization", "name": "TechGeekStudio", "url": SITE },
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "INR", "availability": "https://schema.org/InStock" },
  "serviceType": "PPC Budgeting Tool",
  "areaServed": "India",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How much should I budget for PPC?",
      "acceptedAnswer": { "@type": "Answer", "text": "It depends on your cost-per-click and conversion rate. Use the calculator: enter a budget, your average CPC, and conversion rate to see how many clicks and leads it should produce and your cost per lead. We generally recommend a minimum of ₹30,000/month for Google Ads to give the algorithm enough data to optimise." },
    },
    {
      "@type": "Question",
      "name": "How is cost per lead calculated?",
      "acceptedAnswer": { "@type": "Answer", "text": "Cost per lead = total budget ÷ number of leads. Leads = clicks × conversion rate, and clicks = budget ÷ average cost-per-click. The calculator does this automatically as you type." },
    },
    {
      "@type": "Question",
      "name": "How should I split my budget across channels?",
      "acceptedAnswer": { "@type": "Answer", "text": "For lead generation we typically weight toward Google Search (high intent) plus Meta and remarketing. For online sales we weight toward Performance Max/Shopping and Meta. The calculator suggests a split based on your selected goal as a sensible starting point." },
    },
    {
      "@type": "Question",
      "name": "Are these estimates accurate?",
      "acceptedAnswer": { "@type": "Answer", "text": "They are directional estimates to help you plan. Real performance depends on your industry, offer, targeting, ad quality, and conversion tracking. For a precise plan, request the free specialist review." },
    },
  ],
};

export default function PpcBudgetTemplatePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Free PPC Budget Calculator", url: `${SITE}/free-ppc-budget-template` },
      ]} />
      <PpcBudgetClient />
    </>
  );
}
