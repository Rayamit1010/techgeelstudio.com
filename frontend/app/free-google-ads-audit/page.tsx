import type { Metadata } from "next";
import GoogleAdsAuditClient from "./GoogleAdsAuditClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import FAQSection from "@/components/sections/FAQSection";

const SITE = "https://techgeekstudio.com";

export const metadata: Metadata = {
  title: "Free Google Ads Audit Scorecard",
  description:
    "Free Google Ads audit: answer 16 questions about tracking, targeting, search terms, landing pages and bidding, get an instant score and a fix list, or request a free expert review of your account.",
  keywords: "free google ads audit, google ads audit checklist, google ads account audit, ppc audit, google ads wasted spend",
  alternates: { canonical: `${SITE}/free-google-ads-audit` },
  openGraph: {
    type: "website",
    title: "Free Google Ads Audit Scorecard — TechGeekStudio",
    description: "16 questions, an instant score and a fix list for your Google Ads account. Free, no login.",
    url: `${SITE}/free-google-ads-audit`,
    images: [{ url: `${SITE}/og/google-ads-audit.png`, width: 1200, height: 630, alt: "Free Google Ads Audit Scorecard — TechGeekStudio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Google Ads Audit Scorecard | TechGeekStudio",
    description: "An instant score and fix list for your Google Ads account.",
    images: [`${SITE}/og/google-ads-audit.png`],
  },
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Free Google Ads Audit Scorecard",
  url: `${SITE}/free-google-ads-audit`,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  description:
    "A self-audit for Google Ads accounts covering conversion tracking, targeting, search terms, landing pages and bidding, with an instant score and prioritised fixes.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  provider: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "TechGeekStudio" },
};

export default function FreeGoogleAdsAuditPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: SITE },
          { name: "Free Tools", url: `${SITE}/tools` },
          { name: "Free Google Ads Audit", url: `${SITE}/free-google-ads-audit` },
        ]}
      />
      <GoogleAdsAuditClient />
      <FAQSection
        pageSlug="free-google-ads-audit"
        title="Google Ads Audit FAQs"
        subtitle="What the scorecard checks, what happens if you request an expert review, and what it costs."
      />
    </>
  );
}
