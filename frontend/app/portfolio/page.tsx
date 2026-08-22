import type { Metadata } from "next";
import PortfolioClient from "./PortfolioClient";
import FAQSection from "@/components/sections/FAQSection";

// Normalize raw API item at build time
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeItem(raw: any) {
  const SERVICE_TYPE_MAP: Record<string, string> = {
    "seo":"SEO","ppc":"PPC","social-media":"Social Media","web-design":"Web Design",
    "content-marketing":"Content Marketing","graphic-design":"Web Design","shopify":"Shopify",
    "app-development":"App Development","crm":"AI & Automation","cms-development":"Web Design",
    "ui-ux":"Web Design","ai-agents":"AI & Automation","ai-automation":"AI & Automation","ai-marketing":"SEO",
  };
  const serviceType = raw.service_type || raw.category || "";
  return {
    id: raw.id, slug: raw.slug, title: raw.title,
    short_description: raw.short_description || raw.challenge?.slice(0, 130) || "",
    category: SERVICE_TYPE_MAP[serviceType] || raw.category || "SEO",
    featured_image: raw.featured_image || raw.thumbnail || raw.hero_image || null,
    results_summary: raw.results_summary || null,
    tags: raw.tags || [],
  };
}

async function fetchPortfolioItems() {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL || "https://api.techgeekstudio.com"}/api/portfolio`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const list = data?.data || data;
    return Array.isArray(list) && list.length > 0 ? list.map(normalizeItem) : null;
  } catch {
    return null;
  }
}

export const metadata: Metadata = {
  title: "Portfolio & Case Studies | TechGeekStudio",
  description: "Real results from real businesses. Browse our case studies across SEO, PPC, social media, and web design.",
  openGraph: {
    title: "Portfolio & Case Studies | TechGeekStudio",
    description: "Real results from real businesses. Browse our case studies across SEO, PPC, social media, and web design.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "Portfolio & Case Studies | TechGeekStudio" }],
  },
  alternates: { canonical: "https://techgeekstudio.com/portfolio/" },
};

const portfolioSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "name": "TechGeekStudio Portfolio & Case Studies",
  "url": "https://techgeekstudio.com/portfolio/",
  "description": "Real results from real businesses. SEO, PPC, Social Media, Web Design and AI Automation case studies.",
  "publisher": {
    "@type": "Organization",
    "name": "TechGeekStudio",
    "url": "https://techgeekstudio.com"
  },
  "breadcrumb": {
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://techgeekstudio.com/" },
      { "@type": "ListItem", "position": 2, "name": "Portfolio", "item": "https://techgeekstudio.com/portfolio/" }
    ]
  }
};

export default async function PortfolioPage() {
  const initialCases = await fetchPortfolioItems();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(portfolioSchema) }} />
      <PortfolioClient initialCases={initialCases} />
      <FAQSection pageSlug="portfolio" title="Portfolio FAQs" subtitle="Common questions about our case studies, results, and how we work with clients." />
    </>
  );
}
