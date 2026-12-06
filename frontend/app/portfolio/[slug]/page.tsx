import type { Metadata } from "next";
import { opulentEchoesCasePath } from "@/lib/proof-data";
import { elPasoCasePath } from "@/lib/el-paso-case";
import { hasPublicPortfolioDetail } from "@/lib/portfolio-public-detail";
import PortfolioDetailClient, { type PortfolioItem } from "./PortfolioDetailClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

// Only pre-generated public detail routes are served by the static export.
export const dynamicParams = false;

export async function generateStaticParams() {
  try {
    const res = await fetch(`${BACKEND}/api/portfolio?per_page=200`);
    if (!res.ok) return [{ slug: "_placeholder" }];
    const data = await res.json();
    const items = data?.data || data?.items || [];
    if (!items.length) return [{ slug: "_placeholder" }];
    const dynamic = items.filter((p: { slug?: string; is_illustrative?: boolean }) =>
      hasPublicPortfolioDetail(p) && ![opulentEchoesCasePath, elPasoCasePath].includes(`/portfolio/${p.slug}/`)
    );
    return dynamic.length ? dynamic.map((p: { slug: string }) => ({ slug: p.slug })) : [{ slug: "_placeholder" }];
  } catch {
    return [{ slug: "_placeholder" }];
  }
}

// Must be build-resolvable for the static export (no-store stays empty at
// build → the case study wouldn't be in the crawlable HTML). API returns
// { item: {...}, related: [...] }.
async function fetchItem(slug: string): Promise<PortfolioItem | null> {
  try {
    const res = await fetch(`${BACKEND}/api/portfolio/${slug}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.item || data?.data || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = await fetchItem(slug);
  // Root layout template appends "| TechGeekStudio" — don't double-brand here.
  const title = item?.seo_title || item?.title || "Case Study";
  const description =
    item?.seo_description ||
    item?.challenge?.slice(0, 155) ||
    "Detailed case study showing real results delivered by TechGeekStudio.";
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

  const articleSchema = item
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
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
