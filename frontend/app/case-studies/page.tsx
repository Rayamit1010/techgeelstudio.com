import type { Metadata } from "next";
import CaseStudiesClient from "./CaseStudiesClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

export const metadata: Metadata = {
  title: "Case Studies | TechGeekStudio — Real Results, Real Clients",
  description: "Explore how TechGeekStudio helped businesses achieve 3–8× growth through AI-powered SEO, PPC, automation, and web development.",
  alternates: { canonical: "https://techgeekstudio.com/case-studies" },
  openGraph: {
    title: "Case Studies — TechGeekStudio",
    description: "Real results: 340% revenue growth, 8× ROAS, 754% MQL increase. See how we do it.",
    url: "https://techgeekstudio.com/case-studies",
    images: [{ url: "https://techgeekstudio.com/og/portfolio.png", width: 1200, height: 630, alt: "TechGeekStudio Case Studies" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Case Studies | TechGeekStudio — Real Results, Real Clients",
    description: "340% revenue growth, 8× ROAS, 754% MQL increase. Real client results.",
    images: ["https://techgeekstudio.com/og/portfolio.png"],
  },
};

export default function CaseStudiesPage() {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Case Studies", url: "https://techgeekstudio.com/case-studies" },
      ]} />
      <CaseStudiesClient />
    </>
  );
}
