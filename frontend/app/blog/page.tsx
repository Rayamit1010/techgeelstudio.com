import type { Metadata } from "next";
import BlogClient from "./BlogClient";
import FAQSection from "@/components/sections/FAQSection";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import { jsonLd } from "@/lib/seo";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://techgeekstudio.com";
const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || SITE_URL;

export const metadata: Metadata = {
  title: "Digital Marketing Blog | SEO, Ads & AI",
  description: "Tactical guides, case studies, and AI marketing insights from TechGeekStudio's growth team. Updated weekly. No fluff — just what actually drives rankings and revenue.",
  alternates: { canonical: "https://techgeekstudio.com/blog" },
  openGraph: {
    title: "Digital Marketing Blog | SEO, Ads & AI Insights | TechGeekStudio",
    description: "Tactical guides, case studies, and AI marketing insights from TechGeekStudio's growth team. Updated weekly.",
    url: "https://techgeekstudio.com/blog",
    images: [
      {
        url: "https://techgeekstudio.com/og/blog.png",
        width: 1200,
        height: 630,
        alt: "TechGeekStudio Digital Marketing Blog",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Digital Marketing Blog | SEO, Ads & AI Insights | TechGeekStudio",
    description: "Tactical guides, case studies, and AI marketing insights. Updated weekly.",
    images: ["https://techgeekstudio.com/og/blog.png"],
  },
};

const collectionSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Digital Marketing Blog",
  description: "Expert insights on SEO, PPC, social media, and digital marketing strategy.",
  url: "https://techgeekstudio.com/blog",
  isPartOf: { "@type": "WebSite", name: "TechGeekStudio", url: "https://techgeekstudio.com" },
};

async function getInitialPosts() {
  try {
    // Must be build-resolvable for the static export (no-store stays empty at
    // build → the list wouldn't be in the crawlable HTML). Rebuilt daily via CI.
    const res = await fetch(`${BACKEND}/api/blogs?status=published&limit=20`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const list = data?.data || data;
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export default async function BlogPage() {
  const initialPosts = await getInitialPosts();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(collectionSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Blog", url: "https://techgeekstudio.com/blog" },
      ]} />
      <BlogClient initialPosts={initialPosts} />
      <FAQSection pageSlug="blog" title="Blog FAQs" subtitle="Questions about our content, publishing schedule, and how to get more from our insights." />
    </>
  );
}
