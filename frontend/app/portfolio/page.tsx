import { contentText } from "@/lib/content-text";
import type { Metadata } from "next";
import PortfolioClient from "./PortfolioClient";
import FAQSection from "@/components/sections/FAQSection";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://techgeekstudio.com";
const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || SITE_URL;

export const metadata: Metadata = {
  title: "Portfolio & Results | Client Growth Stories",
  description: "Browse TechGeekStudio's portfolio: live client websites you can open, plus SEO, PPC, social media and web design project stories.",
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

/* Map the raw API item onto the card shape at build time so real case studies
   land in the crawlable static HTML (and internally link the 8 detail pages). */
const SERVICE_TYPE_MAP: Record<string, string> = {
  seo: "SEO", ppc: "PPC", "social-media": "Social Media", "web-design": "Web Design",
  "content-marketing": "Content Marketing", "graphic-design": "Web Design", shopify: "Shopify",
  "app-development": "App Development", crm: "AI & Automation", "cms-development": "Web Design",
  "ui-ux": "Web Design", "ai-agents": "AI & Automation", "ai-automation": "AI & Automation", "ai-marketing": "SEO",
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeItem(raw: any) {
  const serviceType = raw.service_type || raw.category || "";
  return {
    id: raw.id,
    is_illustrative: raw.is_illustrative === true,
    slug: raw.slug,
    title: contentText(raw.title),
    short_description: contentText(raw.short_description || raw.challenge).slice(0, 130),
    category: SERVICE_TYPE_MAP[serviceType] || raw.category || "SEO",
    featured_image: raw.featured_image || raw.thumbnail || raw.hero_image || null,
    results_summary: contentText(raw.results_summary) || null,
    tags: raw.tags || [],
  };
}

async function getInitialCases() {
  try {
    // Must be build-resolvable for the static export (no-store stays empty at
    // build → the case studies wouldn't be in the crawlable HTML and the
    // /portfolio/[slug] detail pages would have no internal links). Rebuilt
    // daily via CI so newly added case studies appear.
    const res = await fetch(`${BACKEND}/api/portfolio?per_page=50`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const list = data?.data || data;
    return Array.isArray(list) && list.length ? list.map(normalizeItem) : null;
  } catch {
    return null;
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
