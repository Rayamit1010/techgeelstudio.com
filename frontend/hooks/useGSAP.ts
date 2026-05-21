"use client";
/**
 * useGSAP — lightweight GSAP context hook with automatic cleanup.
 *
 * Usage:
 *   const ref = useRef<HTMLElement>(null);
 *   useGSAP(() => {
 *     gsap.from(ref.current, { opacity: 0, y: 40, scrollTrigger: { trigger: ref.current } });
 *   }, []);
 */
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register plugins once (safe to call multiple times)
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

type GSAPCleanup = (() => void) | void;
type GSAPCallback = () => GSAPCleanup;

export function useGSAP(
  callback: GSAPCallback,
  deps: React.DependencyList = []
) {
  const ctxRef = useRef<gsap.Context | null>(null);

  useEffect(() => {
    ctxRef.current = gsap.context(() => {
      return callback();
    });
    return () => {
      ctxRef.current?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * useGSAPWithRef — same as useGSAP but scoped to a specific container.
 * Selectors inside the callback are scoped to `containerRef`.
 */
export function useGSAPWithRef<T extends HTMLElement>(
  callback: (ctx: gsap.Context) => GSAPCleanup,
  containerRef: React.RefObject<T | null>,
  deps: React.DependencyList = []
) {
  const ctxRef = useRef<gsap.Context | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    ctxRef.current = gsap.context((ctx) => {
      return callback(ctx);
    }, containerRef.current);
    return () => {
      ctxRef.current?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export { gsap, ScrollTrigger };
