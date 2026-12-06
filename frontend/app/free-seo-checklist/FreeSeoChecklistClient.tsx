"use client";
import { useState } from "react";
import { getAttribution } from "@/lib/attribution";
import Link from "next/link";
import { trackLeadFormSubmit } from "@/lib/analytics";
import TurnstileWidget from "@/components/common/TurnstileWidget";

const PDF_PATH = "/resources/seo-audit-checklist.pdf";

const inside = [
  { icon: "⚙️", title: "Technical SEO", desc: "10 checks — HTTPS, sitemaps, crawlability, Core Web Vitals, structured data" },
  { icon: "📝", title: "On-Page SEO", desc: "10 checks — titles, meta, headings, internal links, keyword placement" },
  { icon: "📚", title: "Content & Keywords", desc: "8 checks — intent mapping, topic clusters, E-E-A-T, content pruning" },
  { icon: "🔗", title: "Off-Page & Authority", desc: "7 checks — backlink health, link earning, citations, competitor gaps" },
  { icon: "📍", title: "Local SEO", desc: "6 checks — Google Business Profile, NAP consistency, reviews, local pages" },
  { icon: "🚀", title: "UX, Speed & Conversion", desc: "9 checks — load speed, CTAs, forms, trust signals, analytics" },
];

function triggerDownload() {
  const link = document.createElement("a");
  link.href = PDF_PATH;
  link.download = "TechGeekStudio-50-Point-SEO-Checklist.pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export default function FreeSeoChecklistClient() {
  const [form, setForm] = useState({ name: "", email: "", website: "", business: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) { setError("Please enter your name and email."); return; }
    setStatus("loading"); setError("");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...getAttribution(),
          name: form.name,
          email: form.email,
          company: form.business,
          message: `Lead magnet: 50-Point SEO Checklist${form.website ? ` — site: ${form.website}` : ""}`,
          source_type: "seo_checklist",
          service_interest: "SEO Checklist (Lead Magnet)",
          turnstile_token: turnstileToken,
        }),
      });
      if (!res.ok) throw new Error("Submission failed");
      const receipt = await res.json().catch(() => null);
      setStatus("success");
      trackLeadFormSubmit(receipt, "seo_checklist", "SEO Checklist");
      // Deliver the asset immediately
      setTimeout(triggerDownload, 300);
    } catch {
      setStatus("error");
      setError("Something went wrong. Please try again or email hello@techgeekstudio.com.");
    }
  };

  return (
    <div>
      {/* Hero + form */}
      <section className="sc-hero">
        <div className="container">
          <div className="sc-hero__inner">
            <div className="sc-hero__content">
              <span className="section-label">Free Download — No Cost, No Catch</span>
              <h1>The <span className="gradient-text-mint">50-Point SEO Audit Checklist</span></h1>
              <p className="sc-hero__sub">
                The exact framework our team runs before any growth engagement. Six sections,
                50 actionable checks — tick what you already have and your gaps become your
                roadmap. Delivered instantly as a clean, printable PDF.
              </p>
              <ul className="sc-bullets">
                <li>✅ Used by our strategists on real client audits</li>
                <li>✅ Print it, tick boxes, share with your team</li>
                <li>✅ Includes a scoring guide to benchmark your site</li>
                <li>✅ Instant download — straight to your screen</li>
              </ul>
            </div>

            <div className="sc-form-card tgs-form-card">
              {status === "success" ? (
                <div className="sc-success" role="status">
                  <div className="sc-success__icon">✅</div>
                  <h3>Your checklist is downloading!</h3>
                  <p>If it didn&apos;t start automatically, grab it here:</p>
                  <button type="button" className="btn btn-primary" style={{ marginTop: "0.5rem" }} onClick={triggerDownload}>
                    ⬇ Download the PDF
                  </button>
                  <p className="sc-success__next">
                    Want us to run this audit on your site — free?{" "}
                    <Link href="/free-audit" style={{ color: "#2563EB" }}>Get a free professional audit →</Link>
                  </p>
                </div>
              ) : (
                <>
                  <div className="sc-form-header">
                    <span className="sc-badge">📋 Free PDF</span>
                    <h2>Get the Checklist</h2>
                    <p>Enter your details and the PDF is yours instantly.</p>
                  </div>
                  <form onSubmit={handleSubmit} className="sc-form tgs-form">
                    <div className="sc-form__group">
                      <label htmlFor="seo-checklist-name">Your Name <span>*</span></label>
                      <input id="seo-checklist-name" autoComplete="name" type="text" placeholder="Rahul Mehra" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
                    </div>
                    <div className="sc-form__group">
                      <label htmlFor="seo-checklist-email">Email Address <span>*</span></label>
                      <input id="seo-checklist-email" autoComplete="email" type="email" placeholder="rahul@company.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
                    </div>
                    <div className="sc-form__group">
                      <label htmlFor="seo-checklist-website">Website (optional)</label>
                      <input id="seo-checklist-website" autoComplete="url" type="url" placeholder="https://yourwebsite.com" value={form.website} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} />
                    </div>
                    <div className="sc-form__group">
                      <label htmlFor="seo-checklist-business">Business Type (optional)</label>
                      <select id="seo-checklist-business" value={form.business} onChange={e => setForm(f => ({ ...f, business: e.target.value }))}>
                        <option value="">Select type</option>
                        <option>E-Commerce / D2C</option>
                        <option>SaaS / Tech</option>
                        <option>Real Estate</option>
                        <option>Healthcare</option>
                        <option>Education</option>
                        <option>Professional Services</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <TurnstileWidget onToken={setTurnstileToken} />
                    {error && <p className="sc-error" role="alert">{error}</p>}
                    <button type="submit" className="btn btn-primary sc-submit" disabled={status === "loading"}>
                      {status === "loading" ? "Preparing your download..." : "⬇ Get the Free Checklist"}
                    </button>
                    <p className="sc-privacy">🔒 We never sell or share your data. Unsubscribe anytime.</p>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* What's inside */}
      <section className="sc-inside">
        <div className="container">
          <span className="section-label">What&apos;s Inside</span>
          <h2 className="sc-inside__title">50 Checks Across <span className="gradient-text-violet">6 Core Areas</span></h2>
          <div className="sc-inside__grid">
            {inside.map((s) => (
              <div key={s.title} className="sc-inside__card">
                <span className="sc-inside__icon">{s.icon}</span>
                <div>
                  <strong>{s.title}</strong>
                  <p>{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="sc-inside__cta">
            <p>Prefer we do the heavy lifting?</p>
            <Link href="/free-audit" className="btn btn-outline">Get a Free Professional Audit →</Link>
          </div>
        </div>
      </section>

      <style>{`
        .sc-hero { padding: clamp(80px, 10vw, 100px) 0 clamp(44px, 6vw, 70px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); }
        .sc-hero__inner { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 420px); gap: 4rem; align-items: start; }
        @media (max-width: 960px) { .sc-hero__inner { grid-template-columns: minmax(0, 1fr); } }
        .sc-hero__inner > * { min-width: 0; }
        .sc-hero__content h1 { overflow-wrap: anywhere; font-size: clamp(2rem, 4vw, 3rem); margin: 0.75rem 0 1.25rem; line-height: 1.15; }
        .sc-hero__sub { font-size: 1.05rem; color: var(--color-text-secondary); line-height: 1.75; margin-bottom: 1.75rem; max-width: 540px; }
        .sc-bullets { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.6rem; }
        .sc-bullets li { font-size: 0.92rem; color: var(--color-text-secondary); }
        .sc-form-card { background: rgba(15, 23, 42, 0.03); border: 1px solid rgba(67,56,202,0.2); border-radius: 24px; padding: 2.5rem 2rem; position: sticky; top: 100px; }
        .sc-form-header { margin-bottom: 1.5rem; }
        .sc-badge { display: inline-block; background: rgba(37,99,235,0.12); color: #2563EB; border: 1px solid rgba(37,99,235,0.3); border-radius: 20px; padding: 4px 14px; font-size: 0.75rem; font-weight: 700; margin-bottom: 0.75rem; }
        .sc-form-header h2 { font-size: 1.5rem; margin: 0 0 0.4rem; }
        .sc-form-header p { font-size: 0.85rem; color: var(--color-text-secondary); margin: 0; }
        .sc-form { display: flex; flex-direction: column; gap: 1rem; }
        .sc-form__group { display: flex; flex-direction: column; gap: 6px; }
        .sc-form__group label { font-size: 0.8rem; font-weight: 600; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
        .sc-form__group label span { color: #7C3AED; }
        .sc-form__group input, .sc-form__group select { background: rgba(15,23,42,0.03); border: 1px solid rgba(15, 23, 42, 0.1); border-radius: 10px; padding: 10px 14px; color: var(--color-text-primary); font-size: 0.9rem; transition: border-color 0.2s; outline: none; }
        .sc-form__group input:focus, .sc-form__group select:focus { border-color: #4338CA; }
        .sc-form__group select option { background: #FFFFFF; }
        .sc-error { color: #7C3AED; font-size: 0.82rem; margin: 0; }
        .sc-submit { width: 100%; padding: 14px; font-size: 1rem; margin-top: 0.5rem; }
        .sc-privacy { font-size: 0.75rem; color: var(--color-text-secondary); text-align: center; margin: 0.5rem 0 0; }
        .sc-success { text-align: center; padding: 1.5rem 0; }
        .sc-success__icon { font-size: 3rem; margin-bottom: 1rem; }
        .sc-success h3 { font-size: 1.4rem; margin-bottom: 0.6rem; color: #2563EB; }
        .sc-success p { color: var(--color-text-secondary); line-height: 1.6; }
        .sc-success__next { margin-top: 1.5rem; font-size: 0.9rem; }
        .sc-inside { padding: clamp(48px, 7vw, 70px) 0; }
        .sc-inside__title { font-size: clamp(1.6rem, 3vw, 2.2rem); margin: 0.5rem 0 2.5rem; }
        .sc-inside__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 1.25rem; }
        .sc-inside__card { display: flex; align-items: flex-start; gap: 1rem; background: rgba(15, 23, 42, 0.03); border: 1px solid rgba(15, 23, 42, 0.07); border-radius: 16px; padding: 1.5rem; }
        .sc-inside__icon { font-size: 1.6rem; flex-shrink: 0; }
        .sc-inside__card strong { display: block; font-size: 1rem; color: var(--color-text-primary); margin-bottom: 4px; }
        .sc-inside__card p { font-size: 0.85rem; color: var(--color-text-secondary); margin: 0; line-height: 1.55; }
        .sc-inside__cta { display: flex; align-items: center; gap: 1.25rem; flex-wrap: wrap; margin-top: 2.5rem; padding-top: 2rem; border-top: 1px solid var(--color-border); }
        .sc-inside__cta p { color: var(--color-text-secondary); margin: 0; font-size: 0.95rem; }
      `}</style>
    </div>
  );
}
