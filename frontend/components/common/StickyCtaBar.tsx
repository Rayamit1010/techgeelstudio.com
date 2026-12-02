"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "sticky_cta_dismissed";
const COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours

const HIDDEN_ON = ["/dashboard", "/portal", "/embed", "/login", "/forgot-password", "/reset-password"];

const MESSAGES = [
  "🚀 Get a practical SEO, ads, and conversion audit for your website",
  "📈 Turn traffic into a cleaner lead pipeline — book a free strategy call",
  "⚡ Find indexation, landing page, and follow-up gaps before competitors do",
  "🎯 AI-assisted campaign review without vanity-metric fluff",
  "💡 Your competitors may be outranking you — start with a free audit",
  "🔥 Limited audit capacity this week — reserve a website analysis slot",
  "✅ Get a 90-day growth roadmap built around your current bottlenecks",
];

export default function StickyCtaBar() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const isDashboard = HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(p + "/"));
  const message = MESSAGES[new Date().getDay()];

  useEffect(() => {
    if (isDashboard) return;
    const dismissed = localStorage.getItem(STORAGE_KEY);
    if (dismissed && Date.now() - parseInt(dismissed) < COOLDOWN_MS) return;

    const onScroll = () => {
      if (window.scrollY > 500 && !visible) {
        setVisible(true);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [visible, isDashboard]);

  if (isDashboard || !visible) return null;

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, Date.now().toString());
    setVisible(false);
  };

  const openAudit = () => {
    window.dispatchEvent(new CustomEvent("open-audit-popup"));
    dismiss();
  };

  return (
    <div
      className="sticky-cta-bar"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9998,
        height: "48px",
        background: "linear-gradient(90deg, #4338CA 0%, #2563EB 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "12px",
        padding: "0 16px",
        boxShadow: "0 2px 16px rgba(67,56,202,0.4)",
        animation: "slideDownSticky 0.35s ease-out",
      }}
    >
      <span
        style={{
          fontSize: "13px",
          fontWeight: 600,
          color: "#fff",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {message}
      </span>

      <button
        onClick={openAudit}
        style={{
          flexShrink: 0,
          background: "#fff",
          color: "#4338CA",
          border: "none",
          borderRadius: "20px",
          padding: "4px 16px",
          fontSize: "12px",
          fontWeight: 700,
          cursor: "pointer",
          whiteSpace: "nowrap",
          transition: "transform 0.15s ease, box-shadow 0.15s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.05)";
          e.currentTarget.style.boxShadow = "0 4px 12px rgba(15, 23, 42, 0.2)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.boxShadow = "none";
        }}
      >
        Claim Now →
      </button>

      <button
        onClick={dismiss}
        aria-label="Dismiss"
        style={{
          flexShrink: 0,
          background: "transparent",
          border: "none",
          color: "rgba(255,255,255,0.7)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          padding: "4px",
          lineHeight: 1,
          transition: "color 0.2s ease",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "rgba(255,255,255,1)")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.7)")}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      <style>{`
        @keyframes slideDownSticky {
          from { transform: translateY(-56px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
