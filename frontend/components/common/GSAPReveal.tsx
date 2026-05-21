"use client";
/**
 * GSAPReveal — wraps any children with a GSAP ScrollTrigger reveal.
 *
 * <GSAPReveal variant="fade-up" delay={0.1}>
 *   <p>Content</p>
 * </GSAPReveal>
 */
import React, { useRef, type ReactNode } from "react";
import { useGSAPWithRef, gsap, ScrollTrigger } from "@/hooks/useGSAP";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

type Variant =
  | "fade-up"
  | "fade-down"
  | "fade-left"
  | "fade-right"
  | "scale-up"
  | "scale-down"
  | "clip-up";

interface Props {
  children: ReactNode;
  variant?: Variant;
  delay?: number;
  duration?: number;
  stagger?: number;
  threshold?: number;
  className?: string;
  style?: React.CSSProperties;
  as?: keyof React.JSX.IntrinsicElements;
}

const VARIANTS: Record<Variant, { from: gsap.TweenVars; to: gsap.TweenVars }> = {
  "fade-up":    { from: { opacity: 0, y: 48 },       to: { opacity: 1, y: 0 } },
  "fade-down":  { from: { opacity: 0, y: -48 },      to: { opacity: 1, y: 0 } },
  "fade-left":  { from: { opacity: 0, x: -60 },      to: { opacity: 1, x: 0 } },
  "fade-right": { from: { opacity: 0, x: 60 },       to: { opacity: 1, x: 0 } },
  "scale-up":   { from: { opacity: 0, scale: 0.85 }, to: { opacity: 1, scale: 1 } },
  "scale-down": { from: { opacity: 0, scale: 1.08 }, to: { opacity: 1, scale: 1 } },
  "clip-up":    {
    from: { clipPath: "inset(100% 0 0 0)", opacity: 1 },
    to:   { clipPath: "inset(0% 0 0 0)",  opacity: 1 },
  },
};

export default function GSAPReveal({
  children,
  variant = "fade-up",
  delay = 0,
  duration = 0.7,
  stagger,
  threshold = 0.2,
  className,
  style,
  as: Tag = "div",
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAPWithRef(
    () => {
      if (!ref.current) return;
      const { from, to } = VARIANTS[variant];
      const targets = stagger ? ref.current.children : ref.current;

      gsap.fromTo(targets, from, {
        ...to,
        duration,
        delay,
        ease: "power3.out",
        stagger: stagger ?? 0,
        scrollTrigger: {
          trigger: ref.current,
          start: `top ${100 - threshold * 100}%`,
          toggleActions: "play none none none",
        },
      });
    },
    ref as React.RefObject<HTMLElement>,
    []
  );

  return (
    // @ts-expect-error dynamic tag
    <Tag ref={ref} className={className} style={style}>
      {children}
    </Tag>
  );
}
