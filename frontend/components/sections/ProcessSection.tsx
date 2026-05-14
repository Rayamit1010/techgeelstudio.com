"use client";
import { motion, useScroll, useTransform, useSpring, useInView } from "framer-motion";
import { useRef } from "react";

const steps = [
  {
    num: "01",
    color: "#0AFF9D",
    title: "Discovery & Audit",
    duration: "Week 1",
    desc: "Deep-dive audit of your current digital presence. Competitor analysis, keyword gap identification, technical SEO audit, ad account analysis, and audience research.",
    deliverables: ["Full SEO audit report", "Competitor matrix", "Keyword opportunity list", "Ad account health score"],
  },
  {
    num: "02",
    color: "#7B2FFF",
    title: "Strategy Blueprint",
    duration: "Week 1–2",
    desc: "We build your 90-day growth blueprint using AI modeling to predict which channels will deliver the highest ROI for your specific business and audience.",
    deliverables: ["90-day growth roadmap", "Channel prioritization", "Budget allocation model", "KPI targets + benchmarks"],
  },
  {
    num: "03",
    color: "#FF3CAC",
    title: "Launch & Execute",
    duration: "Week 2–4",
    desc: "Campaigns go live. Content calendar activates. Technical fixes deploy. Every channel fires in coordination for maximum compounding effect from day one.",
    deliverables: ["Campaigns live", "Content pipeline active", "Technical fixes deployed", "Tracking & analytics set up"],
  },
  {
    num: "04",
    color: "#0AFF9D",
    title: "Optimize & Scale",
    duration: "Ongoing",
    desc: "AI continuously monitors performance. We A/B test, reallocate budget, refresh content, and expand winning strategies. Every week is better than the last.",
    deliverables: ["Weekly optimization report", "Monthly strategy review", "Quarterly scaling plan", "Real-time dashboard access"],
  },
];

