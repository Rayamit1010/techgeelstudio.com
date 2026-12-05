const ORIGIN = "https://techgeekstudio.com";
const RESTORED_ARTICLE = "content-marketing-for-saas-india-pipeline-guide";
const RETIRED_ARTICLE = "/blog/content-marketing-india-ltZW/";

export function blogCanonicalUrl(slug: string, configured?: string | null): string {
  const self = `${ORIGIN}/blog/${slug}/`;
  if (!configured?.trim()) return self;
  try {
    const target = new URL(configured.trim(), ORIGIN);
    if (target.protocol !== "https:" && target.protocol !== "http:") return self;
    // The old editorial target now redirects to a service landing page.
    // This is a standalone deep-dive; other CMS canonical targets stay intact.
    if (slug === RESTORED_ARTICLE &&
        (target.hostname === "techgeekstudio.com" || target.hostname === "www.techgeekstudio.com") &&
        [RETIRED_ARTICLE, RETIRED_ARTICLE.slice(0, -1)].includes(target.pathname) &&
        !target.search && !target.hash) return self;
    return target.href;
  } catch {
    return self;
  }
}

export function isCanonicalBlogArticle(slug: string, configured?: string | null) {
  const url = new URL(blogCanonicalUrl(slug, configured));
  return (url.hostname === "techgeekstudio.com" || url.hostname === "www.techgeekstudio.com") &&
    url.pathname.replace(/\/+$/, "") === `/blog/${slug}` && !url.search && !url.hash;
}
