"use client";
import type { CSSProperties } from "react";
import Link from "next/link";



const services = [
  { href: "/services/seo",              title: "SEO Services",          desc: "Improve qualified search visibility with technical SEO, content strategy, and authority building.",             color: "#2563EB", num: "01" },
  { href: "/services/ppc",              title: "PPC & Google Ads",      desc: "Data-driven paid campaigns with AI bid optimization for maximum ROAS across Google and Meta.",                  color: "#4338CA", num: "02" },
  { href: "/services/social-media",     title: "Social Media Marketing",desc: "Build audience, drive engagement, and convert followers into customers across all platforms.",                  color: "#7C3AED", num: "03" },
  { href: "/services/web-design",       title: "Web Design & Dev",      desc: "High-converting websites and landing pages built for speed, SEO, and beautiful UX.",                           color: "#2563EB", num: "04" },
  { href: "/services/content-marketing",title: "Content Marketing",     desc: "AI-written, human-refined content that ranks, educates, and drives qualified traffic.",                         color: "#4338CA", num: "05" },
  { href: "/services",                  title: "Analytics & Reporting", desc: "Real-time dashboards, weekly reports, and AI-powered insights that actually make sense.",                       color: "#7C3AED", num: "06" },
];

const icons = [
  <svg key="seo" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>,
  <svg key="ppc" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="22,7 13.5,15.5 8.5,10.5 2,17"/><polyline points="16,7 22,7 22,13"/></svg>,
  <svg key="social" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>,
  <svg key="web" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
  <svg key="content" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>,
  <svg key="analytics" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>,
];

const nodes = [[207,24], [336,97], [336,216], [207,290], [78,216], [78,97]];

