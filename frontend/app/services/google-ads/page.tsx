import USServiceLinks from "@/components/sections/USServiceLinks";
import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import { serviceProofContent } from "@/lib/proof-data";

export const metadata: Metadata = {
  title: "Google Ads Management Agency",
  description: "Google Search, Shopping, Performance Max and YouTube campaign management, with account reviews, conversion tracking and search-term optimization for U.S. businesses and other markets.",
  alternates: { canonical: "https://techgeekstudio.com/services/google-ads" },
  keywords: "google ads management india, google ads agency india, google adwords management, google ads expert india, google ads services",
  openGraph: {
    title: "Google Ads Management Agency | TechGeekStudio",
    description: "Google Ads management that stops wasted budget — we fix tracking, restructure campaigns, and scale what converts.",
    url: "https://techgeekstudio.com/services/google-ads",
    images: [{ url: "https://techgeekstudio.com/og/ppc.png", width: 1200, height: 630, alt: "Google Ads Management India" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Google Ads Management Agency | TechGeekStudio",
    description: "Google Ads management: fix tracking, cut waste, scale leads.",
    images: ["https://techgeekstudio.com/og/ppc.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Google Ads Management India",
  description: "Google Ads management for U.S. businesses and other markets, covering Search, Shopping, Display, and YouTube.",
  url: "https://techgeekstudio.com/services/google-ads",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: ["United States", "India"].map((name) => ({ "@type": "Country", name })),
  offers: { "@type": "Offer", price: "25000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "Google Ads Management", item: "https://techgeekstudio.com/services/google-ads" },
  ],
};

export default function GoogleAdsServicePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        color="#4338CA"
        badge="Google Ads Management"
        title="Google Ads That"
        titleHighlight="Actually Convert."
        subtitle="Google campaign management starts with your account structure, conversion signals and landing pages. We review the evidence, agree priorities and test improvements against lead quality and sales."
        heroStats={[
          { value: "Audit", label: "Account Review" },
          { value: "Fix", label: "Waste Elimination" },
          { value: "Scale", label: "What Converts" },
        ]}
        services={[
          { title: "Google Search Campaigns", desc: "Intent-led search ads targeting buyers at the exact moment they're looking for your service. Negative keyword sculpting, ad group restructuring, and Quality Score improvement." },
          { title: "Google Shopping Ads", desc: "Product feed optimization and Standard Shopping and Performance Max campaigns for e-commerce brands. Lower CPC, higher ROAS." },
          { title: "Display & GDN Remarketing", desc: "Retarget visitors across the Google Display Network. Keep your brand visible to people who visited but didn't convert." },
          { title: "YouTube Ads", desc: "In-stream and bumper ads for brand awareness and direct response. Targeted by intent, search behaviour, and demographics." },
          { title: "Performance Max Campaigns", desc: "AI-driven campaigns across Search, Display, YouTube, Gmail, and Maps — with proper asset grouping and audience signals." },
          { title: "Conversion Tracking Setup", desc: "Proper GA4 + Google Ads conversion tracking. Without accurate tracking, you're flying blind. We make sure every lead and sale is attributed correctly." },
          { title: "Landing Page Optimisation", desc: "Your ad is only as good as the page it lands on. We audit and improve landing pages for conversion rate, speed, and message match." },
          { title: "Competitor Ad Intelligence", desc: "Monitor competitor keywords, bids, and creatives using Google's Auction Insights and third-party tools. Find gaps to exploit." },
        ]}
        process={[
          { step: "01", title: "Account Audit", desc: "We review your current Google Ads account for wasted spend, missing conversions, poor Quality Scores, and campaign structure issues." },
          { step: "02", title: "Tracking Repair", desc: "Fix GA4 and Google Ads conversion tracking first — you can't optimise what you can't measure." },
          { step: "03", title: "Campaign Restructure", desc: "Rebuild campaigns with intent-based ad groups, tight keyword themes, and compelling ad copy." },
          { step: "04", title: "Test & Optimise", desc: "A/B test ad copy, landing pages, and audiences. Let data decide — not opinions." },
          { step: "05", title: "Scale & Report", desc: "Increase budgets on winning ad sets, pause losers, and deliver bi-weekly performance reports with next steps." },
        ]}
        faq={[]}
        slug="google-ads"
        {...serviceProofContent.ppc}
      />
      <section style={{ background: "var(--color-bg-card)", padding: "clamp(40px,6vw,64px) 0", borderTop: "1px solid var(--color-border)" }}>
        <div className="container" style={{ textAlign: "center", maxWidth: 640 }}>
          <span className="section-label">Free Tool</span>
          <h2 style={{ fontSize: "clamp(1.4rem,3vw,2rem)", fontWeight: 800, margin: "0.75rem 0" }}>Audit your Google Ads account in three minutes</h2>
          <p style={{ color: "var(--color-text-secondary)", margin: "0 auto 1.5rem", maxWidth: 520, lineHeight: 1.7 }}>Answer 16 questions about tracking, targeting, search terms and landing pages, and get a score with a prioritised fix list. Free, no login.</p>
          <a href="/free-google-ads-audit/" className="btn btn-primary">Take the Google Ads Audit →</a>
        </div>
      </section>
      <FAQSection
        pageSlug="services/google-ads"
        title="Google Ads FAQs"
        subtitle="Common questions about Google Ads management costs, timelines, and results for Indian businesses."
      />
      <USServiceLinks type="search" />
    </>
  );
}
