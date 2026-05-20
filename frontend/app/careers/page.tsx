import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import CareersClient from "./CareersClient";

export const metadata: Metadata = {
  title: "Careers at TechGeekStudio | Join Our AI-Powered Team",
  description: "Build the future of AI-powered digital marketing with TechGeekStudio. Open roles in SEO, PPC, AI/ML, web development, and design. Remote-first culture.",
  alternates: { canonical: "https://techgeekstudio.com/careers" },
  openGraph: {
    title: "Careers at TechGeekStudio",
    description: "Join our remote-first team building AI-powered digital marketing solutions. Open roles in SEO, development, design, and AI.",
    url: "https://techgeekstudio.com/careers",
    images: [{ url: "https://techgeekstudio.com/og/home.png", width: 1200, height: 630, alt: "Careers at TechGeekStudio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Careers at TechGeekStudio | Join Our AI-Powered Team",
    description: "Join our remote-first team. Open roles in SEO, development, design, and AI.",
    images: ["https://techgeekstudio.com/og/home.png"],
  },
};

export default function CareersPage() {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Careers", url: "https://techgeekstudio.com/careers" },
      ]} />
      <CareersClient />
    </>
  );
}
