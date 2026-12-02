"use client";
import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";

export default function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  useEffect(() => {
    // Studio effects follow real scroll, and reduced motion should use native scrolling.
    if (pathname === "/") return;
    const allowed = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let cancel = false;
    let id = 0;
    let runner: { raf: (time: number) => void; destroy: () => void } | null = null;
    let generation = 0;

    const stop = () => {
      generation += 1;
      if (id) cancelAnimationFrame(id);
      id = 0;
      runner?.destroy();
      runner = null;
    };
    const start = () => {
      stop();
      if (!allowed.matches) return;
      const current = generation;
      void import("lenis").then(({ default: Lenis }) => {
        if (cancel || generation !== current || !allowed.matches) return;
        runner = new Lenis({ lerp: 0.1, duration: 1.2, smoothWheel: true });
        const tick = (t: number) => {
          if (!runner) return;
          runner.raf(t);
          id = requestAnimationFrame(tick);
        };
        id = requestAnimationFrame(tick);
      }).catch(() => {});
    };
    start();
    allowed.addEventListener("change", start);
    return () => {
      cancel = true;
      allowed.removeEventListener("change", start);
      stop();
    };
  }, [pathname]);
  return <>{children}</>;
}
