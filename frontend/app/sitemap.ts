import { opulentEchoesCasePath } from "@/lib/proof-data";
import { elPasoCasePath } from "@/lib/el-paso-case";
export const dynamic = "force-static";

import type { MetadataRoute } from "next";
import { customSoftwarePath, dashboardsPath, technologiesPath, technologyPages } from "@/lib/technology-services";
import { propertyMaintenance, propertyManagement, usMarket } from "@/lib/us-market";
import { getAllCitySlugs } from "@/lib/location-data";
import { getAllIndustrySlugs } from "@/lib/industry-data";
import { getIndexedProgParams } from "@/lib/programmatic-data";
import { getAllGuideSlugs } from "@/lib/guides-data";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://techgeekstudio.com";
const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || SITE_URL;

// Static page last-modified dates (update when content changes)
const STATIC_DATES = {
  home:         new Date("2026-05-20"),
  services:     new Date("2026-05-20"),
  about:        new Date("2026-01-20"),
  blog:         new Date("2026-05-20"),
  portfolio:    new Date("2026-05-20"),
  pricing:      new Date("2026-02-01"),
  contact:      new Date("2026-01-15"),
  locations:    new Date("2026-09-17"),
  newPages:     new Date("2026-05-20"),
};

// All services — core + AI + new high-search-volume additions
const SERVICE_SLUGS = [
  "seo",
  "ppc",
  "google-ads",
  "email-marketing",
  "local-seo",
  "whatsapp-marketing",
  "social-media",
  "web-design",
  "web-development",
  "lead-generation",
  "technical-seo",
  "ecommerce-seo",
  "wordpress-development",
  "conversion-rate-optimization",
  "marketing-automation",
  "content-marketing",
  "graphic-design",
  "shopify",
  "app-development",
  "white-label",
  "crm",
  "cms-development",
  "ui-ux",
  "ai-agents",
  "ai-automation",
  "ai-marketing",
  "conversion-tracking",
  "google-shopping",
  "website-maintenance",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // ── Static core pages ────────────────────────────────────────────────────
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: STATIC_DATES.home,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/services`,
      lastModified: new Date("2026-11-28"),
      changeFrequency: "monthly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: STATIC_DATES.blog,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: STATIC_DATES.about,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/portfolio`,
      lastModified: STATIC_DATES.portfolio,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    { url: SITE_URL.replace(/\/$/, "") + opulentEchoesCasePath, lastModified: new Date("2026-12-05"), changeFrequency: "monthly", priority: 0.65 },
    { url: SITE_URL.replace(/\/$/, "") + elPasoCasePath, lastModified: new Date("2026-12-05"), changeFrequency: "monthly", priority: 0.8 },
    {
      url: `${SITE_URL}/pricing`,
      lastModified: STATIC_DATES.pricing,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: STATIC_DATES.contact,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${SITE_URL}/locations`,
      lastModified: STATIC_DATES.locations,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    // New pages (May 2026)
    { url: `${SITE_URL}/free-audit`,    lastModified: STATIC_DATES.newPages, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/free-seo-checklist`, lastModified: STATIC_DATES.newPages, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/free-ppc-budget-template`, lastModified: STATIC_DATES.newPages, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/free-google-ads-audit`, lastModified: new Date("2026-09-15"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/free-local-seo-audit`, lastModified: new Date("2026-09-17"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/free-website-audit`, lastModified: STATIC_DATES.newPages, changeFrequency: "monthly", priority: 0.9 },
    // Free tools hub + calculators (Jul 2026)
    { url: `${SITE_URL}/tools`, lastModified: STATIC_DATES.newPages, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/tools/seo-roi-calculator`, lastModified: STATIC_DATES.newPages, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/tools/cost-per-lead-calculator`, lastModified: STATIC_DATES.newPages, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/tools/ai-agent-savings-calculator`, lastModified: STATIC_DATES.newPages, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/tools/ad-budget-calculator`, lastModified: STATIC_DATES.newPages, changeFrequency: "monthly", priority: 0.8 },
    ...[usMarket, propertyManagement, propertyMaintenance].map(({ path }) => ({ url: SITE_URL.replace(/\/$/, "") + path, lastModified: new Date("2026-12-05"), changeFrequency: "monthly" as const, priority: 0.85 })),
    { url: `${SITE_URL}/uae`, lastModified: new Date("2026-09-18"), changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/uk`, lastModified: new Date("2026-09-18"), changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/australia`, lastModified: new Date("2026-09-18"), changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/research`, lastModified: new Date("2026-09-18"), changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/research/website-seo-basics-india-2026`, lastModified: new Date("2026-09-18"), changeFrequency: "yearly", priority: 0.8 },
    { url: `${SITE_URL}/services/ai-search-visibility`, lastModified: new Date("2026-10-26"), changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/guides/ai-search-visibility/how-ai-search-chooses-sources`, lastModified: new Date("2026-10-26"), changeFrequency: "yearly", priority: 0.7 },
    { url: `${SITE_URL}/guides/ai-search-visibility/ai-crawler-access`, lastModified: new Date("2026-10-26"), changeFrequency: "yearly", priority: 0.7 },
    { url: `${SITE_URL}/guides/ai-search-visibility/measuring-ai-visibility`, lastModified: new Date("2026-10-26"), changeFrequency: "yearly", priority: 0.7 },
    { url: `${SITE_URL}/tools/marketing-roi-calculator`, lastModified: new Date("2026-09-17"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/tools/website-cost-calculator`, lastModified: new Date("2026-09-17"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/guides`, lastModified: STATIC_DATES.newPages, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/industries`,    lastModified: STATIC_DATES.newPages, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/testimonials`,  lastModified: STATIC_DATES.newPages, changeFrequency: "monthly", priority: 0.75 },
    { url: `${SITE_URL}/resources`,     lastModified: STATIC_DATES.newPages, changeFrequency: "weekly",  priority: 0.75 },
    { url: `${SITE_URL}/careers`,       lastModified: STATIC_DATES.newPages, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/partners`,      lastModified: STATIC_DATES.newPages, changeFrequency: "monthly", priority: 0.65 },
  ];

  // ── Service pages ────────────────────────────────────────────────────────
  const servicePages: MetadataRoute.Sitemap = SERVICE_SLUGS.map((slug) => ({
    url: `${SITE_URL}/services/${slug}`,
    lastModified: new Date("2026-11-28"),
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  // ── Location pages ───────────────────────────────────────────────────────
  const locationPages: MetadataRoute.Sitemap = getAllCitySlugs().map((city) => ({
    url: `${SITE_URL}/locations/${city}`,
    lastModified: STATIC_DATES.locations,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // ── Industry pages ───────────────────────────────────────────────────────
  const industryPages: MetadataRoute.Sitemap = getAllIndustrySlugs().map((slug) => ({
    url: `${SITE_URL}/industries/${slug}`,
    lastModified: STATIC_DATES.newPages,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  // ── Content hub guides ───────────────────────────────────────────────────
  const guidePages: MetadataRoute.Sitemap = getAllGuideSlugs().map((slug) => ({
    url: `${SITE_URL}/guides/${slug}`,
    lastModified: STATIC_DATES.newPages,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  // ── Programmatic service × city pages ────────────────────────────────────
  const serviceCityPages: MetadataRoute.Sitemap = getIndexedProgParams().map(({ service, city }) => ({
    url: `${SITE_URL}/services/${service}/${city}`,
    lastModified: STATIC_DATES.services,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  // ── Blog posts (dynamic, from API) ───────────────────────────────────────
  let blogPages: MetadataRoute.Sitemap = [];
  try {
    type SitemapPost = { slug?: string; canonical_url?: string | null; updated_at?: string; published_at?: string };

    // Every page, not just the first 200: the API caps a page at 200 and this
    // used to read one page, so post 201 onward would never have been listed.
    const posts: SitemapPost[] = [];
    for (let page = 1, last = 1; page <= last && page <= 20; page++) {
      const res = await fetch(`${API_BASE_URL}/api/blogs?limit=200&status=published&fields=sitemap&page=${page}`, {
        next: { revalidate: 3600 },
      });
      if (!res.ok) break;
      const data = await res.json();
      posts.push(...(Array.isArray(data) ? data : (data?.data ?? [])));
      last = Number(data?.last_page ?? 1);
    }

    {
      // A post consolidated onto another post carries canonical_url pointing
      // there. Listing it anyway told Google "index this" while the page said
      // "index that one instead": 48 of 142 posts sent that contradiction,
      // which Search Console reports as "Alternate page with proper canonical".
      const isOwnCanonical = (p: SitemapPost) => {
        if (!p.canonical_url) return true;
        const own = `/blog/${p.slug}`;
        const target = p.canonical_url.replace(/^https?:\/\/(www\.)?techgeekstudio\.com/, "");
        return target.replace(/\/+$/, "") === own;
      };

      blogPages = posts
        // Exclude category pages, placeholders, and slugs without the 4-char suffix
        .filter((p: { slug?: string }) => !!p.slug && !p.slug.startsWith('category/') && !p.slug.startsWith('_'))
        .filter(isOwnCanonical)
        .map((post: SitemapPost) => ({
          url: `${SITE_URL}/blog/${post.slug}`,
          lastModified: post.updated_at
            ? new Date(post.updated_at)
            : new Date(post.published_at || Date.now()),
          changeFrequency: "weekly" as const,
          priority: 0.75,
        }));
    }
  } catch {
    // Backend unavailable — blog posts excluded from sitemap
  }

  // ── Portfolio items (dynamic, from API) ──────────────────────────────────
  let portfolioPages: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${API_BASE_URL}/api/portfolio?limit=100`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const data = await res.json();
      const items = Array.isArray(data) ? data : (data?.data ?? []);
      portfolioPages = items
        .filter((i: { slug?: string }) => !!i.slug && ![opulentEchoesCasePath, elPasoCasePath].includes(`/portfolio/${i.slug}/`))
        .map((item: { slug: string; updated_at?: string }) => ({
          url: `${SITE_URL}/portfolio/${item.slug}`,
          lastModified: item.updated_at ? new Date(item.updated_at) : STATIC_DATES.portfolio,
          changeFrequency: "monthly" as const,
          priority: 0.65,
        }));
    }
  } catch {
    // Backend unavailable — portfolio pages excluded from sitemap
  }

  const all: MetadataRoute.Sitemap = [
    ...staticPages,
    ...servicePages,
    ...[customSoftwarePath, dashboardsPath, technologiesPath, ...technologyPages.map(({ slug }) => technologiesPath + slug + "/")].map((path) => ({
      url: SITE_URL.replace(/\/+$/, "") + path,
      lastModified: new Date("2026-12-04"),
    })),
    ...locationPages,
    ...industryPages,
    ...guidePages,
    ...serviceCityPages,
    ...blogPages,
    ...portfolioPages,
  ];

  // Emit canonical (trailing-slash) URLs so the sitemap matches the
  // <link rel="canonical"> tags and the trailingSlash:true routing — never
  // pointing Google at a non-canonical form (incl. the homepage, whose
  // canonical renders as ".../").
  return all.map((entry) => ({
    ...entry,
    url: entry.url.endsWith("/") ? entry.url : `${entry.url}/`,
  }));
}
