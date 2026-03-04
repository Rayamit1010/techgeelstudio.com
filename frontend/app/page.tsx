import type { Metadata } from "next";
import HeroSection from "@/components/sections/HeroSection";
import TrustedBySection from "@/components/sections/TrustedBySection";
import ServicesGrid from "@/components/sections/ServicesGrid";
import WhyUsSection from "@/components/sections/WhyUsSection";
import ProcessSection from "@/components/sections/ProcessSection";
import PortfolioPreview from "@/components/sections/PortfolioPreview";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import BlogPreview from "@/components/sections/BlogPreview";
import ServiceAreasSection from "@/components/sections/ServiceAreasSection";
import FAQSection from "@/components/sections/FAQSection";
import CtaBanner from "@/components/sections/CtaBanner";

export const metadata: Metadata = {
  title: "TechGeekStudio — AI-Powered Digital Marketing Agency India",
  description:
    "India's smartest AI-powered digital marketing studio. From SEO dominance to full-funnel growth — we engineer results for 500+ brands.",
  openGraph: {
    title: "TechGeekStudio — AI-Powered Digital Marketing Agency",
    description: "India's smartest AI-powered digital marketing studio. SEO, PPC, Social Media & Web Design.",
    type: "website",
  },
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TrustedBySection />
      <ServicesGrid />
      <WhyUsSection />
      <ProcessSection />
      <PortfolioPreview />
      <TestimonialsSection />
      <BlogPreview />
      <ServiceAreasSection />
      <FAQSection pageSlug="home" />
      <CtaBanner />
    </>
  );
}
