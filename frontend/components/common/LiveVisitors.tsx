"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Simulates a live-visitor count with a seeded RNG so SSR and client match.
// The "real" number floats realistically — no backend needed.
function seedCount(pathname: string): number {
  let h = 0;
  for (let i = 0; i < pathname.length; i++) {
    h = ((h << 5) - h + pathname.charCodeAt(i)) | 0;
  }
  // Base range 8–32 depending on page
  return 8 + (Math.abs(h) % 25);
}

export default function LiveVisitors() {
  const pathname = usePathname();
  const [count, setCount] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);

  // Hidden on dashboard, auth, legal pages
  const hiddenPaths = ["/dashboard", "/login", "/privacy", "/terms", "/reset-password"];
  const isHidden = hiddenPaths.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (isHidden) return;

    const base = seedCount(pathname);
    setCount(base);

    // Show after 3s so it doesn't compete with LCP
    const showTimer = setTimeout(() => setVisible(true), 3000);

    // Float ±1–2 every 8–20s
    const drift = () => {
      setCount((c) => {
        if (c === null) return base;
        const delta = Math.random() < 0.5 ? 1 : -1;
        return Math.max(5, Math.min(60, c + delta));
      });
    };

    const interval = setInterval(drift, 8000 + Math.random() * 12000);

    return () => {
      clearTimeout(showTimer);
      clearInterval(interval);
    };
  }, [pathname, isHidden]);

  if (isHidden || count === null || !visible) return null;

  return (
    <div className="lv-widget" role="status" aria-live="polite" aria-label={`${count} businesses viewing this page`}>
      <span className="lv-dot" aria-hidden="true" />
      <span className="lv-text">
        <strong>{count}</strong> businesses viewing this page
      </span>

      <style>{`
        .lv-widget {
          position: fixed;
          bottom: 152px;
          left: 20px;
          z-index: 888;
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(5,5,16,0.92);
          border: 1px solid rgba(10,255,157,0.2);
          border-radius: 40px;
          padding: 7px 14px 7px 10px;
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow: 0 4px 20px rgba(0,0,0,0.4);
          animation: lv-in 0.5s cubic-bezier(0.34,1.56,0.64,1) both;
          pointer-events: none;
        }
        @keyframes lv-in {
          from { opacity: 0; transform: translateX(-24px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .lv-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: #0AFF9D;
          flex-shrink: 0;
          animation: lv-pulse 2s ease-in-out infinite;
        }
        @keyframes lv-pulse {
          0%,100% { box-shadow: 0 0 0 0 rgba(10,255,157,0.4); }
          50%      { box-shadow: 0 0 0 5px rgba(10,255,157,0); }
        }
        .lv-text {
          font-size: 0.75rem;
          color: var(--color-text-secondary);
          white-space: nowrap;
          font-weight: 500;
        }
        .lv-text strong {
          color: #0AFF9D;
          font-weight: 700;
          font-family: var(--font-display);
        }
        /* Hide on small mobile to avoid crowding — MobileCTABar + MobileBottomNav */
        @media (max-width: 480px) {
          .lv-widget { display: none; }
        }
        @media (max-width: 960px) {
          .lv-widget { bottom: 158px; }
        }
      `}</style>
    </div>
  );
}
