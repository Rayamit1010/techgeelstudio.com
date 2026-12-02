import type { Metadata } from "next";
import FreeAuditClient from "./FreeAuditClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

const SITE = "https://techgeekstudio.com";
const auditURL = SITE + "/free-audit";
const auditTitle = "Request a Free Website SEO Audit";
const auditDescription = "Send your website to TechGeekStudio to request a free SEO and usability review. For an immediate automated check, use our separate instant website audit tool.";

export const metadata: Metadata = {
  title: auditTitle,
  description: auditDescription,
  keywords: "request website seo audit, free website audit enquiry, website seo review",
  alternates: { canonical: auditURL },
  openGraph: {
    type: "website",
    title: auditTitle + " — TechGeekStudio",
    description: auditDescription,
    url: auditURL,
    images: [{ url: SITE + "/og/home.png", width: 1200, height: 630, alt: auditTitle }],
  },
  twitter: {
    card: "summary_large_image",
    title: auditTitle + " | TechGeekStudio",
    description: auditDescription,
    images: [SITE + "/og/home.png"],
  },
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Website SEO Audit Request",
  description: auditDescription,
  url: auditURL,
  provider: { "@type": "Organization", name: "TechGeekStudio", url: SITE },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "INR",
    availability: "https://schema.org/InStock",
    description: "Free website audit request; no payment required.",
  },
  serviceType: "SEO Audit",
  areaServed: "India",
};

export default function FreeAuditPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Free Website SEO Audit Request", url: auditURL },
      ]} />
      <FreeAuditClient />
    </>
  );
}
