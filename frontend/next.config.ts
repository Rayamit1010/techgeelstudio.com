import type { NextConfig } from "next";

// =============================================
// HOSTING MODE SELECTION
// =============================================
// For Hostinger (no Node.js): set NEXT_EXPORT=true in .env.local
//   Then run: npm run build  (creates /out folder)
//   Upload /out to Hostinger public_html/
//
// For Vercel (full SSR/ISR - recommended):
//   Leave NEXT_EXPORT unset or false
//   Deploy to Vercel with zero config
// =============================================

const isStaticExport = process.env.NEXT_EXPORT === "true";

// WordPress post IDs → Next.js canonical URLs (fixes GSC "19 pages with redirects")
// Format: [source_pattern, destination]
const WP_POST_REDIRECTS: [string, string][] = [
  ["/seo-services",               "/services/seo"],
  ["/seo-company-india",          "/services/seo"],
  ["/seo-agency",                 "/services/seo"],
  ["/ppc-management",             "/services/ppc"],
  ["/google-ads-management",      "/services/ppc"],
  ["/social-media-marketing",     "/services/social-media"],
  ["/social-media-agency",        "/services/social-media"],
  ["/web-design-services",        "/services/web-design"],
  ["/website-design-india",       "/services/web-design"],
  ["/content-marketing-services", "/services/content-marketing"],
  ["/graphic-design-services",    "/services/graphic-design"],
  ["/shopify-development",        "/services/shopify"],
  ["/app-development",            "/services/app-development"],
  ["/mobile-app-development",     "/services/app-development"],
  ["/crm-development",            "/services/crm"],
  ["/custom-crm",                 "/services/crm"],
  ["/cms-development",            "/services/cms-development"],
  ["/ui-ux-design",               "/services/ui-ux"],
  ["/ai-automation",              "/services/ai-automation"],
  ["/ai-agents",                  "/services/ai-agents"],
  ["/about-us",                   "/about"],
  ["/our-work",                   "/portfolio"],
  ["/get-quote",                  "/contact"],
  ["/get-a-quote",                "/contact"],
  ["/free-consultation",          "/contact"],
  ["/hire-us",                    "/contact"],
  ["/digital-marketing-services", "/services"],
  ["/our-services",               "/services"],
];

// Keyword cannibalization fixes (2026-06-14 audit)
// Redirect blog posts competing with service pages to service pages
const CANNIBALIZATION_FIXES: [string, string][] = [
  // SEO conflicts
  ["/blog/seo-agency-india-complete-guide-uGV7",          "/services/seo"],
  ["/blog/seo-services-india-complete-guide",             "/services/seo"],

  // PPC conflicts
  ["/blog/ppc-management-services-india-complete-guide-2026-DAQD", "/services/ppc"],

  // Web Design conflicts
  ["/blog/web-design-company-india-complete-guide-2026-EvII",     "/services/web-design"],
  ["/blog/web-design-agency-india-complete-guide-2026-PcRz",      "/services/web-design"],

  // Content Marketing conflicts
  ["/blog/content-marketing-agency-india-complete-guide-2026-J0gl", "/services/content-marketing"],

  // Shopify conflicts
  ["/blog/shopify-development-india-complete-guide-2026-HYpB",     "/services/shopify"],

  // CRM conflicts
  ["/blog/crm-development-company-india-complete-guide-2026-jUR4",  "/services/crm"],

  // AI Marketing conflicts
  ["/blog/ai-marketing-agency-india-complete-guide-2026-IEtU",      "/services/ai-marketing"],

  // Graphic Design conflicts
  ["/blog/graphic-design-company-india-complete-guide-2026-cyV0",   "/services/graphic-design"],
  ["/blog/graphic-design-agency-india-complete-guide-2026-XkUY",    "/services/graphic-design"],

  // Digital Marketing conflicts
  ["/blog/digital-marketing-agency-india-ultimate-guide-Em2L",      "/"],
];

