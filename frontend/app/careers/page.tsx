import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import CareersClient from "./CareersClient";

const SITE = "https://techgeekstudio.com";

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

const jobPostingSchema = {
  "@context": "https://schema.org",
  "@type": "JobPosting",
  "title": "Digital Marketing & AI Specialist",
  "description": "TechGeekStudio is hiring across SEO, PPC, AI/ML, web development, content, and design. Remote-first, India-based digital marketing agency.",
  "hiringOrganization": {
    "@type": "Organization",
    "name": "TechGeekStudio",
    "sameAs": SITE,
    "logo": `${SITE}/favicon-192x192.png`,
  },
  "jobLocation": {
    "@type": "Place",
    "address": { "@type": "PostalAddress", "addressLocality": "Mumbai", "addressCountry": "IN" },
  },
  "employmentType": ["FULL_TIME", "CONTRACTOR"],
  "workHours": "Remote / Flexible",
  "applicantLocationRequirements": { "@type": "Country", "name": "India" },
  "datePosted": "2026-01-01",
  "validThrough": "2026-12-31",
};

export default function CareersPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Careers", url: `${SITE}/careers` },
      ]} />
      <CareersClient />
    </>
  );
}
