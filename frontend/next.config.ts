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

// Redirect tables live in ./lib/redirects.mjs so that public/.htaccess — the file
// that actually redirects production traffic — can be verified against the same
// source. See scripts/verify-redirects.mjs and the header of redirects.mjs.
import {
  WP_POST_REDIRECTS,
  CANNIBALIZATION_FIXES,
  WP_ARCHIVE_REDIRECTS,
} from "./lib/redirects.mjs";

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

  // ⚠️  EVERYTHING BELOW IS DEV-SERVER ONLY.
  //
  // Production builds with NEXT_EXPORT=true, which takes the `{}` branch: the
  // rewrites, the 301s, the CSP and the cache headers written here never run on
  // techgeekstudio.com. Apache serves those, from public/.htaccess.
  //
  // This is not a bug to fix by moving the config — a static export has no Node
  // process to run it. It is a fact to state, because reading this block and
  // believing it describes production is how the two files drifted apart.
  //
  //   change a redirect  → edit lib/redirects.mjs AND public/.htaccess
  //                        (scripts/verify-redirects.mjs fails the build otherwise)
  //   change a header    → edit public/.htaccess; the CSP here is the stricter
  //                        policy we would like, not the one being served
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
