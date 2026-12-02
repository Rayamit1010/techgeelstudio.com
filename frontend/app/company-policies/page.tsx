import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Company Policies | TechGeekStudio",
  description: "TechGeekStudio's operational, security, privacy, AI, communications, and governance policies.",
  alternates: { canonical: "https://techgeekstudio.com/company-policies" },
};

const policies = [
  ["Company governance", "Authority, approvals, conflicts of interest, anti-bribery, records, and policy ownership."],
  ["Client engagements", "Written scope, responsibilities, change control, pricing, billing, cancellation, refunds, and claims."],
  ["Privacy and data protection", "Data minimisation, access, retention, rights requests, processors, and incident handling."],
  ["Information security", "MFA, least privilege, secret handling, production access, breach reporting, and recovery."],
  ["Responsible AI", "Human review, privacy safeguards, accuracy checks, copyright, bias, and autonomous-action limits."],
  ["Email, WhatsApp and social", "Consent, opt-outs, official APIs, templates, frequency controls, human handoff, and auditability."],
  ["People and vendors", "Respectful workplace, contractors, confidentiality, intellectual property, onboarding, and supplier controls."],
  ["Continuity and complaints", "Backups, restore testing, incident response, support escalation, accessibility, and acceptable use."],
];

export default function CompanyPoliciesPage() {
  return <main className="policy-page">
    <Link href="/" className="back">← Back to TechGeekStudio</Link>
    <p className="kicker">TECHGEEKSTUDIO · GOVERNANCE</p>
    <h1>Company policies</h1>
    <p className="lead">Our operating principles for responsible client service, privacy, security, automation, and growth.</p>
    <div className="notice"><strong>Publication status: operational draft</strong><span>This framework is published for transparency and is being reviewed for entity details, tax, employment, and applicable Indian legal requirements. The signed client agreement and Privacy Policy control where they differ.</span></div>
    <section className="grid" aria-label="Policy areas">{policies.map(([title, description]) => <article key={title}><h2>{title}</h2><p>{description}</p></article>)}</section>
    <section className="links"><h2>Public legal notices</h2><p><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms">Terms of Service</Link><Link href="/contact">Contact us</Link></p></section>
    <section className="contact"><h2>Questions or concerns?</h2><p>Email <a href="mailto:hello@techgeekstudio.com">hello@techgeekstudio.com</a> or call/WhatsApp <a href="tel:+919354223369">+91 93542 23369</a>. Security incidents should be reported immediately through a private channel without including passwords or API keys.</p></section>
    <style>{`.policy-page{max-width:980px;margin:0 auto;padding:6rem 1.25rem 4rem;color:var(--color-text-primary)}.back{display:inline-block;margin-bottom:2rem;color:#4f46e5;text-decoration:none;font-size:.85rem;font-weight:700}.kicker{margin:0 0 .5rem;color:#6366f1;font-size:.72rem;font-weight:800;letter-spacing:.14em}.policy-page h1{margin:0;font-size:clamp(2rem,5vw,3.5rem);letter-spacing:-.05em}.lead{max-width:700px;color:var(--color-text-muted);font-size:1.1rem;line-height:1.6}.notice{display:grid;gap:.35rem;margin:2rem 0;padding:1rem 1.1rem;border:1px solid #fcd34d;border-radius:14px;background:#fffbeb;color:#78350f}.notice span{font-size:.85rem;line-height:1.55}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.85rem}.grid article,.links,.contact{padding:1.1rem;border:1px solid var(--color-border);border-radius:14px;background:var(--color-bg-card)}.grid h2,.links h2,.contact h2{margin:0 0 .45rem;font-size:1rem}.grid p,.contact p{margin:0;color:var(--color-text-muted);line-height:1.55;font-size:.88rem}.links,.contact{margin-top:.85rem}.links p{display:flex;gap:1rem;flex-wrap:wrap;margin:0}.links a,.contact a{color:#4f46e5;font-weight:700;text-decoration:none}@media(max-width:640px){.grid{grid-template-columns:1fr}}`}</style>
  </main>;
}
