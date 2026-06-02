"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { trackLeadFormSubmit, trackPhoneClick, trackWhatsAppClick } from "@/lib/analytics";

const services = ["SEO", "PPC / Google Ads", "Social Media Marketing", "Web Design", "Content Marketing", "Full-Service Package", "Not Sure Yet"];
const budgets = ["Under ₹25,000/mo", "₹25K–₹50K/mo", "₹50K–₹1L/mo", "₹1L–₹3L/mo", "₹3L+/mo"];

interface FormData {
  name: string;
  email: string;
  phone: string;
  company: string;
  service_interest: string;
  budget_range: string;
  message: string;
}

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

export default function ContactClient() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.05 });
  const [form, setForm] = useState<FormData>({ name: "", email: "", phone: "", company: "", service_interest: "", budget_range: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onSuccess = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      setTurnstileToken(customEvent.detail || "");
    };

    document.addEventListener("turnstile-success", onSuccess as EventListener);
    return () => document.removeEventListener("turnstile-success", onSuccess as EventListener);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
      const res = await fetch(`${BACKEND}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "contact_form", turnstile_token: turnstileToken, ...form }),
      });
      if (!res.ok) throw new Error("Failed to submit");
      setStatus("success");
      // Track conversion in GA4
      trackLeadFormSubmit("contact_page", form.service_interest, form.budget_range);
    } catch {
      setStatus("error");
      setError("Something went wrong. Please try again or email us directly.");
    }
  };

  const contactInfo = [
    { icon: "📧", label: "Email", value: "hello@techgeekstudio.com", href: "mailto:hello@techgeekstudio.com", onClick: undefined },
    { icon: "📱", label: "Phone / WhatsApp", value: "+91 93542 23369", href: "tel:+919354223369", onClick: () => trackPhoneClick("contact_page") },
    { icon: "📍", label: "Location", value: "Mumbai, India (Remote-first)", href: "#", onClick: undefined },
    { icon: "🕐", label: "Response Time", value: "Within 2 hours", href: "#", onClick: undefined },
  ];

  return (
    <>
      <section className="section-padding contact-hero" style={{ background: "var(--color-bg-dark)" }}>
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="section-label">Get in Touch</span>
            <h1>Let&apos;s Build Your <span className="gradient-text-mint">Growth Engine</span></h1>
            <p className="contact-lead">
              Book a free 30-minute strategy session. We&apos;ll audit your current digital presence and map out a 90-day growth plan — no obligation, no fluff.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding" ref={ref as React.RefObject<HTMLElement>} style={{ background: "var(--color-bg)" }}>
        <div className="container">
          <div className="contact-grid">
            {/* Form */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={isVisible ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6 }}
            >
              {status === "success" ? (
                <div className="contact-success">
                  <div className="success-icon">✅</div>
                  <h3>Message Received!</h3>
                  <p>We&apos;ll reach out within 1 business day to schedule your free strategy call. Check your email for a confirmation.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="contact-form">
                  <h2>Tell Us About Your Business</h2>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Full Name *</label>
                      <input name="name" value={form.name} onChange={handleChange} required placeholder="John Smith" />
                    </div>
                    <div className="form-group">
                      <label>Work Email *</label>
                      <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="john@company.com" />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Phone / WhatsApp</label>
                      <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" />
                    </div>
                    <div className="form-group">
                      <label>Company Name</label>
                      <input name="company" value={form.company} onChange={handleChange} placeholder="Your Company Ltd." />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Service Interested In</label>
                      <select name="service_interest" value={form.service_interest} onChange={handleChange}>
                        <option value="">Select a service</option>
                        {services.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Monthly Budget</label>
                      <select name="budget_range" value={form.budget_range} onChange={handleChange}>
                        <option value="">Select budget range</option>
                        {budgets.map((b) => <option key={b}>{b}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Tell Us About Your Goals</label>
                    <textarea name="message" value={form.message} onChange={handleChange} rows={4} placeholder="What are your biggest marketing challenges? What does success look like for you?" />
                  </div>
                  {/* Cloudflare Turnstile CAPTCHA */}
                  {TURNSTILE_SITE_KEY && (
                    <div ref={turnstileRef} className="turnstile-wrap">
                      <div
                        className="cf-turnstile"
                        data-sitekey={TURNSTILE_SITE_KEY}
                        data-theme="dark"
                        data-callback="onTurnstileSuccess"
                      />
                      <script
                        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
                        async
                        defer
                      />
                      <script
                        dangerouslySetInnerHTML={{
                          __html: `window.onTurnstileSuccess = function(token) { window.__turnstileToken = token; document.dispatchEvent(new CustomEvent('turnstile-success', {detail: token})); };`,
                        }}
                      />
                    </div>
                  )}
                  {error && <div className="form-error">{error}</div>}
                  <button type="submit" className="btn btn-primary" disabled={status === "sending"} style={{ width: "100%" }}>
                    {status === "sending" ? "Sending..." : "Get My Growth Roadmap →"}
                  </button>
                  <p className="form-note">🔒 Your information is secure. We never share or sell your data.</p>
                </form>
              )}
            </motion.div>

            {/* Info sidebar */}
            <motion.div
              className="contact-info"
              initial={{ opacity: 0, x: 40 }}
              animate={isVisible ? { opacity: 1, x: 0 } : {}}
              transition={{ delay: 0.15, duration: 0.6 }}
            >
              <div className="info-card card">
                <h3>What Happens Next?</h3>
                <div className="steps">
                  {["We review your submission within 1 business day", "A senior strategist contacts you to schedule a call", "Free 30-min strategy session — we audit your presence", "You get a custom 90-day growth roadmap"].map((step, i) => (
                    <div key={i} className="step">
                      <div className="step-num">{i + 1}</div>
                      <div className="step-text">{step}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="info-card card" style={{ marginTop: "1.5rem" }}>
                <h4>Contact Details</h4>
                {contactInfo.map((c) => (
                  <a key={c.label} href={c.href} className="contact-detail">
                    <span className="detail-icon">{c.icon}</span>
                    <div>
                      <div className="detail-label">{c.label}</div>
                      <div className="detail-value">{c.value}</div>
                    </div>
                  </a>
                ))}
              </div>

              <div className="info-card trust-badge card" style={{ marginTop: "1.5rem", textAlign: "center" }}>
                <div className="trust-big">90</div>
                <div className="trust-text">day roadmap built around search, ads, conversion, and follow-up priorities</div>
              </div>

              <div className="info-card card" style={{ marginTop: "1.5rem" }}>
                <h4>⚡ Quick Connect</h4>
                <div className="quick-connect-links">
                  <a href="https://wa.me/919354223369?text=Hi%20TechGeekStudio%2C%20I%20want%20to%20discuss%20my%20project." target="_blank" rel="noopener noreferrer" className="quick-link quick-link--whatsapp">
                    <span>💬</span>
                    <div>
                      <strong>WhatsApp Us</strong>
                      <span>Fastest response — typically in minutes</span>
                    </div>
                  </a>
                  <a href="https://calendly.com/techgeekstudio/strategy-call" target="_blank" rel="noopener noreferrer" className="quick-link quick-link--calendly">
                    <span>📅</span>
                    <div>
                      <strong>Book a Call</strong>
                      <span>30-min free strategy session</span>
                    </div>
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <style>{`
        .contact-hero { padding-bottom: 4rem; }
        .contact-hero h1 { font-size: clamp(2rem, 4vw, 3rem); font-weight: 800; margin: 1rem 0; }
        .contact-lead { font-size: 1.1rem; color: var(--color-text-secondary); max-width: 600px; line-height: 1.7; }
        .contact-grid { display: grid; grid-template-columns: 1fr 380px; gap: 4rem; align-items: start; }
        .contact-form { display: flex; flex-direction: column; gap: 1.25rem; }
        .contact-form h2 { font-size: 1.5rem; font-weight: 700; margin-bottom: 0.5rem; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
        .form-group label { font-size: 0.8rem; font-weight: 600; color: var(--color-text-secondary); }
        .form-group input, .form-group select, .form-group textarea {
          padding: 0.75rem 1rem;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          color: var(--color-text-primary);
          font-size: 0.9rem;
          font-family: var(--font-body);
          transition: border-color 0.2s;
          outline: none;
        }
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus { border-color: var(--color-mint); }
        .form-group textarea { resize: vertical; }
        .form-error { background: rgba(255,60,60,0.1); border: 1px solid rgba(255,60,60,0.3); padding: 0.75rem 1rem; border-radius: var(--radius-md); font-size: 0.875rem; color: #ff6060; }
        .form-note { font-size: 0.75rem; color: var(--color-text-muted); text-align: center; }
        .contact-success { text-align: center; padding: 4rem 2rem; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-xl); }
        .success-icon { font-size: 4rem; margin-bottom: 1rem; }
        .contact-success h3 { font-size: 1.5rem; margin-bottom: 0.75rem; }
        .contact-success p { color: var(--color-text-secondary); }
        .info-card { padding: 1.5rem; }
        .info-card h3, .info-card h4 { font-weight: 700; margin-bottom: 1.25rem; }
        .steps { display: flex; flex-direction: column; gap: 1rem; }
        .step { display: flex; gap: 1rem; align-items: flex-start; }
        .step-num { width: 28px; height: 28px; min-width: 28px; border-radius: 50%; background: rgba(10,255,157,0.15); color: #0AFF9D; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 700; }
        .step-text { font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.5; padding-top: 0.3rem; }
        .contact-detail { display: flex; gap: 1rem; align-items: flex-start; padding: 0.75rem 0; border-bottom: 1px solid var(--color-border); text-decoration: none; }
        .contact-detail:last-child { border-bottom: none; }
        .detail-icon { font-size: 1.2rem; flex-shrink: 0; }
        .detail-label { font-size: 0.7rem; color: var(--color-text-muted); }
        .detail-value { font-size: 0.875rem; color: var(--color-text-primary); margin-top: 0.1rem; }
        .trust-big { font-family: var(--font-display); font-size: 3rem; font-weight: 800; color: #0AFF9D; line-height: 1; }
        .trust-text { font-size: 0.875rem; color: var(--color-text-secondary); margin-top: 0.5rem; }
        .quick-connect-links { display: flex; flex-direction: column; gap: 0.75rem; }
        .quick-link { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 12px; text-decoration: none; border: 1px solid; transition: background 0.2s; }
        .quick-link span:first-child { font-size: 1.4rem; flex-shrink: 0; }
        .quick-link strong { display: block; font-size: 0.875rem; color: var(--color-text-primary); margin-bottom: 2px; }
        .quick-link > div span { font-size: 0.75rem; color: var(--color-text-secondary); }
        .quick-link--whatsapp { border-color: rgba(37,211,102,0.25); background: rgba(37,211,102,0.05); }
        .quick-link--whatsapp:hover { background: rgba(37,211,102,0.1); }
        .quick-link--calendly { border-color: rgba(10,255,157,0.2); background: rgba(10,255,157,0.04); }
        .quick-link--calendly:hover { background: rgba(10,255,157,0.08); }
        @media(max-width: 1024px) { .contact-grid { grid-template-columns: 1fr; } }
        @media(max-width: 600px) { .form-row { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
