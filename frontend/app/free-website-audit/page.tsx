import type { Metadata } from "next";
import AuditClient from "./AuditClient";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

const SITE = "https://techgeekstudio.com";

export const metadata: Metadata = {
  title: "Free AI Website Audit Tool",
  description:
    "Instantly audit any website's SEO, speed, mobile-friendliness and on-page health with our free AI-powered tool. Get a score and a prioritised fix list in seconds.",
  keywords: "free website audit, seo audit tool, website checker, free seo checker, on-page seo audit tool",
  alternates: { canonical: `${SITE}/free-website-audit` },
  openGraph: {
    type: "website",
    title: "Free AI Website Audit Tool — TechGeekStudio",
    description: "Audit any website's SEO health in seconds. Free, instant, AI-powered — with a prioritised fix list.",
    url: `${SITE}/free-website-audit`,
    images: [{ url: `${SITE}/og/seo.png`, width: 1200, height: 630, alt: "Free AI Website Audit Tool" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free AI Website Audit Tool | TechGeekStudio",
    description: "Audit any website's SEO health in seconds — free, instant, AI-powered.",
    images: [`${SITE}/og/seo.png`],
  },
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Free AI Website Audit Tool",
  description:
    "A free tool that audits any website's on-page SEO, speed, mobile-friendliness and technical health, returning a score and a prioritised list of fixes.",
  provider: { "@type": "Organization", name: "TechGeekStudio", url: SITE },
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR", availability: "https://schema.org/InStock" },
  serviceType: "Website SEO Audit",
  areaServed: "Worldwide",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Is the website audit really free?",
      acceptedAnswer: { "@type": "Answer", text: "Yes — paste any public URL and get an instant on-page SEO health score with no payment required. The detailed fix list is unlocked with your email so we can send you a copy." },
    },
    {
      "@type": "Question",
      name: "What does the audit check?",
      acceptedAnswer: { "@type": "Answer", text: "It checks HTTPS, title and meta description, headings, mobile viewport, canonical tags, Open Graph, structured data, image alt text, content depth, server response time, and more — then scores the page and prioritises fixes." },
    },
    {
      "@type": "Question",
      name: "How accurate is the score?",
      acceptedAnswer: { "@type": "Answer", text: "The audit reflects real on-page signals fetched live from your page. It's a strong directional health check; for a deep technical and off-page audit, our team can run a full manual review." },
    },
  ],
};

export default function FreeWebsiteAuditPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Free AI Website Audit", url: `${SITE}/free-website-audit` },
      ]} />
      <AuditClient />
      <section className="container" style={{ padding: "0 1.25rem 4rem" }} aria-labelledby="audit-method-title">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
          <div className="card" style={{ padding: "1.5rem" }}>
            <h2 id="audit-method-title" style={{ fontSize: "1.2rem" }}>How this audit works</h2>
            <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.65 }}>We fetch the public URL you provide, check observable on-page and technical signals, then explain each pass, warning, and failure. It is a directional health check—not a substitute for a full analytics, backlink, or server review.</p>
          </div>
          <div className="card" style={{ padding: "1.5rem" }}>
            <h2 style={{ fontSize: "1.2rem" }}>Sample result</h2>
            <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.65 }}>You will see a score, grade, counts by status, and a prioritised check list before we ask for contact details. The visible result is based on your URL, not a generic benchmark.</p>
          </div>
          <div className="card" style={{ padding: "1.5rem" }}>
            <h2 style={{ fontSize: "1.2rem" }}>Privacy note</h2>
            <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.65 }}>We only use the URL to run the audit. Name and email are optional until you choose to request a copy or follow-up; details are used for that request and are not sold.</p>
          </div>
        </div>
      </section>
    </>
  );
}
