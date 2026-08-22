import type { Metadata } from "next";
import BlogPostClient from "./BlogPostClient";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

// Required for static export
export const dynamicParams = false;

export async function generateStaticParams() {
  try {
    const res = await fetch(`${BACKEND}/api/blogs?per_page=200&status=published`);
    if (!res.ok) return [{ slug: "_placeholder" }];
    const data = await res.json();
    const posts = data?.data || data?.posts || [];
    if (!posts.length) return [{ slug: "_placeholder" }];
    return posts.map((p: { slug: string }) => ({ slug: p.slug }));
  } catch {
    return [{ slug: "_placeholder" }];
  }
}

async function fetchPost(slug: string) {
  try {
    const res = await fetch(`${BACKEND}/api/blogs/${slug}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data?.data || data;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchPost(slug);
  if (!post) return { title: "Article Not Found | TechGeekStudio" };
  const title = post.seo_title || `${post.title} | TechGeekStudio Blog`;
  const description = post.seo_description || post.excerpt;
  const image = post.featured_image || "/og-default.jpg";
  return {
    title, description,
    keywords: post.target_keyword,
    authors: [{ name: post.author?.name || "TechGeekStudio" }],
    openGraph: {
      type: "article", title, description,
      url: `https://techgeekstudio.com/blog/${slug}/`,
      images: [{ url: image, width: 1200, height: 630, alt: post.title }],
      publishedTime: post.published_at,
      modifiedTime: post.updated_at,
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    alternates: { canonical: `https://techgeekstudio.com/blog/${slug}/` },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await fetchPost(slug);
  const jsonLd = post ? [
    {
      "@context": "https://schema.org", "@type": "Article",
      headline: post.title, description: post.seo_description || post.excerpt,
      image: post.featured_image || "https://techgeekstudio.com/og-image.jpg",
      author: {
        "@type": "Person",
        name: post.author_name || "TechGeekStudio Team",
        url: "https://techgeekstudio.com/about",
        worksFor: { "@type": "Organization", name: "TechGeekStudio", url: "https://techgeekstudio.com" },
        description: "Digital marketing strategist with 8+ years experience in AI-powered SEO, paid media, and growth marketing across 500+ brands in India.",
        sameAs: ["https://www.linkedin.com/company/techgeekstudio", "https://twitter.com/techgeekstudio"],
      },
      publisher: { "@type": "Organization", name: "TechGeekStudio", logo: { "@type": "ImageObject", url: "https://techgeekstudio.com/logo.png" } },
      datePublished: post.published_at,
      dateModified: post.updated_at || post.published_at,
      mainEntityOfPage: { "@type": "WebPage", "@id": `https://techgeekstudio.com/blog/${slug}/` },
      keywords: post.target_keyword,
      wordCount: post.word_count,
      timeRequired: `PT${post.reading_time || 5}M`,
      url: `https://techgeekstudio.com/blog/${slug}/`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com/" },
        { "@type": "ListItem", position: 2, name: "Blog", item: "https://techgeekstudio.com/blog/" },
        { "@type": "ListItem", position: 3, name: post.title, item: `https://techgeekstudio.com/blog/${slug}/` },
      ],
    }
  ] : null;
  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      <BlogPostClient slug={slug} initialPost={post} />
    </>
  );
}
