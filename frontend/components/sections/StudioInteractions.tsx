"use client";

import { useEffect } from "react";
import { gsap, loadGsap, ScrollTrigger } from "@/hooks/useGSAP";

const noMotion = "(prefers-reduced-motion: reduce)";
const finePointer = "(min-width: 900px) and (hover: hover) and (pointer: fine)";
const clamp = (v: number) => Math.min(1, Math.max(-1, v));

/**
 * Home-only motion. Every selector is decorative or an existing control;
 * no tween hides text, pins a section, captures scroll or moves the click target.
 */
export default function StudioInteractions() {
  useEffect(() => {
    const root = document.getElementById("main-content");
    if (!root) return;

    const preference = window.matchMedia(noMotion);
    let alive = true;
    let generation = 0;
    let context: ReturnType<typeof gsap.matchMedia> | null = null;

    const rebuild = () => {
      const run = ++generation;
      context?.revert();
      context = null;
      if (preference.matches) return;

      void loadGsap().then(() => {
        if (!alive || generation !== run || preference.matches) return;
        const mm = gsap.matchMedia();
        context = mm;
        mm.add({ motion: "(prefers-reduced-motion: no-preference)", pointer: finePointer }, (scope) => {
          if (!scope.conditions?.motion) return;
          const desktop = scope.conditions.pointer;
          const dispose: (() => void)[] = [];

          const hero = root.querySelector<HTMLElement>("#hero");
          const artwork = hero?.querySelector<HTMLElement>("[data-studio-hero-art]");
          const radar = hero?.querySelector<SVGElement>("[data-studio-radar]");
          const trace = hero?.querySelector<SVGPathElement>("[data-studio-trace]");

          if (hero && artwork && trace && radar) {
            if (desktop) {
              gsap.to(artwork, {
                y: 48, scale: 1.045, ease: "none",
                scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.38 },
              });
              gsap.to(radar, {
                rotate: 27, transformOrigin: "50% 50%", ease: "none",
                scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.5 },
              });
              const x = gsap.quickTo(radar, "x", { duration: 0.58, ease: "power3.out" });
              const y = gsap.quickTo(radar, "y", { duration: 0.58, ease: "power3.out" });
              const move = (event: PointerEvent) => {
                if (event.pointerType !== "mouse") return;
                const box = hero.getBoundingClientRect();
                x(clamp((event.clientX - box.left) / box.width * 2 - 1) * 12);
                y(clamp((event.clientY - box.top) / box.height * 2 - 1) * 9);
              };
              const reset = () => { x(0); y(0); };
              hero.addEventListener("pointermove", move, { passive: true });
              hero.addEventListener("pointerleave", reset);
              dispose.push(() => {
                hero.removeEventListener("pointermove", move);
                hero.removeEventListener("pointerleave", reset);
                x.tween.kill();
                y.tween.kill();
                gsap.set(radar, { clearProps: "transform" });
              });
            }
            // This is an etched line drawn into place once. Text is visible throughout.
            gsap.fromTo(trace, { strokeDashoffset: 1 }, {
              strokeDashoffset: 0, duration: 0.95, ease: "power2.out",
              scrollTrigger: { trigger: artwork, start: "top 85%", once: true },
            });
          }

          const service = root.querySelector<HTMLElement>(".sg-section");
          if (service) {
            const links = [...service.querySelectorAll<HTMLAnchorElement>(".sg-card")];
            const markers = [...service.querySelectorAll<SVGGElement>("[data-studio-node]")];
            const signal = service.querySelector<SVGLineElement>("[data-studio-service-signal]");
            let focused: number | null = null;
            let pointed: number | null = null;

            const show = () => {
              const next = focused ?? pointed;
              if (next == null) delete service.dataset.studioService;
              else service.dataset.studioService = String(next + 1);
              if (signal) {
                const target = next == null ? undefined : markers[next]?.querySelector("circle");
                gsap.to(signal, {
                  attr: { x2: target?.getAttribute("cx") ?? "207", y2: target?.getAttribute("cy") ?? "48" },
                  duration: 0.48, ease: "power3.out", overwrite: true,
                });
              }
              markers.forEach((m, i) => {
                m.toggleAttribute("data-studio-lit", i === next);
                gsap.to(m, { scale: i === next ? 1.35 : 1, duration: 0.28,
                  transformOrigin: "50% 50%", ease: "power2.out", overwrite: true });
              });
            };

            links.forEach((link, index) => {
              const enter = () => { pointed = index; show(); };
              const leave = () => { pointed = null; show(); };
              const focus = () => { focused = index; show(); };
              const blur = () => { focused = null; show(); };
              if (desktop) {
                link.addEventListener("pointerenter", enter);
                link.addEventListener("pointerleave", leave);
              }
              link.addEventListener("focus", focus);
              link.addEventListener("blur", blur);
              dispose.push(() => {
                link.removeEventListener("pointerenter", enter);
                link.removeEventListener("pointerleave", leave);
                link.removeEventListener("focus", focus);
                link.removeEventListener("blur", blur);
              });
            });
            dispose.push(() => {
              delete service.dataset.studioService;
              for (const node of markers) node.removeAttribute("data-studio-lit");
              gsap.killTweensOf(markers);
              gsap.set(markers, { clearProps: "transform" });
              if (signal) {
                gsap.killTweensOf(signal);
                signal.setAttribute("x2", "207");
                signal.setAttribute("y2", "48");
              }
            });
          }

          if (desktop) {
            root.querySelectorAll<HTMLElement>(".atlas-work-cover").forEach((cover) => {
              const image = cover.querySelector<HTMLElement>("img");
              if (!image) return;
              const moveX = gsap.quickTo(image, "x", { duration: 0.55, ease: "power3.out" });
              const moveY = gsap.quickTo(image, "y", { duration: 0.55, ease: "power3.out" });
              const zoom = gsap.quickTo(image, "scale", { duration: 0.48, ease: "power3.out" });
              const card = cover.closest<HTMLElement>(".case-study-card");
              const move = (e: PointerEvent) => {
                if (e.pointerType !== "mouse") return;
                const bounds = cover.getBoundingClientRect();
                moveX(clamp((e.clientX - bounds.left) / bounds.width * 2 - 1) * 7);
                moveY(clamp((e.clientY - bounds.top) / bounds.height * 2 - 1) * 5);
                zoom(1.085);
              };
              const reset = () => { moveX(0); moveY(0); zoom(1); };
              const focus = () => zoom(1.035);
              cover.addEventListener("pointermove", move, { passive: true });
              cover.addEventListener("pointerleave", reset);
              card?.addEventListener("focus", focus);
              card?.addEventListener("blur", reset);
              dispose.push(() => {
                cover.removeEventListener("pointermove", move);
                cover.removeEventListener("pointerleave", reset);
                card?.removeEventListener("focus", focus);
                card?.removeEventListener("blur", reset);
                moveX.tween.kill(); moveY.tween.kill(); zoom.tween.kill();
                gsap.set(image, { clearProps: "transform" });
              });
            });
          }

          const process = root.querySelector<HTMLElement>(".process-section-v2");
          const timeline = process?.querySelector<HTMLElement>(".ps-timeline");
          const gauge = process?.querySelector<HTMLElement>("[data-studio-process-gauge]");
          const steps = timeline ? [...timeline.querySelectorAll<HTMLElement>(".ps-row")] : [];
          if (process && timeline && gauge && steps.length) {
            const lines = [...timeline.querySelectorAll<HTMLElement>(".ps-connector-line")];
            const front = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: { trigger: timeline, start: "top 66%", end: "bottom 55%", scrub: desktop ? 0.24 : true },
            });
            front.fromTo(gauge, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
            const n = Math.max(1, lines.length);
            lines.forEach((line, i) => front.fromTo(line, { scaleY: 0 }, { scaleY: 1, duration: 1 / n }, i / n));
            let last = -1;
            const indexTrigger = ScrollTrigger.create({
              trigger: timeline,
              start: "top 66%",
              end: "bottom 55%",
              onUpdate: ({ progress }) => {
                const next = Math.min(steps.length - 1, Math.floor(progress * steps.length));
                if (next === last) return;
                last = next;
                process.dataset.studioStage = String(next + 1);
                steps.forEach((step, i) => step.toggleAttribute("data-studio-current", i === next));
              },
            });
            dispose.push(() => {
              indexTrigger.kill();
              delete process.dataset.studioStage;
              steps.forEach((step) => step.removeAttribute("data-studio-current"));
            });
          }

          root.dataset.studioMotion = desktop ? "desktop" : "touch";
          return () => {
            delete root.dataset.studioMotion;
            dispose.forEach((fn) => fn());
          };
        }, root);
      }).catch(() => {
        // Motion is an enhancement; leave the server-rendered website usable.
      });
    };

    preference.addEventListener("change", rebuild);
    rebuild();
    return () => {
      alive = false;
      generation += 1;
      preference.removeEventListener("change", rebuild);
      context?.revert();
    };
  }, []);
  return null;
}
