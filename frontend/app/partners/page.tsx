import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import PartnersClient from "./PartnersClient";

export const metadata: Metadata = {
  title: "Platforms We Work With",
  description: "TechGeekStudio is an official Hostinger partner. See the ad platforms, ecommerce tools, CRMs and AI services we set up and run for clients: Google Ads, Meta, Shopify, HubSpot, Zoho and more.",
  alternates: { canonical: "https://techgeekstudio.com/partners" },
  openGraph: {
    title: "Platforms We Work With — TechGeekStudio",
    description: "Google Ads, Meta, Shopify, HubSpot, Zoho, AWS and the AI tools we build client work on.",
    url: "https://techgeekstudio.com/partners",
    images: [{ url: "https://techgeekstudio.com/og/home.png", width: 1200, height: 630, alt: "TechGeekStudio Partners" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Platforms We Work With | TechGeekStudio",
    description: "Google Ads, Meta, Shopify, HubSpot, Zoho, AWS and the AI tools we build client work on.",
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