function StepNumber({ color, num, isVisible, delay }: {
  color: string; num: string; isVisible: boolean; delay: number;
}) {
  return (
    <motion.div
      className="process-step__number"
      style={{ color, borderColor: `${color}50`, background: `${color}12` }}
      initial={{ opacity: 0, rotateY: 90, scale: 0.7 }}
      animate={isVisible ? { opacity: 1, rotateY: 0, scale: 1 } : {}}
      transition={{ delay, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
      whileHover={{ scale: 1.12, boxShadow: `0 0 24px ${color}50` }}
    >
      {num}
      {/* Ripple ring on enter */}
      {isVisible && (
        <motion.div
          className="step-ring"
          style={{ borderColor: `${color}40` }}
          initial={{ scale: 0.6, opacity: 0.8 }}
          animate={{ scale: 1.8, opacity: 0 }}
          transition={{ delay: delay + 0.1, duration: 0.9, ease: "easeOut" }}
        />
      )}
    </motion.div>
  );
}

export default function ProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const isVisible = useInView(sectionRef, { once: true, amount: 0.05 });

  // Scroll-driven parallax for the section bg
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const lineProgress = useSpring(
    useTransform(scrollYProgress, [0.1, 0.9], [0, 1]),
    { stiffness: 60, damping: 20 }
  );

  return (
    <section
      className="section-padding process-section"
      ref={sectionRef}
      style={{ background: "var(--color-bg)", overflow: "hidden", position: "relative" }}
    >
      {/* Scrolling background gradient orb */}
      <motion.div className="process-bg-orb" style={{ y: bgY }} />

      <div className="container" style={{ position: "relative", zIndex: 1 }}>
        <motion.div
          className="section-center-header"
          initial={{ opacity: 0, y: 30 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <span className="section-label">How We Work</span>
          <h2>From Zero to <span className="gradient-text-mint">Measurable Growth</span></h2>
          <p className="section-subtitle">A proven 4-step process that turns your marketing budget into compounding returns.</p>
        </motion.div>

        <div className="process-timeline">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              className={`process-step process-step--${i % 2 === 0 ? "left" : "right"}`}
              initial={{ opacity: 0, x: i % 2 === 0 ? -70 : 70, rotateY: i % 2 === 0 ? -15 : 15 }}
              animate={isVisible ? { opacity: 1, x: 0, rotateY: 0 } : {}}
              transition={{ delay: i * 0.18, duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
              style={{ transformPerspective: 1000 }}
            >
              <div className="process-step__connector">
                <StepNumber
                  color={step.color}
                  num={step.num}
                  isVisible={isVisible}
                  delay={i * 0.18 + 0.1}
                />
                {i < steps.length - 1 && (
                  <div className="process-step__line-track">
                    {/* Animated line fill driven by scroll progress */}
                    <motion.div
                      className="process-step__line-fill"
                      style={{
                        background: `linear-gradient(180deg, ${step.color}, ${steps[i + 1].color})`,
                        scaleY: isVisible ? lineProgress : 0,
                        transformOrigin: "top",
                      }}
                    />
                    {/* Static dim line */}
                    <div
                      className="process-step__line-dim"
                      style={{ background: `linear-gradient(180deg, ${step.color}25, ${steps[i + 1].color}25)` }}
                    />
                  </div>
                )}
              </div>

              <motion.div
                className="process-step__content"
                whileHover={{ x: i % 2 === 0 ? 4 : -4, transition: { duration: 0.2 } }}
              >
                <div className="process-step__header">
                  <h3 className="process-step__title">{step.title}</h3>
                  <span className="process-step__duration" style={{ color: step.color, background: `${step.color}18` }}>{step.duration}</span>
                </div>
                <p className="process-step__desc">{step.desc}</p>
                <div className="process-step__deliverables">
                  {step.deliverables.map((d, di) => (
                    <motion.div
                      key={d}
                      className="deliverable-item"
                      initial={{ opacity: 0, x: -10 }}
                      animate={isVisible ? { opacity: 1, x: 0 } : {}}
                      transition={{ delay: i * 0.18 + 0.3 + di * 0.06, duration: 0.4 }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={step.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                      <span>{d}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>

      <style>{`
        .process-section { position: relative; }
        .process-bg-orb {
          position: absolute;
          width: 600px; height: 600px;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          background: radial-gradient(circle, rgba(123,47,255,0.06) 0%, rgba(10,255,157,0.03) 50%, transparent 70%);
          filter: blur(60px);
          pointer-events: none;
        }
        .section-center-header { text-align: center; margin-bottom: 5rem; }
        .section-subtitle { color: var(--color-text-secondary); max-width: 500px; margin: 1rem auto 0; }

        .process-timeline { display: flex; flex-direction: column; gap: 0; }
        .process-step {
          display: grid;
          grid-template-columns: 80px 1fr;
          gap: 2rem;
          position: relative;
        }
        .process-step__connector {
          display: flex; flex-direction: column; align-items: center; gap: 0;
        }
        .process-step__number {
          width: 60px; height: 60px; border-radius: 50%; border: 2px solid;
          display: flex; align-items: center; justify-content: center;
          font-family: var(--font-display); font-size: 1rem; font-weight: 700;
          flex-shrink: 0; z-index: 1; position: relative; cursor: default;
          transform-style: preserve-3d;
        }
        .step-ring {
          position: absolute; inset: -4px; border-radius: 50%;
          border: 2px solid; pointer-events: none;
        }

        /* Animated line track */
        .process-step__line-track {
          position: relative; width: 2px; flex: 1; min-height: 60px; overflow: hidden;
        }
        .process-step__line-fill {
          position: absolute; inset: 0; width: 100%;
        }
        .process-step__line-dim {
          position: absolute; inset: 0; width: 100%;
        }

        .process-step__content { padding: 0 0 4rem 0; }
        .process-step:last-child .process-step__content { padding-bottom: 0; }
        .process-step__header {
          display: flex; align-items: center; gap: 1rem;
          margin-bottom: 1rem; flex-wrap: wrap;
        }
        .process-step__title { font-size: 1.3rem; font-weight: 700; color: var(--color-text-primary); }
        .process-step__duration {
          font-size: 0.75rem; font-weight: 600;
          padding: 0.25rem 0.75rem; border-radius: 100px;
        }
        .process-step__desc {
          color: var(--color-text-secondary); line-height: 1.7;
          font-size: 0.95rem; margin-bottom: 1.5rem; max-width: 600px;
        }
        .process-step__deliverables {
          display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem;
        }
        .deliverable-item {
          display: flex; align-items: center; gap: 0.5rem;
          font-size: 0.8rem; color: var(--color-text-secondary);
        }
        @media(max-width: 768px) {
          .section-center-header { margin-bottom: 3rem; }
        }
        @media(max-width: 600px) {
          .process-step { grid-template-columns: 50px 1fr; gap: 1rem; }
          .process-step__number { width: 44px; height: 44px; font-size: 0.8rem; }
          .process-step__deliverables { grid-template-columns: 1fr; }
          .process-step__content { padding-bottom: 2.5rem; }
          .process-step__title { font-size: 1.1rem; }
          .process-step__desc { font-size: 0.875rem; }
        }
        @media(max-width: 480px) {
          .process-step { grid-template-columns: 44px 1fr; gap: 0.75rem; }
          .process-step__content { padding-bottom: 2rem; }
        }
      `}</style>
    </section>
  );
}
