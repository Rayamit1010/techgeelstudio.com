import type { Metadata } from "next";
import StudioInteractions from "@/components/sections/StudioInteractions";
import HeroSection from "@/components/sections/HeroSection";
import TrustedBySection from "@/components/sections/TrustedBySection";
import ServicesGrid from "@/components/sections/ServicesGrid";
import TechnologiesPreview from "@/components/sections/TechnologiesPreview";
import WhyUsSection from "@/components/sections/WhyUsSection";
import ProcessSection from "@/components/sections/ProcessSection";
import StatsSection from "@/components/sections/StatsSection";
import PricingTeaser from "@/components/sections/PricingTeaser";
import PortfolioPreview from "@/components/sections/PortfolioPreview";
import GoogleReviews from "@/components/sections/GoogleReviews";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import BlogPreview from "@/components/sections/BlogPreview";
import ServiceAreasSection from "@/components/sections/ServiceAreasSection";
import FAQSection from "@/components/sections/FAQSection";
import CtaBanner from "@/components/sections/CtaBanner";
import NewsletterSection from "@/components/sections/NewsletterSection";
import MidPageCta from "@/components/sections/MidPageCta";

export const metadata: Metadata = {
  title: {
    absolute: "Digital Marketing Agency & Web Development | TechGeekStudio",
  },
  description:
    "TechGeekStudio provides SEO, Google Ads, web development and lead tracking for U.S. businesses, with remote delivery from Delhi and support for other markets.",
  alternates: { canonical: "https://techgeekstudio.com" },
  openGraph: {
    title: "Digital Marketing Agency & Web Development | TechGeekStudio",
    description: "SEO, Google Ads, websites and lead tracking for U.S. businesses, delivered remotely by our Delhi-based team.",
    type: "website",
    images: [
      {
        url: "https://techgeekstudio.com/og/home.png",
        width: 1200,
        height: 630,
        alt: "TechGeekStudio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["https://techgeekstudio.com/og/home.png"],
  },
};

interface HomePreviewPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  featured_image: string | null;
  category: { name: string; slug: string } | null;
  reading_time: number;
  published_at: string;
  author_name?: string;
}

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  // Same @id as the layout's organisation node, so search engines read one
  // business, not two entities with the same name and address.
  "@id": "https://techgeekstudio.com/#organization",
  name: "TechGeekStudio",
  image: "https://techgeekstudio.com/og/home.png",
  url: "https://techgeekstudio.com",
  telephone: "+91-93542-23369",
  email: "hello@techgeekstudio.com",
  areaServed: ["United States", "India", "United Kingdom", "United Arab Emirates", "Australia"],
  priceRange: "₹₹",
  currenciesAccepted: "INR",
  paymentAccepted: "Cash, Credit Card, Bank Transfer, UPI",
  address: {
    "@type": "PostalAddress",
    streetAddress: "E-23, Harijan Basti",
    addressLocality: "Delhi",
    addressRegion: "Delhi",
    postalCode: "110096",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 28.6063,
    longitude: 77.3152,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "10:00",
      closes: "19:00",
    },
  ],
};

async function getHomePreviewPosts(): Promise<HomePreviewPost[]> {
  const backend =
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://techgeekstudio.com";

  try {
    const response = await fetch(`${backend}/api/blogs?status=published&limit=3`, {
      next: { revalidate: 300 },
    });

    if (!response.ok) return [];

    const data = await response.json();
    const list = data?.data || data?.blogs || data;
    return Array.isArray(list) ? list.slice(0, 3) : [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const previewPosts = await getHomePreviewPosts();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      {/* Reading-progress rail: CSS scroll timeline, no listener. */}
      <div className="tgs-progress" aria-hidden="true" />

      <StudioInteractions />
      <HeroSection />
      <TrustedBySection />
      <ServicesGrid />
      <TechnologiesPreview />
      {/* Proof, then price. A buyer asks "can you do this?" before "what does it
          cost?", and the work is the strongest thing we have. One mid-page CTA,
          not three: the page already ends with CtaBanner. */}
      <div className="motion-rise">
        <PortfolioPreview />
      </div>
      <div className="aurora motion-rise">
        <PricingTeaser />
      </div>
      <WhyUsSection />
      <div className="motion-rise">
        <StatsSection />
      </div>
      <div className="motion-rise">
        <ProcessSection />
      </div>
      <MidPageCta
        heading="See what your site is missing"
        sub="Run the free audit on your own website. It checks the basics in about a minute, on screen, with no signup."
        primaryLabel="Audit my website"
        primaryHref="/free-website-audit/"
        waText="Hi, I want a free audit of my website."
      />
      {/* Real Google reviews — renders nothing until the GBP has reviews */}
      <GoogleReviews />
      <TestimonialsSection />
      <BlogPreview initialPosts={previewPosts} />
      <ServiceAreasSection />
      <FAQSection pageSlug="home" />
      <NewsletterSection />
      <CtaBanner />
    </>
  );
}
