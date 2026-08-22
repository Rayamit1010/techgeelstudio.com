"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const services = [
  { href: "/services/seo", title: "SEO Services", desc: "Rank #1 on Google with AI-powered technical SEO, content strategy, and authority building.", color: "#0AFF9D" },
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

export default function ServicesGrid() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <section className="section-padding" ref={ref as React.RefObject<HTMLElement>} style={{ background: "var(--color-bg-dark)" }}>
      <div className="container">
        <div className="section-center-header">
          <span className="section-label">What We Do</span>
          <h2>What We Do <span className="gradient-text-mint">Best</span></h2>
          <p className="section-subtitle">Six core disciplines. One integrated strategy. Measurable results.</p>
        </div>
        <div className="services-grid">
          {services.map((s, i) => (
            <motion.div
              key={s.title}
              className="svc-card-wrap"
              style={{ "--svc-color": s.color } as React.CSSProperties}
              initial={{ opacity: 0, y: 60 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.1, duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
            >
              <Link href={s.href} className="service-card">
                <div className="service-card__icon" style={{ color: s.color, background: `${s.color}18` }}>{icons[i]}</div>
                <h3 className="service-card__title">{s.title}</h3>
                <p className="service-card__desc">{s.desc}</p>
                <span className="service-card__cta" style={{ color: s.color }}>Learn More →</span>
                <div className="service-card__glow" style={{ background: `radial-gradient(circle at 30% 30%, ${s.color}22, transparent 65%)` }} />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
      <style>{`
        .section-center-header { text-align: center; margin-bottom: 4rem; }
        .section-subtitle { color: var(--color-text-secondary); max-width: 500px; margin: 1rem auto 0; }
        .services-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }

        /* ── Animated gradient-border wrapper (A7) ──────────────────────── */
        @property --grad-angle {
          syntax: '<angle>';
          initial-value: 0deg;
          inherits: false;
        }
        @keyframes spin-border {
          0%   { --grad-angle: 0deg; }
          100% { --grad-angle: 360deg; }
        }
        .svc-card-wrap {
          position: relative;
          border-radius: var(--radius-lg);
          isolation: isolate;
        }
        .svc-card-wrap::before {
          content: "";
          position: absolute;
          inset: -1.5px;
          border-radius: calc(var(--radius-lg) + 1.5px);
          background: conic-gradient(
            from var(--grad-angle),
            var(--svc-color, #0AFF9D) 0deg,
            #7B2FFF 120deg,
            #FF3CAC 240deg,
            var(--svc-color, #0AFF9D) 360deg
          );
          z-index: -1;
          opacity: 0;
          transition: opacity 0.4s ease;
          animation: spin-border 3s linear infinite paused;
        }
        .svc-card-wrap:hover::before {
          opacity: 1;
          animation-play-state: running;
        }
        /* ────────────────────────────────────────────────────────────────── */

        .service-card {
          position: relative; display: flex; flex-direction: column; gap: 1rem;
          padding: 2rem;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          text-decoration: none; overflow: hidden;
          transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s;
        }
        .service-card:hover {
          border-color: transparent;
          transform: translateY(-5px);
          box-shadow: 0 24px 60px rgba(0,0,0,0.35);
        }
        .service-card__icon { width: 60px; height: 60px; display: flex; align-items: center; justify-content: center; border-radius: var(--radius-md); }
        .service-card__title { font-size: 1.1rem; font-weight: 700; color: var(--color-text-primary); }
        .service-card__desc { font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.6; flex: 1; }
        .service-card__cta { font-size: 0.875rem; font-weight: 600; }
        .service-card__glow { position: absolute; inset: 0; opacity: 0; transition: opacity 0.3s; pointer-events: none; }
        .service-card:hover .service-card__glow { opacity: 1; }
        @media(max-width:900px){ .services-grid{ grid-template-columns: repeat(2, 1fr); } }
        @media(max-width:600px){ .services-grid{ grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}
