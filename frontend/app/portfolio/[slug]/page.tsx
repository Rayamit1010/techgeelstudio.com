import type { Metadata } from "next";
import PortfolioDetailClient, { type PortfolioItem } from "./PortfolioDetailClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import { illustrativeCases } from "../work-cases";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

// Allow dynamic rendering for slugs not pre-generated at build time.
export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = new Set(illustrativeCases.map(({ slug }) => slug));
  try {
    const res = await fetch(`${BACKEND}/api/portfolio?per_page=200`);
    if (res.ok) {
      const data = await res.json();
      const items = data?.data || data?.items || [];
      if (Array.isArray(items)) {
        for (const item of items) {
          if (typeof item?.slug === "string" && /^[a-zA-Z0-9][a-zA-Z0-9-]{0,119}$/.test(item.slug)) slugs.add(item.slug);
        }
      }
    }
  } catch {
    // Permanently keep the known illustrative URLs even if the API is down.
  }
  return Array.from(slugs, (slug) => ({ slug }));
}

function illustrativeFallback(slug: string): PortfolioItem | null {
  const example = illustrativeCases.find((item) => item.slug === slug);
  if (!example) return null;
  return {
    id: example.id, slug, title: example.title, client_name: null, industry: null,
    service_type: example.category, duration: null, results_metrics: null, thumbnail: null,
    hero_image: null, challenge: example.short_description, strategy: null, execution: null,
    results_detail: null, testimonial: null, is_illustrative: true, tags: null,
    created_at: "", seo_description: `Illustrative methodology example: ${example.short_description}`,
  };
}

// Must be build-resolvable for the static export (no-store stays empty at
// build → the case study wouldn't be in the crawlable HTML). API returns
// { item: {...}, related: [...] }.
async function fetchItem(slug: string): Promise<PortfolioItem | null> {
  try {
    const res = await fetch(`${BACKEND}/api/portfolio/${slug}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return illustrativeFallback(slug);
    const data = await res.json();
    return data?.item || data?.data || illustrativeFallback(slug);
  } catch {
    return illustrativeFallback(slug);
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = await fetchItem(slug);
  // Root layout template appends "| TechGeekStudio" — don't double-brand here.
  const title = item?.seo_title || item?.title || "Case Study";
  const description = item?.is_illustrative
    ? `Illustrative methodology example, not a client engagement: ${item.challenge?.slice(0, 100) || title}`
    : item?.seo_description ||
    item?.challenge?.slice(0, 155) ||
    "Explore a TechGeekStudio project or an illustrative methodology example.";
  const image = item?.hero_image || item?.thumbnail || "https://techgeekstudio.com/og/portfolio.png";
  return {
    title,
    description,
    alternates: { canonical: `https://techgeekstudio.com/portfolio/${slug}/` },
    openGraph: {
      title: `${title} | TechGeekStudio`,
      description,
      type: "article",
      url: `https://techgeekstudio.com/portfolio/${slug}/`,
      images: [{ url: image, width: 1200, height: 630, alt: item?.title || "TechGeekStudio Case Study" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | TechGeekStudio`,
      description,
      images: [image],
    },
  };
}

export default async function PortfolioDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await fetchItem(slug);

  const articleSchema = item && item.is_illustrative === false
    ? {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: item.title,
        description: item.seo_description || item.challenge?.slice(0, 155) || "",
        url: `https://techgeekstudio.com/portfolio/${slug}/`,
        ...(item.hero_image || item.thumbnail ? { image: item.hero_image || item.thumbnail } : {}),
        datePublished: item.created_at,
        ...(item.updated_at ? { dateModified: item.updated_at } : {}),
        author: { "@type": "Organization", name: "TechGeekStudio", url: "https://techgeekstudio.com" },
        publisher: {
          "@type": "Organization",
          name: "TechGeekStudio",
          url: "https://techgeekstudio.com",
        },
      }
    : null;

  return (
    <>
      {articleSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c") }} />
      )}
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Portfolio", url: "https://techgeekstudio.com/portfolio" },
        { name: item?.title || "Case Study", url: `https://techgeekstudio.com/portfolio/${slug}` },
      ]} />
      <PortfolioDetailClient slug={slug} initialItem={item} />
    </>
  );
}
