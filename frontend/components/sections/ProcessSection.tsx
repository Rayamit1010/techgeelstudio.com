"use client";
import { useRef } from "react";
import { useGSAPWithRef, gsap, ScrollTrigger } from "@/hooks/useGSAP";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

const steps = [
  {
    num: "01", color: "#0AFF9D",
    title: "Discovery & Audit",   duration: "Week 1",
    desc: "Deep-dive audit of your current digital presence. Competitor analysis, keyword gap identification, technical SEO audit, ad account analysis, and audience research.",
    deliverables: ["Full SEO audit report", "Competitor matrix", "Keyword opportunity list", "Ad account health score"],
    icon: "🔍",
  },
  {
    num: "02", color: "#7B2FFF",
    title: "Strategy Blueprint",  duration: "Week 1–2",
    desc: "We build your 90-day growth blueprint using AI modeling to predict which channels will deliver the highest ROI for your specific business and audience.",
    deliverables: ["90-day growth roadmap", "Channel prioritization", "Budget allocation model", "KPI targets + benchmarks"],
    icon: "🗺️",
  },
  {
    num: "03", color: "#FF3CAC",
    title: "Launch & Execute",    duration: "Week 2–4",
    desc: "Campaigns go live. Content calendar activates. Technical fixes deploy. Every channel fires in coordination for maximum compounding effect from day one.",
    deliverables: ["Campaigns live", "Content pipeline active", "Technical fixes deployed", "Tracking & analytics set up"],
    icon: "🚀",
  },
  {
    num: "04", color: "#0AFF9D",
    title: "Optimize & Scale",   duration: "Ongoing",
    desc: "AI continuously monitors performance. We A/B test, reallocate budget, refresh content, and expand winning strategies. Every week is better than the last.",
    deliverables: ["Weekly optimization report", "Monthly strategy review", "Quarterly scaling plan", "Real-time dashboard access"],
    icon: "📈",
  },
];

