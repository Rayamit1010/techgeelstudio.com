import type { Metadata } from "next";
import Link from "next/link";
import PricingClient from "./PricingClient";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Pricing Plans | Digital Marketing Packages",
  description: "Transparent digital marketing pricing — Starter at ₹25K, Growth at ₹55K, Scale at ₹1.2L/month. No hidden fees, no lock-in. See what's included in each plan.",
  alternates: { canonical: "https://techgeekstudio.com/pricing" },
  openGraph: {
    title: "Digital Marketing Pricing Plans | TechGeekStudio",
    description: "Transparent pricing from ₹25K/month. Starter, Growth, and Scale plans. No hidden fees, no lock-in.",
    url: "https://techgeekstudio.com/pricing",
    images: [{ url: "https://techgeekstudio.com/og/pricing.png", width: 1200, height: 630, alt: "TechGeekStudio Pricing Plans" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Transparent Digital Marketing Pricing | TechGeekStudio",
    description: "Monthly plans from ₹25,000 excluding GST. See scope, billing and cancellation terms.",
    images: ["https://techgeekstudio.com/og/pricing.png"],
  },
};

const pricingSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Digital Marketing Services",
  url: "https://techgeekstudio.com/pricing",
  provider: { "@id": "https://techgeekstudio.com/#organization" },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Digital Marketing Packages",
    itemListElement: [
      {
        "@type": "Offer",
        name: "Starter Plan",
        description: "Entry-level digital marketing package for small businesses",
        price: "25000",
        priceCurrency: "INR",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: "25000",
          priceCurrency: "INR",
          unitCode: "MON",
        },
        availability: "https://schema.org/InStock",
        url: "https://techgeekstudio.com/pricing",
      },
      {
        "@type": "Offer",
        name: "Growth Plan",
        description: "Full-funnel digital marketing for growing businesses",
        price: "55000",
        priceCurrency: "INR",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: "55000",
          priceCurrency: "INR",
          unitCode: "MON",
        },
        availability: "https://schema.org/InStock",
        url: "https://techgeekstudio.com/pricing",
      },
      {
        "@type": "Offer",
        name: "Scale Plan",
        description: "Enterprise-grade digital marketing and AI automation",
        price: "120000",
        priceCurrency: "INR",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: "120000",
          priceCurrency: "INR",
          unitCode: "MON",
        },
        availability: "https://schema.org/InStock",
        url: "https://techgeekstudio.com/pricing",
      },
    ],
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Pricing", item: "https://techgeekstudio.com/pricing" },
  ],
};

export default function PricingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <section className="section-padding" aria-labelledby="usd-quotes">
        <div className="container" style={{ maxWidth: 850 }}>
          <span className="section-label">U.S. clients</span>
          <h2 id="usd-quotes">Get a quote in USD</h2>
          <p>We scope U.S. work in USD. Your proposal separates management fees, optional work, and ad spend paid directly to the platforms. The published INR plans below are for India.</p>
          <Link href="/contact/?topic=us-business&request=usd-quote" className="btn btn-primary">Request a USD quote</Link>
        </div>
      </section>
      <PricingClient />
      <section className="section-padding" aria-labelledby="seo-and-ads-pricing">
        <div className="container" style={{ maxWidth: 850 }}>
          <h2 id="seo-and-ads-pricing">SEO and Google Ads in one plan</h2>
          <p>Compare the SEO deliverables and Google Ads management included in each plan. Your media budget is funded separately from your management fees.</p>
          <p><Link href="/guides/how-much-does-seo-cost-in-india/">Compare SEO scopes and costs</Link> or <Link href="/services/white-label/">request a per-account fulfillment quote for your agency</Link>.</p>
        </div>
      </section>
      <FAQSection pageSlug="pricing" title="Pricing FAQs" subtitle="Transparent answers about our packages, billing, and what's included — no surprises." />
    </>
  );
}
