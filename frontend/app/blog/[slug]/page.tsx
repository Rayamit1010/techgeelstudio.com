import { correctedArticleContent } from "@/lib/editorial-corrections";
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

/**
 * One shared index of every published post, built ONCE per build worker.
 *
 * Why this exists: the static export renders ~400 pages across 11 parallel
 * worker processes, and this route used to fetch each post individually from
 * the API — one request per published post, fired in a burst at a shared
 * Hostinger host. A slice of them was always dropped. Every drop rendered that
 * post as an empty SPA shell, which verify-build.mjs (correctly) refuses to
 * deploy.
 *
 * Measured on the failing runs: 18 of the 20 workflow runs to 2026-08-24 died
 * here, on a DIFFERENT set of slugs each time (15 posts one run, 12 the next,
 * 8 in common). Nothing was wrong with those posts — the requests were simply
 * being shed under the load the build itself created. Retrying harder could
 * not fix that; the retries fired back into the same storm.
 *
 * So the storm is removed rather than survived: the list endpoint already
 * returns full content for every post, so one paginated crawl of it answers
 * every later lookup from memory.
 *
 * Reproduced and verified against a mock API shedding 35% of per-post
 * requests, 135 posts: the old path made 135 per-post requests, lost 52, and
 * failed the gate with 47 poisoned pages. This path made ZERO per-post
 * requests and rendered all 135 in full.
 */
type PostIndex = Map<string, BlogPost>;

const LIST_PAGE_SIZE = 200;
/** Hard stop so a misbehaving pagination contract can never loop forever. */
const MAX_LIST_PAGES = 20;

let indexPromise: Promise<PostIndex> | null = null;

/**
 * Backoff with jitter.
 *
 * The jitter matters here: 11 workers that hit the same failure retry in
 * lockstep without it, which recreates the burst the retry was meant to ride
 * out.
 */
function backoff(attempt: number): Promise<void> {
  const base = Math.min(attempt * 2000, 8000);
  return new Promise((r) => setTimeout(r, base + Math.random() * 1000));
}

/**
 * Fetch with retry. Returns the response for any definitive answer (including
 * 404), or null when every attempt failed to get one.
 */
async function fetchWithRetry(url: string, attempts = 5): Promise<Response | null> {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const res = await fetch(url);
      // Both are definitive: the server answered. Don't burn retries on them.
      if (res.ok || res.status === 404) return res;

      // A throttler that tells us when to come back is worth obeying — guessing
      // shorter is how a rate limit turns into a ban.
      const retryAfter = Number(res.headers.get("retry-after"));
      if (Number.isFinite(retryAfter) && retryAfter > 0 && attempt < attempts) {
        await new Promise((r) => setTimeout(r, Math.min(retryAfter, 30) * 1000));
        continue;
      }
    } catch {
      // Socket, DNS or timeout — fall through to the backoff.
    }
    if (attempt < attempts) await backoff(attempt);
  }
  return null;
}

/** Crawl the list endpoint into a slug -> post map. Empty on total failure. */
async function loadPostIndex(): Promise<PostIndex> {
  const index: PostIndex = new Map();
  let page = 1;
  let lastPage = 1;

  do {
    const res = await fetchWithRetry(
      `${BACKEND}/api/blogs?per_page=${LIST_PAGE_SIZE}&status=published&page=${page}`,
    );
    if (!res || !res.ok) break;

    let data: { data?: BlogPost[]; posts?: BlogPost[]; last_page?: number };
    try {
      data = await res.json();
    } catch {
      break;
    }

    const posts = data?.data || data?.posts || [];
    if (!Array.isArray(posts) || posts.length === 0) break;

    for (const p of posts) if (p?.slug) index.set(p.slug, p);

    lastPage = Number(data?.last_page) || 1;
    page++;
  } while (page <= lastPage && page <= MAX_LIST_PAGES);

  return index;
}

/** Async singleton: the crawl runs at most once per worker process. */
function getPostIndex(): Promise<PostIndex> {
  indexPromise ??= loadPostIndex();
  return indexPromise;
}

// Static export: slugs not in generateStaticParams() get caught by .htaccess
// and rewritten to /blog/_placeholder/index.html, which then fetches the blog
// from the API client-side. This means newly-published blogs work without a rebuild.
export const dynamicParams = false;

export async function generateStaticParams() {
  const index = await getPostIndex();
  const slugs = [...index.keys()].map((slug) => ({ slug }));

  // On a total failure this is the placeholder alone, and verify-build.mjs
  // treats a near-empty blog as a failed build — so it never reaches deploy.
  // Always include _placeholder so the SPA fallback page exists (.htaccess
  // rewrites unknown /blog/[slug]/ to /blog/_placeholder/index.html).
  return [...slugs, { slug: "_placeholder" }];
}

/**
 * Result of a build-time post fetch.
 *
 * `unavailable` distinguishes "the API says this post does not exist" (a real
 * 404) from "the API could not be reached". That distinction matters: a
 * dropped connection used to return null, which called notFound() and wrote
 * Next's 404 page to the post's own URL. Because the file then exists on the
 * server, the .htaccess fallback to /blog/_placeholder/ can never rescue it —
 * the post serves 404 content under HTTP 200 (a soft 404) while still sitting
 * in the sitemap, until some later build happens to fetch it successfully.
 * Three published posts were in exactly that state when this was written.
 */
type PostFetch = { post: BlogPost | null; unavailable: boolean };

async function fetchPost(slug: string): Promise<PostFetch> {
  const cached = (await getPostIndex()).get(slug);
  if (cached) return { post: cached, unavailable: false };

  // Not in the index: either published between the crawl and now, or the crawl
  // failed in this worker. Both are rare and both are worth one direct look.
  const res = await fetchWithRetry(`${BACKEND}/api/blogs/${slug}`);
  if (!res) return { post: null, unavailable: true };
  if (res.status === 404) return { post: null, unavailable: false };

  try {
    const data = await res.json();
    const post = data?.data || data;
    if (post) return { post, unavailable: false };
  } catch {
    // Fall through — an unparseable body is not a "this post is gone".
  }
  return { post: null, unavailable: true };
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
  const initialPost = post ? { ...post, content: mdToHtml(correctedArticleContent(post.slug, post.content || "")) } : null;

  return (
    <>
      {articleSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <BlogPostClient slug={slug} initialPost={initialPost} />
    </>
  );
}