export default function ProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAPWithRef(
    () => {
      if (!sectionRef.current) return;

      /* ── Heading SplitText reveal ───────────────────────────── */
      const heading = sectionRef.current.querySelector<HTMLElement>(".process-heading");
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
            stagger: 0.035, duration: 0.7, ease: "power3.out",
            scrollTrigger: { trigger: heading, start: "top 88%", toggleActions: "play none none none" },
          }
        );
      }

      /* ── Section label + subhead ────────────────────────────── */
      gsap.fromTo(
        [
          sectionRef.current.querySelector(".process-label"),
          sectionRef.current.querySelector(".process-subhead"),
        ],
        { opacity: 0, y: 20 },
        {
          opacity: 1, y: 0, stagger: 0.1, duration: 0.6, ease: "power2.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 85%", toggleActions: "play none none none" },
        }
      );

      /* ── Steps stagger from alternating sides ───────────────── */
      const stepCards = sectionRef.current.querySelectorAll<HTMLElement>(".ps-card");
      stepCards.forEach((card, i) => {
        const fromX = i % 2 === 0 ? -60 : 60;
        gsap.fromTo(
          card,
          { opacity: 0, x: fromX, rotateY: i % 2 === 0 ? -10 : 10 },
          {
            opacity: 1, x: 0, rotateY: 0,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 80%",
              toggleActions: "play none none none",
            },
          }
        );

        /* Deliverables stagger inside card */
        const delivs = card.querySelectorAll<HTMLElement>(".ps-deliverable");
        gsap.fromTo(
          delivs,
          { opacity: 0, x: -12 },
          {
            opacity: 1, x: 0,
            stagger: 0.06,
            duration: 0.45,
            ease: "power2.out",
            scrollTrigger: { trigger: card, start: "top 72%", toggleActions: "play none none none" },
          }
        );
      });

      /* ── Step number "flip" entrance ────────────────────────── */
      const stepNums = sectionRef.current.querySelectorAll<HTMLElement>(".ps-step-num");
      stepNums.forEach((num, i) => {
        gsap.fromTo(
          num,
          { opacity: 0, scale: 0.5, rotateY: 90 },
          {
            opacity: 1, scale: 1, rotateY: 0,
            duration: 0.7,
            ease: "back.out(1.7)",
            delay: i * 0.1,
            scrollTrigger: { trigger: num, start: "top 85%", toggleActions: "play none none none" },
          }
        );
      });

      /* ── Vertical timeline line draw via GSAP scaleY ────────── */
      const lines = sectionRef.current.querySelectorAll<HTMLElement>(".ps-connector-line");
      lines.forEach((line) => {
        gsap.fromTo(
          line,
          { scaleY: 0, transformOrigin: "top center" },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: line,
              start: "top 80%",
              end: "bottom 20%",
              scrub: 0.8,
            },
          }
        );
      });

      /* ── Background orb parallax ────────────────────────────── */
      gsap.to(sectionRef.current.querySelector(".process-orb"), {
        y: -80,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    },
    sectionRef,
    []
  );

  return (
    <section className="process-section-v2 section-padding" ref={sectionRef}>
      {/* Background */}
      <div className="process-orb" aria-hidden="true" />

      <div className="container" style={{ position: "relative", zIndex: 1 }}>
        {/* Header */}
        <div className="section-center-header">
          <span className="section-label process-label">How We Work</span>
          <h2 className="process-heading">
            From Zero to <span className="gradient-text-mint">Measurable Growth</span>
          </h2>
          <p className="section-subtitle process-subhead">
            A proven 4-step process that turns your marketing budget into compounding returns.
          </p>
        </div>

        {/* Timeline */}
        <div className="ps-timeline">
          {steps.map((step, i) => (
            <div key={step.num} className="ps-row" style={{ "--step-color": step.color } as React.CSSProperties}>

              {/* Connector column */}
              <div className="ps-connector">
                {/* Step number */}
                <div
                  className="ps-step-num"
                  style={{
                    color: step.color,
                    borderColor: `${step.color}50`,
                    background: `${step.color}12`,
                    boxShadow: `0 0 0 0 ${step.color}40`,
                  }}
                >
                  <span className="ps-step-icon">{step.icon}</span>
                  <span className="ps-step-label">{step.num}</span>
                </div>

                {/* Vertical line (except last) */}
                {i < steps.length - 1 && (
                  <div className="ps-connector-line-wrap">
                    {/* dim track */}
                    <div
                      className="ps-connector-line-bg"
                      style={{ background: `linear-gradient(180deg, ${step.color}20, ${steps[i + 1].color}20)` }}
                    />
                    {/* GSAP-animated fill */}
                    <div
                      className="ps-connector-line"
                      style={{ background: `linear-gradient(180deg, ${step.color}, ${steps[i + 1].color})` }}
                    />
                  </div>
                )}
              </div>

              {/* Card */}
              <div className="ps-card">
                <div className="ps-card-inner">
                  {/* Card header */}
                  <div className="ps-card-head">
                    <h3 className="ps-title">{step.title}</h3>
                    <span
                      className="ps-duration"
                      style={{ color: step.color, background: `${step.color}15`, borderColor: `${step.color}30` }}
                    >
                      {step.duration}
                    </span>
                  </div>

                  <p className="ps-desc">{step.desc}</p>

                  {/* Deliverables grid */}
                  <div className="ps-deliverables">
                    {step.deliverables.map((d) => (
                      <div key={d} className="ps-deliverable">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={step.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        <span>{d}</span>
                      </div>
                    ))}
                  </div>

                  {/* Colored top accent bar */}
                  <div
                    className="ps-card-accent"
                    style={{ background: `linear-gradient(90deg, ${step.color}, transparent 80%)` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .process-section-v2 {
          background: var(--color-bg);
          overflow: hidden;
          position: relative;
        }
        .process-orb {
          position: absolute; width: 700px; height: 700px;
          top: 50%; left: 50%; transform: translate(-50%, -50%);
          border-radius: 50%; filter: blur(120px); pointer-events: none;
          background: radial-gradient(circle, rgba(123,47,255,0.07) 0%, rgba(10,255,157,0.03) 50%, transparent 70%);
        }

        /* ── Header ──────────────────────────────────────────────── */
        .section-center-header { text-align: center; margin-bottom: clamp(3rem, 5vw, 5rem); }
        .section-subtitle { color: var(--color-text-secondary); max-width: 500px; margin: 1rem auto 0; }
        .process-heading {
          font-size: clamp(1.9rem, 3.2vw, 2.75rem);
          font-weight: 900; letter-spacing: -0.03em; line-height: 1.15;
          font-family: var(--font-display);
        }

        /* ── Timeline ────────────────────────────────────────────── */
        .ps-timeline { display: flex; flex-direction: column; gap: 0; }
        .ps-row {
          display: grid;
          grid-template-columns: 80px 1fr;
          gap: 1.75rem;
          position: relative;
        }

        /* ── Connector ────────────────────────────────────────────── */
        .ps-connector {
          display: flex; flex-direction: column; align-items: center; gap: 0;
        }
        .ps-step-num {
          width: 64px; height: 64px; border-radius: 50%; border: 2px solid;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          flex-shrink: 0; z-index: 2; position: relative; cursor: default;
          transform-style: preserve-3d;
          transition: box-shadow 0.3s ease, transform 0.3s ease;
        }
        .ps-step-num:hover {
          transform: scale(1.1) rotateY(12deg);
          box-shadow: 0 0 28px var(--step-color, #0AFF9D);
        }
        .ps-step-icon { font-size: 1.3rem; line-height: 1; }
        .ps-step-label {
          font-size: 0.55rem; font-weight: 700; letter-spacing: 0.06em;
          color: inherit; font-family: var(--font-display);
        }

        /* Connector line */
        .ps-connector-line-wrap {
          position: relative; width: 2px; flex: 1; min-height: 60px;
        }
        .ps-connector-line-bg,
        .ps-connector-line {
          position: absolute; inset: 0; width: 2px; border-radius: 2px;
        }
        .ps-connector-line { transform-origin: top center; }

        /* ── Card ─────────────────────────────────────────────────── */
        .ps-card { padding-bottom: 3.5rem; }
        .ps-row:last-child .ps-card { padding-bottom: 0; }
        .ps-card-inner {
          position: relative;
          background: var(--color-bg-card);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px;
          padding: 1.75rem 2rem;
          overflow: hidden;
          transition: border-color 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease;
        }
        .ps-card-inner:hover {
          border-color: color-mix(in srgb, var(--step-color) 25%, transparent);
          transform: translateX(6px);
          box-shadow: 0 12px 40px rgba(0,0,0,0.3);
        }
        .ps-card-accent {
          position: absolute; top: 0; left: 0; right: 0; height: 2px; border-radius: 2px 2px 0 0;
          opacity: 0; transition: opacity 0.3s ease;
        }
        .ps-card-inner:hover .ps-card-accent { opacity: 1; }

        .ps-card-head {
          display: flex; align-items: center; gap: 0.875rem;
          margin-bottom: 0.875rem; flex-wrap: wrap;
        }
        .ps-title { font-size: 1.2rem; font-weight: 800; color: var(--color-text-primary); }
        .ps-duration {
          font-size: 0.72rem; font-weight: 600; letter-spacing: 0.04em;
          padding: 0.25rem 0.75rem; border-radius: 100px; border: 1px solid;
        }
        .ps-desc {
          color: var(--color-text-secondary); line-height: 1.7; font-size: 0.925rem;
          margin-bottom: 1.5rem; max-width: 620px;
        }
        .ps-deliverables {
          display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem;
        }
        .ps-deliverable {
          display: flex; align-items: center; gap: 0.5rem;
          font-size: 0.78rem; color: var(--color-text-secondary);
        }

        /* ── Responsive ──────────────────────────────────────────── */
        @media (max-width: 600px) {
          .ps-row { grid-template-columns: 52px 1fr; gap: 1rem; }
          .ps-step-num { width: 46px; height: 46px; }
          .ps-step-icon { font-size: 1rem; }
          .ps-step-label { font-size: 0.5rem; }
          .ps-deliverables { grid-template-columns: 1fr; }
          .ps-card { padding-bottom: 2.5rem; }
          .ps-card-inner { padding: 1.25rem 1.25rem; }
          .ps-title { font-size: 1rem; }
          .ps-desc { font-size: 0.875rem; }
        }
        @media (max-width: 480px) {
          .ps-row { grid-template-columns: 44px 1fr; gap: 0.75rem; }
        }
      `}</style>
    </section>
  );
}