export default function ServicesGrid() {
  return (
    <section
      className="sg-section section-padding"
      style={{ background: "var(--color-bg-dark)" }}
    >
      <div className="container">
        <div className="section-center-header">
          <span className="section-label sg-label">What We Do</span>
          <h2 className="sg-heading">
            What We Do <span className="gradient-text-mint">Best</span>
          </h2>
          <p className="section-subtitle">
            Six core disciplines. One integrated strategy. Measurable results.
          </p>
          <svg className="studio-service-map" viewBox="0 0 420 315" fill="none" aria-hidden="true">
            <path className="studio-map-guide" d="m207 24 129 73v119l-129 74-129-74V97zM207 54l101 59v88l-101 59-101-59v-88zM207 90l70 39v56l-70 40-70-40v-56zM78 97l129 71 129-71m-129 71v122" />
            <line className="studio-map-signal" data-studio-service-signal x1="207" y1="158" x2="207" y2="48" />
            <circle cx="207" cy="158" r="10" className="studio-map-center" />
            {nodes.map(([x, y], i) => (
              <g key={i} data-studio-node className="studio-map-node">
                <circle cx={x} cy={y} r="11" />
                <circle cx={x} cy={y} r="4" />
              </g>
            ))}
          </svg>
        </div>

        <div className="sg-grid">
          {services.map((s, i) => (
            <div key={s.title} className="sg-wrap" style={{ "--service-color": s.color } as CSSProperties}>
              <Link href={s.href} className="sg-card sheen lift">
                {/* Number */}
                <span className="sg-card-num" style={{ color: s.color }}>{s.num}</span>

                {/* Top row */}
                <div className="sg-card-top">
                  <div className="sg-icon" style={{ color: s.color, background: `${s.color}14` }}>
                    {icons[i]}
                  </div>
                  <svg className="sg-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M7 17L17 7M17 7H7M17 7v10"/>
                  </svg>
                </div>

                <h3 className="sg-title">{s.title}</h3>
                <p className="sg-desc">{s.desc}</p>

                {/* Bottom tag */}
                <span className="sg-cta" style={{ color: s.color }}>
                  Explore Service
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>

                {/* Hover accent */}
                <div className="sg-card-glow" style={{ background: `radial-gradient(circle at 30% 30%, ${s.color}18, transparent 60%)` }} />
                <div className="sg-card-border-top" style={{ background: `linear-gradient(90deg, ${s.color}90, transparent)` }} />
              </Link>
            </div>
          ))}
        </div>

        {/* View all services link */}
        <div className="sg-footer">
          <Link href="/services" className="sg-all-link">
            View All 14 Services
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </Link>
        </div>
      </div>

      <style>{`
        /* ── Section ─────────────────────────────────────────────── */
        .sg-section { overflow: hidden; }
        .section-center-header { text-align: center; margin-bottom: 3.5rem; }
        .section-subtitle { color: var(--color-text-secondary); max-width: 500px; margin: 1rem auto 0; }

        /* ── Heading ─────────────────────────────────────────────── */
        .sg-heading {
          font-size: clamp(1.9rem, 3.2vw, 2.75rem);
          font-weight: 700; letter-spacing: -0.03em; line-height: 1.15;
          font-family: var(--font-display);
        }

        /* ── Grid ────────────────────────────────────────────────── */
        .sg-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.25rem;
        }

        /* ── Wrap (magnetic host) ─────────────────────────────────── */
        .sg-wrap {
          position: relative;
          border-radius: 20px;
          perspective: 900px;
        }

        /* ── Card ────────────────────────────────────────────────── */
        .sg-card {
          position: relative;
          display: flex; flex-direction: column; gap: 0.875rem;
          padding: 1.875rem 1.875rem 1.625rem;
          background: var(--color-bg-card);
          border: 1px solid rgba(15, 23, 42, 0.07);
          border-radius: 20px;
          text-decoration: none; overflow: hidden;
          transform-style: preserve-3d;
          transition: border-color 0.3s ease;
          will-change: transform;
        }
        .sg-wrap:hover .sg-card {
          border-color: color-mix(in srgb, var(--service-color) 28%, transparent);
        }
        .sg-wrap:hover .sg-card-border-top { opacity: 1; }
        .sg-wrap:hover .sg-card-glow { opacity: 1; }
        .sg-wrap:hover .sg-arrow {
          opacity: 1;
          transform: translateX(3px) translateY(-3px);
        }
        .sg-wrap:hover .sg-icon {
          transform: translateZ(20px) scale(1.08);
        }

        /* Card decorative elements */
        .sg-card-glow {
          position: absolute; inset: 0; pointer-events: none;
          opacity: 0; transition: opacity 0.3s ease;
        }
        .sg-card-border-top {
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          border-radius: 2px 2px 0 0;
          opacity: 0; transition: opacity 0.3s ease;
        }

        /* Card number */
        .sg-card-num {
          font-size: 0.65rem; font-weight: 700; letter-spacing: 0.08em;
          font-family: var(--font-mono); opacity: 0.6;
        }

        /* Top row */
        .sg-card-top {
          display: flex; align-items: flex-start; justify-content: space-between;
        }
        .sg-icon {
          width: 56px; height: 56px;
          display: flex; align-items: center; justify-content: center;
          border-radius: 14px;
          transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
          transform-style: preserve-3d;
        }
        .sg-arrow {
          color: rgba(15, 23, 42, 0.4);
          opacity: 0;
          transition: opacity 0.25s ease, transform 0.25s ease;
          flex-shrink: 0;
        }

        .sg-title {
          font-size: 1.08rem; font-weight: 800;
          color: var(--color-text-primary);
          font-family: var(--font-display); letter-spacing: -0.01em;
        }
        .sg-desc {
          font-size: 0.83rem; color: var(--color-text-secondary);
          line-height: 1.65; flex: 1;
        }
        .sg-cta {
          display: flex; align-items: center; gap: 5px;
          font-size: 0.78rem; font-weight: 700;
          font-family: var(--font-display); letter-spacing: -0.01em;
          transition: gap 0.2s ease;
        }
        .sg-wrap:hover .sg-cta { gap: 8px; }

        /* ── Footer ──────────────────────────────────────────────── */
        .sg-footer { display: flex; justify-content: center; margin-top: 2.5rem; }
        .sg-all-link {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 0.75rem 1.75rem;
          background: rgba(15, 23, 42, 0.05);
          border: 1px solid rgba(15, 23, 42, 0.12);
          border-radius: 100px;
          color: var(--color-text-secondary);
          font-size: 0.875rem; font-weight: 600;
          text-decoration: none;
          transition: all 0.25s ease;
          font-family: var(--font-display);
        }
        .sg-all-link:hover {
          background: rgba(15, 23, 42, 0.08);
          border-color: rgba(37,99,235,0.3);
          color: #2563EB;
          gap: 12px;
        }

        /* ── Responsive ──────────────────────────────────────────── */
        @media (max-width: 900px) {
          .sg-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 600px) {
          .sg-grid { grid-template-columns: 1fr; gap: 1rem; }
          .section-center-header { margin-bottom: 2.5rem; }
          .sg-card { padding: 1.5rem; }
        }
        @media (max-width: 480px) {
          .sg-card { padding: 1.25rem; gap: 0.75rem; }
        }
      `}</style>
    </section>
  );
}
