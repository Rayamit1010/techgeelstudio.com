"use client";
import { useState } from "react";
import { hasAuditLeadReceipt } from "@/lib/audit-lead-receipt";
import { getAttribution } from "@/lib/attribution";
import Link from "next/link";
import { trackAuditRequest } from "@/lib/analytics";
import TurnstileWidget from "@/components/common/TurnstileWidget";

const auditChecks = [
  { icon: "🔍", title: "SEO Health Score", desc: "Technical SEO, page titles, structured data, and crawlability" },
  { icon: "⚡", title: "Page Speed Analysis", desc: "Core Web Vitals: loading, responsiveness (INP), and layout stability" },
  { icon: "📱", title: "Mobile Responsiveness", desc: "Mobile UX, touch targets, viewport optimization" },
  { icon: "🔗", title: "Backlink Profile", desc: "Review of available backlink and competitor signals, where relevant" },
  { icon: "📊", title: "Conversion Audit", desc: "CTA placement, form UX, trust signals, friction points" },
  { icon: "🤖", title: "AI Opportunity Map", desc: "Where automation may reduce manual work" },
];

const testimonials = [
  { name: "Priya Sharma", role: "Founder, D2C Skincare Brand", text: "The audit revealed 3 critical issues I'd missed for months. Fixed them in a week and saw a 40% jump in organic traffic.", avatar: "PS" },
  { name: "Rahul Mehra", role: "CEO, SaaS Startup", text: "Brutally honest audit. No fluff. They told us exactly what was bleeding our ad budget and it paid off 5× in 2 months.", avatar: "RM" },
];

