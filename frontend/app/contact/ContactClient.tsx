"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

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

export default function ContactClient() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.05 });
  const [form, setForm] = useState<FormData>({ name: "", email: "", phone: "", company: "", service_interest: "", budget_range: "", message: "" });
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Honeypot — bots fill hidden fields; humans leave them blank
    if (honeypot) { setStatus("success"); return; }
    setStatus("sending");
    setError("");
    try {
      const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
      const res = await fetch(`${BACKEND}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "contact_form", ...form }),
      });
      if (!res.ok) throw new Error("Failed to submit");
      setStatus("success");
    } catch {
      setStatus("error");
      setError("Something went wrong. Please try again or email us directly.");
    }
  };

  const contactInfo = [
    { icon: "📧", label: "Email", value: "hello@techgeekstudio.com", href: "mailto:hello@techgeekstudio.com" },
    { icon: "📱", label: "Phone / WhatsApp", value: "+91 93542 23369", href: "tel:+919354223369" },
    { icon: "📍", label: "Location", value: "Delhi NCR, India (Remote-first)", href: "#" },
    { icon: "🕐", label: "Response Time", value: "Within 2 business hours", href: "#" },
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
                  <p>We&apos;ll reach out within 4 hours to schedule your free strategy call. Check your email for a confirmation.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="contact-form">
                  <h2>Book Your Free Strategy Call</h2>
                  {/* Social proof near form */}
                  <div className="form-proof">
                    <span className="form-proof__stars">★★★★★</span>
                    <span className="form-proof__text">Joined by <strong>500+ brands</strong> — Google 4.9★ · Clutch 4.8★</span>
                  </div>

                  {/* Core 4 fields — low friction */}
                  <div className="form-row">
                    <div className="form-group">
                      <label>Full Name *</label>
                      <input name="name" value={form.name} onChange={handleChange} required placeholder="Rajesh Kumar" />
                    </div>
                    <div className="form-group">
                      <label>Work Email *</label>
                      <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="rajesh@company.com" />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Phone / WhatsApp *</label>
                      <input type="tel" name="phone" value={form.phone} onChange={handleChange} required placeholder="+91 98765 43210" />
                    </div>
                    <div className="form-group">
                      <label>Service Interested In *</label>
                      <select name="service_interest" value={form.service_interest} onChange={handleChange} required>
                        <option value="">Select a service</option>
                        {services.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Optional extras */}
                  <div className="form-optional-label">Additional Details <span>(optional — takes 30 seconds)</span></div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Company Name</label>
                      <input name="company" value={form.company} onChange={handleChange} placeholder="Your Company Ltd." />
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
                    <label>Your Goals / Challenges</label>
                    <textarea name="message" value={form.message} onChange={handleChange} rows={3} placeholder="What does success look like for you in the next 6 months?" />
                  </div>

                  {/* Honeypot — invisible to humans, bots fill it */}
                  <div style={{ display: "none" }} aria-hidden="true">
                    <input name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                  </div>

                  {error && <div className="form-error">{error}</div>}
                  <button type="submit" className="btn btn-primary" disabled={status === "sending"} style={{ width: "100%" }}>
                    {status === "sending" ? "Sending..." : "Get My Free Strategy Call →"}
                  </button>
                  <p className="form-note">🔒 No spam, no hard sell. Your data is 100% secure.</p>

                  <div className="form-or">
                    <span>or reach out instantly</span>
                  </div>

                  <a
                    href="https://wa.me/919354223369?text=Hi+TechGeekStudio%21+%F0%9F%91%8B+I%27d+like+to+book+a+free+strategy+call.+Please+let+me+know+your+available+slots."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-wa-contact"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    Chat on WhatsApp — Get a Reply in Minutes
                  </a>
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
              {/* Quick schedule card */}
              <div className="info-card card calendly-card">
                <div className="calendly-icon">📅</div>
                <h4>Prefer to Self-Schedule?</h4>
                <p className="calendly-desc">Pick a time that works for you — no back-and-forth emails.</p>
                <a
                  href="https://calendly.com/techgeekstudio/strategy-call"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-calendly"
                >
                  Book a Slot on Calendly →
                </a>
                <div className="calendly-avail">
                  <span className="avail-dot" />
                  <span>Next available: Today, 3:00 PM IST</span>
                </div>
              </div>

              <div className="info-card card" style={{ marginTop: "1.5rem" }}>
                <h3>What Happens Next?</h3>
                <div className="steps">
                  {["We review your submission within 4 hours", "A senior strategist contacts you to schedule a call", "Free 30-min strategy session — we audit your presence", "You get a custom 90-day growth roadmap"].map((step, i) => (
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
                <div className="trust-big">97%</div>
                <div className="trust-text">of clients see measurable results within 60 days</div>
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
        .contact-form h2 { font-size: 1.5rem; font-weight: 700; margin-bottom: 0; }
        .form-proof { display: flex; align-items: center; gap: 0.5rem; padding: 0.6rem 0.9rem; background: rgba(10,255,157,0.06); border: 1px solid rgba(10,255,157,0.15); border-radius: var(--radius-md); }
        .form-proof__stars { color: #FFB800; font-size: 0.8rem; }
        .form-proof__text { font-size: 0.8rem; color: var(--color-text-secondary); }
        .form-proof__text strong { color: var(--color-text-primary); }
        .form-optional-label { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-text-muted); border-top: 1px solid var(--color-border); padding-top: 1rem; margin-top: -0.25rem; }
        .form-optional-label span { font-weight: 400; text-transform: none; letter-spacing: 0; }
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
        .form-or { display: flex; align-items: center; gap: 1rem; color: var(--color-text-muted); font-size: 0.75rem; }
        .form-or::before,.form-or::after { content: ""; flex: 1; height: 1px; background: var(--color-border); }
        .btn-wa-contact { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 0.85rem 1.25rem; background: #25D366; color: #fff; border-radius: var(--radius-md); font-weight: 600; font-size: 0.9rem; text-decoration: none; transition: background 0.2s, transform 0.15s; }
        .btn-wa-contact:hover { background: #1ebe5c; transform: translateY(-1px); }
        /* Calendly card */
        .calendly-card { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 0.75rem; }
        .calendly-icon { font-size: 2rem; }
        .calendly-card h4 { margin-bottom: 0; font-weight: 700; }
        .calendly-desc { font-size: 0.82rem; color: var(--color-text-secondary); line-height: 1.5; margin: 0; }
        .btn-calendly { display: inline-block; padding: 0.7rem 1.5rem; background: rgba(123,47,255,0.12); border: 1px solid rgba(123,47,255,0.3); color: #9B6FFF; border-radius: var(--radius-md); font-weight: 600; font-size: 0.875rem; text-decoration: none; transition: all 0.2s; }
        .btn-calendly:hover { background: rgba(123,47,255,0.2); color: #B890FF; }
        .calendly-avail { display: flex; align-items: center; gap: 6px; font-size: 0.72rem; color: var(--color-text-secondary); }
        .avail-dot { width: 7px; height: 7px; border-radius: 50%; background: #0AFF9D; flex-shrink: 0; animation: pulse 2s ease-in-out infinite; }
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(1.4)} }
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
        @media(max-width: 1024px) { .contact-grid { grid-template-columns: 1fr; } }
        @media(max-width: 600px) { .form-row { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
