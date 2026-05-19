import type { Metadata } from "next";
import HeroSection from "@/components/sections/HeroSection";
import TrustedBySection from "@/components/sections/TrustedBySection";
import ServicesGrid from "@/components/sections/ServicesGrid";
import WhyUsSection from "@/components/sections/WhyUsSection";
import ProcessSection from "@/components/sections/ProcessSection";
import StatsSection from "@/components/sections/StatsSection";
import PricingTeaser from "@/components/sections/PricingTeaser";
import PortfolioPreview from "@/components/sections/PortfolioPreview";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import BlogPreview from "@/components/sections/BlogPreview";
import ServiceAreasSection from "@/components/sections/ServiceAreasSection";
import FAQSection from "@/components/sections/FAQSection";
import CtaBanner from "@/components/sections/CtaBanner";
import NewsletterSection from "@/components/sections/NewsletterSection";

export const metadata: Metadata = {
  title: {
    absolute: "AI-Powered Digital Marketing Agency India | TechGeekStudio",
  },
  description:
    "TechGeekStudio builds AI-powered growth systems for SEO, Ads & lead generation. Trusted by 50+ Indian businesses. Get your free audit today.",
  alternates: { canonical: "https://techgeekstudio.com" },
  openGraph: {
    title: "AI-Powered Digital Marketing Agency India | TechGeekStudio",
    description: "TechGeekStudio builds AI-powered growth systems for SEO, Ads & lead generation. Trusted by 50+ Indian businesses.",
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
  "@id": "https://techgeekstudio.com/#localbusiness",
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
    streetAddress: "Mumbai",
    addressLocality: "Mumbai",
    addressRegion: "Maharashtra",
    postalCode: "400001",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 19.07609,
    longitude: 72.877426,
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
      cache: "no-store",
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
      <HeroSection />
      <TrustedBySection />
      <ServicesGrid />
      <WhyUsSection />
      <StatsSection />
      <PricingTeaser />
      <ProcessSection />
      <PortfolioPreview />
      <TestimonialsSection />
      <BlogPreview initialPosts={previewPosts} />
      <ServiceAreasSection />
      <FAQSection pageSlug="home" />
      <NewsletterSection />
      <CtaBanner />
    </>
  );
}
