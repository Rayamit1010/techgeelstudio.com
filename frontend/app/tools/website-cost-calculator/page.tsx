import type { Metadata } from "next";
import WebsiteCostClient from "./WebsiteCostClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import EmbedSnippet from "@/components/tools/EmbedSnippet";
import CalcExtras from "@/components/tools/CalcExtras";

const SITE = "https://techgeekstudio.com";
const PATH = "/tools/website-cost-calculator/";

export const metadata: Metadata = {
  title: "Website Cost Calculator India — Scope Your Website",
  description: "Free website cost calculator for Indian businesses. Choose your website type, pages and features to see what drives the cost, which prices apply, the yearly running costs, and get a quote for that scope.",
  keywords: "website cost calculator, website development cost calculator india, website design cost india, how much does a website cost in india, ecommerce website cost india",
  alternates: { canonical: `${SITE}/tools/website-cost-calculator` },
  openGraph: {
    type: "website",
    title: "Free Website Cost Calculator — TechGeekStudio",
    description: "Scope your website, see what drives its cost and what you'll pay each year, then get a quote for exactly that scope.",
    url: `${SITE}/tools/website-cost-calculator`,
    images: [{ url: `${SITE}/og/website-cost-calculator.png`, width: 1200, height: 630, alt: "Free Website Cost Calculator — TechGeekStudio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Website Cost Calculator | TechGeekStudio",
    description: "See what drives your website's cost and get a quote for your exact scope.",
    images: [`${SITE}/og/website-cost-calculator.png`],
  },
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Website Cost Calculator",
  url: `${SITE}/tools/website-cost-calculator`,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any (web browser)",
  description: "A free scoping tool that shows what drives a website's cost, which published prices apply, the one-time and recurring costs, and sends the scope for a quote.",
  provider: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "TechGeekStudio", url: SITE },
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
};

const faqs = [
  { "@type": "Question", name: "How much does a website cost in India?", acceptedAnswer: { "@type": "Answer", text: "It depends mainly on the type of website, the number of unique page designs, who writes the content and features such as bookings, payments or logins. Our published price for a conversion-focused landing page is ₹15,000 one-time; full websites are quoted after a short scoping call." } },
  { "@type": "Question", name: "Why doesn't the calculator show one price for my website?", acceptedAnswer: { "@type": "Answer", text: "Websites with the same number of pages can cost very different amounts depending on design, content and features. Instead of guessing, the calculator shows what your scope contains and what each part involves, and you can send that scope to us for a quote within one business day." } },
  { "@type": "Question", name: "What are the yearly costs of running a website?", acceptedAnswer: { "@type": "Answer", text: "Every site needs a domain renewal and hosting (or a platform subscription such as Shopify). Depending on the site you may also pay for theme or plugin renewals, paid apps, payment gateway fees on each transaction, and updates, backups and security monitoring." } },
  { "@type": "Question", name: "Should I choose WordPress, Shopify or a custom build?", acceptedAnswer: { "@type": "Answer", text: "WordPress suits content-heavy and service business sites your team will edit often. Shopify suits online stores that want to launch without managing servers. A custom build suits fast sites with custom features or web apps. If you're not sure, choose 'Not sure yet' and we'll recommend one." } },
  { "@type": "Question", name: "Is the calculator free?", acceptedAnswer: { "@type": "Answer", text: "Yes. It needs no signup and your answers stay in your browser unless you send them to us for a quote." } },
];

const faqSchema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs };

export default function WebsiteCostPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Free Tools", url: `${SITE}/tools` },
        { name: "Website Cost Calculator", url: `${SITE}/tools/website-cost-calculator` },
      ]} />
      <WebsiteCostClient />
      <EmbedSnippet slug="website-cost-calculator" />
      <CalcExtras current={PATH} faqs={faqs} />
    </>
  );
}
