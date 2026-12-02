"use client";
import React, { useEffect, useRef, useState } from "react";
import { useGSAPWithRef, gsap } from "@/hooks/useGSAP";
import { useExperiment } from "@/components/common/Experiment";
import { trackExperimentClick, trackLeadFormSubmit } from "@/lib/analytics";
import TurnstileWidget from "@/components/common/TurnstileWidget";
import LeadDetailsStep from "@/components/common/LeadDetailsStep";
import { usePathname } from "next/navigation";
import { getAttribution } from "@/lib/attribution";
import { LEAD_SERVICES, SERVICE_CTAS, serviceSlugFromPath } from "@/lib/cta";
import { BookCallLink } from "@/lib/booking";

const SERVICES = LEAD_SERVICES;

export default function CtaBanner({ serviceSlug }: { serviceSlug?: string | null } = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef  = useRef<HTMLCanvasElement>(null);

  useGSAPWithRef(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".cta-copy", {
        opacity: 0, y: 16, duration: 0.7,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current!,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      });
      gsap.from(".cta-form-wrap", {
        opacity: 0, y: 16, duration: 0.7,
        delay: 0.15, ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current!,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      });
    },
    sectionRef,
    []
  );

  // On a service page the banner asks for that service's next step instead of
  // a generic audit, and pre-selects the service.
  const pathname = usePathname();
  const serviceCta = SERVICE_CTAS[serviceSlug ?? serviceSlugFromPath(pathname) ?? ""];

  const [form, setForm] = useState({ name: "", email: "", phone: "", service: serviceCta?.service ?? "" });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [savedLead, setSavedLead] = useState<{ id: number; token: string } | null>(null);
  const [detailsDone, setDetailsDone] = useState(false);

  // A/B test: CTA-banner submit button copy (results in GA4; conversion = lead submit).
  const ctaBtn     = useExperiment("cta_banner_cta", ["control", "v1"]);
  const ctaBtnText = serviceCta
    ? `${serviceCta.label} →`
    : ctaBtn === "v1" ? "Book My Free Strategy Call →" : "Get My Growth Audit →";
  const [error, setError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let t = 0;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);
      const orbs = [
        { x: 0.15 + 0.1 * Math.sin(t * 0.5), y: 0.4 + 0.2 * Math.cos(t * 0.3), r: 0.4, color: "rgba(37,99,235,0.10)" },
        { x: 0.75 + 0.1 * Math.cos(t * 0.4), y: 0.5 + 0.15 * Math.sin(t * 0.6), r: 0.35, color: "rgba(67,56,202,0.13)" },
        { x: 0.5 + 0.15 * Math.sin(t * 0.7), y: 0.15 + 0.1 * Math.cos(t * 0.5), r: 0.22, color: "rgba(124,58,237,0.08)" },
      ];
      orbs.forEach((orb) => {
        const grd = ctx.createRadialGradient(
          orb.x * width, orb.y * height, 0,
          orb.x * width, orb.y * height, orb.r * Math.max(width, height)
        );
        grd.addColorStop(0, orb.color);
        grd.addColorStop(1, "transparent");
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, width, height);
      });
      t += 0.008;
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { window.removeEventListener("resize", resize); cancelAnimationFrame(animId); };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.service) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    setStatus("submitting");
    try {
      const backend = process.env.NEXT_PUBLIC_BACKEND_URL || "https://techgeekstudio.com";
      // /api/leads, not /api/contact. No /api/contact route has ever existed,
      // so this form - on the homepage, pricing, every service and city page
      // and every blog post - answered every submission with HTTP 405 and
      // "Something went wrong". Found 2026-09-14 with 0 real leads on record.
      const res = await fetch(`${backend}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          service_interest: form.service,
          message: serviceCta
            ? `${serviceCta.formHeading} request (site-wide CTA form)`
            : "Free strategy session request (site-wide CTA form)",
          source_type: "landing_page",
          turnstile_token: turnstileToken,
          ...getAttribution(),
        }),
      });
      if (res.ok) {
        const saved = await res.json().catch(() => null);
        if (saved?.lead_id && saved?.details_token) {
          setSavedLead({ id: saved.lead_id, token: saved.details_token });
        }
        setStatus("success");
        setForm({ name: "", email: "", phone: "", service: serviceCta?.service ?? "" });
        trackExperimentClick("cta_banner_cta", ctaBtn, "lead_submit");
        trackLeadFormSubmit("cta_banner", form.service, undefined, serviceCta?.intent === "book_call" ? undefined : serviceCta?.intent);
      } else {
        // Show the server's reason (a mistyped email, a failed CAPTCHA)
        // instead of a generic failure the visitor cannot act on.
        const body = await res.json().catch(() => null);
        const firstFieldError = body?.errors ? Object.values(body.errors as Record<string, string[]>)[0]?.[0] : null;
        setError(firstFieldError || body?.message || "");
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className="cta-banner" ref={sectionRef}>
      <canvas ref={canvasRef} className="cta-canvas" aria-hidden="true" />
      <div className="cta-noise" aria-hidden="true" />

      <div className="container cta-inner">
        {/* LEFT — Copy */}
        <div className="cta-copy">
          <div className="cta-badge">
            <span>🚀</span>
            <span>Free Strategy Session — No Obligation</span>
          </div>

          <h2 className="cta-headline">
            Ready to <span className="gradient-text-mint">Find</span><br />
            Your Growth Leaks?
          </h2>

          <p className="cta-subtext">
            Share your website and goals. We&apos;ll map the highest-impact SEO, ads, conversion, and follow-up opportunities into a practical growth roadmap.
          </p>

          <ul className="cta-trust-list">
            {[
              "No long-term contracts",
              "Onboarding schedule agreed with you",
              "Clear roadmap before any proposal",
              "Dedicated account manager",
            ].map((item) => (
              <li key={item} className="cta-trust-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="cta-stats-row">
            {[
              { value: "SEO", label: "Demand Discovery" },
              { value: "Ads", label: "Waste Reduction" },
              { value: "CRO", label: "Lead Flow Fixes" },
            ].map((s) => (
              <div key={s.label} className="cta-stat">
                <span className="cta-stat__value">{s.value}</span>
                <span className="cta-stat__label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT — Inline Form */}
        <div className="cta-form-wrap">
          {status === "success" && savedLead && !detailsDone ? (
            <LeadDetailsStep
              leadId={savedLead.id}
              token={savedLead.token}
              idPrefix="cta-details"
              variant="compact"
              onDone={() => setDetailsDone(true)}
            />
          ) : status === "success" ? (
            <div className="cta-success">
              <div className="cta-success__icon">🎉</div>
              <h3>You&apos;re on the list!</h3>
              <p>Our team will reach out within one business day to discuss your goals and next steps.</p>
            </div>
          ) : (
            <form className="cta-form" onSubmit={handleSubmit} noValidate>
              <div className="cta-form__header">
                <h3>{serviceCta?.formHeading ?? "Get Your Free Audit"}</h3>
                <p>Takes 30 seconds. No spam, ever.</p>
              </div>

              <div className="cta-form__fields">
                {/* Name */}
                <div className="cf-field">
                  <span className="cf-field__icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                    </svg>
                  </span>
                  <input
                    className="cf-input"
                    type="text"
                    placeholder="Your Name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    autoComplete="name"
                  />
                </div>

                {/* Email */}
                <div className="cf-field">
                  <span className="cf-field__icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22 4 12 13 2 4"/>
                    </svg>
                  </span>
                  <input
                    className="cf-input"
                    type="email"
                    placeholder="Work Email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    autoComplete="email"
                  />
                </div>

                {/* Phone */}
                <div className="cf-field">
                  <span className="cf-field__icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.8a16 16 0 0 0 6.29 6.29l.88-.88a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                    </svg>
                  </span>
                  <input
                    className="cf-input"
                    type="tel"
                    placeholder="Phone Number"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    autoComplete="tel"
                  />
                </div>

                {/* Service */}
                <div className="cf-field">
                  <span className="cf-field__icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
                    </svg>
                  </span>
                  <select
                    className="cf-input cf-select"
                    aria-label="Select a service"
                    value={form.service}
                    onChange={(e) => setForm({ ...form, service: e.target.value })}
                  >
                    <option value="">Select a Service</option>
                    {SERVICES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <TurnstileWidget onToken={setTurnstileToken} />

              {error && <p className="cf-error">{error}</p>}
              {status === "error" && !error && (
                <p className="cf-error">Something went wrong. Please try again, or email hello@techgeekstudio.com.</p>
              )}

              <button
                type="submit"
                className="cf-submit btn btn-primary"
                disabled={status === "submitting"}
              >
                {status === "submitting" ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ animation: "cf-spin 0.8s linear infinite" }}>
                      <path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" opacity="0.25"/><path d="M3 12a9 9 0 0 1 9-9"/>
                    </svg>
                    Submitting...
                  </span>
                ) : (
                  <>{ctaBtnText}</>
                )}
              </button>

              <p className="cf-disclaimer">
                🔒 100% confidential. No spam. Unsubscribe any time.
              </p>
              <BookCallLink className="cf-book">Prefer to talk? Book a 20-minute call →</BookCallLink>
            </form>
          )}
        </div>
      </div>

      <style>{`
        .cf-book { display: block; margin-top: 0.75rem; text-align: center; font-size: 0.85rem; font-weight: 600; color: var(--color-primary); }
        .cta-banner {
          position: relative;
          padding: clamp(64px, 9vw, 112px) 0;
          background: linear-gradient(135deg, #F8F9FA 0%, #EEF2FF 50%, #F8F9FA 100%);
          overflow: hidden;
        }
        .cta-canvas {
          position: absolute; inset: 0; width: 100%; height: 100%;
          pointer-events: none;
        }
        .cta-noise {
          position: absolute; inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E");
          pointer-events: none; opacity: 0.4;
        }
        .cta-inner {
          position: relative; z-index: 1;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 5rem;
          align-items: center;
        }

        /* LEFT — Copy */
        .cta-copy { display: flex; flex-direction: column; gap: 1.75rem; }
        .cta-badge {
          display: inline-flex; align-items: center; gap: 0.5rem;
          padding: 0.4rem 1.25rem;
          background: rgba(37,99,235,0.08); border: 1px solid rgba(37,99,235,0.25);
          border-radius: 100px; font-size: 0.8rem; color: #2563EB; font-weight: 500;
          width: fit-content; max-width: 100%; overflow-wrap: anywhere;
        }
        .cta-headline {
          font-size: clamp(2rem, 3.5vw, 3.2rem);
          font-weight: 800; line-height: 1.15;
          color: var(--color-text-primary);
          font-family: var(--font-display);
        }
        .cta-subtext {
          font-size: 1rem; color: var(--color-text-secondary);
          line-height: 1.75; max-width: 480px;
        }
        .cta-trust-list { list-style: none; display: flex; flex-direction: column; gap: 0.65rem; }
        .cta-trust-item {
          display: flex; align-items: center; gap: 0.5rem;
          font-size: 0.875rem; color: var(--color-text-secondary);
        }
        .cta-stats-row {
          display: flex; gap: 2rem; flex-wrap: wrap;
          padding-top: 1.5rem; border-top: 1px solid var(--color-border);
        }
        .cta-stat { display: flex; flex-direction: column; gap: 2px; }
        .cta-stat__value {
          font-size: 1.5rem; font-weight: 800;
          color: var(--color-primary); line-height: 1;
          font-family: var(--font-display); letter-spacing: -0.03em;
        }
        .cta-stat__label { font-size: 0.72rem; color: var(--color-text-secondary); font-weight: 500; }

        /* RIGHT — Form */
        .cta-form-wrap {
          background: rgba(15,23,42,0.03);
          border: 1px solid rgba(15, 23, 42, 0.1);
          border-radius: 24px;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          overflow: hidden;
          box-shadow: 0 10px 24px rgba(15,23,42,0.07), 0 32px 72px rgba(15,23,42,0.14), inset 0 1px 0 rgba(255,255,255,0.6);
        }
        .cta-form {
          display: flex; flex-direction: column; gap: 1.25rem;
          padding: 2.25rem;
        }
        .cta-form__header { display: flex; flex-direction: column; gap: 0.35rem; }
        .cta-form__header h3 {
          font-size: 1.35rem; font-weight: 800;
          color: var(--color-text-primary);
          font-family: var(--font-display);
        }
        .cta-form__header p { font-size: 0.82rem; color: var(--color-text-muted); }
        .cta-form__fields { display: flex; flex-direction: column; gap: 0.875rem; }

        .cf-field {
          position: relative;
          display: flex; align-items: center;
          background: rgba(15, 23, 42, 0.05);
          border: 1px solid rgba(15, 23, 42, 0.1);
          border-radius: 12px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .cf-field:focus-within {
          border-color: rgba(37,99,235,0.4);
          box-shadow: 0 0 0 3px rgba(37,99,235,0.08);
        }
        .cf-field__icon {
          display: flex; align-items: center; justify-content: center;
          width: 44px; flex-shrink: 0;
          color: rgba(15, 23, 42, 0.3);
        }
        .cf-input {
          flex: 1; background: transparent; border: none; outline: none;
          padding: 0.875rem 1rem 0.875rem 0;
          color: var(--color-text-primary);
          font-size: 0.9rem; font-family: var(--font-body);
        }
        .cf-input::placeholder { color: rgba(15, 23, 42, 0.3); }
        .cf-select {
          appearance: none; -webkit-appearance: none;
          cursor: pointer;
        }
        .cf-select option { background: #FFFFFF; color: #0F172A; }
        .cf-error { font-size: 0.8rem; color: #7C3AED; padding: 0; margin: -0.5rem 0 0; }
        .cf-submit {
          width: 100%; justify-content: center;
          padding: 0.95rem 1.5rem;
          font-size: 1rem; font-weight: 700;
          margin-top: 0.25rem;
        }
        .cf-disclaimer {
          text-align: center; font-size: 0.72rem;
          color: var(--color-text-muted); margin: -0.5rem 0 0;
        }
        @keyframes cf-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* Success state */
        .cta-success {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; gap: 1rem; text-align: center;
          padding: 3.5rem 2.25rem;
        }
        .cta-success__icon { font-size: 3rem; }
        .cta-success h3 {
          font-size: 1.5rem; font-weight: 800;
          color: var(--color-primary);
          font-family: var(--font-display);
        }
        .cta-success p { font-size: 0.9rem; color: var(--color-text-secondary); max-width: 280px; line-height: 1.65; }

        @media(max-width: 900px) {
          .cta-inner { grid-template-columns: minmax(0, 1fr); gap: 2.5rem; }
          .cta-headline { font-size: clamp(1.8rem, 5vw, 2.6rem); }
        }
        @media(max-width: 600px) {
          .cta-banner { padding: 4rem 0; }
          .cta-form { padding: 1.5rem; }
          .cta-stats-row { gap: 1.25rem; }
          .cta-copy { gap: 1.25rem; }
        }
        @media(max-width: 480px) {
          .cta-banner { padding: 3rem 0; }
          .cta-headline { font-size: clamp(1.6rem, 7vw, 2.2rem); }
          .cta-badge { font-size: 0.72rem; padding: 0.35rem 0.875rem; }
          .cta-subtext { font-size: 0.9rem; }
          .cta-stats-row { gap: 1rem; padding-top: 1.25rem; }
          .cta-stat__value { font-size: 1.25rem; }
        }
      `}</style>
    </section>
  );
}
