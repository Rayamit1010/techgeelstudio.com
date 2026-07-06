"use client";
import React, { useRef } from "react";
import { useGSAPWithRef, gsap, ScrollTrigger } from "@/hooks/useGSAP";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

const advantages = [
  {
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
      </svg>
    ),
    color: "#0AFF9D",
    title: "AI-First Methodology",
    desc: "Every strategy, campaign, and content piece starts with AI-powered analysis and is refined by human expertise — not bolted on as an afterthought.",
  },
  {
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
    color: "#7B2FFF",
    title: "Fast, Structured Onboarding",
    desc: "We start with access, measurement, and priority mapping so the first sprint focuses on the work most likely to move pipeline.",
  },
  {
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
      </svg>
    ),
    color: "#FF3CAC",
    title: "Transparent ROI Reporting",
    desc: "Real-time dashboards. Weekly reports showing exactly what's working and what isn't. No vanity metrics — only revenue, leads, and conversions.",
  },
  {
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
    color: "#0AFF9D",
    title: "Dedicated Growth Team",
    desc: "Your dedicated team: strategist, SEO specialist, paid media expert, and content writer — focused exclusively on your account. Zero outsourcing.",
  },
  {
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    ),
    color: "#7B2FFF",
    title: "No Lock-in Contracts",
    desc: "Flexible engagements. We earn your business through clarity, useful delivery, and transparent reporting — not lock-ins.",
  },
  {
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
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

  useGSAPWithRef(
    () => {
      if (!sectionRef.current) return;

      /* ── Left heading SplitText ─────────────────────────────── */
      const heading = sectionRef.current.querySelector<HTMLElement>(".why-heading");
      if (heading) {
        const split = new SplitText(heading, { type: "lines,words" });
        split.lines.forEach((l) => {
          (l as HTMLElement).style.overflow = "hidden";
        });
        gsap.fromTo(
          split.words,
          { yPercent: 120, opacity: 0 },
          {
            yPercent: 0, opacity: 1,
            stagger: 0.04, duration: 0.75, ease: "power3.out",
            scrollTrigger: { trigger: heading, start: "top 85%", toggleActions: "play none none none" },
          }
        );
      }

      /* ── Left copy ──────────────────────────────────────────── */
      gsap.fromTo(
        [
          sectionRef.current.querySelector(".why-label"),
          sectionRef.current.querySelector(".why-body"),
        ],
        { opacity: 0, x: -40 },
        {
          opacity: 1, x: 0, stagger: 0.08, duration: 0.7, ease: "power2.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 80%", toggleActions: "play none none none" },
        }
      );

      /* ── Stat card entrance ─────────────────────────────────── */
      const statCard = sectionRef.current.querySelector<HTMLElement>(".why-stat-card");
      if (statCard) {
        gsap.fromTo(
          statCard,
          { opacity: 0, y: 40, rotateX: 20 },
          {
            opacity: 1, y: 0, rotateX: 0,
            duration: 0.8, ease: "power3.out",
            delay: 0.2,
            scrollTrigger: { trigger: statCard, start: "top 85%", toggleActions: "play none none none" },
          }
        );

        /* Counter inside stat card */
        const numEl = statCard.querySelector<HTMLElement>(".why-stat-num");
        if (numEl) {
          const proxy = { val: 0 };
          gsap.to(proxy, {
            val: 90, duration: 2, ease: "power2.out",
            scrollTrigger: { trigger: statCard, start: "top 85%", toggleActions: "play none none none" },
            onUpdate() { numEl.textContent = Math.round(proxy.val).toString(); },
            onComplete() { numEl.textContent = "90"; },
          });
        }
      }

      /* ── Cards stagger entrance ─────────────────────────────── */
      const cards = sectionRef.current.querySelectorAll<HTMLElement>(".why-card");
      gsap.fromTo(
        cards,
        { opacity: 0, y: 40, scale: 0.96 },
        {
          opacity: 1, y: 0, scale: 1,
          stagger: { amount: 0.4, from: "start" },
          duration: 0.6,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cards[0],
            start: "top 80%",
            toggleActions: "play none none none",
          },
        }
      );

      /* ── Background orb parallax ────────────────────────────── */
      gsap.to(sectionRef.current.querySelector(".why-orb-1"), {
        y: -60, ease: "none",
        scrollTrigger: { trigger: sectionRef.current, start: "top bottom", end: "bottom top", scrub: true },
      });
      gsap.to(sectionRef.current.querySelector(".why-orb-2"), {
        y: 80, ease: "none",
        scrollTrigger: { trigger: sectionRef.current, start: "top bottom", end: "bottom top", scrub: true },
      });
    },
    sectionRef,
    []
  );

  return (
    <section className="why-us-v2 section-padding" ref={sectionRef}>
      {/* Background orbs */}
      <div className="why-orb-1" aria-hidden="true" />
      <div className="why-orb-2" aria-hidden="true" />

      <div className="container why-inner">
        {/* ── LEFT — Sticky header ── */}
        <div className="why-left">
          <span className="section-label why-label">Why TechGeekStudio</span>

          <h2 className="why-heading">
            We Don&apos;t Just Manage<br />
            <span className="gradient-text-violet">Campaigns. We Build</span><br />
            Growth Engines.
          </h2>

          <p className="why-body">
            Most agencies sell you a package. We build a system around your search demand, paid-media waste, landing-page friction, and follow-up gaps.
          </p>

          {/* Stat card */}
          <div className="why-stat-card" style={{ perspective: "900px", transformStyle: "preserve-3d" } as React.CSSProperties}>
            <div className="why-stat-glow" />
            <div className="why-stat-num-wrap">
              <span className="why-stat-num">0</span>
              <span className="why-stat-days">Days</span>
            </div>
            <div className="why-stat-label">Growth Roadmap — results visible in the first 30 days</div>
            <div className="why-stat-badges">
              {["SEO", "PPC", "Content", "CRO"].map((tag) => (
                <span key={tag} className="why-stat-badge">{tag}</span>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT — Advantage grid ── */}
        <div className="why-grid">
          {advantages.map((adv) => (
            <div
              key={adv.title}
              className="why-card"
              style={{ "--card-accent": adv.color } as React.CSSProperties}
            >
              <div
                className="why-card-icon"
                style={{ color: adv.color, background: `${adv.color}15` }}
              >
                {adv.icon}
              </div>
              <div className="why-card-content">
                <h3 className="why-card-title">{adv.title}</h3>
                <p className="why-card-desc">{adv.desc}</p>
              </div>
              {/* Hover accent border left */}
              <div className="why-card-accent" style={{ background: adv.color }} />
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .why-us-v2 {
          position: relative;
          background: linear-gradient(180deg, var(--color-bg-dark) 0%, var(--color-bg) 100%);
          overflow: hidden;
        }

        /* Orbs */
        .why-orb-1, .why-orb-2 {
          position: absolute; border-radius: 50%; pointer-events: none; filter: blur(90px);
        }
        .why-orb-1 {
          width: 550px; height: 550px; top: -120px; left: -160px;
          background: radial-gradient(circle, rgba(123,47,255,0.13), transparent 70%);
        }
        .why-orb-2 {
          width: 420px; height: 420px; bottom: 0; right: -120px;
          background: radial-gradient(circle, rgba(10,255,157,0.09), transparent 70%);
        }

        /* ── Layout ──────────────────────────────────────────────── */
        .why-inner {
          display: grid;
          grid-template-columns: 1fr 1.45fr;
          gap: 5rem;
          align-items: start;
          position: relative; z-index: 1;
        }
        .why-left {
          position: sticky; top: 120px;
          display: flex; flex-direction: column; gap: 1.75rem;
        }
        .why-heading {
          font-size: clamp(1.75rem, 2.8vw, 2.5rem);
          font-weight: 900; line-height: 1.15; letter-spacing: -0.03em;
          font-family: var(--font-display);
        }
        .why-body {
          color: var(--color-text-secondary); line-height: 1.75; font-size: 0.975rem;
        }

        /* ── Stat card ───────────────────────────────────────────── */
        .why-stat-card {
          position: relative;
          padding: 1.75rem 2rem;
          background: var(--color-bg-card);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 20px;
          overflow: hidden;
          cursor: default;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .why-stat-card:hover {
          transform: translateY(-4px) rotateY(3deg);
          box-shadow: 0 20px 60px rgba(10,255,157,0.12);
        }
        .why-stat-glow {
          position: absolute; inset: 0;
          background: radial-gradient(ellipse at 20% 40%, rgba(10,255,157,0.07), transparent 60%);
          animation: stat-breathe 4s ease-in-out infinite;
        }
        @keyframes stat-breathe {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.05); }
        }
        .why-stat-num-wrap {
          display: flex; align-items: baseline; gap: 0.5rem; margin-bottom: 0.5rem;
          position: relative; z-index: 1;
        }
        .why-stat-num {
          font-family: var(--font-display); font-size: 3.5rem;
          font-weight: 900; letter-spacing: -0.04em; line-height: 1;
          background: linear-gradient(135deg, #0AFF9D, #7B2FFF);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .why-stat-days {
          font-size: 1.1rem; font-weight: 700; color: var(--color-text-secondary);
          font-family: var(--font-display);
        }
        .why-stat-label {
          font-size: 0.8rem; color: var(--color-text-secondary);
          line-height: 1.5; margin-bottom: 1rem;
          position: relative; z-index: 1;
        }
        .why-stat-badges {
          display: flex; gap: 0.5rem; flex-wrap: wrap;
          position: relative; z-index: 1;
        }
        .why-stat-badge {
          font-size: 0.62rem; font-weight: 700; letter-spacing: 0.06em;
          padding: 3px 10px; border-radius: 100px;
          background: rgba(10,255,157,0.1); color: #0AFF9D;
          border: 1px solid rgba(10,255,157,0.25);
        }

        /* ── Cards grid ──────────────────────────────────────────── */
        .why-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }
        .why-card {
          display: flex; gap: 1rem;
          padding: 1.5rem 1.5rem 1.5rem 1.75rem;
          background: var(--color-bg-card);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 18px;
          position: relative; overflow: hidden;
          cursor: default;
          transition: border-color 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease;
        }
        .why-card:hover {
          border-color: color-mix(in srgb, var(--card-accent) 28%, transparent);
          transform: translateY(-4px);
          box-shadow: 0 12px 36px rgba(0,0,0,0.25);
        }
        .why-card:hover .why-card-accent { opacity: 1; }

        .why-card-accent {
          position: absolute; left: 0; top: 15%; bottom: 15%;
          width: 3px; border-radius: 0 3px 3px 0;
          opacity: 0; transition: opacity 0.3s ease;
        }
        .why-card-icon {
          width: 50px; height: 50px; min-width: 50px;
          display: flex; align-items: center; justify-content: center;
          border-radius: 14px; flex-shrink: 0;
          transition: transform 0.3s ease;
        }
        .why-card:hover .why-card-icon { transform: scale(1.08) rotate(3deg); }
        .why-card-title {
          font-size: 0.92rem; font-weight: 800;
          color: var(--color-text-primary); margin-bottom: 0.4rem;
        }
        .why-card-desc {
          font-size: 0.78rem; color: var(--color-text-secondary); line-height: 1.65;
        }

        /* ── Responsive ──────────────────────────────────────────── */
        @media (max-width: 1024px) {
          .why-inner { grid-template-columns: 1fr; gap: 3rem; }
          .why-left { position: static; }
        }
        @media (max-width: 600px) {
          .why-grid { grid-template-columns: 1fr; }
          .why-card { padding: 1.25rem 1.25rem 1.25rem 1.5rem; }
          .why-stat-card { padding: 1.5rem; }
          .why-stat-num { font-size: 2.75rem; }
        }
      `}</style>
    </section>
  );
}
