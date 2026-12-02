export const dynamic = "force-static";

import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://techgeekstudio.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // ── Main crawlers: allow everything except private paths ──────────────
      {
        userAgent: ["Googlebot", "Bingbot", "Slurp", "DuckDuckBot", "Baiduspider", "YandexBot"],
        allow: [
          "/",
          "/blog/",
          "/services/",
          "/portfolio/",
          "/locations/",
          "/about",
          "/contact",
          "/pricing",
          "/_next/static/",  // Allow CSS/JS assets so Google can render pages
        ],
        disallow: [
          "/dashboard/",
          "/dashboard",
          "/(auth)/",
          "/login",
          "/forgot-password",
          "/reset-password",
          "/_not-found",
          "/api/",
          "/_next/",
          "/static/",
          "/blog/_placeholder",
          "/blog/category/",
          "/*?*",           // Block all query-string URLs (WordPress leftovers)
          "/?p=",
          "/?page_id=",
          "/?cat=",
          "/?tag=",
          "/?s=",           // WordPress search
          "/wp-admin/",
          "/wp-content/",
          "/wp-includes/",
          "/xmlrpc.php",
          "/wp-login.php",
          "/feed/",
          "/feed",
          "/comments/feed/",
          "/trackback/",
        ],
      },

      // ── Image crawlers ────────────────────────────────────────────────────
      {
        userAgent: "Googlebot-Image",
        allow: ["/", "/_next/image/"],
        disallow: ["/dashboard/", "/api/"],
      },

      // ── AI / LLM crawlers: allow for brand visibility & AEO citation ──────
      {
        userAgent: [
          "GPTBot", "ChatGPT-User", "OAI-SearchBot",
          "CCBot", "anthropic-ai", "Claude-Web", "ClaudeBot",
          "PerplexityBot", "Perplexity-User",
          "Google-Extended", "Applebot-Extended", "cohere-ai",
          "Meta-ExternalAgent", "Amazonbot",
        ],
        allow: ["/", "/blog/", "/services/", "/tools/", "/guides/", "/portfolio/", "/about", "/contact"],
        disallow: ["/dashboard/", "/api/", "/portal/"],
      },

      // ── SEO audit tools: allow so you can audit your own site ────────────
      {
        userAgent: ["AhrefsBot", "SemrushBot"],
        allow: ["/"],
        disallow: ["/dashboard/", "/api/"],
      },

      // ── Perf/monitoring bots: block to save crawl budget ─────────────────
      {
        userAgent: ["MJ12bot", "DotBot"],
        disallow: ["/"],
      },

      // ── Bad bots / scrapers ───────────────────────────────────────────────
      {
        userAgent: [
          "SiteAuditBot", "RogerBot", "SEOkicks", "TurnitinBot",
          "GrapeshotCrawler", "Bytespider",
        ],
        disallow: ["/"],
      },

      // ── Catch-all: every other crawler gets the same private-path blocks ──
      // Without this, bots not named above default to "allow all" and could
      // crawl the dashboard, API, portal, and query-string duplicate URLs.
      {
        userAgent: "*",
        allow: ["/"],
        disallow: [
          "/dashboard/", "/dashboard", "/(auth)/", "/login",
          "/forgot-password", "/reset-password", "/_not-found",
          "/api/", "/_next/", "/static/", "/portal/",
          "/blog/_placeholder", "/blog/category/",
          "/*?*", "/wp-admin/", "/wp-login.php", "/xmlrpc.php",
        ],
      },
    ],

    // ── All sitemaps ──────────────────────────────────────────────────────
    sitemap: [
      `${SITE_URL}/sitemap.xml`,
    ],
  };
}
