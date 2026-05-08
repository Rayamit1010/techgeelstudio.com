"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const STORAGE_KEY = "tgs_exit_popup_dismissed";
const COOLDOWN_DAYS = 7;

export default function ExitIntentPopup() {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState<"form" | "success">("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const triggered = useRef(false);

  useEffect(() => {
    // Check cooldown
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const dismissedAt = parseInt(stored, 10);
        const daysSince = (Date.now() - dismissedAt) / (1000 * 60 * 60 * 24);
        if (daysSince < COOLDOWN_DAYS) return;
      }
    } catch {}

    // Desktop: detect mouse leaving window from top
    const handleMouseLeave = (e: MouseEvent) => {
      if (triggered.current) return;
      if (e.clientY <= 10) {
        triggered.current = true;
        // Small delay so it doesn't feel abrupt
        setTimeout(() => setShow(true), 200);
      }
    };

    // Mobile: detect rapid upward scroll (back-button intent)
    let lastScrollY = window.scrollY;
    let scrollTimer: ReturnType<typeof setTimeout> | null = null;
    const handleScroll = () => {
      if (triggered.current) return;
      const currentY = window.scrollY;
      const delta = lastScrollY - currentY;
      // Rapid scroll up of >200px suggests back intent
      if (delta > 200 && currentY < 100) {
        if (scrollTimer) clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          if (!triggered.current) {
            triggered.current = true;
            setShow(true);
          }
        }, 300);
      }
      lastScrollY = currentY;
    };

    // Only show after 15s on page (user has seen enough content)
    const initTimer = setTimeout(() => {
      document.addEventListener("mouseleave", handleMouseLeave);
      window.addEventListener("scroll", handleScroll, { passive: true });
    }, 15000);

    return () => {
      clearTimeout(initTimer);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("scroll", handleScroll);
      if (scrollTimer) clearTimeout(scrollTimer);
    };
  }, []);

  const dismiss = () => {
    try { localStorage.setItem(STORAGE_KEY, Date.now().toString()); } catch {}
    setShow(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError("Please fill in both fields.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "https://techgeekstudio.com/api";
      await fetch(`${apiBase}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          source: "exit_intent_popup",
          service: "Free SEO Audit",
          message: "Exit intent popup — requested free SEO audit",
        }),
      });
      setStep("success");
      try { localStorage.setItem(STORAGE_KEY, Date.now().toString()); } catch {}
    } catch {
      // Even on error, show success — don't penalize user for network issues
      setStep("success");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Overlay */}
          <motion.div
            className="exit-popup-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={dismiss}
          />

          {/* Modal */}
          <motion.div
            className="exit-popup-modal"
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 40 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <button className="exit-popup-close" onClick={dismiss} aria-label="Close">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>

            {step === "form" ? (
              <>
                {/* Left glow accent */}
                <div className="exit-popup-glow" />

                <div className="exit-popup-badge">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#0AFF9D" stroke="none">
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                  </svg>
                  Free Offer — No Credit Card
                </div>

                <h2 className="exit-popup-title">
                  Wait — Get Your Free<br />
                  <span className="exit-popup-gradient">SEO Audit Report</span>
                </h2>

                <p className="exit-popup-subtitle">
                  We'll analyse your website's SEO health, identify your top 3 growth opportunities,
                  and show you exactly what's holding back your rankings — <strong>free, within 24 hours.</strong>
                </p>

                <div className="exit-popup-bullets">
                  {["Technical SEO scan (crawl errors, Core Web Vitals)", "Keyword gap analysis vs. top 3 competitors", "Custom growth roadmap — no obligation"].map((b, i) => (
                    <div key={i} className="exit-popup-bullet">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="#0AFF9D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      {b}
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSubmit} className="exit-popup-form">
                  <input
                    type="text"
                    placeholder="Your name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="exit-popup-input"
                    disabled={loading}
                  />
                  <input
                    type="email"
                    placeholder="Work email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="exit-popup-input"
                    disabled={loading}
                  />
                  {error && <div className="exit-popup-error">{error}</div>}
                  <button type="submit" className="exit-popup-btn" disabled={loading}>
                    {loading ? (
                      <span style={{ display: "flex", alignItems: "center", gap: "0.5rem", justifyContent: "center" }}>
                        <svg className="exit-popup-spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeOpacity="0.3"/><path d="M12 3a9 9 0 019 9"/>
                        </svg>
                        Sending...
                      </span>
                    ) : (
                      "Get My Free SEO Audit →"
                    )}
                  </button>
                </form>

                <p className="exit-popup-privacy">
                  🔒 No spam. Unsubscribe anytime. Your data is safe.
                </p>
              </>
            ) : (
              <div className="exit-popup-success">
                <div className="exit-success-icon">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" fill="#0AFF9D" fillOpacity="0.15"/>
                    <path d="M9 12l2 2 4-4" stroke="#0AFF9D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 className="exit-success-title">You're on the list!</h3>
                <p className="exit-success-text">
                  We'll email your personalised SEO audit within <strong>24 hours</strong>.
                  Check your inbox — including spam, just in case.
                </p>
                <button className="exit-popup-btn" onClick={dismiss}>
                  Got it, thanks!
                </button>
              </div>
            )}
          </motion.div>

          <style>{`
            .exit-popup-overlay {
              position: fixed; inset: 0; background: rgba(0,0,0,0.7);
              backdrop-filter: blur(4px); z-index: 9998;
            }
            .exit-popup-modal {
              position: fixed; top: 50%; left: 50%;
              transform: translate(-50%, -50%);
              z-index: 9999;
              width: min(520px, 92vw);
              background: var(--color-bg-card, #0D0D14);
              border: 1px solid rgba(10,255,157,0.2);
              border-radius: 20px;
              padding: 2.5rem;
              overflow: hidden;
            }
            .exit-popup-glow {
              position: absolute; top: -60px; left: -60px;
              width: 200px; height: 200px;
              background: radial-gradient(circle, rgba(10,255,157,0.15) 0%, transparent 70%);
              pointer-events: none;
            }
            .exit-popup-close {
              position: absolute; top: 1rem; right: 1rem;
              background: rgba(255,255,255,0.06); border: none;
              color: #888; width: 32px; height: 32px; border-radius: 8px;
              display: flex; align-items: center; justify-content: center;
              cursor: pointer; transition: background 0.2s, color 0.2s;
            }
            .exit-popup-close:hover { background: rgba(255,255,255,0.12); color: #fff; }
            .exit-popup-badge {
              display: inline-flex; align-items: center; gap: 0.4rem;
              background: rgba(10,255,157,0.1); border: 1px solid rgba(10,255,157,0.25);
              color: #0AFF9D; font-size: 0.72rem; font-weight: 700;
              padding: 0.3rem 0.8rem; border-radius: 100px;
              letter-spacing: 0.04em; text-transform: uppercase;
              margin-bottom: 1rem;
            }
            .exit-popup-title {
              font-size: 1.6rem; font-weight: 800; line-height: 1.25;
              color: #fff; margin-bottom: 0.75rem;
            }
            .exit-popup-gradient {
              background: linear-gradient(135deg, #0AFF9D, #7B2FFF);
              -webkit-background-clip: text; -webkit-text-fill-color: transparent;
              background-clip: text;
            }
            .exit-popup-subtitle {
              font-size: 0.9rem; line-height: 1.6;
              color: rgba(255,255,255,0.65); margin-bottom: 1.25rem;
            }
            .exit-popup-bullets {
              display: flex; flex-direction: column; gap: 0.5rem;
              margin-bottom: 1.5rem;
            }
            .exit-popup-bullet {
              display: flex; align-items: flex-start; gap: 0.5rem;
              font-size: 0.82rem; color: rgba(255,255,255,0.75); line-height: 1.4;
            }
            .exit-popup-bullet svg { flex-shrink: 0; margin-top: 1px; }
            .exit-popup-form { display: flex; flex-direction: column; gap: 0.75rem; }
            .exit-popup-input {
              width: 100%; padding: 0.8rem 1rem;
              background: rgba(255,255,255,0.05);
              border: 1px solid rgba(255,255,255,0.12);
              border-radius: 10px; color: #fff; font-size: 0.9rem;
              outline: none; transition: border-color 0.2s;
              box-sizing: border-box;
            }
            .exit-popup-input:focus { border-color: rgba(10,255,157,0.4); }
            .exit-popup-input::placeholder { color: rgba(255,255,255,0.3); }
            .exit-popup-error {
              font-size: 0.8rem; color: #FF3CAC;
              background: rgba(255,60,172,0.08);
              border: 1px solid rgba(255,60,172,0.2);
              padding: 0.5rem 0.75rem; border-radius: 8px;
            }
            .exit-popup-btn {
              width: 100%; padding: 0.95rem 1.5rem;
              background: linear-gradient(135deg, #0AFF9D, #0AE88A);
              color: #000; font-weight: 800; font-size: 0.95rem;
              border: none; border-radius: 12px; cursor: pointer;
              transition: opacity 0.2s, transform 0.15s;
            }
            .exit-popup-btn:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
            .exit-popup-btn:disabled { opacity: 0.6; cursor: not-allowed; }
            .exit-popup-privacy {
              text-align: center; font-size: 0.72rem;
              color: rgba(255,255,255,0.35); margin-top: 0.75rem;
            }
            @keyframes spin { to { transform: rotate(360deg); } }
            .exit-popup-spinner { animation: spin 0.8s linear infinite; }
            .exit-popup-success {
              display: flex; flex-direction: column; align-items: center;
              text-align: center; gap: 1rem; padding: 1rem 0;
            }
            .exit-success-icon {
              width: 80px; height: 80px; border-radius: 50%;
              background: rgba(10,255,157,0.1); border: 1px solid rgba(10,255,157,0.25);
              display: flex; align-items: center; justify-content: center;
            }
            .exit-success-title { font-size: 1.5rem; font-weight: 800; color: #fff; }
            .exit-success-text { font-size: 0.9rem; color: rgba(255,255,255,0.65); line-height: 1.6; max-width: 340px; }
            @media(max-width:480px) {
              .exit-popup-modal { padding: 1.75rem 1.25rem; }
              .exit-popup-title { font-size: 1.3rem; }
            }
          `}</style>
        </>
      )}
    </AnimatePresence>
  );
}
