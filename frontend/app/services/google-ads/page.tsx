import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import { serviceProofContent } from "@/lib/proof-data";

export const metadata: Metadata = {
  title: "Google Ads Management India | Certified Expert Agency",
  description: "Google Ads management by certified experts. Search, Shopping, Display & YouTube campaigns. Reduce wasted spend, improve Quality Score, and get more leads for less.",
  alternates: { canonical: "https://techgeekstudio.com/services/google-ads" },
  keywords: "google ads management india, google ads agency india, google adwords management, google ads expert india, google ads services",
  openGraph: {
    title: "Google Ads Management India | TechGeekStudio",
    description: "Certified Google Ads management. Stop wasting budget — we fix tracking, restructure campaigns, and scale what converts.",
    url: "https://techgeekstudio.com/services/google-ads",
    images: [{ url: "https://techgeekstudio.com/og/ppc.png", width: 1200, height: 630, alt: "Google Ads Management India" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Google Ads Management India | TechGeekStudio",
    description: "Certified Google Ads management. Fix tracking, cut waste, scale leads.",
    images: ["https://techgeekstudio.com/og/ppc.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Google Ads Management India",
  description: "Professional Google Ads management services in India. Google Search, Shopping, Display, and YouTube campaign management for Indian businesses.",
  url: "https://techgeekstudio.com/services/google-ads",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: "15000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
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
        color="#7B2FFF"
        badge="Google Ads Management"
        title="Google Ads That"
        titleHighlight="Actually Convert."
        subtitle="Most Google Ads accounts waste 40–60% of their budget on the wrong keywords, broken tracking, and poor landing pages. We fix all three — then scale what works."
        heroStats={[
          { value: "Audit", label: "Account Review" },
          { value: "Fix", label: "Waste Elimination" },
          { value: "Scale", label: "What Converts" },
        ]}
        services={[
          { title: "Google Search Campaigns", desc: "Intent-led search ads targeting buyers at the exact moment they're looking for your service. Negative keyword sculpting, ad group restructuring, and Quality Score improvement." },
          { title: "Google Shopping Ads", desc: "Product feed optimization and Smart Shopping/Performance Max campaigns for e-commerce brands. Lower CPC, higher ROAS." },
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
      <FAQSection
        pageSlug="services/ppc"
        title="Google Ads FAQs"
        subtitle="Common questions about Google Ads management costs, timelines, and results for Indian businesses."
      />
    </>
  );
}
