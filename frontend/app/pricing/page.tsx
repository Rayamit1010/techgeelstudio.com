import type { Metadata } from "next";
import PricingClient from "./PricingClient";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Pricing | TechGeekStudio Digital Marketing Packages",
  description: "Transparent, results-driven pricing. No hidden fees, no lock-in contracts. Choose the plan that fits your growth goals.",
  alternates: { canonical: "https://techgeekstudio.com/pricing" },
};

export default function PricingPage() {
  return (
    <>
      <PricingClient />
      <FAQSection pageSlug="pricing" title="Pricing FAQs" subtitle="Transparent answers about our packages, billing, and what's included — no surprises." />
    </>
  );
}
