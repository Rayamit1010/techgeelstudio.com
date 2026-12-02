import type { Metadata } from "next";
import AiSavingsClient from "./AiSavingsClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import EmbedSnippet from "@/components/tools/EmbedSnippet";
import CalcExtras from "@/components/tools/CalcExtras";

const SITE = "https://techgeekstudio.com";

export const metadata: Metadata = {
  title: "AI Automation Savings Calculator (Free) — ROI & Payback",
  description: "Free AI automation savings calculator. Estimate how much an AI agent could save on repetitive work, net of running and build costs, plus payback period, hours freed and year-1 ROI.",
  keywords: "ai automation savings calculator, ai agent roi calculator, ai cost savings calculator, automation roi, ai payback calculator",
  alternates: { canonical: `${SITE}/tools/ai-agent-savings-calculator` },
  openGraph: {
    type: "website",
    title: "Free AI Automation Savings Calculator — TechGeekStudio",
    description: "Estimate the net savings, payback and ROI of automating repetitive work with an AI agent. Free, instant.",
    url: `${SITE}/tools/ai-agent-savings-calculator`,
    images: [{ url: `${SITE}/og/ai-agents.png`, width: 1200, height: 630, alt: "Free AI Automation Savings Calculator — TechGeekStudio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free AI Automation Savings Calculator | TechGeekStudio",
    description: "Estimate the net savings, payback and ROI of automating repetitive work with an AI agent. Free, instant.",
    images: [`${SITE}/og/ai-agents.png`],
  },
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "AI Automation Savings Calculator",
  "url": `${SITE}/tools/ai-agent-savings-calculator`,
  "applicationCategory": "BusinessApplication",
  "operatingSystem": "Any (web browser)",
  "description": "A free calculator that estimates the net monthly and annual savings, payback period, hours freed and year-one ROI of automating repetitive work with an AI agent.",
  "provider": { "@type": "Organization", "name": "TechGeekStudio", "url": SITE },
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "INR" },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    { "@type": "Question", "name": "How much can AI automation save a business?", "acceptedAnswer": { "@type": "Answer", "text": "Savings depend on how much repetitive, rules-based work your team does. This calculator estimates it as the share of labour cost AI can take over, minus the AI solution's running cost. Support replies, lead qualification and reporting are common places to start." } },
    { "@type": "Question", "name": "Does AI replace employees?", "acceptedAnswer": { "@type": "Answer", "text": "Usually it augments rather than replaces them — it takes over a share of repetitive tasks so your team focuses on higher-value work. That is why this calculator values a percentage of tasks automated, not entire salaries." } },
    { "@type": "Question", "name": "How is AI automation payback calculated?", "acceptedAnswer": { "@type": "Answer", "text": "Payback period is the one-time build cost divided by the net monthly saving (automatable labour cost minus the AI's monthly running cost). How quickly depends on the build cost and how much work the automation takes over." } },
    { "@type": "Question", "name": "Is this AI savings calculator free?", "acceptedAnswer": { "@type": "Answer", "text": "Yes, it is completely free and runs instantly in your browser with no signup, and your inputs never leave your device." } },
  ],
};

export default function AiSavingsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Free Tools", url: `${SITE}/tools` },
        { name: "AI Automation Savings Calculator", url: `${SITE}/tools/ai-agent-savings-calculator` },
      ]} />
      <AiSavingsClient />
      <EmbedSnippet slug="ai-agent-savings-calculator" />
      <CalcExtras current="/tools/ai-agent-savings-calculator/" faqs={faqSchema.mainEntity} />
    </>
  );
}
