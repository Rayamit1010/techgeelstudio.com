"use client";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useGSAPWithRef, gsap } from "@/hooks/useGSAP";
import { getAttribution } from "@/lib/attribution";
import { trackLeadFormSubmit } from "@/lib/analytics";
import { LEAD_SERVICES } from "@/lib/cta";

const STORAGE_KEY = "tgs_exit_popup_dismissed";
const COOLDOWN_DAYS = 7;
/**
 * When the popup may open by itself.
 *
 * It used to open 5 seconds after landing, on every page, for every new
 * visitor, covering the page before anyone had read a word - and on mobile a
 * full-screen interstitial is what Google's intrusive-interstitial guidance
 * penalises. Now: desktop only, on genuine exit intent (pointer leaves toward
 * the tab bar) after MIN_DWELL_MS, or after reading SCROLL_TRIGGER of the page.
 * Mobile never auto-opens; buttons can still open it via "open-audit-popup".
 */
const MIN_DWELL_MS = 15000;
const SCROLL_TRIGGER = 0.6;
/** Pages that already are a form: never interrupt them. */
const NO_AUTO_OPEN = ["/contact", "/free-audit", "/free-website-audit", "/free-seo-checklist", "/free-ppc-budget-template", "/free-google-ads-audit", "/free-local-seo-audit", "/checkout", "/portal"];

const SERVICES = LEAD_SERVICES;

const HIDDEN_ON = ["/dashboard", "/portal", "/embed", "/login", "/forgot-password", "/reset-password"];

