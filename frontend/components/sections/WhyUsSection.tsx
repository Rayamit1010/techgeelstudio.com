"use client";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { useRef } from "react";

const advantages = [
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
      </svg>
    ),
    color: "#0AFF9D",
    title: "AI-First Methodology",
    desc: "We don't bolt AI on as an afterthought. Every strategy, every campaign, every piece of content starts with AI-powered analysis and is refined by human expertise.",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
    color: "#7B2FFF",
    title: "Fast, Structured Onboarding",
    desc: "We start with access, measurement, and priority mapping so the first sprint focuses on the work most likely to move pipeline.",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
      </svg>
    ),
    color: "#FF3CAC",
    title: "Transparent ROI Reporting",
    desc: "Real-time dashboards. Weekly reports that show exactly what's working and what isn't. No vanity metrics — only revenue, leads, and conversions that matter to your business.",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
    color: "#0AFF9D",
    title: "Dedicated Growth Team",
    desc: "Your dedicated team of a strategist, SEO specialist, paid media expert, and content writer — all focused on your account. No junior employees, no outsourcing.",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    ),
    color: "#7B2FFF",
    title: "No Lock-in Contracts",
    desc: "Flexible engagement models. We earn your business through clarity, useful delivery, and transparent reporting instead of long lock-ins.",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
      </svg>
    ),
    color: "#FF3CAC",
    title: "Measurable Growth Roadmaps",
    desc: "Every engagement is tied to a 90-day roadmap, baseline metrics, experiments, and clear next actions so progress is visible early.",
  },
];

