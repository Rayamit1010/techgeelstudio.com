import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import IndustriesClient from "./IndustriesClient";

export const metadata: Metadata = {
  title: "Industries We Serve | TechGeekStudio — Sector-Specific Digital Marketing",
  description: "TechGeekStudio delivers AI-powered digital marketing and technology solutions tailored for real estate, e-commerce, healthcare, SaaS, education, and more.",
  alternates: { canonical: "https://techgeekstudio.com/industries" },
  openGraph: {
    title: "Industries We Serve — TechGeekStudio",
    description: "Sector-specific SEO, PPC, web development, and AI solutions for real estate, e-commerce, healthcare, SaaS, and more.",
    url: "https://techgeekstudio.com/industries",
    images: [{ url: "https://techgeekstudio.com/og/home.png", width: 1200, height: 630, alt: "Industries We Serve" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Industries We Serve | TechGeekStudio",
    description: "Sector-specific SEO, PPC, web development, and AI solutions for e-commerce, healthcare, SaaS, and more.",
    images: ["https://techgeekstudio.com/og/home.png"],
  },
};

export default function IndustriesPage() {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Industries", url: "https://techgeekstudio.com/industries" },
      ]} />
      <IndustriesClient />
    </>
  );
}
