import type { Metadata } from "next";
import PortfolioClient from "./PortfolioClient";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Portfolio & Results | Real Client Growth Stories | TechGeekStudio",
  description: "Browse TechGeekStudio's portfolio of SEO, PPC, social media, and web design results. Real metrics, real clients, real growth across 50+ campaigns.",
  alternates: { canonical: "https://techgeekstudio.com/portfolio" },
  openGraph: {
    title: "Portfolio & Case Studies | TechGeekStudio Results",
    description: "Selected website, SEO, PPC, and growth work you can inspect without inflated proof claims.",
    url: "https://techgeekstudio.com/portfolio",
    images: [{ url: "https://techgeekstudio.com/og/portfolio.png", width: 1200, height: 630, alt: "TechGeekStudio Case Studies" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Portfolio & Case Studies | TechGeekStudio",
    description: "Selected website, SEO, PPC, and growth work you can inspect.",
    images: ["https://techgeekstudio.com/og/portfolio.png"],
  },
};

export default function PortfolioPage() {
  return (
    <>
      <PortfolioClient />
      <FAQSection pageSlug="portfolio" title="Portfolio FAQs" subtitle="Common questions about our case studies, results, and how we work with clients." />
    </>
  );
}
