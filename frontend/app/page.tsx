import type { Metadata } from "next";
import HeroSection from "@/components/sections/HeroSection";
import TrustedBySection from "@/components/sections/TrustedBySection";
import ServicesGrid from "@/components/sections/ServicesGrid";
import WhyUsSection from "@/components/sections/WhyUsSection";
import ProcessSection from "@/components/sections/ProcessSection";
import ROICalculator from "@/components/sections/ROICalculator";
import PortfolioPreview from "@/components/sections/PortfolioPreview";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import BlogPreview from "@/components/sections/BlogPreview";
import ServiceAreasSection from "@/components/sections/ServiceAreasSection";
import FAQSection from "@/components/sections/FAQSection";
import CtaBanner from "@/components/sections/CtaBanner";
import BeforeAfterSection from "@/components/sections/BeforeAfterSection";
import ServiceQuiz from "@/components/sections/ServiceQuiz";

export const metadata: Metadata = {
  title: "TechGeekStudio — AI-Powered Digital Marketing Agency India",
  description:
    "India's smartest AI-powered digital marketing studio. From SEO dominance to full-funnel growth — we engineer results for 500+ brands.",
  openGraph: {
    title: "TechGeekStudio — AI-Powered Digital Marketing Agency",
    description: "India's smartest AI-powered digital marketing studio. SEO, PPC, Social Media & Web Design.",
    type: "website",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630 }],
  },
  alternates: { canonical: "https://techgeekstudio.com/" },
};

const homeSchema = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "TechGeekStudio",
    "url": "https://techgeekstudio.com",
    "description": "India's AI-powered digital marketing agency — SEO, PPC, Social Media, Web Design and AI Automation.",
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://techgeekstudio.com/blog/?search={search_term_string}"
      },
      "query-input": "required name=search_term_string"
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "TechGeekStudio",
    "url": "https://techgeekstudio.com",
    "logo": "https://techgeekstudio.com/logo.png",
    "image": "https://techgeekstudio.com/og-image.jpg",
    "description": "AI-powered digital marketing agency in India offering SEO, PPC, Social Media, Web Design, Content Marketing, and AI Automation services.",
    "telephone": "+91-9354223369",
    "email": "hello@techgeekstudio.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Delhi NCR",
      "addressLocality": "Noida",
      "addressRegion": "Uttar Pradesh",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 28.5355,
      "longitude": 77.3910
    },
    "openingHours": "Mo-Sa 09:00-19:00",
    "priceRange": "₹₹",
    "sameAs": [
      "https://www.linkedin.com/company/techgeekstudio",
      "https://www.instagram.com/techgeekstudio",
      "https://twitter.com/techgeekstudio"
    ],
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "reviewCount": "127",
      "bestRating": "5"
    },
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Digital Marketing Services",
      "itemListElement": [
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "SEO Services" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "PPC & Google Ads" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Social Media Marketing" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Web Design & Development" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "AI Automation Services" } }
      ]
    }
  }
];

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />
      <HeroSection />
      <TrustedBySection />
      <ServicesGrid />
      <WhyUsSection />
      <ProcessSection />
      <ROICalculator />
      <ServiceQuiz />
      <BeforeAfterSection />
      <PortfolioPreview />
      <TestimonialsSection />
      <BlogPreview />
      <ServiceAreasSection />
      <FAQSection pageSlug="home" />
      <CtaBanner />
    </>
  );
}
