"use client";
/**
 * useGSAP — GSAP context hook with automatic cleanup, loaded off the critical path.
 *
 * Usage is unchanged:
 *   const ref = useRef<HTMLElement>(null);
 *   useGSAP(() => {
 *     gsap.from(ref.current, { opacity: 0, y: 40, scrollTrigger: { trigger: ref.current } });
 *   }, []);
 *
 * ── Why this is a dynamic import ─────────────────────────────────────────────
 * GSAP was the single biggest cost on the site. Measured on PageSpeed mobile,
 * 2026-08-25: the chunk holding it is 69KB but burned **3,340 ms of main
 * thread**, against a TTFB of 60 ms and no render-blocking resources. That is
 * not parse cost — it is ScrollTrigger initialising across ten homepage
 * sections, measuring every trigger element and forcing layout. LCP sat at
 * 8.9 s (consistent over four runs) purely because the browser was busy
 * executing this.
 *
 * Importing it statically meant every visitor paid that before first paint,
 * including visitors who never scroll.
 *
 * Deferring is safe for what these animations actually do. They use
 * `gsap.from()`, which snapshots an element's CURRENT state at call time and
 * animates from the given values back to it. So elements render visible in the
 * server HTML, and animation applies when GSAP arrives. If the chunk never
 * loads, the page simply stays as rendered — nothing is left invisible, which
 * is the failure mode worth designing against.
 *
 * `gsap`, `ScrollTrigger` and `SplitText` below are live bindings: undefined
 * until loadGsap() resolves, then filled in. Every consumer reads them inside a
 * useGSAP/useGSAPWithRef callback, and those only run after the load completes.
 * Do NOT reference them at module scope in a component — that runs at import
 * time, before the load, and will read undefined.
 */
import { useEffect, useRef } from "react";

type GsapApi = typeof import("gsap")["gsap"];
type ScrollTriggerApi = typeof import("gsap/ScrollTrigger")["ScrollTrigger"];
type SplitTextApi = typeof import("gsap/SplitText")["SplitText"];

/** Live bindings — see the note above. Safe inside callbacks, not at module scope. */
export let gsap: GsapApi;
export let ScrollTrigger: ScrollTriggerApi;
export let SplitText: SplitTextApi;

let pending: Promise<void> | null = null;

/**
 * Load GSAP and its plugins once, shared across every caller.
 * Plugins are registered here so components no longer need to — six of them
 * used to call registerPlugin() at module scope, which both duplicated the work
 * and is incompatible with loading lazily.
 */
export function loadGsap(): Promise<void> {
  if (!pending) {
    pending = Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
      import("gsap/SplitText"),
    ]).then(([gsapMod, stMod, splitMod]) => {
      gsap = gsapMod.gsap ?? (gsapMod.default as GsapApi);
      ScrollTrigger = stMod.ScrollTrigger;
      SplitText = splitMod.SplitText;
      gsap.registerPlugin(ScrollTrigger, SplitText);
    });
  }

  return pending;
}

type GSAPContext = ReturnType<GsapApi["context"]>;
type GSAPCleanup = (() => void) | void;
type GSAPCallback = () => GSAPCleanup;

export function useGSAP(
  callback: GSAPCallback,
  deps: React.DependencyList = []
) {
  const ctxRef = useRef<GSAPContext | null>(null);

  useEffect(() => {
    let cancelled = false;

    loadGsap()
      .then(() => {
        // The effect may have been torn down while the chunk was in flight.
        if (cancelled) return;
        ctxRef.current = gsap.context(() => callback());
      })
      .catch(() => {
        /* Chunk failed to load: leave the page exactly as rendered. */
      });

    return () => {
      cancelled = true;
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
  callback: (ctx: GSAPContext) => GSAPCleanup,
  containerRef: React.RefObject<T | null>,
  deps: React.DependencyList = []
) {
  const ctxRef = useRef<GSAPContext | null>(null);

  useEffect(() => {
    let cancelled = false;

    loadGsap()
      .then(() => {
        // Re-check the ref here, not before the await: the container can mount
        // (or unmount) while the chunk is loading.
        if (cancelled || !containerRef.current) return;
        ctxRef.current = gsap.context(
          (ctx: GSAPContext) => callback(ctx),
          containerRef.current,
        );
      })
      .catch(() => {
        /* see above */
      });

    return () => {
      cancelled = true;
      ctxRef.current?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
