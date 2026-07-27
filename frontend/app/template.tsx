"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    const content = contentRef.current;
    if (!overlay || !content) return;

    /* ── Page-enter sequence ──────────────────────────────────────
       1. Overlay slides in from left  (clipPath l→r reveal)
       2. Content fades + rises into view
       3. Overlay wipes back out to right                        */
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.inOut" } });

      // Start state
      tl.set(overlay, { clipPath: "inset(0 100% 0 0)", opacity: 1 })
        .set(content, { opacity: 0, y: 20 });

      // Overlay sweeps in
      tl.to(overlay, { clipPath: "inset(0 0% 0 0)", duration: 0.35 });

      // Content becomes visible while overlay still covers page
      tl.set(content, { y: 0 }, "<0.25");

      // Overlay sweeps out left
      tl.to(overlay, { clipPath: "inset(0 0 0 100%)", duration: 0.35 }, ">");

      // Content fades in
      tl.to(content, { opacity: 1, duration: 0.3 }, "<0.15");
    });

    return () => ctx.revert();
  }, [pathname]);

  return (
    <>
      {/* Wipe overlay — painted over full viewport */}
      <div ref={overlayRef} className="page-wipe-overlay" aria-hidden="true" />

      {/* Page content */}
      <div ref={contentRef}>
        {children}
      </div>

      <style>{`
        .page-wipe-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          pointer-events: none;
          background: linear-gradient(135deg, #2563EB 0%, #4338CA 50%, #7C3AED 100%);
          will-change: clip-path;
        }
      `}</style>
    </>
  );
}
