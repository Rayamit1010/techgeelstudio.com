"use client";
import Link from "next/link";
import { useState, useEffect } from "react";

const DISMISS_KEY = "tgs_ann_v2";

export default function AnnouncementBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const dismissed = localStorage.getItem(DISMISS_KEY);
      if (!dismissed) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  const dismiss = () => {
    setVisible(false);
    try { localStorage.setItem(DISMISS_KEY, "1"); } catch { /* ok */ }
  };

  if (!visible) return null;

  return (
    <div className="ann-bar" role="banner" aria-label="Announcement">
      <div className="ann-bar__inner">
        <span className="ann-bar__dot" aria-hidden="true" />
        <span className="ann-bar__text">
          🔥 <strong>May Special:</strong> Free ₹15,000 Website &amp; SEO Audit — Only 3 spots left this month.{" "}
          <Link href="/contact" className="ann-bar__link" onClick={dismiss}>
            Claim yours →
          </Link>
        </span>
      </div>
      <button
        className="ann-bar__close"
        onClick={dismiss}
        aria-label="Dismiss announcement"
      >
        ✕
      </button>

      <style>{`
        .ann-bar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1100;
          background: linear-gradient(90deg, #7B2FFF 0%, #0AFF9D 50%, #FF3CAC 100%);
          background-size: 200% 100%;
          animation: ann-shift 6s ease-in-out infinite alternate;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.5rem 3rem;
          min-height: 38px;
        }
        @keyframes ann-shift {
          from { background-position: 0% 50%; }
          to   { background-position: 100% 50%; }
        }
        .ann-bar__inner {
          display: flex;
          align-items: center;
          gap: 8px;
          text-align: center;
        }
        .ann-bar__dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #fff;
          opacity: 0.9;
          flex-shrink: 0;
          animation: ann-pulse 1.5s ease-in-out infinite;
        }
        @keyframes ann-pulse { 0%,100%{transform:scale(1);opacity:.9} 50%{transform:scale(1.4);opacity:.5} }
        .ann-bar__text {
          font-size: 0.82rem;
          color: #050510;
          font-weight: 500;
          line-height: 1.4;
        }
        .ann-bar__text strong { font-weight: 700; }
        .ann-bar__link {
          font-weight: 700;
          color: #050510;
          text-decoration: underline;
          text-underline-offset: 2px;
          transition: opacity 0.2s;
        }
        .ann-bar__link:hover { opacity: 0.75; }
        .ann-bar__close {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(5,5,16,0.15);
          border: none;
          color: #050510;
          width: 22px; height: 22px;
          border-radius: 50%;
          font-size: 0.65rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s;
          flex-shrink: 0;
        }
        .ann-bar__close:hover { background: rgba(5,5,16,0.3); }
        @media (max-width: 600px) {
          .ann-bar { padding: 0.5rem 2.5rem; }
          .ann-bar__text { font-size: 0.72rem; }
        }
      `}</style>
    </div>
  );
}
