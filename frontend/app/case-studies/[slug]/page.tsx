import type { Metadata } from "next";
import CaseStudyDetailClient from "./CaseStudyDetailClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

const caseStudyMeta: Record<string, { title: string; description: string }> = {
  "d2c-skincare-revenue-growth": { title: "340% Revenue Growth for D2C Skincare Brand | TechGeekStudio Case Study", description: "How TechGeekStudio helped a D2C skincare brand achieve 340% revenue growth with Shopify, CRM integration, and WhatsApp automation." },
  "real-estate-saas-lead-generation": { title: "8× ROAS Real Estate Case Study | TechGeekStudio", description: "How we drove CPL from ₹4,200 to ₹680 and achieved 8× ROAS for a real estate SaaS platform." },
  "b2b-saas-pipeline-growth": { title: "754% MQL Growth for B2B SaaS Startup | TechGeekStudio", description: "Marketing automation and AI-powered retention engine helped this B2B SaaS startup achieve 754% MQL growth in 8 months." },
  "ecommerce-fashion-brand-seo": { title: "85K Monthly Organic Visitors for Fashion Brand | TechGeekStudio", description: "From zero SEO presence to 85,000 monthly organic visitors in 9 months for an Indian fashion e-commerce brand." },
  "healthcare-clinic-local-seo": { title: "3× Clinic Bookings via Local SEO | TechGeekStudio", description: "Local SEO and GMB optimization strategy that tripled clinic bookings for a multi-city healthcare chain." },
  "automotive-ppc-campaign": { title: "12× Ad ROI for Luxury Car Detailing | TechGeekStudio", description: "Google Ads management and conversion optimization achieving 12× ROI for a premium car detailing brand." },
};

export async function generateStaticParams() {
  return Object.keys(caseStudyMeta).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const meta = caseStudyMeta[slug] || { title: "Case Study | TechGeekStudio", description: "A TechGeekStudio client success story." };
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `https://techgeekstudio.com/case-studies/${slug}` },
    openGraph: { title: meta.title, description: meta.description, url: `https://techgeekstudio.com/case-studies/${slug}`, images: [{ url: "https://techgeekstudio.com/og/portfolio.png", width: 1200, height: 630, alt: "TechGeekStudio Case Study" }] },
    twitter: { card: "summary_large_image", title: meta.title, description: meta.description, images: ["https://techgeekstudio.com/og/portfolio.png"] },
  };
}

export default async function CaseStudyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const shortTitle = (caseStudyMeta[slug]?.title || "Case Study").split("|")[0].trim();
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Case Studies", url: "https://techgeekstudio.com/case-studies" },
        { name: shortTitle, url: `https://techgeekstudio.com/case-studies/${slug}` },
      ]} />
      <CaseStudyDetailClient slug={slug} />
    </>
  );
}
