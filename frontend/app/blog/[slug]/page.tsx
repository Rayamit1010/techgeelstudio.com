import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { marked } from "marked";
import BlogPostClient, { type BlogPost } from "./BlogPostClient";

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
  // Retry, because this single request decides whether the blog exists at all.
  // fetchPost() below already retries five times for an individual post, but
  // this one had no retry: one dropped connection here returned just the
  // placeholder, so the build produced ZERO blog pages and the deploy would
  // then replace 135 live posts with nothing. The build reports success either
  // way, which is what makes it dangerous.
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const res = await fetch(`${BACKEND}/api/blogs?per_page=200&status=published`);

      if (res.ok) {
        const data = await res.json();
        const posts = data?.data || data?.posts || [];

        if (Array.isArray(posts) && posts.length > 0) {
          const slugs = posts.map((p: { slug: string }) => ({ slug: p.slug }));
          // Always include _placeholder so the SPA fallback page exists
          // (.htaccess rewrites unknown /blog/[slug]/ to /blog/_placeholder/index.html)
          return [...slugs, { slug: "_placeholder" }];
        }
      }
    } catch {
      // fall through to the retry
    }

    if (attempt < 5) await new Promise((r) => setTimeout(r, attempt * 1500));
  }

  // Every attempt failed. Return only the placeholder — and verify-build.mjs
  // treats a near-empty blog as a failed build, so this never reaches deploy.
  return [{ slug: "_placeholder" }];
}

/**
 * Result of a build-time post fetch.
 *
 * `unavailable` distinguishes "the API says this post does not exist" (a real
 * 404) from "the API could not be reached". That distinction matters: this
 * build renders ~400 pages across 11 parallel workers, so a single dropped
 * connection used to return null, which called notFound() and wrote Next's
 * 404 page to the post's own URL. Because the file then exists on the server,
 * the .htaccess fallback to /blog/_placeholder/ can never rescue it — the post
 * serves 404 content under HTTP 200 (a soft 404) while still sitting in the
 * sitemap, until some later build happens to fetch it successfully.
 * Three published posts were in exactly that state when this was written.
 */
type PostFetch = { post: BlogPost | null; unavailable: boolean };

async function fetchPost(slug: string): Promise<PostFetch> {
  let transient = false;
  // 5 attempts, not 3. Measured on production 2026-08-22: 19 published posts
  // were live with the SPA shell instead of their article — no H1, no
  // canonical, title "Loading Article..." — because their build-time fetch
  // exhausted its retries. Every one was still listed in sitemap.xml.
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const res = await fetch(`${BACKEND}/api/blogs/${slug}`);
      // A definitive "gone" — safe to render a real 404, and don't retry.
      if (res.status === 404) return { post: null, unavailable: false };
      if (res.ok) {
        const data = await res.json();
        const post = data?.data || data;
        if (post) return { post, unavailable: false };
      }
      transient = true; // 5xx, 429, or an empty body
    } catch {
      transient = true; // socket/DNS/timeout
    }
    if (attempt < 5) await new Promise((r) => setTimeout(r, attempt * 1500));
  }
  return { post: null, unavailable: transient };
}

/**
 * Remove a trailing " | TechGeekStudio" before the layout template adds it back.
 *
 * Matches a TRUNCATED brand too. seo_title is VARCHAR(60) and MySQL silently
 * chopped over-length values, leaving "| TechGeekStudi" — which the previous
 * exact-match regex ignored, so six posts shipped titles ending
 * "| TechGeekStudi | TechGeekStudio".
 */
const BRAND = "techgeekstudio";
function stripBrandSuffix(raw: string): string {
  const m = raw.match(/^(.*?)\s*\|\s*([A-Za-z]+)(?:\s+Blog)?\s*$/i);
  if (!m) return raw.trim();
  const [, head, tail] = m;
  // Any non-empty prefix of the brand counts, so a chopped one is caught.
  return BRAND.startsWith(tail.toLowerCase()) ? head.trim() : raw.trim();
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
  const { post, unavailable } = await fetchPost(slug);
  // Couldn't reach the API — fall through to the SPA shell's metadata rather
  // than branding a live article "Not Found" for the life of this build.
  if (!post) {
    return unavailable
      ? { title: "Loading Article...", description: "Loading the latest insights from TechGeekStudio." }
      : { title: "Article Not Found" };
  }
  const title = stripBrandSuffix(post.seo_title || post.title);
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
      // `?? undefined` because the column is nullable and OpenGraph's type
      // rejects null — the previous `any` hid this.
      modifiedTime: post.updated_at ?? undefined,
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
  const fetched = slug === "_placeholder"
    ? { post: null, unavailable: false }
    : await fetchPost(slug);
  const { post, unavailable } = fetched;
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

  // Return a proper 404 only when the API positively said the post is gone.
  // Never for the SPA shell, and never when the API was simply unreachable —
  // in that case fall through and emit the shell, which re-fetches in the
  // browser, so a flaky build degrades to a self-healing page instead of a
  // permanent soft 404 baked into a live article's URL.
  if (!post && !unavailable && slug !== "_placeholder") notFound();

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
