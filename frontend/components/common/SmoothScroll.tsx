"use client";
import { useEffect, ReactNode } from "react";

interface SmoothScrollProps {
  children: ReactNode;
}

export default function SmoothScroll({ children }: SmoothScrollProps) {
  useEffect(() => {
    // Only on desktop — skip on mobile for performance
    if (window.matchMedia("(hover: none)").matches) return;
    if (typeof window === "undefined") return;

    let lenis: { raf: (time: number) => void; destroy: () => void } | null = null;

    const initLenis = async () => {
      const Lenis = (await import("lenis")).default;
      lenis = new Lenis({ lerp: 0.1, duration: 1.2, smoothWheel: true });

      const animate = (time: number) => {
        lenis?.raf(time);
        requestAnimationFrame(animate);
      };

      requestAnimationFrame(animate);
    };

    initLenis();
    return () => lenis?.destroy();
  }, []);

  return <>{children}</>;
}
