"use client";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

const STORAGE_KEY = "tgs_exit_popup_dismissed";
const COOLDOWN_DAYS = 7;
const AUTO_SHOW_DELAY = 5000; // 5 seconds

const SERVICES = [
  "SEO & Search Marketing",
  "PPC & Google Ads",
  "Social Media Marketing",
  "Web Design & Development",
  "Content Marketing",
  "Graphic Design",
  "Shopify Development",
  "App Development",
  "CRM Solutions",
  "CMS Development",
  "UI/UX Design",
  "Other / Not Sure",
];

const HIDDEN_ON = ["/dashboard", "/login", "/forgot-password", "/reset-password"];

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

  useEffect(() => {
    // Listen for button clicks from anywhere on the site
    const handleOpenEvent = () => {
      setStep("form");
      setName(""); setEmail(""); setPhone(""); setService("");
      setError("");
      setShow(true);
    };
    window.addEventListener("open-audit-popup", handleOpenEvent);

    // Auto-show after 5 seconds (respects 7-day cooldown)
    const autoTimer = setTimeout(() => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const daysSince = (Date.now() - parseInt(stored, 10)) / (1000 * 60 * 60 * 24);
          if (daysSince < COOLDOWN_DAYS) return;
        }
      } catch {}
      setStep("form");
      setShow(true);
    }, AUTO_SHOW_DELAY);

    return () => {
      clearTimeout(autoTimer);
      window.removeEventListener("open-audit-popup", handleOpenEvent);
    };
  }, []);

  const dismiss = () => {
    try { localStorage.setItem(STORAGE_KEY, Date.now().toString()); } catch {}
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
      await fetch(`${apiBase}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          source: "exit_intent_popup",
          service,
          message: `Exit intent popup — interested in: ${service}`,
        }),
      });
    } catch {}
    setStep("success");
    setLoading(false);
    try { localStorage.setItem(STORAGE_KEY, Date.now().toString()); } catch {}
  };

  if (isDashboard) return null;

  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Backdrop */}
          <motion.div
            className="ep-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={dismiss}
          />

          {/* Centering wrapper — plain div with inline style, 100% reliable */}
          <div style={{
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
          }}>
            <motion.div
              className="ep-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Get Free Strategy Consultation"
              style={{ pointerEvents: "auto" }}
              initial={{ opacity: 0, scale: 0.92, y: 32 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 32 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
            >
            {/* Close */}
            <button className="ep-close" onClick={dismiss} aria-label="Close">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            {step === "form" ? (
              <>
                {/* Glow accent */}
                <div className="ep-glow" aria-hidden="true" />

                {/* Badge */}
                <div className="ep-badge">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="#0AFF9D">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                  </svg>
                  Free Consultation — No Commitment
                </div>

                {/* Headline */}
                <h2 className="ep-title">
                  Let&apos;s Grow Your<br />
                  <span className="ep-gradient">Business Together</span>
                </h2>

                <p className="ep-subtitle">
                  Tell us what you need — our experts will reach out within <strong>2 hours</strong> with
                  a personalised strategy, completely free.
                </p>

                {/* Bullets */}
                <ul className="ep-bullets">
                  {[
                    "Dedicated expert matched to your service",
                    "Custom strategy tailored to your business goals",
                    "Response within 2 hours — no spam, ever",
                  ].map((item, i) => (
                    <li key={i} className="ep-bullet">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                          stroke="#0AFF9D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>

                {/* Form */}
                <form onSubmit={handleSubmit} className="ep-form" noValidate>
                  {/* Name */}
                  <div className="ep-field">
                    <svg className="ep-field-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
                    </svg>
                    <input
                      type="text"
                      placeholder="Name *"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="ep-input"
                      disabled={loading}
                      autoComplete="name"
                    />
                  </div>

                  {/* Email */}
                  <div className="ep-field">
                    <svg className="ep-field-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 7l10 7 10-7"/>
                    </svg>
                    <input
                      type="email"
                      placeholder="Email *"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="ep-input"
                      disabled={loading}
                      autoComplete="email"
                    />
                  </div>

                  {/* Phone */}
                  <div className="ep-field">
                    <svg className="ep-field-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.05 1.18 2 2 0 012 .02h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
                    </svg>
                    <input
                      type="tel"
                      placeholder="Phone *"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="ep-input"
                      disabled={loading}
                      autoComplete="tel"
                    />
                  </div>

                  {/* Select Service */}
                  <div className="ep-field">
                    <svg className="ep-field-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="2" y="3" width="20" height="18" rx="2"/><path d="M8 10h8M8 14h5"/>
                    </svg>
                    <select
                      value={service}
                      onChange={e => setService(e.target.value)}
                      className="ep-input ep-select"
                      disabled={loading}
                    >
                      <option value="">Select Service *</option>
                      {SERVICES.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  {error && <div className="ep-error" role="alert">{error}</div>}
                  <button type="submit" className="ep-btn" disabled={loading}>
                    {loading ? (
                      <span className="ep-loading">
                        <svg className="ep-spinner" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 3a9 9 0 019 9" strokeLinecap="round" />
                        </svg>
                        Sending…
                      </span>
                    ) : (
                      <>Get Free Consultation <span aria-hidden="true">→</span></>
                    )}
                  </button>
                </form>

                <p className="ep-privacy">🔒 No spam. We respond within 2 business hours.</p>
              </>
            ) : (
              /* Success state */
              <div className="ep-success">
                <div className="ep-success-icon" aria-hidden="true">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" fill="#0AFF9D" fillOpacity="0.18" />
                    <path d="M9 12l2 2 4-4" stroke="#0AFF9D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="ep-success-title">Request Received! 🎉</h3>
                <p className="ep-success-text">
                  Our expert will reach out to you within <strong>2 hours</strong> with
                  a personalised strategy for your business. Check your inbox!
                </p>
                <button className="ep-btn" onClick={dismiss}>Got it, thanks!</button>
              </div>
            )}

          </motion.div>
          </div>

          <style>{`
            /* ── Overlay ── */
            .ep-overlay {
              position: fixed; inset: 0;
              background: rgba(0, 0, 0, 0.72);
              backdrop-filter: blur(5px);
              -webkit-backdrop-filter: blur(5px);
              z-index: 9998;
            }

            /* ── Modal shell ── */
            .ep-modal {
              width: min(500px, 100%);
              max-height: 90vh;
              overflow: hidden;
              overflow-y: auto;
              background: #0D0D14;
              border: 1px solid rgba(10, 255, 157, 0.22);
              border-radius: 20px;
              padding: 2.25rem 2rem;
              box-shadow: 0 32px 64px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(10, 255, 157, 0.06);
              scrollbar-width: thin;
              scrollbar-color: rgba(10,255,157,0.2) transparent;
            }
            .ep-modal::-webkit-scrollbar { width: 4px; }
            .ep-modal::-webkit-scrollbar-track { background: transparent; }
            .ep-modal::-webkit-scrollbar-thumb { background: rgba(10,255,157,0.25); border-radius: 4px; }

            /* ── Glow ── */
            .ep-glow {
              position: absolute; top: -80px; left: -80px;
              width: 260px; height: 260px; pointer-events: none;
              background: radial-gradient(circle, rgba(10,255,157,0.13) 0%, transparent 65%);
            }

            /* ── Close button ── */
            .ep-close {
              position: absolute; top: 1rem; right: 1rem;
              width: 30px; height: 30px; border-radius: 8px;
              background: rgba(255,255,255,0.06); border: none;
              color: #888; display: flex; align-items: center; justify-content: center;
              cursor: pointer; transition: background 0.2s, color 0.2s; z-index: 1;
            }
            .ep-close:hover { background: rgba(255,255,255,0.13); color: #fff; }

            /* ── Badge ── */
            .ep-badge {
              display: inline-flex; align-items: center; gap: 0.4rem;
              background: rgba(10,255,157,0.09); border: 1px solid rgba(10,255,157,0.25);
              color: #0AFF9D; font-size: 0.68rem; font-weight: 700;
              padding: 0.28rem 0.75rem; border-radius: 100px;
              letter-spacing: 0.05em; text-transform: uppercase;
              margin-bottom: 0.9rem;
            }

            /* ── Headline ── */
            .ep-title {
              font-size: 1.65rem; font-weight: 800; line-height: 1.2;
              color: #fff; margin: 0 0 0.65rem;
            }
            .ep-gradient {
              background: linear-gradient(135deg, #0AFF9D 0%, #7B2FFF 100%);
              -webkit-background-clip: text; -webkit-text-fill-color: transparent;
              background-clip: text;
            }

            /* ── Subtitle ── */
            .ep-subtitle {
              font-size: 0.875rem; line-height: 1.6;
              color: rgba(255,255,255,0.6); margin: 0 0 1.1rem;
            }
            .ep-subtitle strong { color: rgba(255,255,255,0.85); }

            /* ── Bullets ── */
            .ep-bullets {
              list-style: none; padding: 0; margin: 0 0 1.35rem;
              display: flex; flex-direction: column; gap: 0.45rem;
            }
            .ep-bullet {
              display: flex; align-items: flex-start; gap: 0.5rem;
              font-size: 0.815rem; color: rgba(255,255,255,0.72); line-height: 1.45;
            }
            .ep-bullet svg { flex-shrink: 0; margin-top: 1px; }

            /* ── Form ── */
            .ep-form { display: flex; flex-direction: column; gap: 0.55rem; }

            /* Field wrapper with icon */
            .ep-field {
              position: relative; display: flex; align-items: center;
            }
            .ep-field-icon {
              position: absolute; left: 0.85rem;
              color: rgba(255,255,255,0.35); pointer-events: none; flex-shrink: 0;
            }
            .ep-input {
              width: 100%; padding: 0.78rem 1rem 0.78rem 2.5rem; box-sizing: border-box;
              background: rgba(255,255,255,0.05);
              border: 1px solid rgba(255,255,255,0.11);
              border-radius: 10px; color: #fff; font-size: 0.875rem;
              outline: none; transition: border-color 0.2s;
            }
            .ep-input:focus { border-color: rgba(10,255,157,0.45); }
            .ep-input::placeholder { color: rgba(255,255,255,0.35); }
            .ep-input:disabled { opacity: 0.55; }
            .ep-select {
              appearance: none; -webkit-appearance: none; cursor: pointer;
              background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(255,255,255,0.4)' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
              background-repeat: no-repeat; background-position: right 0.9rem center;
              padding-right: 2.2rem;
            }
            .ep-select option { background: #1a1a2e; color: #fff; }

            /* ── Error ── */
            .ep-error {
              font-size: 0.78rem; color: #FF3CAC;
              background: rgba(255,60,172,0.08);
              border: 1px solid rgba(255,60,172,0.2);
              padding: 0.45rem 0.75rem; border-radius: 8px;
            }

            /* ── CTA Button ── */
            .ep-btn {
              width: 100%; padding: 0.9rem 1.5rem;
              background: linear-gradient(135deg, #0AFF9D 0%, #0AE88A 100%);
              color: #000; font-weight: 800; font-size: 0.92rem;
              border: none; border-radius: 12px; cursor: pointer;
              transition: opacity 0.2s, transform 0.15s;
              display: flex; align-items: center; justify-content: center; gap: 0.3rem;
            }
            .ep-btn:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
            .ep-btn:disabled { opacity: 0.58; cursor: not-allowed; }
            .ep-loading { display: flex; align-items: center; gap: 0.5rem; }

            /* ── Privacy note ── */
            .ep-privacy {
              text-align: center; font-size: 0.7rem;
              color: rgba(255,255,255,0.3); margin: 0.6rem 0 0;
            }

            /* ── Spinner ── */
            @keyframes ep-spin { to { transform: rotate(360deg); } }
            .ep-spinner { animation: ep-spin 0.75s linear infinite; }

            /* ── Success ── */
            .ep-success {
              display: flex; flex-direction: column;
              align-items: center; text-align: center;
              gap: 0.9rem; padding: 0.75rem 0;
            }
            .ep-success-icon {
              width: 76px; height: 76px; border-radius: 50%;
              background: rgba(10,255,157,0.1); border: 1px solid rgba(10,255,157,0.25);
              display: flex; align-items: center; justify-content: center;
            }
            .ep-success-title { font-size: 1.5rem; font-weight: 800; color: #fff; margin: 0; }
            .ep-success-text {
              font-size: 0.875rem; color: rgba(255,255,255,0.62);
              line-height: 1.6; max-width: 340px; margin: 0;
            }
            .ep-success-text strong { color: rgba(255,255,255,0.88); }

            /* ── Mobile ── */
            @media (max-width: 480px) {
              .ep-modal { padding: 1.75rem 1.2rem; border-radius: 16px; }
              .ep-title { font-size: 1.35rem; }
              .ep-subtitle { font-size: 0.835rem; }
              .ep-btn { font-size: 0.875rem; padding: 0.85rem 1rem; }
            }
            @media (max-width: 360px) {
              .ep-modal { width: 96vw; padding: 1.5rem 1rem; }
              .ep-title { font-size: 1.2rem; }
            }
          `}</style>
        </>
      )}
    </AnimatePresence>
  );
}
