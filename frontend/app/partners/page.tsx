import type { Metadata } from "next";
import PartnersClient from "./PartnersClient";

export const metadata: Metadata = {
  title: "Our Partners | TechGeekStudio — Technology & Agency Partners",
  description: "TechGeekStudio partners with leading technology platforms, tools, and agencies to deliver best-in-class digital marketing and AI solutions.",
  alternates: { canonical: "https://techgeekstudio.com/partners" },
  openGraph: {
    title: "Our Partners — TechGeekStudio",
    description: "Certified partner network: Google, Meta, Shopify, AWS, and more. Delivering enterprise-grade solutions through trusted platform partnerships.",
    url: "https://techgeekstudio.com/partners",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "TechGeekStudio Partners" }],
  },
};

export default function PartnersPage() {
  return <PartnersClient />;
}
