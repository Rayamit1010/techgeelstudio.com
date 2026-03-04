"use client";
import { useEffect, useRef } from "react";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({ x: 0, y: 0 });
  const ringPosRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    // Don't show on touch devices
    if (window.matchMedia("(hover: none)").matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const LERP = 0.12;

    const onMouseMove = (e: MouseEvent) => {
      posRef.current = { x: e.clientX, y: e.clientY };
      dot.style.transform = `translate(${e.clientX - 4}px, ${e.clientY - 4}px)`;
    };

    const animate = () => {
      ringPosRef.current.x += (posRef.current.x - ringPosRef.current.x) * LERP;
      ringPosRef.current.y += (posRef.current.y - ringPosRef.current.y) * LERP;
      ring.style.transform = `translate(${ringPosRef.current.x - 20}px, ${ringPosRef.current.y - 20}px)`;
      rafRef.current = requestAnimationFrame(animate);
    };

    const onHoverStart = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isClickable = target.closest("a, button, [role='button'], .hoverable");
      const isImage = target.closest("img, .portfolio-card");

      if (isImage) {
        ring.classList.add("cursor-ring--view");
        ring.classList.remove("cursor-ring--link");
      } else if (isClickable) {
        ring.classList.add("cursor-ring--link");
        ring.classList.remove("cursor-ring--view");
        dot.style.opacity = "0";
      } else {
        ring.classList.remove("cursor-ring--link", "cursor-ring--view");
        dot.style.opacity = "1";
      }
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseover", onHoverStart);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseover", onHoverStart);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <>
      <style>{`
        .cursor-dot {
          position: fixed;
          top: 0; left: 0;
          width: 8px; height: 8px;
          background: #0AFF9D;
          border-radius: 50%;
          pointer-events: none;
          z-index: 99999;
          transition: opacity 0.2s;
          will-change: transform;
        }
        .cursor-ring {
          position: fixed;
          top: 0; left: 0;
          width: 40px; height: 40px;
          border: 2px solid rgba(10,255,157,0.6);
          border-radius: 50%;
          pointer-events: none;
          z-index: 99998;
          will-change: transform;
          transition: width 0.3s, height 0.3s, border-color 0.3s, background 0.3s;
        }
        .cursor-ring--link {
          width: 56px; height: 56px;
          border-color: rgba(10,255,157,0.9);
          background: rgba(10,255,157,0.05);
        }
        .cursor-ring--view {
          width: 72px; height: 72px;
          border-color: rgba(123,47,255,0.8);
          background: rgba(123,47,255,0.08);
        }
        .cursor-ring--view::after {
          content: 'View';
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #F0F0FF;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.05em;
        }
        @media (hover: none) {
          .cursor-dot, .cursor-ring { display: none; }
        }
      `}</style>
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring" />
    </>
  );
}
