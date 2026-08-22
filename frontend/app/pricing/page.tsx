import type { Metadata } from "next";
import PricingClient from "./PricingClient";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Pricing | TechGeekStudio Digital Marketing Packages",
  description: "Transparent, results-driven pricing. No hidden fees, no lock-in contracts. Choose the plan that fits your growth goals.",
  alternates: { canonical: "https://techgeekstudio.com/pricing/" },
  openGraph: {
    title: "Transparent Digital Marketing Pricing | TechGeekStudio",
    description: "No hidden fees. No lock-in contracts. Plans starting from ₹15,000/month.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "TechGeekStudio Pricing" }],
  },
};

const pricingSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "TechGeekStudio Digital Marketing Packages",
  description: "Transparent, results-driven digital marketing packages with no hidden fees.",
  url: "https://techgeekstudio.com/pricing",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      item: {
        "@type": "Offer",
        name: "Starter Plan",
        description: "Perfect for small businesses getting started with digital marketing.",
        price: "15000",
        priceCurrency: "INR",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: "15000",
          priceCurrency: "INR",
          billingDuration: "P1M",
          billingIncrement: 1,
          unitCode: "MON",
        },
        url: "https://techgeekstudio.com/pricing",
        seller: {
          "@type": "Organization",
          name: "TechGeekStudio",
          url: "https://techgeekstudio.com",
        },
        availability: "https://schema.org/InStock",
        offeredBy: { "@type": "Organization", name: "TechGeekStudio" },
      },
    },
    {
      "@type": "ListItem",
      position: 2,
      item: {
        "@type": "Offer",
        name: "Growth Plan",
        description: "Full-funnel marketing for growing brands that need scale.",
        price: "35000",
        priceCurrency: "INR",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: "35000",
          priceCurrency: "INR",
          billingDuration: "P1M",
          billingIncrement: 1,
          unitCode: "MON",
        },
        url: "https://techgeekstudio.com/pricing",
        seller: {
          "@type": "Organization",
          name: "TechGeekStudio",
          url: "https://techgeekstudio.com",
        },
        availability: "https://schema.org/InStock",
        offeredBy: { "@type": "Organization", name: "TechGeekStudio" },
      },
    },
    {
      "@type": "ListItem",
      position: 3,
      item: {
        "@type": "Offer",
        name: "Enterprise Plan",
        description: "Custom AI-powered strategy for established brands scaling aggressively.",
        price: "75000",
        priceCurrency: "INR",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: "75000",
          priceCurrency: "INR",
          billingDuration: "P1M",
          billingIncrement: 1,
          unitCode: "MON",
        },
        url: "https://techgeekstudio.com/pricing",
        seller: {
          "@type": "Organization",
          name: "TechGeekStudio",
          url: "https://techgeekstudio.com",
        },
        availability: "https://schema.org/InStock",
        offeredBy: { "@type": "Organization", name: "TechGeekStudio" },
      },
    },
  ],
};

export default function PricingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingSchema) }}
      />
      <PricingClient />
      <FAQSection pageSlug="pricing" title="Pricing FAQs" subtitle="Transparent answers about our packages, billing, and what's included — no surprises." />
    </>
  );
}
