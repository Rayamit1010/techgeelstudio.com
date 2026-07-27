"use client";
import { useRef } from "react";
import { useGSAPWithRef, gsap, ScrollTrigger } from "@/hooks/useGSAP";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

const stats = [
  {
    value: 90, suffix: " Days", prefix: "",
    label: "First Results", color: "#0AFF9D",
    icon: "🚀", desc: "Guaranteed roadmap delivery",
    barPct: 90,
    gradient: "linear-gradient(135deg, rgba(10,255,157,0.18) 0%, rgba(10,255,157,0.04) 100%)",
    glowColor: "rgba(10,255,157,0.25)",
  },
  {
    value: 14, suffix: "+", prefix: "",
    label: "Services Offered", color: "#7B2FFF",
    icon: "⚙️", desc: "SEO, Ads, Web, AI & more",
    barPct: 80,
    gradient: "linear-gradient(135deg, rgba(123,47,255,0.18) 0%, rgba(123,47,255,0.04) 100%)",
    glowColor: "rgba(123,47,255,0.25)",
  },
  {
    value: 16, suffix: "+", prefix: "",
    label: "Cities in India", color: "#FF3CAC",
    icon: "📍", desc: "Mumbai, Delhi, Bangalore & more",
    barPct: 75,
    gradient: "linear-gradient(135deg, rgba(255,60,172,0.18) 0%, rgba(255,60,172,0.04) 100%)",
    glowColor: "rgba(255,60,172,0.25)",
  },
  {
    value: 0, suffix: " Lock-in", prefix: "No", // displayed as "No Lock-in"
    label: "Cancel Anytime", color: "#0AFF9D",
    icon: "🔓", desc: "Month-to-month contracts",
    barPct: 100,
    gradient: "linear-gradient(135deg, rgba(10,255,157,0.18) 0%, rgba(10,255,157,0.04) 100%)",
    glowColor: "rgba(10,255,157,0.25)",
  },
  {
    value: 51, suffix: "+", prefix: "",
    label: "Published Guides", color: "#7B2FFF",
    icon: "📝", desc: "SEO & marketing content",
    barPct: 65,
    gradient: "linear-gradient(135deg, rgba(123,47,255,0.18) 0%, rgba(123,47,255,0.04) 100%)",
    glowColor: "rgba(123,47,255,0.25)",
  },
  {
    value: 24, suffix: "h", prefix: "",
    label: "Response Time", color: "#FF3CAC",
    icon: "⚡", desc: "Avg. first reply time",
    barPct: 85,
    gradient: "linear-gradient(135deg, rgba(255,60,172,0.18) 0%, rgba(255,60,172,0.04) 100%)",
    glowColor: "rgba(255,60,172,0.25)",
  },
];

