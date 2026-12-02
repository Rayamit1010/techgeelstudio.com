import type { Metadata } from "next";
import Link from "next/link";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import { businessTerms } from "@/lib/business-terms";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "TechGeekStudio's terms of service — the rules governing our services and your use of this website.",
  alternates: { canonical: "https://techgeekstudio.com/terms" },
  robots: { index: true, follow: true },
};

const sections = [
  {
    title: "1. Acceptance of Terms",
    content: `By accessing or using techgeekstudio.com or engaging our services, you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree to these terms, please do not use our website or services.`,
  },
  {
    title: "2. Services",
    content: `TechGeekStudio provides digital marketing services including SEO, PPC advertising, social media marketing, web design, content marketing, and related consulting. The scope, deliverables, and timelines for each engagement are defined in individual service agreements or proposals.`,
  },
  {
    title: "3. Client Responsibilities",
    content: `You agree to provide accurate information, timely feedback, and any materials necessary for us to deliver our services. You are responsible for ensuring you have the rights to any content, trademarks, or intellectual property you provide to us.`,
  },
  {
    title: "4. Payments & Refunds",
    content: `Payment terms are specified in your individual service agreement. Monthly retainers are billed in advance. Project-based work may require a deposit. Refunds are evaluated on a case-by-case basis and are not guaranteed after work has commenced.`,
  },
  {
    title: "5. Intellectual Property",
    content: `Upon full payment, clients receive ownership of all creative deliverables (designs, written content, websites) produced specifically for their project. TechGeekStudio retains ownership of all proprietary tools, methodologies, frameworks, and templates used in delivering services.`,
  },
  {
    title: "6. Confidentiality",
    content: `Both parties agree to keep confidential any proprietary information, trade secrets, or business information shared during the course of the engagement. This obligation survives termination of the service agreement.`,
  },
  {
    title: "7. Limitation of Liability",
    content: `TechGeekStudio shall not be liable for any indirect, incidental, special, or consequential damages arising from our services or your use of our website. Our total liability for any claim shall not exceed the fees paid in the three months preceding the claim.`,
  },
  {
    title: "8. Termination",
    content: `${businessTerms.cancellation} Annual terms, project milestones, and any exceptions are confirmed in the applicable written proposal or service agreement. We reserve the right to terminate immediately for non-payment or breach of these terms.`,
  },
  {
    title: "9. Governing Law",
    content: `These terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts of Delhi.`,
  },
  {
    title: "10. Contact",
    content: `For questions about these terms, contact us at:\n\nTechGeekStudio\nEmail: hello@techgeekstudio.com\nPhone: +91 93542 23369`,
  },
];

export default function TermsPage() {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Terms of Service", url: "https://techgeekstudio.com/terms" },
      ]} />
      <style>{`
        .legal-page { max-width: 800px; margin: 0 auto; padding: 6rem 1.5rem 4rem; }
        .legal-page h1 { font-size: clamp(1.75rem, 4vw, 2.5rem); font-weight: 800; margin-bottom: .5rem; }
        .legal-page .updated { font-size: .8rem; color: var(--color-text-muted, #666); margin-bottom: 3rem; }
        .legal-section { margin-bottom: 2rem; }
        .legal-section h2 { font-size: 1.1rem; font-weight: 700; margin-bottom: .75rem; color: var(--color-primary, #2563EB); }
        .legal-section p { font-size: .95rem; line-height: 1.8; color: var(--color-text-secondary, #aaa); white-space: pre-line; }
        .legal-back { display: inline-flex; align-items: center; gap: .5rem; color: var(--color-text-muted, #666); font-size: .85rem; text-decoration: none; margin-bottom: 2rem; transition: color .2s; }
        .legal-back:hover { color: var(--color-primary, #2563EB); }
      `}</style>

      <div className="legal-page">
        <Link href="/" className="legal-back">← Back to Home</Link>
        <h1>Terms of Service</h1>
        <p className="updated">Last updated: 1 May 2026</p>

        {sections.map((s) => (
          <div key={s.title} className="legal-section">
            <h2>{s.title}</h2>
            <p>{s.content}</p>
          </div>
        ))}
      </div>
    </>
  );
}
