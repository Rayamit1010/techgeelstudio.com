"use client";
import { useState } from "react";
import Link from "next/link";

const services = [
  "SEO Services",
  "PPC / Google Ads",
  "Social Media Marketing",
  "Web Design & Development",
  "Content Marketing",
  "AI Automation",
  "Full-Service Package",
  "Not Sure Yet",
];

const deliverables = [
  { icon: "🔍", title: "Technical SEO Report", desc: "80-point audit: Core Web Vitals, crawlability, schema, mobile optimisation" },
  { icon: "📊", title: "Keyword Gap Analysis", desc: "Keywords your competitors rank for that you don't — ranked by revenue potential" },
  { icon: "🏆", title: "Competitor Comparison", desc: "See exactly how you stack up against your top 3 organic competitors" },
  { icon: "⚡", title: "3 Quick Wins", desc: "Actionable fixes you can implement this week to see immediate results" },
  { icon: "🗺️", title: "90-Day Growth Roadmap", desc: "A prioritised plan tailored to your business, goals, and budget" },
];

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Head of Growth, Lumiere Beauty",
    quote: "The free audit revealed 23 critical issues we didn't know about. We fixed them and saw a 40% traffic lift in 6 weeks.",
    result: "+40% traffic in 6 weeks",
    avatar: "PS",
    color: "#FF3CAC",
  },
  {
    name: "Rahul Mehta",
    role: "Founder, ShopElite",
    quote: "Best 30-minute call I've had. They spotted a canonical tag issue killing 60% of our organic traffic — fixed in a day.",
    result: "Canonical fix → +60% organic",
    avatar: "RM",
    color: "#0AFF9D",
  },
  {
    name: "Ankit Jain",
    role: "CEO, FabricVilla",
    quote: "No upsell pressure, just genuine insights. The roadmap they gave us became our entire Q1 marketing plan.",
    result: "+218% SEO revenue in 5 months",
    avatar: "AJ",
    color: "#7B2FFF",
  },
];