export default function FreeAuditClient() {
  const [form, setForm] = useState({ name: "", email: "", website: "", phone: "", business: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.website) { setError("Please fill in all required fields."); return; }
    setStatus("loading"); setError("");
    try {
      // Fixed: use /api/leads (correct endpoint — /api/contact does not exist)
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...getAttribution(),
          name: form.name,
          email: form.email,
          phone: form.phone,
          company: form.business,
          message: `Website Audit Request for: ${form.website}`,
          source_type: "audit_form",
          service_interest: "Free Website Audit",
          turnstile_token: turnstileToken,
        }),
      });
      const receipt = res.ok ? await res.json().catch(() => null) : null;
      if (!hasAuditLeadReceipt(receipt)) throw new Error("Submission not confirmed");
      setStatus("success");
      trackAuditRequest(receipt, "free_audit_page");
    } catch {
      setStatus("error");
      setError("Something went wrong. Please try again or email hello@techgeekstudio.com.");
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="fa-hero">
        <div className="container">
          <div className="fa-hero__inner">
            <div className="fa-hero__content">
              <span className="section-label">Free — No Credit Card Required</span>
              <h1>Request a <span className="gradient-text-mint">Free Website SEO Audit</span></h1>
              <p className="fa-hero__sub">
                Tell us which website you want reviewed. We&apos;ll use your details to follow up about the audit and agree what to check. Need a quick result first? <Link href="/free-website-audit/" style={{ textDecoration: "underline" }}>Run the instant website audit tool</Link>.
              </p>
              <div className="fa-checks">
                {auditChecks.map((c) => (
                  <div key={c.title} className="fa-check-item">
                    <span className="fa-check-icon">{c.icon}</span>
                    <div>
                      <strong>{c.title}</strong>
                      <p>{c.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="fa-form-card tgs-form-card">
              {status === "success" ? (
                <div className="fa-success" role="status">
                  <div className="fa-success__icon">✅</div>
                  <h3>Audit Request Received!</h3>
                  <p>Your request has been saved. We&apos;ll use the email address you entered to follow up about the review.</p>
                  <Link href="/" className="btn btn-primary" style={{ marginTop: "1.5rem" }}>Back to Home</Link>
                </div>
              ) : (
                <>
                  <div className="fa-form-header">
                    <span className="fa-badge">Free audit request</span>
                    <h2 id="audit-request-title">Tell Us About Your Website</h2>
                    <p>Send your details to request a review. This form does not generate an instant report.</p>
                  </div>
                  <form onSubmit={handleSubmit} className="fa-form tgs-form" aria-labelledby="audit-request-title">
                    <div className="fa-form__row">
                      <div className="fa-form__group">
                        <label htmlFor="audit-name">Your Name <span>*</span></label>
                        <input id="audit-name" name="name" autoComplete="name" type="text" placeholder="Rahul Mehra" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} required />
                      </div>
                      <div className="fa-form__group">
                        <label htmlFor="audit-email">Email Address <span>*</span></label>
                        <input id="audit-email" name="email" autoComplete="email" type="email" placeholder="rahul@company.com" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} required />
                      </div>
                    </div>
                    <div className="fa-form__group">
                      <label htmlFor="audit-website">Website URL <span>*</span></label>
                      <input id="audit-website" name="website" autoComplete="url" type="url" placeholder="https://yourwebsite.com" value={form.website} onChange={e => setForm(f => ({...f, website: e.target.value}))} required />
                    </div>
                    <div className="fa-form__row">
                      <div className="fa-form__group">
                        <label htmlFor="audit-phone">Phone (optional)</label>
                        <input id="audit-phone" name="phone" autoComplete="tel" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} />
                      </div>
                      <div className="fa-form__group">
                        <label htmlFor="audit-business">Business type <span className="tgs-form-optional">(optional)</span></label>
                        <select id="audit-business" name="business" value={form.business} onChange={e => setForm(f => ({...f, business: e.target.value}))}>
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
                    </div>
                    <TurnstileWidget onToken={setTurnstileToken} />
                    {error && <p className="fa-error" role="alert">{error}</p>}
                    <button type="submit" className="btn btn-primary fa-submit" disabled={status === "loading"}>
                      {status === "loading" ? "Sending..." : "Request My Free Audit →"}
                    </button>
                    <p className="fa-privacy">We use your details to follow up on this request. <Link href="/privacy-policy/">Read our privacy policy.</Link></p>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="fa-social">
        <div className="container">
          <div className="fa-social__grid">
            {testimonials.map((t) => (
              <div key={t.name} className="fa-testimonial">
                <p className="fa-testimonial__text">&quot;{t.text}&quot;</p>
                <div className="fa-testimonial__author">
                  <div className="fa-avatar">{t.avatar}</div>
                  <div>
                    <strong>{t.name}</strong>
                    <span>{t.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <style>{`
        .fa-hero {
          padding: clamp(80px, 10vw, 100px) 0 clamp(48px, 7vw, 80px);
          background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%);
        }
        .fa-hero__inner {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 420px);
          gap: 4rem;
          align-items: start;
        }
        @media (max-width: 1100px) { .fa-hero__inner { grid-template-columns: minmax(0, 1fr); } }
        .fa-hero__content h1 { font-size: clamp(2rem, 4vw, 3rem); margin: 0.75rem 0 1.25rem; line-height: 1.15; }
        .fa-hero__sub { font-size: 1.05rem; color: var(--color-text-secondary); line-height: 1.75; margin-bottom: 2.5rem; max-width: 520px; }
        .fa-checks { display: flex; flex-direction: column; gap: 1rem; }
        .fa-check-item { display: flex; align-items: flex-start; gap: 1rem; }
        .fa-check-icon { font-size: 1.4rem; flex-shrink: 0; margin-top: 2px; }
        .fa-check-item strong { display: block; font-size: 0.95rem; color: var(--color-text-primary); margin-bottom: 2px; }
        .fa-check-item p { font-size: 0.82rem; color: var(--color-text-secondary); margin: 0; }
        .fa-form-card {
          background: rgba(15, 23, 42, 0.03);
          border: 1px solid rgba(67,56,202,0.2);
          border-radius: 24px;
          padding: clamp(1rem, 4vw, 2.5rem) clamp(1rem, 4vw, 2rem);
          position: sticky;
          top: 100px;
        }
        @media (max-width: 1100px) { .fa-form-card { position: static; } }
        .fa-form-header { margin-bottom: 1.75rem; }
        .fa-badge { display: inline-block; background: rgba(37,99,235,0.12); color: #2563EB; border: 1px solid rgba(37,99,235,0.3); border-radius: 20px; padding: 4px 14px; font-size: 0.75rem; font-weight: 700; margin-bottom: 0.75rem; }
        .fa-form-header h2 { font-size: 1.5rem; margin: 0 0 0.4rem; }
        .fa-form-header p { font-size: 0.85rem; color: var(--color-text-secondary); margin: 0; }
        .fa-form { display: flex; flex-direction: column; gap: 1rem; }
        .fa-form__row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
        @media (max-width: 480px) { .fa-form__row { grid-template-columns: minmax(0, 1fr); } }
        .fa-form__group { display: flex; flex-direction: column; gap: 6px; }
        .fa-form__group label { font-size: 0.8rem; font-weight: 600; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
        .fa-form__group label span { color: #7C3AED; }
        .fa-form__group input, .fa-form__group select {
          width: 100%; min-width: 0;
          background: rgba(15,23,42,0.03);
          border: 1px solid rgba(15, 23, 42, 0.1);
          border-radius: 10px;
          padding: 10px 14px;
          color: var(--color-text-primary);
          font-size: 0.9rem;
          transition: border-color 0.2s;
          outline: none;
        }
        .fa-form__group input:focus, .fa-form__group select:focus { border-color: #4338CA; }
        .fa-form__group select option { background: #FFFFFF; }
        .fa-error { color: #7C3AED; font-size: 0.82rem; margin: 0; }
        .fa-submit { width: 100%; padding: 14px; font-size: 1rem; margin-top: 0.5rem; }
        .fa-privacy { font-size: 0.75rem; color: var(--color-text-secondary); text-align: center; margin: 0.5rem 0 0; }
        .fa-success { text-align: center; padding: 2rem 0; }
        .fa-success__icon { font-size: 3rem; margin-bottom: 1rem; }
        .fa-success h3 { font-size: 1.5rem; margin-bottom: 0.75rem; color: #2563EB; }
        .fa-success p { color: var(--color-text-secondary); line-height: 1.6; }
        .fa-social { padding: clamp(44px, 7vw, 60px) 0; }
        .fa-social__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        @media (max-width: 640px) { .fa-social__grid { grid-template-columns: 1fr; } }
        .fa-testimonial {
          background: rgba(15, 23, 42, 0.03);
          border: 1px solid rgba(15, 23, 42, 0.07);
          border-radius: 16px;
          padding: 1.75rem;
        }
        .fa-testimonial__text { font-size: 0.95rem; color: var(--color-text-secondary); line-height: 1.7; margin: 0 0 1.25rem; font-style: italic; }
        .fa-testimonial__author { display: flex; align-items: center; gap: 12px; }
        .fa-avatar { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #4338CA, #2563EB); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.8rem; color: #000; flex-shrink: 0; }
        .fa-testimonial__author strong { display: block; font-size: 0.9rem; color: var(--color-text-primary); }
        .fa-testimonial__author span { font-size: 0.78rem; color: var(--color-text-secondary); }
      `}</style>
    </div>
  );
}
