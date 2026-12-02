import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EmbedFrame from "./EmbedFrame";
import MarketingRoiClient from "@/app/tools/marketing-roi-calculator/MarketingRoiClient";
import WebsiteCostClient from "@/app/tools/website-cost-calculator/WebsiteCostClient";
import SeoRoiClient from "@/app/tools/seo-roi-calculator/SeoRoiClient";
import CplClient from "@/app/tools/cost-per-lead-calculator/CplClient";
import AdBudgetClient from "@/app/tools/ad-budget-calculator/AdBudgetClient";
import AiSavingsClient from "@/app/tools/ai-agent-savings-calculator/AiSavingsClient";
import { EMBEDDABLE_TOOLS } from "@/lib/embeds";

interface Props {
  params: Promise<{ tool: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return EMBEDDABLE_TOOLS.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool } = await params;
  const info = EMBEDDABLE_TOOLS.find((t) => t.slug === tool);
  if (!info) return { title: "Not Found" };
  return {
    title: `${info.title} (embed)`,
    description: info.description,
    // The tool page is the canonical version; the embed must never compete
    // with it in search, and hosts should link to the real page.
    robots: { index: false, follow: true },
    alternates: { canonical: `https://techgeekstudio.com/tools/${info.slug}` },
  };
}

const CLIENTS: Record<string, React.ComponentType> = {
  "marketing-roi-calculator": MarketingRoiClient,
  "website-cost-calculator": WebsiteCostClient,
  "seo-roi-calculator": SeoRoiClient,
  "cost-per-lead-calculator": CplClient,
  "ad-budget-calculator": AdBudgetClient,
  "ai-agent-savings-calculator": AiSavingsClient,
};

export default async function EmbedPage({ params }: Props) {
  const { tool } = await params;
  const info = EMBEDDABLE_TOOLS.find((t) => t.slug === tool);
  const Client = CLIENTS[tool];
  if (!info || !Client) notFound();

  return (
    <EmbedFrame tool={info.slug} title={info.title}>
      <Client />
    </EmbedFrame>
  );
}
