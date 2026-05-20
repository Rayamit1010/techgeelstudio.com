import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import ResourcesClient from "./ResourcesClient";

export const metadata: Metadata = {
  title: "Free Resources | TechGeekStudio — Guides, Templates & Tools",
  description: "Free digital marketing guides, SEO checklists, PPC templates, AI automation playbooks, and growth frameworks from TechGeekStudio's expert team.",
  alternates: { canonical: "https://techgeekstudio.com/resources" },
  openGraph: {
    title: "Free Resources — TechGeekStudio",
    description: "Free SEO guides, PPC templates, AI playbooks, and growth frameworks to scale your business.",
    url: "https://techgeekstudio.com/resources",
    images: [{ url: "https://techgeekstudio.com/og/home.png", width: 1200, height: 630, alt: "Free Resources" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Resources | TechGeekStudio — Guides, Templates & Tools",
    description: "Free SEO guides, PPC templates, AI automation playbooks, and growth frameworks to scale your business.",
    images: ["https://techgeekstudio.com/og/home.png"],
  },
};

export default function ResourcesPage() {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Resources", url: "https://techgeekstudio.com/resources" },
      ]} />
      <ResourcesClient />
    </>
  );
}
