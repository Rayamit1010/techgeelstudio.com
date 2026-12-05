import USServiceLinks from "@/components/sections/USServiceLinks";
import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import { serviceProofContent } from "@/lib/proof-data";

export const metadata: Metadata = {
  title: "Local SEO Services | Maps & Service-Area Search",
  description: "Local SEO services for U.S. and Indian businesses: Google Business Profile, service-area pages, local listings, and tracking for calls and bookings.",
  alternates: { canonical: "https://techgeekstudio.com/services/local-seo" },
  keywords: "local seo services india, local seo agency india, google my business optimization india, local search optimization, near me seo india",
  openGraph: {
    title: "Local SEO Services | TechGeekStudio",
    description: "Optimize your Google Business Profile and service-area pages for local calls and bookings in the markets you serve.",
    url: "https://techgeekstudio.com/services/local-seo",
    images: [{ url: "https://techgeekstudio.com/og/seo.png", width: 1200, height: 630, alt: "Local SEO Services India" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Local SEO Services | TechGeekStudio",
    description: "Rank on Google Maps. More calls, walk-ins, and local bookings for your business.",
    images: ["https://techgeekstudio.com/og/seo.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Local SEO Services India",
  description: "Local SEO services for U.S. and Indian businesses: Google Business Profile optimization, citations, and local search visibility.",
  url: "https://techgeekstudio.com/services/local-seo",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: ["United States", "India"].map((name) => ({ "@type": "Country", name })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "Local SEO", item: "https://techgeekstudio.com/services/local-seo" },
  ],
};

export default function LocalSeoPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        color="#2563EB"
        badge="Local SEO"
        title="Rank Where Your"
        titleHighlight="Customers Search Locally."
        subtitle="People searching for a business nearby are usually ready to call, visit or book. If you don't show up in Google Maps and local results, those customers go to a competitor who does."
        heroStats={[
          { value: "Maps", label: "3-Pack Rankings" },
          { value: "GMB", label: "Profile Optimisation" },
          { value: "Calls", label: "More Local Leads" },
        ]}
        services={[
          { title: "Google Business Profile (GMB) Optimisation", desc: "Complete GMB profile setup and optimisation — categories, attributes, photos, posts, Q&A, and review management to dominate local search." },
          { title: "Local Keyword Research", desc: "Find exactly what your local customers are searching — 'rental turnover services in El Paso', 'plumber near me in Andheri' — and map each to a page." },
          { title: "Local On-Page SEO", desc: "NAP consistency, local schema markup (LocalBusiness), city landing pages, and localised content that ranks for area-specific searches." },
          { title: "Citation Building", desc: "Submit your business to 50+ Indian and global directories (JustDial, Sulekha, IndiaMART, Yelp, etc.) with consistent NAP data." },
          { title: "Review Generation Strategy", desc: "A repeatable system to get more genuine Google reviews from real customers, one of the most visible signals in local search." },
          { title: "Local Link Building", desc: "Build backlinks from local news sites, city directories, chambers of commerce, and industry associations in your target cities." },
          { title: "Multi-Location SEO", desc: "For businesses with multiple branches — separate optimised pages and GMB profiles for each location, with zero duplicate content." },
          { title: "Local Competitor Analysis", desc: "Reverse-engineer what the top local competitors are doing for rankings, reviews, and citations — then outrank them." },
        ]}
        process={[
          { step: "01", title: "Local Audit", desc: "Audit your GMB profile, citations, reviews, local rankings, and compare against top 3 local competitors." },
          { step: "02", title: "GMB Optimisation", desc: "Complete Google Business Profile setup — photos, services, posts, Q&A, and category optimisation." },
          { step: "03", title: "On-Page Local SEO", desc: "Add LocalBusiness schema, city pages, and localised content to signal relevance for area searches." },
          { step: "04", title: "Citation Cleanup", desc: "Fix NAP inconsistencies across all existing citations and submit to top 50 Indian directories." },
          { step: "05", title: "Review & Rank", desc: "Implement review generation system and monitor local rankings weekly with progress reports." },
        ]}
        faq={[]}
        slug="local-seo"
        {...serviceProofContent.seo}
      />
      <section style={{ background: "var(--color-bg-card)", padding: "clamp(40px,6vw,64px) 0", borderTop: "1px solid var(--color-border)" }}>
        <div className="container" style={{ textAlign: "center", maxWidth: 640 }}>
          <span className="section-label">Free Tool</span>
          <h2 style={{ fontSize: "clamp(1.4rem,3vw,2rem)", fontWeight: 800, margin: "0.75rem 0" }}>Check your local search presence in three minutes</h2>
          <p style={{ color: "var(--color-text-secondary)", margin: "0 auto 1.5rem", maxWidth: 520, lineHeight: 1.7 }}>Answer 16 questions about your Google Business Profile, reviews, listings and website, and get a score with a prioritised fix list. Free, no login.</p>
          <a href="/free-local-seo-audit/" className="btn btn-primary">Take the Local SEO Audit →</a>
        </div>
      </section>
      <FAQSection
        pageSlug="services/seo"
        title="Local SEO FAQs"
        subtitle="Common questions about local SEO, Google Maps rankings, and how long it takes to see results in India."
      />
      <USServiceLinks type="search" />
    </>
  );
}
