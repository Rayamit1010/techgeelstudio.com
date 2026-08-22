import type { Metadata } from "next";
import SEOAuditClient from "./SEOAuditClient";

export const metadata: Metadata = {
  title: "Free SEO Audit India — 80-Point Analysis | TechGeekStudio",
  description:
    "Get a free 80-point SEO audit for your website. Discover why you're not ranking on page 1 and receive a custom 90-day growth roadmap — no obligation.",
  openGraph: {
    title: "Free SEO Audit India — TechGeekStudio",
    description:
      "Get a free 80-point SEO audit. Discover your ranking blockers and receive a custom growth roadmap.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630 }],
  },
  alternates: { canonical: "https://techgeekstudio.com/get-seo-audit/" },
  robots: { index: true, follow: true },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com/" },
    { "@type": "ListItem", position: 2, name: "Free SEO Audit", item: "https://techgeekstudio.com/get-seo-audit/" },
  ],
};

export default function GetSEOAuditPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <SEOAuditClient />
    </>
  );
}
