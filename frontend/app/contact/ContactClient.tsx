"use client";
import { useEffect, useRef, useState } from "react";
import { useGSAPWithRef, gsap } from "@/hooks/useGSAP";
import { trackLeadFormSubmit } from "@/lib/analytics";
import TurnstileWidget, { TURNSTILE_ENABLED } from "@/components/common/TurnstileWidget";
import LeadDetailsStep from "@/components/common/LeadDetailsStep";
import { isUsdQuoteRequest, usIndustryAudit, usLeadContext, usLeadTimeZone, US_TIME_ZONES } from "@/lib/us-lead-context";
import { getAttribution } from "@/lib/attribution";
import { hasAuditLeadReceipt } from "@/lib/audit-lead-receipt";
import { LEAD_GOALS, leadServiceFromParam } from "@/lib/cta";
import { leadSubmissionKey } from "@/lib/lead-intake-key";
import { BookCallLink } from "@/lib/booking";

interface FormData {
  name: string;
  email: string;
  website: string;
  goal: string;
  service_interest: string;
}

export default function ContactClient() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState<FormData>({ name: "", email: "", website: "", goal: "", service_interest: "" });
  const [selectedPlan, setSelectedPlan] = useState("");
  const [usTopic, setUsTopic] = useState("");
  const [usdQuote, setUsdQuote] = useState(false);
  const [industryAudit, setIndustryAudit] = useState("");
  const [timeZone, setTimeZone] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [challengeAttempt, setChallengeAttempt] = useState(0);
  const submitLock = useRef(false);
  const attempt = useRef<{ signature: string; key: string } | null>(null);
  const [savedLead, setSavedLead] = useState<{ id: number; token: string } | null>(null);
  const [detailsDone, setDetailsDone] = useState(false);

  useGSAPWithRef(() => {
    gsap.from(".contact-form-col", {
      opacity: 0,
      x: -40,
      duration: 0.6,
      ease: "power3.out",
      scrollTrigger: {
        trigger: sectionRef.current!,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    });
    gsap.from(".contact-info", {
      opacity: 0,
      x: 40,
      duration: 0.6,
      delay: 0.15,
      ease: "power3.out",
      scrollTrigger: {
        trigger: sectionRef.current!,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    });
  }, sectionRef, []);

  // Service CTAs link here as /contact/?service=SEO; pre-select it. Read in an
  // effect, not during render, so the static HTML and first paint match.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const preset = leadServiceFromParam(params.get("service"));
    const plan = params.get("plan");
    if (preset) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm((f) => ({ ...f, service_interest: f.service_interest || preset }));
    }
    if (plan) setSelectedPlan(plan);
    const context = usLeadContext(params.get("topic"));
    setUsTopic(context);
    setUsdQuote(Boolean(context) && isUsdQuoteRequest(params.get("request")));
    setIndustryAudit(usIndustryAudit(params.get("topic"), params.get("request")));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLock.current || status === "success") return;
    if (TURNSTILE_ENABLED && !turnstileToken) {
      setError("Complete the verification above the Send button before submitting.");
      setStatus("error");
      return;
    }
    submitLock.current = true;
    setStatus("sending");
    setError("");
    try {
      const params = new URLSearchParams(window.location.search);
      const marketTopic = params.get("topic");
      const marketContext = usLeadContext(marketTopic);
      const requestedAudit = usIndustryAudit(marketTopic, params.get("request"));
      const marketTimeZone = marketContext ? usLeadTimeZone(timeZone) : "";
      const requestsQuote = marketContext && isUsdQuoteRequest(params.get("request"));
      const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
      const enquiry = { source_type: "contact_form", quote_currency: requestsQuote ? "USD" : undefined, name: form.name, email: form.email, website: form.website || undefined, goal: form.goal, service_interest: form.service_interest || "Not sure yet", message: [`Website: ${form.website}`, `Primary goal: ${form.goal}`, selectedPlan ? `Plan of interest: ${selectedPlan}` : "", marketContext ? `Landing-page interest: ${marketContext}` : "", requestedAudit ? `Audit requested: ${requestedAudit}` : "", marketTimeZone ? `Preferred U.S. time zone: ${marketTimeZone}` : "", requestsQuote ? "Quote requested: USD" : ""].filter(Boolean).join("\n") };
      const res = await fetch(`${BACKEND}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({ ...getAttribution(), ...enquiry, turnstile_token: turnstileToken || undefined, submission_key: leadSubmissionKey(attempt, enquiry) }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const fieldError = body?.errors ? Object.values(body.errors as Record<string, string[]>)[0]?.[0] : null;
        throw new Error(fieldError || body?.message || "Failed to submit");
      }
      const saved = await res.json().catch(() => null);
      if (!hasAuditLeadReceipt(saved)) {
        throw new Error("We couldn’t confirm receipt. Please email hello@techgeekstudio.com so we can check before you resubmit.");
      }
      if ("details_token" in saved && typeof saved.details_token === "string" && saved.details_token) {
        setSavedLead({ id: Number(saved.lead_id), token: saved.details_token });
      }
      setStatus("success");
      // Offer describes the inbound request, not the visitor's actual country.
      trackLeadFormSubmit(
        saved,
        requestsQuote || requestedAudit ? `contact_page:${marketTopic}` : "contact_page",
        form.service_interest,
        undefined,
        requestsQuote ? "quote_request" : requestedAudit ? "audit_request" : undefined,
        requestsQuote ? "us_scoped_quote"
          : requestedAudit && marketTopic === "us-property-management" ? "us_owner_lead_audit"
          : requestedAudit && marketTopic === "us-property-maintenance" ? "us_maintenance_pipeline_audit"
          : undefined,
      );
    } catch (err) {
      setStatus("error");
      setTurnstileToken("");
      setChallengeAttempt(n => n + 1);
      const reason = err instanceof Error && err.message !== "Failed to submit" ? err.message : "";
      setError(reason || "Something went wrong. Please try again, WhatsApp us, or email hello@techgeekstudio.com.");
    } finally {
      submitLock.current = false;
    }
  };

  const auditReceipt = industryAudit ? `We received your ${industryAudit} request.` : undefined;
  const contactInfo = [
    { icon: "📧", label: "Email", value: "hello@techgeekstudio.com", href: "mailto:hello@techgeekstudio.com", onClick: undefined },
    { icon: "📱", label: "Phone / WhatsApp", value: "+91 93542 23369", href: "tel:+919354223369", onClick: undefined },
    { icon: "📍", label: "Location", value: "Delhi, India (Remote-first)", href: "#", onClick: undefined },
    { icon: "🕐", label: "Response Time", value: "Within 1 business day", href: "#", onClick: undefined },
  ];

  return (
    <>
      <section className="section-padding contact-hero" style={{ background: "var(--color-bg-dark)" }}>
        <div className="container">
          <div>
            <span className="section-label">Get in Touch</span>
            <h1>Let&apos;s Grow Your <span className="gradient-text-mint">Business</span></h1>
            <p className="contact-lead">
              Request a strategy call or write to us by email. For U.S. projects, we coordinate in your time zone and can scope your quote in USD. Our team works remotely from Delhi, India.
            </p>
            {/* The form is always available; a scheduler appears only when configured. */}
            <div style={{ display:"flex", gap:"12px", flexWrap:"wrap", marginTop:"24px" }}>
              <a href="#strategy-call" className="btn btn-primary">{industryAudit ? "Go to audit request" : "Request a call"}</a>
              <BookCallLink className="btn btn-outline">Check calendar availability</BookCallLink>
              <a
                href="https://wa.me/919354223369?text=Hi%20Amit%2C%20I%20want%20to%20book%20a%20free%20strategy%20call%20for%20my%20business."
                target="_blank" rel="noopener noreferrer"
                style={{ display:"inline-flex", alignItems:"center", gap:"8px", background:"#14663E", color:"#fff", padding:"12px 20px", borderRadius:"8px", textDecoration:"none", fontWeight:600, fontSize:"0.95rem" }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                Message us on WhatsApp
              </a>
              <a
                href="tel:+919354223369"
                style={{ display:"inline-flex", alignItems:"center", gap:"8px", border:"1.5px solid #2563EB", color:"#2563EB", padding:"12px 20px", borderRadius:"8px", textDecoration:"none", fontWeight:600, fontSize:"0.95rem" }}
              >
                📞 +91 93542 23369
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="strategy-call" className="section-padding" ref={sectionRef} style={{ background: "var(--color-bg)" }}>
        <div className="container">
          <div className="contact-grid">
            {/* Form */}
            <div className="contact-form-col">
              {status === "success" && savedLead && !detailsDone ? (
                <div className="contact-form tgs-form-card">
                  <LeadDetailsStep leadId={savedLead.id} token={savedLead.token} idPrefix="contact-details" receiptLabel={auditReceipt} onDone={() => setDetailsDone(true)} />
                </div>
              ) : status === "success" ? (
                <div className="contact-success" role="status">
                  <div className="success-icon">✅</div>
                  <h3>{auditReceipt || "Got it! We’ll reply within 1 business day."}</h3>
                  <p>{industryAudit ? "Our team aims to reply by email within one business day to confirm scope and next steps." : "We’ll email you about the next step and confirm a time with you."}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="contact-form tgs-form tgs-form-card" aria-labelledby="contact-form-title">
                  <div className="tgs-form-heading">
                    <span className="tgs-form-kicker">{industryAudit ? "U.S. industry audit" : "Free consultation"}</span>
                    <h2 id="contact-form-title">{industryAudit ? `Request the ${industryAudit}` : usdQuote ? "Request a USD Quote" : "Request Your Strategy Call"}</h2>
                    <p>{industryAudit ? "Tell us what you want to improve. Our team will review your request and follow up by email to confirm what we can audit." : "Tell us what you want to improve. We’ll review your inquiry before getting in touch."}</p>
                  </div>
                  {selectedPlan && <p className="form-note" style={{ textAlign: "left", color: "#2563EB" }}>Planning for the <strong>{selectedPlan}</strong> plan. We&apos;ll confirm fit on the call.</p>}
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="contact-name">Your Name *</label>
                      <input id="contact-name" autoComplete="name" name="name" value={form.name} onChange={handleChange} required placeholder="Your name" />
                    </div>
                    <div className="form-group">
                      <label htmlFor="contact-email">Email Address *</label>
                      <input id="contact-email" autoComplete="email" name="email" type="email" value={form.email} onChange={handleChange} required placeholder="you@company.com" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-website">Website URL <span className="tgs-form-optional">(optional)</span></label>
                    <input id="contact-website" type="url" autoComplete="url" name="website" value={form.website} onChange={handleChange} placeholder="https://yourwebsite.com" />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-goal">What should improve first? *</label>
                    <select id="contact-goal" name="goal" value={form.goal} onChange={handleChange} required>
                      <option value="">Choose one goal</option>
                      {LEAD_GOALS.map((goal) => <option key={goal}>{goal}</option>)}
                    </select>
                  </div>
                  {usTopic && <div className="form-group">
                    <label htmlFor="contact-time-zone">Preferred U.S. time zone <span className="tgs-form-optional">(optional)</span></label>
                    <select id="contact-time-zone" value={timeZone} onChange={(e) => setTimeZone(e.target.value)}>
                      <option value="">Select a time zone</option>
                      {US_TIME_ZONES.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                    </select>
                  </div>}
                  <TurnstileWidget key={challengeAttempt} onToken={setTurnstileToken} />
                  {TURNSTILE_ENABLED && !turnstileToken && <p role="status">Complete the verification to send your enquiry.</p>}
                  {error && <div className="form-error" role="alert">{error}</div>}
                  <button type="submit" className="btn btn-primary" disabled={status === "sending" || (TURNSTILE_ENABLED && !turnstileToken)} style={{ width: "100%" }}>
                    {status === "sending" ? "Sending..." : industryAudit ? "Send My Audit Request →" : usdQuote ? "Request My USD Quote →" : "Request My Strategy Call →"}
                  </button>
                  <BookCallLink className="btn btn-ghost">Check calendar availability</BookCallLink>
                  <p className="form-note">🔒 Your information is secure. We never share or sell your data.</p>
                </form>
              )}
            </div>

            {/* Info sidebar */}
            <div className="contact-info">
              <div className="info-card card">
                <h3>What Happens Next?</h3>
                <div className="steps">
                  {(industryAudit
                    ? ["We review your audit request", "We follow up by email to confirm the audit scope", "We agree on next steps and timing"]
                    : ["We review your submission within 1 business day", "A senior strategist contacts you to schedule a call", "We review your lead pipeline and agree on next steps", "You get a custom 90-day growth roadmap"]).map((step, i) => (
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
                      <span>Response target — within 1 business day</span>
                    </div>
                  </a>
                  <BookCallLink className="quick-link quick-link--calendly">
                    <span aria-hidden="true">📅</span>
                    <div><strong>Check calendar availability</strong><span>Choose your local time zone in the scheduler</span></div>
                  </BookCallLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        #strategy-call { scroll-margin-top: 7rem; }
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
        .step-num { width: 28px; height: 28px; min-width: 28px; border-radius: 50%; background: rgba(37,99,235,0.15); color: #2563EB; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 700; }
        .step-text { font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.5; padding-top: 0.3rem; }
        .contact-detail { display: flex; gap: 1rem; align-items: flex-start; padding: 0.75rem 0; border-bottom: 1px solid var(--color-border); text-decoration: none; }
        .contact-detail:last-child { border-bottom: none; }
        .detail-icon { font-size: 1.2rem; flex-shrink: 0; }
        .detail-label { font-size: 0.7rem; color: var(--color-text-muted); }
        .detail-value { font-size: 0.875rem; color: var(--color-text-primary); margin-top: 0.1rem; }
        .trust-big { font-family: var(--font-display); font-size: 3rem; font-weight: 800; color: #2563EB; line-height: 1; }
        .trust-text { font-size: 0.875rem; color: var(--color-text-secondary); margin-top: 0.5rem; }
        .quick-connect-links { display: flex; flex-direction: column; gap: 0.75rem; }
        .quick-link { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 12px; text-decoration: none; border: 1px solid; transition: background 0.2s; }
        .quick-link span:first-child { font-size: 1.4rem; flex-shrink: 0; }
        .quick-link strong { display: block; font-size: 0.875rem; color: var(--color-text-primary); margin-bottom: 2px; }
        .quick-link > div span { font-size: 0.75rem; color: var(--color-text-secondary); }
        .quick-link--whatsapp { border-color: rgba(37,211,102,0.25); background: rgba(37,211,102,0.05); }
        .quick-link--whatsapp:hover { background: rgba(37,211,102,0.1); }
        .quick-link--calendly { border-color: rgba(37,99,235,0.2); background: rgba(37,99,235,0.04); }
        .quick-link--calendly:hover { background: rgba(37,99,235,0.08); }
        @media(max-width: 1024px) { .contact-grid { grid-template-columns: 1fr; } }
        @media(max-width: 600px) { .form-row { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
