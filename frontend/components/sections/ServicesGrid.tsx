"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useRef, useState, type MouseEvent as ReactMouseEvent } from "react";

const services = [
  { href: "/services/seo", title: "SEO Services", desc: "Improve qualified search visibility with technical SEO, content strategy, and authority building.", color: "#0AFF9D" },
  { href: "/services/ppc", title: "PPC & Google Ads", desc: "Data-driven paid campaigns with AI bid optimization for maximum ROAS across Google and Meta.", color: "#7B2FFF" },
  { href: "/services/social-media", title: "Social Media Marketing", desc: "Build audience, drive engagement, and convert followers into customers across all platforms.", color: "#FF3CAC" },
  { href: "/services/web-design", title: "Web Design & Dev", desc: "High-converting websites and landing pages built for speed, SEO, and beautiful UX.", color: "#0AFF9D" },
  { href: "/services/content-marketing", title: "Content Marketing", desc: "AI-written, human-refined content that ranks, educates, and drives qualified traffic.", color: "#7B2FFF" },
  { href: "/services", title: "Analytics & Reporting", desc: "Real-time dashboards, weekly reports, and AI-powered insights that actually make sense.", color: "#FF3CAC" },
];

const icons = [
  <svg key="seo" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>,
  <svg key="ppc" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="22,7 13.5,15.5 8.5,10.5 2,17"/><polyline points="16,7 22,7 22,13"/></svg>,
  <svg key="social" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>,
  <svg key="web" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
  <svg key="content" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>,
  <svg key="analytics" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>,
];

interface TiltState { rx: number; ry: number; mx: number; my: number; active: boolean }

function TiltCard({ children, color, delay, isVisible }: {
  children: React.ReactNode;
  color: string;
  delay: number;
  isVisible: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState<TiltState>({ rx: 0, ry: 0, mx: 50, my: 50, active: false });

  function onMouseMove(e: ReactMouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const { left, top, width, height } = el.getBoundingClientRect();
    const nx = (e.clientX - left) / width;   // 0–1
    const ny = (e.clientY - top) / height;   // 0–1
    setT({
      rx: (ny - 0.5) * -20,   // rotateX: tilt forward/back
      ry: (nx - 0.5) * 20,    // rotateY: tilt left/right
      mx: nx * 100,
      my: ny * 100,
      active: true,
    });
  }

  function onMouseLeave() {
    setT({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      animate={isVisible ? { opacity: 1, y: 0 } : {}}
      transition={{ delay, duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
    >
      <div
        ref={ref}
        className="tilt-outer"
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        style={{
          transform: `perspective(900px) rotateX(${t.rx}deg) rotateY(${t.ry}deg) scale(${t.active ? 1.03 : 1})`,
          transition: t.active
            ? "transform 0.08s linear"
            : "transform 0.55s cubic-bezier(0.34,1.56,0.64,1)",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Dynamic spotlight glow that follows cursor */}
        <div
          className="tilt-spotlight"
          style={{ background: `radial-gradient(circle at ${t.mx}% ${t.my}%, ${color}28, transparent 55%)` }}
        />
        {/* Depth shadow that intensifies with tilt */}
        <div
          className="tilt-depth-shadow"
          style={{
            opacity: t.active ? 1 : 0,
            boxShadow: `0 ${20 + Math.abs(t.rx) * 2}px ${60 + Math.abs(t.ry) * 3}px ${color}22`,
          }}
        />
        {children}
      </div>
    </motion.div>
  );
}

export default function ServicesGrid() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <section className="section-padding" ref={ref as React.RefObject<HTMLElement>} style={{ background: "var(--color-bg-dark)" }}>
      <div className="container">
        <motion.div
          className="section-center-header"
          initial={{ opacity: 0, y: 30 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <span className="section-label">What We Do</span>
          <h2>What We Do <span className="gradient-text-mint">Best</span></h2>
          <p className="section-subtitle">Six core disciplines. One integrated strategy. Measurable results.</p>
        </motion.div>

        <div className="services-grid">
          {services.map((s, i) => (
            <TiltCard key={s.title} color={s.color} delay={i * 0.09} isVisible={isVisible}>
              <Link href={s.href} className="service-card">
                <div className="service-card__icon" style={{ color: s.color, background: `${s.color}18` }}>{icons[i]}</div>
                <h3 className="service-card__title">{s.title}</h3>
                <p className="service-card__desc">{s.desc}</p>
                <span className="service-card__cta" style={{ color: s.color }}>Learn More →</span>
                {/* Z-elevated accent line on card top */}
                <div className="service-card__top-line" style={{ background: `linear-gradient(90deg, ${s.color}80, transparent)` }} />
              </Link>
            </TiltCard>
          ))}
        </div>
      </div>

      <style>{`
        .section-center-header { text-align: center; margin-bottom: 4rem; }
        .section-subtitle { color: var(--color-text-secondary); max-width: 500px; margin: 1rem auto 0; }
        .services-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }

        /* Tilt container */
        .tilt-outer { position: relative; border-radius: var(--radius-lg); }
        .tilt-spotlight {
          position: absolute; inset: 0; border-radius: inherit;
          pointer-events: none; z-index: 1; transition: background 0.08s linear;
        }
        .tilt-depth-shadow {
          position: absolute; inset: 0; border-radius: inherit;
          pointer-events: none; transition: opacity 0.3s, box-shadow 0.08s linear;
        }

        /* Card */
        .service-card {
          position: relative; display: flex; flex-direction: column; gap: 1rem;
          padding: 2rem; background: var(--color-bg-card); border: 1px solid var(--color-border);
          border-radius: var(--radius-lg); text-decoration: none; overflow: hidden;
          transition: border-color 0.3s; transform-style: preserve-3d;
        }
        .tilt-outer:hover .service-card { border-color: var(--color-border-glow); }
        .service-card__top-line {
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          opacity: 0; transition: opacity 0.3s;
        }
        .tilt-outer:hover .service-card__top-line { opacity: 1; }
        .service-card__icon {
          width: 60px; height: 60px; display: flex; align-items: center;
          justify-content: center; border-radius: var(--radius-md);
          transform: translateZ(20px); /* pops out in 3D */
        }
        .service-card__title {
          font-size: 1.1rem; font-weight: 700; color: var(--color-text-primary);
          transform: translateZ(12px);
        }
        .service-card__desc {
          font-size: 0.875rem; color: var(--color-text-secondary);
          line-height: 1.6; flex: 1;
        }
        .service-card__cta {
          font-size: 0.875rem; font-weight: 600;
          transform: translateZ(8px);
        }

        @media(max-width:900px){ .services-grid{ grid-template-columns: repeat(2, 1fr); } }
        @media(max-width:600px){
          .services-grid{ grid-template-columns: 1fr; }
          .section-center-header { margin-bottom: 2.5rem; }
          .service-card { padding: 1.5rem; }
        }
        @media(max-width:480px){
          .service-card { padding: 1.25rem; gap: 0.75rem; }
        }
      `}</style>
    </section>
  );
}
