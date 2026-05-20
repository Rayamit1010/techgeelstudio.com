import type { Metadata } from "next";
import FreeAuditClient from "./FreeAuditClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

export const metadata: Metadata = {
  title: "Free Website Audit | TechGeekStudio — Instant SEO & Performance Analysis",
  description: "Get a free, in-depth audit of your website's SEO, speed, UX, and conversion potential. Our AI-powered analysis delivers actionable insights in 24 hours.",
  alternates: { canonical: "https://techgeekstudio.com/free-audit" },
  openGraph: {
    title: "Free Website Audit — TechGeekStudio",
    description: "Get a free, in-depth audit of your website. AI-powered SEO, speed & conversion analysis in 24 hours.",
    url: "https://techgeekstudio.com/free-audit",
    images: [{ url: "https://techgeekstudio.com/og/home.png", width: 1200, height: 630, alt: "Free Website Audit" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Website Audit | TechGeekStudio",
    description: "AI-powered SEO, speed & conversion analysis. Get your free audit in 24 hours.",
    images: ["https://techgeekstudio.com/og/home.png"],
  },
};

export default function FreeAuditPage() {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Free Website Audit", url: "https://techgeekstudio.com/free-audit" },
      ]} />
      <FreeAuditClient />
    </>
  );
}
