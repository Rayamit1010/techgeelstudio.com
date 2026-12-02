import type { Metadata } from "next";
import MarketingRoiClient from "./MarketingRoiClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import EmbedSnippet from "@/components/tools/EmbedSnippet";
import CalcExtras from "@/components/tools/CalcExtras";

const SITE = "https://techgeekstudio.com";
const PATH = "/tools/marketing-roi-calculator/";

export const metadata: Metadata = {
  title: "Marketing ROI Calculator (Free) — ROI, CAC & Payback",
  description: "Free marketing ROI calculator. Enter agency fees, ad spend, leads, close rate, order value and margin to see your return, cost per customer, break-even point and lifetime value.",
  keywords: "marketing roi calculator, romi calculator, digital marketing roi calculator, cac calculator, ltv cac calculator india",
  alternates: { canonical: `${SITE}/tools/marketing-roi-calculator` },
  openGraph: {
    type: "website",
    title: "Free Marketing ROI Calculator — TechGeekStudio",
    description: "Does your marketing budget pay for itself? See ROI, cost per customer and payback in seconds. Free, no signup.",
    url: `${SITE}/tools/marketing-roi-calculator`,
    images: [{ url: `${SITE}/og/marketing-roi-calculator.png`, width: 1200, height: 630, alt: "Free Marketing ROI Calculator — TechGeekStudio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Marketing ROI Calculator | TechGeekStudio",
    description: "See ROI, cost per customer and payback on your marketing budget, agency fees included.",
    images: [`${SITE}/og/marketing-roi-calculator.png`],
  },
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Marketing ROI Calculator",
  url: `${SITE}/tools/marketing-roi-calculator`,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any (web browser)",
  description: "A free calculator for marketing return on investment, cost per customer, break-even customers and lifetime value, counting agency fees, ad spend and other marketing costs.",
  provider: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "TechGeekStudio", url: SITE },
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
};

const faqs = [
  { "@type": "Question", name: "How do you calculate marketing ROI?", acceptedAnswer: { "@type": "Answer", text: "Marketing ROI = (gross profit from marketing − marketing investment) ÷ marketing investment. Investment includes agency or team fees, ad spend and other costs such as tools and content. Use gross profit rather than revenue, because revenue ignores what it costs you to deliver the sale." } },
  { "@type": "Question", name: "Should agency fees be included in marketing ROI?", acceptedAnswer: { "@type": "Answer", text: "Yes. Looking only at ad spend (ROAS) makes campaigns look more profitable than they are. The fee you pay an agency or your own team is part of the cost of winning customers, so this calculator adds it to the investment." } },
  { "@type": "Question", name: "What is a good lifetime value to CAC ratio?", acceptedAnswer: { "@type": "Answer", text: "It depends on your margins and how quickly customers pay back, but a ratio well above 1 : 1 is needed for marketing to be profitable over time. If customers rarely buy again, judge the campaign on first-purchase ROI instead." } },
  { "@type": "Question", name: "What do TechGeekStudio's plans cost?", acceptedAnswer: { "@type": "Answer", text: "Starter is ₹25,000/month, Growth ₹55,000/month and Scale ₹1,20,000/month, or ₹20,000, ₹45,000 and ₹99,000 a month when billed annually. Ad spend is paid to Google or Meta separately." } },
  { "@type": "Question", name: "Is this calculator free, and are my numbers stored?", acceptedAnswer: { "@type": "Answer", text: "It is free and needs no signup. The calculation runs in your browser and your inputs are not sent to us." } },
];

const faqSchema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs };

export default function MarketingRoiPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Free Tools", url: `${SITE}/tools` },
        { name: "Marketing ROI Calculator", url: `${SITE}/tools/marketing-roi-calculator` },
      ]} />
      <MarketingRoiClient />
      <EmbedSnippet slug="marketing-roi-calculator" />
      <CalcExtras current={PATH} faqs={faqs} />
    </>
  );
}
