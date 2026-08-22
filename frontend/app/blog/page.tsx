import type { Metadata } from "next";
import BlogClient from "./BlogClient";
import FAQSection from "@/components/sections/FAQSection";

// Fetch posts at build time so the listing page HTML contains real content
// (fixes empty-grid flash and makes Google crawl actual posts)
async function fetchPosts() {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL || "https://api.techgeekstudio.com"}/api/blogs?status=published&limit=20`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const list = data?.data || data;
    return Array.isArray(list) && list.length > 0 ? list : null;
  } catch {
    return null;
  }
}

export const metadata: Metadata = {
  title: "Digital Marketing Blog | TechGeekStudio",
  description: "Expert insights on SEO, PPC, social media, and digital marketing strategy. Real tactics from practitioners managing millions in ad spend.",
  openGraph: {
    title: "Digital Marketing Blog | TechGeekStudio",
    description: "Expert insights on SEO, PPC, social media, and digital marketing strategy. Real tactics from practitioners managing millions in ad spend.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "Digital Marketing Blog | TechGeekStudio" }],
  },
  alternates: { canonical: "https://techgeekstudio.com/blog/" },
};

const blogSchema = {
  "@context": "https://schema.org",
  "@type": "Blog",
  "name": "TechGeekStudio Digital Marketing Blog",
  "url": "https://techgeekstudio.com/blog/",
  "description": "Expert insights on SEO, PPC, social media, AI marketing, and digital growth strategies for Indian businesses.",
  "publisher": {
    "@type": "Organization",
    "name": "TechGeekStudio",
    "url": "https://techgeekstudio.com",
    "logo": { "@type": "ImageObject", "url": "https://techgeekstudio.com/logo.png" }
  },
  "breadcrumb": {
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://techgeekstudio.com/" },
      { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://techgeekstudio.com/blog/" }
    ]
  }
};

export default async function BlogPage() {
  const initialPosts = await fetchPosts();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }} />
      <BlogClient initialPosts={initialPosts} />
      <FAQSection pageSlug="blog" title="Blog FAQs" subtitle="Questions about our content, publishing schedule, and how to get more from our insights." />
    </>
  );
}
