import type { Metadata } from "next";
import AboutClient from "./AboutClient";
import FAQSection from "@/components/sections/FAQSection";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

export const metadata: Metadata = {
  title: "About Us | AI Marketing Agency, Founded 2020",
  description: "TechGeekStudio was founded in 2020 to give SMBs enterprise-grade AI marketing. A Delhi agency doing SEO, ads, web and AI automation work for businesses in India and abroad.",
  alternates: { canonical: "https://techgeekstudio.com/about" },
  openGraph: {
    title: "About TechGeekStudio | AI Marketing Agency, Founded 2020",
    description: "Founded in 2020. How TechGeekStudio approaches SEO, paid media, websites and automation.",
    url: "https://techgeekstudio.com/about",
    images: [{ url: "https://techgeekstudio.com/og/about.png", width: 1200, height: 630, alt: "About TechGeekStudio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "About TechGeekStudio | AI-Powered Digital Marketing Agency",
    description: "AI-assisted growth strategy for SEO, PPC, content, and conversion.",
    images: ["https://techgeekstudio.com/og/about.png"],
  },
};

export default function AboutPage() {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "About", url: "https://techgeekstudio.com/about" },
      ]} />
      <AboutClient />
      <FAQSection pageSlug="about" title="Questions About TechGeekStudio" subtitle="Everything you want to know about who we are, how we work, and what makes us different." />
    </>
  );
}
