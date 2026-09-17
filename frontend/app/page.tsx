import type { Metadata } from "next";
import HeroSection from "@/components/sections/HeroSection";
import TrustedBySection from "@/components/sections/TrustedBySection";
import ServicesGrid from "@/components/sections/ServicesGrid";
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
    absolute: "AI-Powered Digital Marketing Agency India | TechGeekStudio",
  },
  description:
    "SEO, Google Ads, websites and lead tracking from a Delhi-based team, for businesses in India, the UK, Australia and the UAE. Published prices from ₹25,000/month, month-to-month, with 20+ live client sites you can open.",
  alternates: { canonical: "https://techgeekstudio.com" },
  openGraph: {
    title: "AI-Powered Digital Marketing Agency India | TechGeekStudio",
    description: "SEO, Google Ads, websites and lead tracking from a Delhi-based team. Published prices from ₹25,000/month, month to month, with live client sites you can open.",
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

      <HeroSection />
      <TrustedBySection />
      <ServicesGrid />
      {/* Pricing and proof sit directly under the services: they are the next two
          questions a buyer has, and burying them under our own argument cost us
          the visitors who only ever see the top of this page. */}
      <div className="aurora motion-rise">
        <PricingTeaser />
      </div>
      <div className="motion-rise">
        <PortfolioPreview />
      </div>
      <WhyUsSection />
      {/* Mid-page CTA #1 — after Why Us, before stats — catches convinced early visitors */}
      <MidPageCta
        heading="Ready to Get More Customers from Google?"
        sub="Free 30-min strategy call. We'll audit your current digital presence and map a 90-day plan."
        primaryLabel="Book Free Strategy Call"
        primaryHref="/contact"
        waText="Hi Amit, I want to book a free strategy call."
      />
      <div className="motion-rise">
        <StatsSection />
      </div>
      <div className="motion-rise">
        <ProcessSection />
      </div>
      {/* Mid-page CTA #2 — after portfolio, captures visitors who checked work */}
      <MidPageCta
        heading="Like What You See? Let's Do This for Your Business."
        sub="Get a free audit of your current SEO, ads, or website — delivered in 24 hours."
        primaryLabel="Get My Free Audit"
        primaryHref="/free-audit"
        waText="Hi Amit, I want a free audit of my website."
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
