"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

export default function CtaBanner() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.2 });
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let t = 0;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      // Animated gradient orbs
      const orbs = [
        { x: 0.2 + 0.15 * Math.sin(t * 0.5), y: 0.4 + 0.2 * Math.cos(t * 0.3), r: 0.35, color: "rgba(10,255,157,0.12)" },
        { x: 0.7 + 0.1 * Math.cos(t * 0.4), y: 0.5 + 0.15 * Math.sin(t * 0.6), r: 0.3, color: "rgba(123,47,255,0.15)" },
        { x: 0.5 + 0.2 * Math.sin(t * 0.7), y: 0.2 + 0.1 * Math.cos(t * 0.5), r: 0.2, color: "rgba(255,60,172,0.1)" },
      ];

      orbs.forEach((orb) => {
        const grd = ctx.createRadialGradient(
          orb.x * width, orb.y * height, 0,
          orb.x * width, orb.y * height, orb.r * Math.max(width, height)
        );
        grd.addColorStop(0, orb.color);
        grd.addColorStop(1, "transparent");
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, width, height);
      });

      t += 0.008;
      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <section className="cta-banner" ref={ref as React.RefObject<HTMLElement>}>
      <canvas ref={canvasRef} className="cta-canvas" aria-hidden="true" />
      <div className="cta-noise" aria-hidden="true" />

      <div className="container cta-inner">
        <motion.div
          className="cta-content"
          initial={{ opacity: 0, y: 50 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="cta-badge">
            <span>⏰</span>
            <span>Limited Availability — Only 3 Strategy Slots Left This Month</span>
          </div>

          <h2 className="cta-headline">
            Stop Losing Revenue to <span className="gradient-text-mint">Competitors</span>
          </h2>

          <p className="cta-subtext">
            While you wait, your competitors are ranking higher, spending smarter, and stealing your customers.
            Book a free 30-minute strategy call — get a custom 90-day growth roadmap built for your business.
          </p>

          <div className="cta-actions">
            <Link href="/contact" className="btn btn-primary btn-lg">
              Claim My Free Strategy Call →
            </Link>
            <Link href="/portfolio" className="btn btn-ghost btn-lg">
              See Client Results
            </Link>
          </div>

          <div className="cta-slots">
            <div className="cta-slots__bar">
              <div className="cta-slots__fill" />
            </div>
            <span className="cta-slots__text">⚡ 3 of 5 slots filled this week</span>
          </div>

          <div className="cta-trust">
            <div className="trust-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0AFF9D" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              <span>No long-term contracts</span>
            </div>
            <div className="trust-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0AFF9D" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              <span>Results in 90 days — guaranteed</span>
            </div>
            <div className="trust-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0AFF9D" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              <span>Free month if targets aren&apos;t met</span>
            </div>
          </div>
        </motion.div>
      </div>

      <style>{`
        .cta-banner {
          position: relative;
          padding: 8rem 0;
          background: linear-gradient(135deg, #050510 0%, #0D0525 50%, #050510 100%);
          overflow: hidden;
        }
        .cta-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }
        .cta-noise {
          position: absolute;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E");
          pointer-events: none;
          opacity: 0.4;
        }
        .cta-inner {
          position: relative;
          z-index: 1;
          display: flex;
          justify-content: center;
        }
        .cta-content {
          text-align: center;
          max-width: 720px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2rem;
        }
        .cta-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.4rem 1.25rem;
          background: rgba(10,255,157,0.08);
          border: 1px solid rgba(10,255,157,0.25);
          border-radius: 100px;
          font-size: 0.8rem;
          color: #0AFF9D;
          font-weight: 500;
        }
        .cta-headline {
          font-size: clamp(2rem, 5vw, 3.5rem);
          font-weight: 800;
          line-height: 1.15;
          color: var(--color-text-primary);
        }
        .cta-subtext {
          font-size: 1.1rem;
          color: var(--color-text-secondary);
          line-height: 1.7;
          max-width: 560px;
        }
        .cta-actions {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
          justify-content: center;
        }
        .cta-slots { display: flex; align-items: center; gap: 12px; margin-top: -0.75rem; }
        .cta-slots__bar { flex: 0 0 120px; height: 6px; background: rgba(255,255,255,0.08); border-radius: 99px; overflow: hidden; }
        .cta-slots__fill { height: 100%; width: 60%; background: linear-gradient(90deg, #FF3CAC, #7B2FFF); border-radius: 99px; animation: slot-fill 1.5s ease-out forwards; }
        @keyframes slot-fill { from { width: 0 } to { width: 60% } }
        .cta-slots__text { font-size: 0.78rem; color: #FF3CAC; font-weight: 600; }
        .cta-trust {
          display: flex;
          gap: 1.5rem;
          flex-wrap: wrap;
          justify-content: center;
        }
        .trust-item {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.8rem;
          color: var(--color-text-secondary);
        }
        .btn-lg { padding: 1rem 2.25rem; font-size: 1rem; }
        @media(max-width: 600px) {
          .cta-banner { padding: 5rem 0; }
          .cta-actions { flex-direction: column; align-items: stretch; }
          .cta-trust { flex-direction: column; align-items: center; }
          .cta-slots { flex-direction: column; gap: 6px; }
        }
      `}</style>
    </section>
  );
}
