import { normalizeWorkCases } from "./work-cases";
import type { Metadata } from "next";
import PortfolioClient from "./PortfolioClient";
import FAQSection from "@/components/sections/FAQSection";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://techgeekstudio.com";
const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || SITE_URL;

export const metadata: Metadata = {
  title: "Portfolio | Selected Website Projects",
  description: "Explore selected websites from TechGeekStudio’s portfolio, with live links and separately labelled methodology examples.",
  alternates: { canonical: "https://techgeekstudio.com/portfolio" },
  openGraph: {
    title: "Portfolio & Website Projects | TechGeekStudio",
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

async function getInitialCases() {
  try {
    // Must be build-resolvable for the static export (no-store stays empty at
    // build → the case studies wouldn't be in the crawlable HTML and the
    // /portfolio/[slug] detail pages would have no internal links). Rebuilt
    // daily via CI so newly added case studies appear.
    const res = await fetch(`${BACKEND}/api/portfolio?per_page=50`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const list = data?.data || data;
    return normalizeWorkCases(list);
  } catch {
    return [];
  }
}

export default async function PortfolioPage() {
  const initialCases = await getInitialCases();

  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Portfolio", url: "https://techgeekstudio.com/portfolio" },
      ]} />
      <PortfolioClient initialCases={initialCases} />
      <FAQSection pageSlug="portfolio" title="Portfolio FAQs" subtitle="Common questions about our case studies, results, and how we work with clients." />
    </>
  );
}
