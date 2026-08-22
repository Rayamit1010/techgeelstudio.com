"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Shows on mobile after scrolling 400px, hidden on dashboard and legal pages
export default function MobileCTABar() {
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();

  const hiddenPaths = ["/dashboard", "/privacy", "/terms", "/(auth)"];
  const isHidden = hiddenPaths.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (isHidden) return;
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHidden]);

  if (isHidden) return null;

  return (
    <>
      <div className={`mcta ${visible ? "mcta--visible" : ""}`} role="complementary" aria-label="Mobile call to action">
        <a
          href="tel:+919354223369"
          className="mcta__call"
          aria-label="Call TechGeekStudio"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.47 10.5a19.79 19.79 0 01-3.07-8.63A2 2 0 012.18 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.91 7a16 16 0 006.09 6.09l.72-.72a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14.92z"/>
          </svg>
          Call Us
        </a>
        <Link href="/contact" className="mcta__audit">
          Get Free Audit →
        </Link>
      </div>

      <style>{`
        .mcta {
          display: none;
          position: fixed;
          bottom: 72px; /* sits above MobileBottomNav (z-index 900) */
          left: 0;
          right: 0;
          z-index: 890;
          padding: 10px 16px;
          background: rgba(5,5,16,0.97);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-top: 1px solid rgba(123,47,255,0.2);
          flex-direction: row;
          gap: 10px;
          transform: translateY(100%);
          transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1);
          padding-bottom: calc(10px + env(safe-area-inset-bottom, 0px));
        }
        .mcta--visible {
          transform: translateY(0);
        }
        .mcta__call {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          flex: 0 0 auto;
          padding: 0.7rem 1.1rem;
          background: rgba(10,255,157,0.1);
          border: 1px solid rgba(10,255,157,0.3);
          border-radius: 10px;
          color: #0AFF9D;
          font-size: 0.85rem;
          font-weight: 600;
          text-decoration: none;
          transition: background 0.2s;
          white-space: nowrap;
        }
        .mcta__call:hover { background: rgba(10,255,157,0.18); }
        .mcta__audit {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.7rem 1rem;
          background: linear-gradient(135deg, #7B2FFF, #0AFF9D);
          border-radius: 10px;
          color: #050510;
          font-size: 0.9rem;
          font-weight: 700;
          text-decoration: none;
          text-align: center;
          transition: opacity 0.2s, transform 0.15s;
        }
        .mcta__audit:hover { opacity: 0.92; transform: translateY(-1px); }

        @media (max-width: 960px) {
          .mcta { display: flex; }
        }
        @media (min-width: 961px) {
          .mcta { display: none !important; }
        }
      `}</style>
    </>
  );
}
