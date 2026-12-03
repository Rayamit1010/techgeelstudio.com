import type { Metadata } from "next";
import Link from "next/link";
import AuditClient from "./AuditClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

const SITE = "https://techgeekstudio.com";

export const metadata: Metadata = {
  title: "Free Instant Website SEO Audit Tool",
  description:
    "Run a free automated SEO check on a public webpage. See an on-page health score and prioritised fixes for issues the tool can observe.",
  keywords: "free website audit, seo audit tool, website checker, free seo checker, on-page seo audit tool",
  alternates: { canonical: `${SITE}/free-website-audit` },
  openGraph: {
    type: "website",
    title: "Free AI Website Audit Tool — TechGeekStudio",
    description: "Get an instant, automated SEO check for one public webpage and a prioritised list of fixes.",
    url: `${SITE}/free-website-audit`,
    images: [{ url: `${SITE}/og/seo.png`, width: 1200, height: 630, alt: "Free AI Website Audit Tool" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free AI Website Audit Tool | TechGeekStudio",
    description: "Run a free, automated SEO check on a public webpage.",
    images: [`${SITE}/og/seo.png`],
  },
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Free AI Website Audit Tool",
  description:
    "An automated check of observable on-page SEO and technical signals on one public webpage.",
  provider: { "@type": "Organization", name: "TechGeekStudio", url: SITE },
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR", availability: "https://schema.org/InStock" },
  serviceType: "Website SEO Audit",
  areaServed: "Worldwide",
};

export default function FreeWebsiteAuditPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Free AI Website Audit", url: `${SITE}/free-website-audit` },
      ]} />
      <AuditClient />
      <section className="container" style={{ padding: "0 1.25rem 4rem" }} aria-labelledby="audit-method-title">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
          <div className="card" style={{ padding: "1.5rem" }}>
            <h2 id="audit-method-title" style={{ fontSize: "1.2rem" }}>How this audit works</h2>
            <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.65 }}>We fetch the public URL you provide, check observable on-page and technical signals, then explain each pass, warning, and failure. It is a directional check of one page, not a full-site, analytics, or backlink audit. For a broader review, <Link href="/free-audit/" style={{ textDecoration: "underline" }}>request a website audit</Link>.</p>
          </div>
          <div className="card" style={{ padding: "1.5rem" }}>
            <h2 style={{ fontSize: "1.2rem" }}>Sample result</h2>
            <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.65 }}>You will see a score, grade, and a breakdown of checks based on the URL you enter. We show which checks are included before asking for any follow-up details.</p>
          </div>
          <div className="card" style={{ padding: "1.5rem" }}>
            <h2 style={{ fontSize: "1.2rem" }}>Privacy note</h2>
            <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.65 }}>The scan starts with your URL. If you choose to send your details, we use them for your audit request or follow-up. <Link href="/privacy-policy/">Read our privacy policy.</Link></p>
          </div>
        </div>
      </section>
    </>
  );
}