// WordPress category/tag archive patterns → blog index
const WP_ARCHIVE_REDIRECTS: [string, string][] = [
  ["/blogs",             "/blog"],
  ["/blogs/:slug*",      "/blog/:slug*"],
  ["/category/:slug*",   "/blog"],
  ["/tag/:slug*",        "/blog"],
  ["/author/:slug*",     "/blog"],
  ["/feed",              "/"],
  ["/feed/",             "/"],
  ["/wp-login.php",      "/"],
  ["/wp-admin",          "/dashboard"],
  ["/xmlrpc.php",        "/"],
  ["/comments/feed",     "/"],
  ["/comments/feed/",    "/"],
];

const nextConfig: NextConfig = {
  // Static export for Hostinger (no Node.js required on server)
  ...(isStaticExport ? { output: "export", trailingSlash: true } : {}),

  images: {
    unoptimized: isStaticExport,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "api.techgeekstudio.com" },
      { protocol: "https", hostname: "techgeekstudio.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "**.unsplash.com" },
    ],
  },

  compress: true,
  poweredByHeader: false,

  ...(isStaticExport
    ? {}
    : {
        // ── Backend proxy ──────────────────────────────────────────────────
        async rewrites() {
          const backendUrl =
            process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8010";
          return [
            {
              source: "/backend/:path*",
              destination: `${backendUrl}/:path*`,
            },
          ];
        },

        // ── 301 Permanent Redirects ────────────────────────────────────────
        async redirects() {
          const redirects = [
            // WordPress post ID query params → home (also handled in middleware)
            { source: "/", has: [{ type: "query" as const, key: "p" }],          destination: "/", permanent: true },
            { source: "/", has: [{ type: "query" as const, key: "page_id" }],    destination: "/", permanent: true },
            { source: "/", has: [{ type: "query" as const, key: "cat" }],        destination: "/blog", permanent: true },
            { source: "/", has: [{ type: "query" as const, key: "tag" }],        destination: "/blog", permanent: true },
            { source: "/", has: [{ type: "query" as const, key: "s" }],          destination: "/blog", permanent: true },
            { source: "/", has: [{ type: "query" as const, key: "author" }],     destination: "/blog", permanent: true },
            { source: "/", has: [{ type: "query" as const, key: "m" }],          destination: "/blog", permanent: true },

            // WordPress slug → Next.js permanent redirects
            ...WP_POST_REDIRECTS.map(([source, destination]) => ({
              source,
              destination,
              permanent: true,
            })),

            // Keyword cannibalization fixes (2026-06-14 SEO audit)
            ...CANNIBALIZATION_FIXES.map(([source, destination]) => ({
              source,
              destination,
              permanent: true,
            })),

            // WordPress archive redirects
            ...WP_ARCHIVE_REDIRECTS.map(([source, destination]) => ({
              source,
              destination,
              permanent: true,
            })),
          ];

          return redirects;
        },

        // ── Security + Performance headers ────────────────────────────────
        async headers() {
          return [
            {
              source: "/(.*)",
              headers: [
                // Security
                { key: "X-Content-Type-Options",    value: "nosniff" },
                { key: "X-Frame-Options",            value: "DENY" },
                { key: "X-XSS-Protection",           value: "1; mode=block" },
                { key: "Referrer-Policy",            value: "strict-origin-when-cross-origin" },
                { key: "Permissions-Policy",         value: "camera=(), microphone=(), geolocation=()" },
                {
                  key: "Content-Security-Policy",
                  value: [
                    "default-src 'self'",
                    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net",
                    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
                    "font-src 'self' https://fonts.gstatic.com",
                    "img-src 'self' data: blob: https:",
                    "connect-src 'self' https://api.techgeekstudio.com https://www.google-analytics.com",
                    "frame-src 'self' https://www.google.com https://calendly.com",
                  ].join("; "),
                },
                // Performance
                { key: "Vary",   value: "Accept-Encoding" },
              ],
            },
            // Cache static assets aggressively
            {
              source: "/_next/static/(.*)",
              headers: [
                { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
              ],
            },
            // Cache public images for 30 days
            {
              source: "/images/(.*)",
              headers: [
                { key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" },
              ],
            },
            // No-cache for HTML pages (let browser revalidate)
            {
              source: "/((?!_next|images|favicon).*)",
              headers: [
                { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
              ],
            },
          ];
        },
      }),
};

export default nextConfig;
