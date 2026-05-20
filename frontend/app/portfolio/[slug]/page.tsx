import type { Metadata } from "next";
import PortfolioDetailClient from "./PortfolioDetailClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

// Allow dynamic rendering for slugs not pre-generated at build time.
export const dynamicParams = false;

export async function generateStaticParams() {
  try {
    const res = await fetch(`${BACKEND}/api/portfolio?per_page=200`);
    if (!res.ok) return [{ slug: "_placeholder" }];
    const data = await res.json();
    const items = data?.data || data?.items || [];
    if (!items.length) return [{ slug: "_placeholder" }];
    return items.map((p: { slug: string }) => ({ slug: p.slug }));
  } catch {
    return [{ slug: "_placeholder" }];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: "Case Study | TechGeekStudio",
    description: "Detailed case study showing real results delivered by TechGeekStudio.",
    alternates: { canonical: `https://techgeekstudio.com/portfolio/${slug}` },
    openGraph: {
      url: `https://techgeekstudio.com/portfolio/${slug}`,
      images: [{ url: "https://techgeekstudio.com/og/portfolio.png", width: 1200, height: 630, alt: "TechGeekStudio Portfolio" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Case Study | TechGeekStudio",
      description: "Detailed case study showing real results delivered by TechGeekStudio.",
      images: ["https://techgeekstudio.com/og/portfolio.png"],
    },
  };
}

export default async function PortfolioDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Portfolio", url: "https://techgeekstudio.com/portfolio" },
        { name: "Case Study", url: `https://techgeekstudio.com/portfolio/${slug}` },
      ]} />
      <PortfolioDetailClient slug={slug} />
    </>
  );
}
