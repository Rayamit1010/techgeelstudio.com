import type { Metadata } from "next";
import PricingClient from "./PricingClient";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Pricing Plans | Digital Marketing Packages from ₹25,000/mo | TechGeekStudio",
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
    description: "No hidden fees. No lock-in. Plans from ₹15,000/month.",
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
      <PricingClient />
      <FAQSection pageSlug="pricing" title="Pricing FAQs" subtitle="Transparent answers about our packages, billing, and what's included — no surprises." />
    </>
  );
}
