import type { Metadata } from "next";
import PortfolioClient from "./PortfolioClient";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Portfolio & Case Studies | TechGeekStudio",
  description: "Real results from real businesses. Browse our case studies across SEO, PPC, social media, and web design.",
  openGraph: {
    title: "Portfolio & Case Studies | TechGeekStudio",
    description: "Real results from real businesses. Browse our case studies across SEO, PPC, social media, and web design.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "Portfolio & Case Studies | TechGeekStudio" }],
  },
  alternates: { canonical: "https://techgeekstudio.com/portfolio" },
};

export default function PortfolioPage() {
  return (
    <>
      <PortfolioClient />
      <FAQSection pageSlug="portfolio" title="Portfolio FAQs" subtitle="Common questions about our case studies, results, and how we work with clients." />
    </>
  );
}
