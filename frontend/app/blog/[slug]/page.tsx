import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { marked } from "marked";
import BlogPostClient from "./BlogPostClient";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://techgeekstudio.com";
const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || SITE_URL;

/** Convert markdown to HTML on the server — avoids any client hydration issues. */
function mdToHtml(content: string): string {
  if (!content) return "";
  if (content.trim().startsWith("<")) {
    // Downgrade any H1 tags inside article body to H2 — the page already
    // has one H1 (the article title) rendered by BlogPostClient.
    return content.replace(/<h1(\s[^>]*)?>/gi, "<h2$1>").replace(/<\/h1>/gi, "</h2>");
  }
  const html = marked.parse(content, { async: false }) as string;
  // Same downgrade for markdown-generated H1s
  return html.replace(/<h1(\s[^>]*)?>/gi, "<h2$1>").replace(/<\/h1>/gi, "</h2>");
}

// Static export: slugs not in generateStaticParams() get caught by .htaccess
// and rewritten to /blog/_placeholder/index.html, which then fetches the blog
// from the API client-side. This means newly-published blogs work without a rebuild.
export const dynamicParams = false;

export async function generateStaticParams() {
  try {
    const res = await fetch(`${BACKEND}/api/blogs?per_page=200&status=published`);
    if (!res.ok) return [{ slug: "_placeholder" }];
    const data = await res.json();
    const posts = data?.data || data?.posts || [];
    const slugs = posts.map((p: { slug: string }) => ({ slug: p.slug }));
    // Always include _placeholder so the SPA fallback page exists
    // (.htaccess rewrites unknown /blog/[slug]/ to /blog/_placeholder/index.html)
    return [...slugs, { slug: "_placeholder" }];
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
  // SPA shell. .htaccess serves this same file for any blog URL that wasn't
  // pre-rendered at build time — i.e. every post published between deploys.
  //
  // It must NOT carry robots:noindex. It used to, which meant a freshly
  // published article actively told crawlers "do not index me" until the next
  // build pre-rendered it, and IndexNow pinged them straight at it. Google
  // reported "Excluded by 'noindex' tag" for a brand-new post because of this.
  //
  // The shell URL itself is kept out of the index by a Disallow on
  // /blog/_placeholder/ in robots.ts — that matches the requested path, so real
  // article URLs served from this same file stay crawlable and indexable, and
  // Google renders the client-fetched content.
  if (slug === "_placeholder") {
    return {
      title: "Loading Article...",
      description: "Loading the latest insights from TechGeekStudio.",
    };
  }
  const post = await fetchPost(slug);
  if (!post) return { title: "Article Not Found" };
  const title = (post.seo_title || post.title).replace(/\s*\|\s*TechGeekStudio(?:\s+Blog)?\s*$/i, "");
  const description = post.seo_description || post.excerpt;
  const image = post.featured_image || "/og/blog.png";
  return {
    title, description,
    keywords: post.target_keyword,
    authors: [{ name: post.author?.name || "TechGeekStudio" }],
    openGraph: {
      type: "article", title, description,
      url: `https://techgeekstudio.com/blog/${slug}`,
      images: [{ url: image, width: 1200, height: 630, alt: post.title }],
      publishedTime: post.published_at,
      modifiedTime: post.updated_at,
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    // Honour an explicit canonical_url when the post is a near-duplicate that
    // has been consolidated onto a pillar article; otherwise self-canonicalise.
    // This was previously hardcoded to the post's own slug, which silently made
    // the canonical_url column dead weight.
    alternates: {
      canonical: post.canonical_url
        ? (post.canonical_url.startsWith("http")
            ? post.canonical_url
            : `https://techgeekstudio.com${post.canonical_url.startsWith("/") ? "" : "/"}${post.canonical_url}`)
        : `https://techgeekstudio.com/blog/${slug}/`,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Skip API fetch for the SPA shell — client component will fetch by URL pathname slug
  const post = slug === "_placeholder" ? null : await fetchPost(slug);
  const articleSchema = post ? {
    "@context": "https://schema.org", "@type": "BlogPosting",
    headline: post.title, description: post.excerpt,
    image: post.featured_image || "https://techgeekstudio.com/og/blog.png",
    author: { "@type": "Person", name: post.author?.name || "TechGeekStudio" },
    publisher: { "@type": "Organization", name: "TechGeekStudio", logo: { "@type": "ImageObject", url: "https://techgeekstudio.com/logo.png" } },
    datePublished: post.published_at,
    dateModified: post.updated_at || post.published_at,
    mainEntityOfPage: { "@type": "WebPage", "@id": `https://techgeekstudio.com/blog/${slug}` },
    keywords: post.target_keyword,
    wordCount: post.word_count,
    timeRequired: `PT${post.reading_time || 5}M`,
  } : null;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
      { "@type": "ListItem", position: 2, name: "Blog", item: "https://techgeekstudio.com/blog" },
      ...(post ? [{ "@type": "ListItem", position: 3, name: post.title, item: `https://techgeekstudio.com/blog/${slug}` }] : []),
    ],
  };

  // Return proper 404 when post not found — but NOT for the SPA shell placeholder
  if (!post && slug !== "_placeholder") notFound();

  // Convert markdown content to HTML server-side to avoid hydration issues.
  // For the SPA shell, pass null so BlogPostClient enters loading state and fetches by URL pathname.
  const initialPost = post ? { ...post, content: mdToHtml(post.content || "") } : null;

  return (
    <>
      {articleSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <BlogPostClient slug={slug} initialPost={initialPost} />
    </>
  );
}
