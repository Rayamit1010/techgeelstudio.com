import type { Metadata } from "next";
import PortfolioDetailClient from "./PortfolioDetailClient";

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

export const metadata: Metadata = {
  title: "Case Study",
  description: "Detailed case study showing real results delivered by TechGeekStudio.",
};

export default async function PortfolioDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PortfolioDetailClient slug={slug} />;
}
