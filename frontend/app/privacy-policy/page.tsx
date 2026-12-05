import type { Metadata } from "next";
import Link from "next/link";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "TechGeekStudio's privacy policy — how we collect, use, and protect your data.",
  alternates: { canonical: "https://techgeekstudio.com/privacy-policy" },
  robots: { index: true, follow: true },
};

const sections = [
  {
    title: "1. Information We Collect",
    content: `We collect information you provide directly to us, including name, email address, phone number, company name, and any messages you send through our contact form or chatbot. We also collect standard server logs (IP address, browser type, referring URLs) for security and analytics purposes.`,
  },
  {
    title: "2. How We Use Your Information",
    content: `We use the information we collect to respond to your enquiries, provide our digital marketing services, send you relevant communications about your project, improve our website and services, and comply with legal obligations. We do not sell, rent, or share your personal information with third parties for their own marketing purposes.`,
  },
  {
    title: "3. Cookies",
    content: `Our website uses essential cookies to ensure basic functionality. We may use analytics cookies (with your consent) to understand how visitors interact with our site. You can control cookie preferences through your browser settings. Where our optional Meta measurement is available, use Meta privacy settings to allow or decline it. Your choice does not affect your ability to submit a form or complete a payment.`,
  },
  {
    title: "4. Data Storage & Security",
    content: `Your data is stored on secured servers. We implement industry-standard technical and organisational measures to protect your personal information against unauthorised access, alteration, disclosure, or destruction. Data is retained for as long as necessary to fulfil the purposes for which it was collected or as required by law.`,
  },
  {
    title: "5. Third-Party Services",
    content: `We use Cloudflare (security and CDN), Google Analytics (website analytics), and email service providers to operate our business. When you allow Meta measurement, Meta can receive public page visits and successful contact, newsletter or payment events for ad measurement. Submitted contact details used to match these events are hashed before sending. An opted-in inquiry may also include existing Meta browser or ad-click identifiers when available. These services have their own privacy policies. We ensure any third party we engage with maintains adequate data protection standards.`,
  },
  {
    title: "6. Your Rights",
    content: `You have the right to access, correct, or delete your personal data. You may also object to or restrict certain processing of your data. To exercise any of these rights, please contact us at hello@techgeekstudio.com. We will respond within 30 days.`,
  },
  {
    title: "7. Contact Us",
    content: `If you have questions about this privacy policy or our data practices, contact us at:\n\nTechGeekStudio\nEmail: hello@techgeekstudio.com\nPhone: +91 93542 23369`,
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Privacy Policy", url: "https://techgeekstudio.com/privacy-policy" },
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
        <h1>Privacy Policy</h1>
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