export default function WhyUsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const isVisible = useInView(sectionRef, { once: true, amount: 0.1 });

  // Scroll-driven parallax for header elements
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const headerY = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const statY = useTransform(scrollYProgress, [0, 1], [30, -90]);
  const bgOrb1Y = useTransform(scrollYProgress, [0, 1], [-40, 80]);
  const bgOrb2Y = useTransform(scrollYProgress, [0, 1], [60, -40]);

  return (
    <section
      className="section-padding why-us-section"
      ref={sectionRef}
      style={{ background: "linear-gradient(180deg, var(--color-bg-dark) 0%, var(--color-bg) 100%)", overflow: "hidden" }}
    >
      {/* Parallax background orbs */}
      <motion.div className="why-orb why-orb--1" style={{ y: bgOrb1Y }} />
      <motion.div className="why-orb why-orb--2" style={{ y: bgOrb2Y }} />

      <div className="container" style={{ position: "relative", zIndex: 1 }}>
        <div className="why-us-inner">
          {/* Left sticky header — with parallax layers */}
          <div className="why-us-header">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={isVisible ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
              style={{ y: headerY }}
            >
              <span className="section-label">Why TechGeekStudio</span>
              <h2>We Don&apos;t Just Manage<br /><span className="gradient-text-violet">Campaigns. We Build</span><br />Growth Engines.</h2>
              <p style={{ color: "var(--color-text-secondary)", marginTop: "1.5rem", lineHeight: 1.7 }}>
                Most agencies sell you a package. We build a system around your search demand, paid-media waste, landing-page friction, and follow-up gaps.
              </p>
            </motion.div>

            {/* Stat card with separate slower parallax */}
            <motion.div
              className="why-us-stat"
              initial={{ opacity: 0, y: 30, rotateX: 20 }}
              animate={isVisible ? { opacity: 1, y: 0, rotateX: 0 } : {}}
              transition={{ delay: 0.3, duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
              style={{ y: statY, transformPerspective: 800 }}
              whileHover={{ scale: 1.04, rotateY: 4 }}
            >
              <div className="stat-number">90</div>
              <div className="stat-label">Day Growth Roadmap</div>
              {/* Pulsing glow behind stat */}
              <div className="stat-glow" />
            </motion.div>
          </div>

          {/* Right grid — 3D entrance per card */}
          <div className="why-us-grid">
            {advantages.map((adv, i) => (
              <motion.div
                key={adv.title}
                className="advantage-card"
                initial={{ opacity: 0, y: 50, rotateX: 25, scale: 0.95 }}
                animate={isVisible ? { opacity: 1, y: 0, rotateX: 0, scale: 1 } : {}}
                transition={{ delay: 0.1 + i * 0.08, duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
                whileHover={{
                  y: -6,
                  rotateY: 3,
                  rotateX: -3,
                  scale: 1.02,
                  transition: { duration: 0.2 },
                }}
                style={{ transformPerspective: 800 }}
              >
                <div className="advantage-icon" style={{ color: adv.color, background: `${adv.color}18` }}>
                  {adv.icon}
                </div>
                <div>
                  <h4 className="advantage-title">{adv.title}</h4>
                  <p className="advantage-desc">{adv.desc}</p>
                </div>
                {/* Colored left border that appears on hover */}
                <div className="advantage-accent" style={{ background: adv.color }} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .why-us-section { position: relative; }

        /* Parallax background orbs */
        .why-orb {
          position: absolute; border-radius: 50%; pointer-events: none; filter: blur(80px);
        }
        .why-orb--1 {
          width: 500px; height: 500px;
          top: -100px; left: -150px;
          background: radial-gradient(circle, rgba(123,47,255,0.12), transparent 70%);
        }
        .why-orb--2 {
          width: 400px; height: 400px;
          bottom: 0; right: -100px;
          background: radial-gradient(circle, rgba(10,255,157,0.08), transparent 70%);
        }

        .why-us-inner {
          display: grid;
          grid-template-columns: 1fr 1.4fr;
          gap: 5rem;
          align-items: start;
        }
        .why-us-header {
          position: sticky;
          top: 120px;
        }
        .why-us-stat {
          margin-top: 2.5rem;
          padding: 1.5rem 2rem;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          display: inline-block;
          position: relative;
          overflow: hidden;
          cursor: default;
          transform-style: preserve-3d;
        }
        .stat-glow {
          position: absolute; inset: 0;
          background: radial-gradient(ellipse at center, rgba(10,255,157,0.06), transparent 70%);
          animation: stat-pulse 3s ease-in-out infinite;
        }
        @keyframes stat-pulse {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.1); }
        }
        .stat-number {
          font-family: var(--font-display);
          font-size: 3rem;
          font-weight: 800;
          background: var(--gradient-mint);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1;
          position: relative;
          z-index: 1;
        }
        .stat-label {
          font-size: 0.875rem;
          color: var(--color-text-secondary);
          margin-top: 0.25rem;
          position: relative;
          z-index: 1;
        }
        .why-us-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.25rem;
        }
        .advantage-card {
          display: flex;
          gap: 1rem;
          padding: 1.5rem;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          position: relative;
          overflow: hidden;
          transform-style: preserve-3d;
          cursor: default;
        }
        .advantage-card:hover { border-color: var(--color-border-glow); }
        .advantage-accent {
          position: absolute;
          left: 0; top: 20%; bottom: 20%;
          width: 2px;
          border-radius: 2px;
          opacity: 0;
          transition: opacity 0.3s;
        }
        .advantage-card:hover .advantage-accent { opacity: 1; }
        .advantage-icon {
          width: 52px; height: 52px; min-width: 52px;
          display: flex; align-items: center; justify-content: center;
          border-radius: var(--radius-md);
          transform: translateZ(10px);
        }
        .advantage-title {
          font-size: 0.95rem; font-weight: 700;
          color: var(--color-text-primary); margin-bottom: 0.5rem;
        }
        .advantage-desc {
          font-size: 0.8rem; color: var(--color-text-secondary); line-height: 1.6;
        }
        @media(max-width: 1024px) {
          .why-us-inner { grid-template-columns: 1fr; gap: 3rem; }
          .why-us-header { position: static; }
        }
        @media(max-width: 600px) {
          .why-us-grid { grid-template-columns: 1fr; }
          .advantage-card { padding: 1.25rem; }
        }
        @media(max-width: 480px) {
          .advantage-card { gap: 0.75rem; }
          .advantage-icon { width: 44px; height: 44px; min-width: 44px; }
          .why-us-stat { padding: 1.25rem 1.5rem; }
        }
      `}</style>
    </section>
  );
}