export default function SEOAuditClient() {
  const [form, setForm] = useState({ name: "", email: "", website: "", phone: "", service: "" });
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Honeypot — bots fill hidden fields; humans leave them blank
    if (honeypot) { setStatus("success"); return; }
    setStatus("sending");
    setErrorMsg("");
    try {
      const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
      const res = await fetch(`${BACKEND}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "seo_audit_landing", ...form }),
      });
      if (!res.ok) throw new Error("Failed");
      setStatus("success");
    } catch {
      setStatus("error");
      setErrorMsg("Something went wrong. Please email us at hello@techgeekstudio.com");
    }
  };

  return (
    <>
      {/* ── Hero ── */}
      <section className="audit-hero">
        <div className="audit-container">
          <div className="audit-hero__grid">

            {/* LEFT — Copy */}
            <div className="audit-hero__copy">
              <div className="audit-badge">
                <span className="audit-badge__dot" />
                Free · No credit card · No commitment
              </div>

              <h1 className="audit-hero__h1">
                Get Your Free<br />
                <span className="audit-gradient">80-Point SEO Audit</span>
              </h1>

              <p className="audit-hero__sub">
                Discover exactly why you&apos;re not ranking on Page 1 — and get a custom 90-day growth roadmap to fix it.
                Delivered free by a senior strategist, not a bot.
              </p>

              {/* What you get */}
              <div className="audit-deliverables">
                {deliverables.map((d) => (
                  <div key={d.title} className="audit-deliverable">
                    <span className="audit-deliverable__icon">{d.icon}</span>
                    <div>
                      <div className="audit-deliverable__title">{d.title}</div>
                      <div className="audit-deliverable__desc">{d.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Trust signals */}
              <div className="audit-trust-row">
                <div className="audit-trust-item">
                  <span className="audit-trust-value">500+</span>
                  <span className="audit-trust-label">Audits done</span>
                </div>
                <div className="audit-trust-divider" />
                <div className="audit-trust-item">
                  <span className="audit-trust-value">4.9★</span>
                  <span className="audit-trust-label">Google rating</span>
                </div>
                <div className="audit-trust-divider" />
                <div className="audit-trust-item">
                  <span className="audit-trust-value">48hr</span>
                  <span className="audit-trust-label">Delivery time</span>
                </div>
              </div>
            </div>

            {/* RIGHT — Form */}
            <div className="audit-form-card">
              {status === "success" ? (
                <div className="audit-success">
                  <div className="audit-success__icon">✅</div>
                  <h3>Audit Request Received!</h3>
                  <p>
                    We&apos;ll email your 80-point SEO audit within 48 hours.
                    A senior strategist will reach out to walk you through the findings.
                  </p>
                  <Link href="/" className="btn btn-primary" style={{ marginTop: "1.5rem" }}>
                    Back to Home →
                  </Link>
                </div>
              ) : (
                <>
                  <div className="audit-form-header">
                    <h2>Request Your Free Audit</h2>
                    <p>Takes 60 seconds. Results in 48 hours.</p>
                  </div>

                  <form onSubmit={handleSubmit} className="audit-form">
                    <div className="audit-form-field">
                      <label>Your Name *</label>
                      <input name="name" value={form.name} onChange={handleChange} required placeholder="Rajesh Kumar" />
                    </div>
                    <div className="audit-form-field">
                      <label>Work Email *</label>
                      <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="rajesh@company.com" />
                    </div>
                    <div className="audit-form-field">
                      <label>Website URL *</label>
                      <input name="website" value={form.website} onChange={handleChange} required placeholder="https://yourwebsite.com" />
                    </div>
                    <div className="audit-form-field">
                      <label>Phone / WhatsApp *</label>
                      <input name="phone" value={form.phone} onChange={handleChange} required placeholder="+91 98765 43210" />
                    </div>
                    <div className="audit-form-field">
                      <label>Primary Goal</label>
                      <select name="service" value={form.service} onChange={handleChange}>
                        <option value="">What do you most need help with?</option>
                        {services.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>

                    {/* Honeypot — invisible to humans, bots fill it */}
                    <div style={{ display: "none" }} aria-hidden="true">
                      <input name="company" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                    </div>

                    {errorMsg && <div className="audit-form-error">{errorMsg}</div>}

                    <button type="submit" className="btn btn-primary audit-submit" disabled={status === "sending"}>
                      {status === "sending" ? "Sending..." : "Get My Free Audit →"}
                    </button>

                    <p className="audit-form-note">
                      🔒 Your data is 100% secure. We never share or sell contact info.
                    </p>
                  </form>
                </>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* ── Social Proof ── */}
      <section className="audit-proof-section">
        <div className="audit-container">
          <h2 className="audit-proof-heading">What happens after you submit</h2>
          <div className="audit-steps-row">
            {[
              { step: "1", title: "We analyse your site", desc: "Our team runs an 80-point technical audit within 24 hours of your submission." },
              { step: "2", title: "You get a detailed report", desc: "Full SEO health report + keyword gap analysis + competitor comparison delivered by email." },
              { step: "3", title: "30-min strategy call", desc: "A senior strategist walks you through findings and answers every question — free, no pressure." },
              { step: "4", title: "You decide what's next", desc: "Implement the quick wins yourself, or let us execute the full 90-day roadmap. Your call." },
            ].map((s) => (
              <div key={s.step} className="audit-step">
                <div className="audit-step__num">{s.step}</div>
                <h3 className="audit-step__title">{s.title}</h3>
                <p className="audit-step__desc">{s.desc}</p>
              </div>
            ))}
          </div>

          {/* Testimonials */}
          <div className="audit-testimonials">
            {testimonials.map((t) => (
              <div key={t.name} className="audit-testi">
                <p className="audit-testi__quote">&ldquo;{t.quote}&rdquo;</p>
                <div className="audit-testi__result" style={{ color: t.color, borderColor: `${t.color}40`, background: `${t.color}10` }}>
                  {t.result}
                </div>
                <div className="audit-testi__author">
                  <div className="audit-testi__avatar" style={{ background: `${t.color}20`, color: t.color }}>{t.avatar}</div>
                  <div>
                    <div className="audit-testi__name">{t.name}</div>
                    <div className="audit-testi__role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <section className="audit-bottom-cta">
        <div className="audit-container" style={{ textAlign: "center" }}>
          <h2>Still thinking about it?</h2>
          <p>You have nothing to lose. The audit is free, the call is free, and there&apos;s zero obligation to work with us.</p>
          <a href="#top" className="btn btn-primary" style={{ marginTop: "1.5rem" }} onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
            Get My Free Audit Now →
          </a>
        </div>
      </section>

      <style>{`
        .audit-hero {
          min-height: 100vh;
          background: var(--color-bg-dark);
          padding: 100px 0 60px;
          position: relative;
        }
        .audit-hero::before {
          content: '';
          position: absolute;
          top: 0; right: 0;
          width: 600px; height: 600px;
          background: radial-gradient(circle, rgba(123,47,255,0.12), transparent 70%);
          pointer-events: none;
        }
        .audit-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 clamp(1rem, 4vw, 2.5rem);
        }
        .audit-hero__grid {
          display: grid;
          grid-template-columns: 1fr 440px;
          gap: 4rem;
          align-items: center;
        }
        .audit-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(10,255,157,0.08);
          border: 1px solid rgba(10,255,157,0.25);
          border-radius: 100px;
          padding: 0.4rem 1rem;
          font-size: 0.78rem;
          font-weight: 600;
          color: #0AFF9D;
          margin-bottom: 1.5rem;
        }
        .audit-badge__dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #0AFF9D;
          animation: pulse 2s ease-in-out infinite;
        }
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(1.4)} }
        .audit-hero__h1 {
          font-size: clamp(2.2rem, 4vw, 3.5rem);
          font-weight: 800;
          line-height: 1.1;
          letter-spacing: -0.035em;
          margin-bottom: 1.25rem;
          font-family: var(--font-display);
        }
        .audit-gradient {
          background: linear-gradient(90deg, #0AFF9D, #7B2FFF);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .audit-hero__sub {
          font-size: 1.05rem;
          color: var(--color-text-secondary);
          line-height: 1.75;
          max-width: 560px;
          margin-bottom: 2.5rem;
        }
        .audit-deliverables {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          margin-bottom: 2.5rem;
        }
        .audit-deliverable {
          display: flex;
          align-items: flex-start;
          gap: 0.875rem;
        }
        .audit-deliverable__icon { font-size: 1.2rem; flex-shrink: 0; margin-top: 1px; }
        .audit-deliverable__title { font-size: 0.9rem; font-weight: 700; color: var(--color-text-primary); }
        .audit-deliverable__desc { font-size: 0.8rem; color: var(--color-text-secondary); line-height: 1.5; margin-top: 0.15rem; }
        .audit-trust-row {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }
        .audit-trust-item { display: flex; flex-direction: column; gap: 0.1rem; }
        .audit-trust-value { font-size: 1.25rem; font-weight: 800; color: #0AFF9D; font-family: var(--font-display); }
        .audit-trust-label { font-size: 0.7rem; color: var(--color-text-muted); }
        .audit-trust-divider { width: 1px; height: 36px; background: var(--color-border); }

        /* Form */
        .audit-form-card {
          background: var(--color-bg-card);
          border: 1px solid rgba(123,47,255,0.3);
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 24px 80px rgba(0,0,0,0.4);
          position: relative;
          z-index: 1;
        }
        .audit-form-header { margin-bottom: 1.5rem; }
        .audit-form-header h2 { font-size: 1.4rem; font-weight: 800; margin-bottom: 0.3rem; }
        .audit-form-header p { font-size: 0.85rem; color: var(--color-text-secondary); }
        .audit-form { display: flex; flex-direction: column; gap: 1rem; }
        .audit-form-field { display: flex; flex-direction: column; gap: 0.35rem; }
        .audit-form-field label { font-size: 0.78rem; font-weight: 600; color: var(--color-text-secondary); }
        .audit-form-field input,
        .audit-form-field select {
          padding: 0.75rem 1rem;
          background: var(--color-bg);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          color: var(--color-text-primary);
          font-size: 0.9rem;
          font-family: var(--font-body);
          outline: none;
          transition: border-color 0.2s;
        }
        .audit-form-field input:focus,
        .audit-form-field select:focus { border-color: var(--color-mint); }
        .audit-submit { width: 100%; font-size: 1rem; padding: 0.875rem; justify-content: center; }
        .audit-form-error {
          background: rgba(255,60,60,0.08);
          border: 1px solid rgba(255,60,60,0.25);
          border-radius: var(--radius-md);
          padding: 0.75rem 1rem;
          font-size: 0.85rem;
          color: #ff6060;
        }
        .audit-form-note { font-size: 0.7rem; color: var(--color-text-muted); text-align: center; }
        .audit-success { text-align: center; padding: 2rem 0; }
        .audit-success__icon { font-size: 3.5rem; margin-bottom: 1rem; }
        .audit-success h3 { font-size: 1.4rem; font-weight: 800; margin-bottom: 0.75rem; }
        .audit-success p { color: var(--color-text-secondary); font-size: 0.9rem; line-height: 1.6; }

        /* Proof section */
        .audit-proof-section {
          background: var(--color-bg);
          padding: 80px 0;
        }
        .audit-proof-heading {
          font-size: clamp(1.6rem, 3vw, 2.2rem);
          font-weight: 800;
          text-align: center;
          margin-bottom: 3rem;
        }
        .audit-steps-row {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
          margin-bottom: 4rem;
        }
        .audit-step {
          padding: 1.5rem;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
        }
        .audit-step__num {
          width: 36px; height: 36px;
          border-radius: 50%;
          background: rgba(10,255,157,0.12);
          color: #0AFF9D;
          display: flex; align-items: center; justify-content: center;
          font-weight: 800; font-size: 0.9rem;
          margin-bottom: 1rem;
        }
        .audit-step__title { font-size: 0.95rem; font-weight: 700; margin-bottom: 0.5rem; }
        .audit-step__desc { font-size: 0.82rem; color: var(--color-text-secondary); line-height: 1.55; }

        /* Testimonials */
        .audit-testimonials {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
        }
        .audit-testi {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .audit-testi__quote {
          font-size: 0.9rem;
          color: var(--color-text-secondary);
          line-height: 1.7;
          font-style: italic;
          flex: 1;
        }
        .audit-testi__result {
          display: inline-flex;
          align-items: center;
          padding: 0.3rem 0.85rem;
          border-radius: 100px;
          border: 1px solid;
          font-size: 0.78rem;
          font-weight: 700;
          align-self: flex-start;
        }
        .audit-testi__author { display: flex; align-items: center; gap: 0.75rem; }
        .audit-testi__avatar {
          width: 40px; height: 40px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.75rem; font-weight: 700; flex-shrink: 0;
        }
        .audit-testi__name { font-size: 0.85rem; font-weight: 700; }
        .audit-testi__role { font-size: 0.72rem; color: var(--color-text-muted); }

        /* Bottom CTA */
        .audit-bottom-cta {
          background: var(--color-bg-dark);
          padding: 80px 0;
          border-top: 1px solid var(--color-border);
        }
        .audit-bottom-cta h2 { font-size: clamp(1.6rem,3vw,2.2rem); font-weight: 800; margin-bottom: 0.75rem; }
        .audit-bottom-cta p { color: var(--color-text-secondary); font-size: 1rem; max-width: 520px; margin: 0 auto; }

        /* Responsive */
        @media (max-width: 1024px) {
          .audit-hero__grid { grid-template-columns: 1fr; gap: 3rem; }
          .audit-form-card { max-width: 520px; }
        }
        @media (max-width: 768px) {
          .audit-steps-row { grid-template-columns: 1fr 1fr; }
          .audit-testimonials { grid-template-columns: 1fr; }
        }
        @media (max-width: 480px) {
          .audit-steps-row { grid-template-columns: 1fr; }
          .audit-trust-row { flex-wrap: wrap; gap: 1rem; }
        }
      `}</style>
    </>
  );
}
