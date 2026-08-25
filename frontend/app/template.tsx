"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  // The first render is the initial page load. Animating it meant the visitor
  // stared at a full-screen gradient until GSAP had downloaded, parsed and run
  // — Speed Index 6.8s against an FCP of 1.2s. Route changes still animate.
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    const overlay = overlayRef.current;
    const content = contentRef.current;
    if (!overlay || !content) return;

    // Respect the OS-level motion preference before doing anything visual.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    // Loaded on demand, so GSAP is no longer part of the initial bundle that
    // every marketing visitor pays for — it arrives only on a route change.
    import("gsap").then(({ default: gsap }) => {
      if (cancelled) return;

      ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: "power3.inOut" } });

        tl.set(overlay, { clipPath: "inset(0 100% 0 0)", opacity: 1 })
          .set(content, { opacity: 0, y: 20 });

        tl.to(overlay, { clipPath: "inset(0 0% 0 0)", duration: 0.35 });
        tl.set(content, { y: 0 }, "<0.25");
        tl.to(overlay, { clipPath: "inset(0 0 0 100%)", duration: 0.35 }, ">");
        tl.to(content, { opacity: 1, duration: 0.3 }, "<0.15");

        // Whatever happens, the content must not be left invisible.
        tl.set(content, { clearProps: "opacity,transform" });
      });
    }).catch(() => {
      // A failed chunk fetch must never leave the page blank.
      if (content) content.style.opacity = "1";
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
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
          /* Clipped away by default. Without this the overlay covers the whole
             viewport in the server-rendered HTML, so the page renders as a
             blank gradient until JS arrives to hide it. GSAP re-opens it for
             route transitions. */
          clip-path: inset(0 100% 0 0);
        }
      `}</style>
    </>
  );
}