export default function ExitIntentPopup() {
  const pathname = usePathname();
  const isDashboard = HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(p + "/"));
  const [show, setShow] = useState(false);
  const [step, setStep] = useState<"form" | "success">("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const overlayRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useGSAPWithRef(
    () => {
      if (!show) return;
      gsap.from(overlayRef.current, { opacity: 0, duration: 0.3 });
      gsap.from(modalRef.current, { opacity: 0, scale: 0.92, y: 32, duration: 0.35, ease: "power2.out" });
    },
    overlayRef,
    [show]
  );

  useEffect(() => {
    const handleOpenEvent = () => {
      setStep("form");
      setName("");
      setEmail("");
      setPhone("");
      setService("");
      setError("");
      setShow(true);
    };
    window.addEventListener("open-audit-popup", handleOpenEvent);

    const recentlyDismissed = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return !!stored && (Date.now() - parseInt(stored, 10)) / (1000 * 60 * 60 * 24) < COOLDOWN_DAYS;
      } catch {
        return false;
      }
    };
    const path = window.location.pathname;
    const canAutoOpen = window.matchMedia("(hover: hover) and (pointer: fine)").matches
      && !NO_AUTO_OPEN.some((p) => path === p || path.startsWith(p + "/"))
      && !recentlyDismissed();

    const landedAt = Date.now();
    let opened = false;
    const open = () => {
      if (opened || !canAutoOpen || recentlyDismissed()) return;
      opened = true;
      setStep("form");
      setShow(true);
    };
    const onLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !e.relatedTarget && Date.now() - landedAt >= MIN_DWELL_MS) open();
    };
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total > 0 && window.scrollY / total >= SCROLL_TRIGGER) open();
    };
    if (canAutoOpen) {
      document.addEventListener("mouseout", onLeave);
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    return () => {
      document.removeEventListener("mouseout", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("open-audit-popup", handleOpenEvent);
    };
  }, []);

  const dismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, Date.now().toString());
    } catch {}
    setShow(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !service) {
      setError("Please fill in all fields.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const apiBase = (process.env.NEXT_PUBLIC_BACKEND_URL || "https://techgeekstudio.com") + "/api";
      const res = await fetch(`${apiBase}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          // The API validates `source_type`/`service_interest`; `source`/`service`
          // are not in its rules, so Laravel dropped them — the selected service
          // was never stored and every popup lead was filed as "contact_form".
          source_type: "exit_intent_popup",
          service_interest: service,
          message: `Exit intent popup — interested in: ${service}`,
          ...getAttribution(),
        }),
      });
      if (!res.ok) throw new Error(`lead submit failed: ${res.status}`);
    } catch {
      // Previously `catch {}` then an unconditional success screen: a dropped
      // request or a 422 showed the visitor "success", lost the lead, AND set
      // the 7-day cooldown so they were never asked again.
      setError("Something went wrong. Please try again, or email hello@techgeekstudio.com.");
      setLoading(false);
      return;
    }
    // This form never reported a conversion, so its leads were invisible in GA4.
    trackLeadFormSubmit("exit_intent_popup", service, undefined, "audit_request");
    setStep("success");
    setLoading(false);
    // Only suppress the popup once the lead is actually recorded.
    try {
      localStorage.setItem(STORAGE_KEY, Date.now().toString());
    } catch {}
  };

  if (isDashboard || !show) return null;

  return (
    <>
      <div
        ref={overlayRef}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0, 0, 0, 0.72)",
          backdropFilter: "blur(5px)",
          WebkitBackdropFilter: "blur(5px)",
          zIndex: 9998,
        }}
        onClick={dismiss}
      />

      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 9999,
          padding: "16px",
          pointerEvents: "none",
        }}
      >
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-label="Get Free Strategy Consultation"
          style={{
            pointerEvents: "auto",
            width: "min(500px, 100%)",
            maxHeight: "calc(100dvh - 32px)",
            overflow: "hidden",
            overflowY: "auto",
            background: "#FFFFFF",
            border: "1px solid rgba(37, 99, 235, 0.22)",
            borderRadius: "20px",
            padding: "clamp(1.25rem, 5vw, 2.25rem) clamp(1rem, 5vw, 2rem)",
            boxShadow: "0 32px 64px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(37, 99, 235, 0.06)",
            scrollbarWidth: "thin",
            scrollbarColor: "rgba(37,99,235,0.2) transparent",
            position: "relative",
          }}
        >
          <button
            onClick={dismiss}
            aria-label="Close"
            style={{
              position: "absolute",
              top: "1rem",
              right: "1rem",
              width: "44px",
              height: "44px",
              borderRadius: "8px",
              background: "rgba(15, 23, 42, 0.06)",
              border: "none",
              color: "#888",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "background 0.2s, color 0.2s",
              zIndex: 1,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(15, 23, 42, 0.13)";
              e.currentTarget.style.color = "#0F172A";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(15, 23, 42, 0.06)";
              e.currentTarget.style.color = "#888";
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          {step === "form" ? (
            <>
              <div
                style={{
                  position: "absolute",
                  top: "-80px",
                  left: "-80px",
                  width: "260px",
                  height: "260px",
                  pointerEvents: "none",
                  background: "radial-gradient(circle, rgba(37,99,235,0.13) 0%, transparent 65%)",
                }}
              />

              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  background: "rgba(37,99,235,0.09)",
                  border: "1px solid rgba(37,99,235,0.25)",
                  color: "#2563EB",
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  padding: "0.28rem 0.75rem",
                  borderRadius: "100px",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  marginBottom: "0.9rem",
                }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="#2563EB">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
                Free Consultation — No Commitment
              </div>

              <h2
                style={{
                  fontSize: "1.65rem",
                  fontWeight: 800,
                  lineHeight: 1.2,
                  color: "#0F172A",
                  margin: "0 0 0.65rem",
                }}
              >
                Let&apos;s Grow Your<br />
                <span
                  style={{
                    background: "linear-gradient(135deg, #2563EB 0%, #4338CA 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  Business Together
                </span>
              </h2>

              <p style={{ fontSize: "0.875rem", lineHeight: 1.6, color: "rgba(15, 23, 42, 0.6)", margin: "0 0 1.1rem" }}>
                Tell us what you need — our experts will reach out within <strong>one business day</strong> with
                a personalised strategy, completely free.
              </p>

              <ul style={{ listStyle: "none", padding: 0, margin: "0 0 1.35rem", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                {[
                  "Dedicated expert matched to your service",
                  "Custom strategy tailored to your business goals",
                  "Response within one business day — no spam, ever",
                ].map((item) => (
                  <li key={item} style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem", fontSize: "0.815rem", color: "rgba(15, 23, 42, 0.72)", lineHeight: 1.45 }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, marginTop: "1px" }}>
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>

              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }} noValidate>
                <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                  <svg
                    className="ep-field-icon"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    style={{ position: "absolute", left: "0.85rem", color: "rgba(15, 23, 42, 0.35)", pointerEvents: "none", flexShrink: 0 }}
                  >
                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Name *"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={loading}
                    autoComplete="name"
                    style={{
                      width: "100%",
                      padding: "0.78rem 1rem 0.78rem 2.5rem",
                      boxSizing: "border-box",
                      background: "rgba(15, 23, 42, 0.05)",
                      border: "1px solid rgba(15, 23, 42, 0.11)",
                      borderRadius: "10px",
                      color: "#0F172A",
                      fontSize: "0.875rem",
                      outline: "none",
                      transition: "border-color 0.2s",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "rgba(37,99,235,0.45)")}
                    onBlur={(e) => (e.target.style.borderColor = "rgba(15, 23, 42, 0.11)")}
                  />
                </div>

                <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    style={{ position: "absolute", left: "0.85rem", color: "rgba(15, 23, 42, 0.35)", pointerEvents: "none", flexShrink: 0 }}
                  >
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="M2 7l10 7 10-7" />
                  </svg>
                  <input
                    type="email"
                    placeholder="Email *"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    autoComplete="email"
                    style={{
                      width: "100%",
                      padding: "0.78rem 1rem 0.78rem 2.5rem",
                      boxSizing: "border-box",
                      background: "rgba(15, 23, 42, 0.05)",
                      border: "1px solid rgba(15, 23, 42, 0.11)",
                      borderRadius: "10px",
                      color: "#0F172A",
                      fontSize: "0.875rem",
                      outline: "none",
                      transition: "border-color 0.2s",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "rgba(37,99,235,0.45)")}
                    onBlur={(e) => (e.target.style.borderColor = "rgba(15, 23, 42, 0.11)")}
                  />
                </div>

                <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    style={{ position: "absolute", left: "0.85rem", color: "rgba(15, 23, 42, 0.35)", pointerEvents: "none", flexShrink: 0 }}
                  >
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.05 1.18 2 2 0 012 .02h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
                  </svg>
                  <input
                    type="tel"
                    placeholder="Phone *"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={loading}
                    autoComplete="tel"
                    style={{
                      width: "100%",
                      padding: "0.78rem 1rem 0.78rem 2.5rem",
                      boxSizing: "border-box",
                      background: "rgba(15, 23, 42, 0.05)",
                      border: "1px solid rgba(15, 23, 42, 0.11)",
                      borderRadius: "10px",
                      color: "#0F172A",
                      fontSize: "0.875rem",
                      outline: "none",
                      transition: "border-color 0.2s",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "rgba(37,99,235,0.45)")}
                    onBlur={(e) => (e.target.style.borderColor = "rgba(15, 23, 42, 0.11)")}
                  />
                </div>

                <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    style={{ position: "absolute", left: "0.85rem", color: "rgba(15, 23, 42, 0.35)", pointerEvents: "none", flexShrink: 0 }}
                  >
                    <rect x="2" y="3" width="20" height="18" rx="2" />
                    <path d="M8 10h8M8 14h5" />
                  </svg>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    disabled={loading}
                    style={{
                      width: "100%",
                      padding: "0.78rem 1rem 0.78rem 2.5rem",
                      boxSizing: "border-box",
                      background: "rgba(15, 23, 42, 0.05)",
                      border: "1px solid rgba(15, 23, 42, 0.11)",
                      borderRadius: "10px",
                      color: "#0F172A",
                      fontSize: "0.875rem",
                      outline: "none",
                      transition: "border-color 0.2s",
                      appearance: "none",
                      WebkitAppearance: "none",
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(15, 23, 42, 0.4)' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 0.9rem center",
                      paddingRight: "2.2rem",
                    }}
                    onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(37,99,235,0.45)")}
                    onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(15, 23, 42, 0.11)")}
                  >
                    <option value="">Select Service *</option>
                    {SERVICES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                {error && (
                  <div style={{ fontSize: "0.78rem", color: "#7C3AED", background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)", padding: "0.45rem 0.75rem", borderRadius: "8px" }} role="alert">
                    {error}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "0.9rem 1.5rem",
                    background: "linear-gradient(135deg, #2563EB 0%, #0AE88A 100%)",
                    color: "#000",
                    fontWeight: 800,
                    fontSize: "0.92rem",
                    border: "none",
                    borderRadius: "12px",
                    cursor: loading ? "not-allowed" : "pointer",
                    transition: "opacity 0.2s, transform 0.15s",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.3rem",
                    opacity: loading ? 0.58 : 1,
                  }}
                >
                  {loading ? (
                    <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        style={{ animation: "spin 0.75s linear infinite" }}
                      >
                        <path d="M12 3a9 9 0 019 9" strokeLinecap="round" />
                      </svg>
                      Sending…
                    </span>
                  ) : (
                    <>Get Free Consultation →</>
                  )}
                </button>
              </form>

              <p style={{ textAlign: "center", fontSize: "0.7rem", color: "rgba(15, 23, 42, 0.3)", margin: "0.6rem 0 0" }}>
                🔒 No spam. We respond within one business day.
              </p>
            </>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "0.9rem", padding: "0.75rem 0" }}>
              <div style={{ width: "76px", height: "76px", borderRadius: "50%", background: "rgba(37,99,235,0.1)", border: "1px solid rgba(37,99,235,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }} aria-hidden="true">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" fill="#2563EB" fillOpacity="0.18" />
                  <path d="M9 12l2 2 4-4" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h3 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#0F172A", margin: 0 }}>Request Received! 🎉</h3>
              <p style={{ fontSize: "0.875rem", color: "rgba(15, 23, 42, 0.62)", lineHeight: 1.6, margin: 0 }}>
                Our expert will reach out to you within <strong>one business day</strong> with
                a personalised strategy for your business. Check your inbox!
              </p>
              <button
                onClick={dismiss}
                style={{
                  padding: "0.9rem 1.5rem",
                  background: "linear-gradient(135deg, #2563EB 0%, #0AE88A 100%)",
                  color: "#000",
                  fontWeight: 800,
                  fontSize: "0.92rem",
                  border: "none",
                  borderRadius: "12px",
                  cursor: "pointer",
                  marginTop: "0.5rem",
                }}
              >
                Got it, thanks!
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        div::-webkit-scrollbar { width: 4px; }
        div::-webkit-scrollbar-track { background: transparent; }
        div::-webkit-scrollbar-thumb { background: rgba(37,99,235,0.25); border-radius: 4px; }
      `}</style>
    </>
  );
}
