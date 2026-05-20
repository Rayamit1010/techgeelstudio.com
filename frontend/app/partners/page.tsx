import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import PartnersClient from "./PartnersClient";

export const metadata: Metadata = {
  title: "Our Partners | TechGeekStudio — Technology & Agency Partners",
  description: "TechGeekStudio partners with leading technology platforms, tools, and agencies to deliver best-in-class digital marketing and AI solutions.",
  alternates: { canonical: "https://techgeekstudio.com/partners" },
  openGraph: {
    title: "Our Partners — TechGeekStudio",
    description: "Certified partner network: Google, Meta, Shopify, AWS, and more. Delivering enterprise-grade solutions through trusted platform partnerships.",
    url: "https://techgeekstudio.com/partners",
    images: [{ url: "https://techgeekstudio.com/og/home.png", width: 1200, height: 630, alt: "TechGeekStudio Partners" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Our Partners | TechGeekStudio — Technology & Agency Partners",
    description: "Google, Meta, Shopify, AWS certified partner. Enterprise-grade solutions through trusted platform partnerships.",
    images: ["https://techgeekstudio.com/og/home.png"],
  },
};

export default function PartnersPage() {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Partners", url: "https://techgeekstudio.com/partners" },
      ]} />
      <PartnersClient />
    </>
  );
}
