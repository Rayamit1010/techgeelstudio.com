import type { Metadata } from "next";
import LocalSeoAuditClient from "./LocalSeoAuditClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import FAQSection from "@/components/sections/FAQSection";

const SITE = "https://techgeekstudio.com";

export const metadata: Metadata = {
  title: "Free Local SEO Audit Scorecard",
  description:
    "Free local SEO audit: answer 16 questions about your Google Business Profile, reviews, listings, website and tracking, get an instant score and a fix list, or request a free expert review.",
  keywords: "free local seo audit, google business profile audit, local seo checklist, gmb audit, local seo score",
  alternates: { canonical: `${SITE}/free-local-seo-audit` },
  openGraph: {
    type: "website",
    title: "Free Local SEO Audit Scorecard — TechGeekStudio",
    description: "16 questions, an instant score and a fix list for your local search presence. Free, no login.",
    url: `${SITE}/free-local-seo-audit`,
    images: [{ url: `${SITE}/og/local-seo-audit.png`, width: 1200, height: 630, alt: "Free Local SEO Audit Scorecard — TechGeekStudio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Local SEO Audit Scorecard | TechGeekStudio",
    description: "An instant score and fix list for your Google Business Profile and local search presence.",
    images: [`${SITE}/og/local-seo-audit.png`],
  },
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Free Local SEO Audit Scorecard",
  url: `${SITE}/free-local-seo-audit`,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  description:
    "A self-audit for local businesses covering Google Business Profile, reviews, listings, website and tracking, with an instant score and prioritised fixes.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  provider: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "TechGeekStudio" },
};

export default function FreeLocalSeoAuditPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: SITE },
          { name: "Free Tools", url: `${SITE}/tools` },
          { name: "Free Local SEO Audit", url: `${SITE}/free-local-seo-audit` },
        ]}
      />
      <LocalSeoAuditClient />
      <FAQSection
        pageSlug="free-local-seo-audit"
        title="Local SEO Audit FAQs"
        subtitle="What the scorecard checks, what an expert review involves, and what local SEO costs."
      />
    </>
  );
}
