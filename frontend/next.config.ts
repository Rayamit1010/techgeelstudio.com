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

const nextConfig: NextConfig = {
  // Static export for Hostinger (no Node.js required on server)
  ...(isStaticExport ? { output: "export", trailingSlash: true } : {}),

  images: {
    // Static export requires unoptimized images
    unoptimized: isStaticExport,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.techgeekstudio.com",
      },
    ],
  },
  compress: true,
  poweredByHeader: false,
  ...(isStaticExport
    ? {}
    : {
        async headers() {
          return [
            {
              source: "/(.*)",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "X-Frame-Options", value: "DENY" },
                {
                  key: "Referrer-Policy",
                  value: "strict-origin-when-cross-origin",
                },
              ],
            },
          ];
        },
      }),
};

export default nextConfig;