export default function StatsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAPWithRef(
    () => {
      if (!sectionRef.current) return;

      /* ── Heading split-text reveal ──────────────────────────── */
      const headingEl = sectionRef.current.querySelector(".stats-heading") as HTMLElement;
      if (headingEl) {
        const split = new SplitText(headingEl, { type: "lines,words" });
        gsap.fromTo(
          split.words,
          { opacity: 0, yPercent: 110, rotateX: -30 },
          {
            opacity: 1, yPercent: 0, rotateX: 0,
            stagger: 0.04, duration: 0.75, ease: "power3.out",
            scrollTrigger: {
              trigger: headingEl,
              start: "top 85%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      /* ── Section label fade ─────────────────────────────────── */
      gsap.fromTo(
        sectionRef.current.querySelector(".stats-section-label"),
        { opacity: 0, y: 16 },
        {
          opacity: 1, y: 0, duration: 0.6, ease: "power2.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 85%" },
        }
      );

      /* ── Cards staggered entrance ───────────────────────────── */
      const cards = sectionRef.current.querySelectorAll<HTMLElement>(".stat-card-v2");
      gsap.fromTo(
        cards,
        { opacity: 0, y: 50, scale: 0.92 },
        {
          opacity: 1, y: 0, scale: 1,
          stagger: { amount: 0.45, from: "start" },
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cards[0],
            start: "top 82%",
            toggleActions: "play none none none",
          },
        }
      );

      /* ── GSAP counter + bar fill for each card ─────────────── */
      cards.forEach((card, i) => {
        const stat = stats[i];
        const numEl = card.querySelector<HTMLElement>(".stat-num");
        const barFill = card.querySelector<HTMLElement>(".stat-bar-fill");

        if (numEl && stat.value > 0) {
          const proxy = { val: 0 };
          gsap.to(proxy, {
            val: stat.value,
            duration: 2.2,
            ease: "power2.out",
            delay: i * 0.07,
            scrollTrigger: { trigger: card, start: "top 80%", toggleActions: "play none none none" },
            onUpdate() {
              const v = Math.round(proxy.val);
              numEl.textContent = `${stat.prefix}${v.toLocaleString()}${stat.suffix}`;
            },
            onComplete() {
              numEl.textContent = `${stat.prefix}${stat.value.toLocaleString()}${stat.suffix}`;
            },
          });
        }

        if (barFill) {
          gsap.fromTo(
            barFill,
            { scaleX: 0 },
            {
              scaleX: stat.barPct / 100,
              duration: 1.8,
              ease: "power3.out",
              delay: i * 0.07 + 0.15,
              scrollTrigger: { trigger: card, start: "top 80%", toggleActions: "play none none none" },
            }
          );
        }
      });

      /* ── Parallax background orbs ───────────────────────────── */
      const orb = sectionRef.current.querySelector<HTMLElement>(".stats-bg-orb");
      if (orb) {
        gsap.to(orb, {
          y: -60,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    },
    sectionRef,
    []
  );

  return (
    <section className="stats-section-v2" ref={sectionRef}>
      {/* Background orb */}
      <div className="stats-bg-orb" aria-hidden="true" />

      {/* Grid overlay */}
      <div className="stats-grid-bg" aria-hidden="true" />

      <div className="container">
        {/* Header */}
        <div className="stats-header-v2">
          <span className="section-label stats-section-label">By The Numbers</span>
          <h2 className="stats-heading">
            Results That <span className="gradient-text-mint">Speak Louder</span> Than Promises
          </h2>
          <p className="stats-subhead">
            Real metrics. Real clients. Real compounding growth.
          </p>
        </div>

        {/* Stats grid */}
        <div className="stats-grid-v2">
          {stats.map((s) => (
            <div
              key={s.label}
              className="stat-card-v2"
              style={{
                background: s.gradient,
                "--glow": s.glowColor,
                "--accent": s.color,
              } as React.CSSProperties}
            >
              {/* Top row */}
              <div className="sc-top">
                <span className="sc-icon">{s.icon}</span>
                <span className="sc-tag" style={{ color: s.color, borderColor: `${s.color}30`, background: `${s.color}0F` }}>
                  {s.desc}
                </span>
              </div>

              {/* Number */}
              <div className="sc-number-wrap">
                <span
                  className="stat-num"
                  style={{ color: s.color }}
                >
                  {s.value > 0 ? `${s.prefix}${s.value}${s.suffix}` : `${s.prefix}${s.suffix}`}
                </span>
              </div>

              {/* Label */}
              <div className="sc-label">{s.label}</div>

              {/* Progress bar */}
              <div className="stat-bar-track">
                <div
                  className="stat-bar-fill"
                  style={{
                    background: `linear-gradient(90deg, ${s.color}, ${s.color}80)`,
                    transformOrigin: "left center",
                  }}
                />
                <span className="stat-bar-pct" style={{ color: s.color }}>
                  {s.barPct}%
                </span>
              </div>

              {/* Glow border on hover */}
              <div className="sc-glow-border" />
            </div>
          ))}
        </div>

        {/* Bottom banner */}
        <div className="stats-cta-strip">
          <span className="stats-cta-text">
            Join growth-focused brands scaling with AI-powered digital marketing
          </span>
          <a href="/contact" className="btn btn-primary">
            Start Your Growth Audit →
          </a>
        </div>
      </div>

      <style>{`
        /* ── Section base ─────────────────────────────────────────── */
        .stats-section-v2 {
          position: relative;
          padding: clamp(80px, 10vw, 140px) 0;
          background: var(--color-bg-dark);
          overflow: hidden;
        }

        /* Faint dot grid */
        .stats-grid-bg {
          position: absolute; inset: 0; pointer-events: none;
          background-image: radial-gradient(circle, rgba(123,47,255,0.08) 1px, transparent 1px);
          background-size: 40px 40px;
          mask-image: radial-gradient(ellipse 70% 80% at 50% 50%, black 10%, transparent 70%);
          -webkit-mask-image: radial-gradient(ellipse 70% 80% at 50% 50%, black 10%, transparent 70%);
        }

        .stats-bg-orb {
          position: absolute; pointer-events: none;
          width: 800px; height: 800px;
          top: 50%; left: 50%; transform: translate(-50%, -50%);
          border-radius: 50%; filter: blur(120px);
          background: radial-gradient(circle, rgba(123,47,255,0.09) 0%, rgba(10,255,157,0.04) 50%, transparent 70%);
        }

        /* ── Header ───────────────────────────────────────────────── */
        .stats-header-v2 {
          text-align: center;
          margin-bottom: clamp(2.5rem, 5vw, 4.5rem);
        }
        .stats-section-label { display: block; margin-bottom: 1rem; }
        .stats-heading {
          font-size: clamp(1.9rem, 3.2vw, 2.8rem);
          font-weight: 900;
          letter-spacing: -0.03em;
          line-height: 1.15;
          font-family: var(--font-display);
          overflow: hidden; /* clips SplitText lines */
        }
        .stats-subhead {
          margin-top: 0.875rem;
          color: var(--color-text-secondary);
          font-size: 1rem;
        }

        /* ── Cards grid ───────────────────────────────────────────── */
        .stats-grid-v2 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.25rem;
        }

        /* ── Card ─────────────────────────────────────────────────── */
        .stat-card-v2 {
          position: relative;
          padding: 1.75rem 1.75rem 1.5rem;
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.07);
          overflow: hidden;
          cursor: default;
          transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1),
                      border-color 0.3s ease;
        }
        .stat-card-v2::after {
          content: '';
          position: absolute; inset: 0; border-radius: inherit;
          box-shadow: 0 0 0 1px var(--glow, transparent);
          opacity: 0; transition: opacity 0.3s ease;
          pointer-events: none;
        }
        .stat-card-v2:hover {
          transform: translateY(-6px);
          border-color: color-mix(in srgb, var(--accent) 30%, transparent);
        }
        .stat-card-v2:hover::after { opacity: 1; }
        .stat-card-v2:hover .sc-glow-border { opacity: 1; }

        /* Glow border top */
        .sc-glow-border {
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: var(--accent, #0AFF9D);
          border-radius: 2px 2px 0 0;
          opacity: 0; transition: opacity 0.3s ease;
        }

        /* ── Top row ──────────────────────────────────────────────── */
        .sc-top {
          display: flex; align-items: center;
          justify-content: space-between; gap: 0.75rem;
          margin-bottom: 1.25rem;
          flex-wrap: wrap;
        }
        .sc-icon { font-size: 1.75rem; line-height: 1; flex-shrink: 0; }
        .sc-tag {
          font-size: 0.62rem; font-weight: 600; letter-spacing: 0.06em;
          padding: 3px 10px; border-radius: 100px; border: 1px solid;
          white-space: nowrap;
        }

        /* ── Number ───────────────────────────────────────────────── */
        .sc-number-wrap { margin-bottom: 0.375rem; }
        .stat-num {
          font-family: var(--font-display);
          font-size: clamp(2rem, 3.5vw, 3rem);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1;
          display: block;
        }

        /* ── Label ────────────────────────────────────────────────── */
        .sc-label {
          font-size: 0.85rem; font-weight: 700;
          color: var(--color-text-primary);
          margin-bottom: 1.25rem;
        }

        /* ── Progress bar ─────────────────────────────────────────── */
        .stat-bar-track {
          display: flex; align-items: center; gap: 0.75rem;
          height: 4px;
          background: rgba(255,255,255,0.07);
          border-radius: 100px;
          overflow: visible;
          position: relative;
        }
        .stat-bar-fill {
          height: 100%;
          border-radius: 100px;
          width: 100%;
          position: absolute;
          left: 0; top: 0;
        }
        .stat-bar-pct {
          position: absolute;
          right: 0;
          top: -20px;
          font-size: 0.58rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          white-space: nowrap;
        }

        /* ── Bottom CTA strip ─────────────────────────────────────── */
        .stats-cta-strip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
          margin-top: clamp(2.5rem, 4vw, 4rem);
          padding: 1.5rem 2rem;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 16px;
          flex-wrap: wrap;
        }
        .stats-cta-text {
          font-size: 0.95rem;
          color: var(--color-text-secondary);
          max-width: 480px;
          line-height: 1.5;
        }

        /* ── Responsive ───────────────────────────────────────────── */
        @media (max-width: 1024px) {
          .stats-grid-v2 { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 640px) {
          .stats-grid-v2 { grid-template-columns: 1fr; }
          .stat-card-v2 { padding: 1.5rem; }
          .stats-cta-strip { flex-direction: column; text-align: center; }
          .stats-cta-strip .btn { width: 100%; justify-content: center; }
        }
      `}</style>
    </section>
  );
}
