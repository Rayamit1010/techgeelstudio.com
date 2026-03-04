"use client";
import { motion } from "framer-motion";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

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

export default function ProcessSection() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <section
      className="section-padding process-section"
      ref={ref as React.RefObject<HTMLElement>}
      style={{ background: "var(--color-bg)" }}
    >
      <div className="container">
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
              className="process-step"
              initial={{ opacity: 0, x: i % 2 === 0 ? -60 : 60 }}
              animate={isVisible ? { opacity: 1, x: 0 } : {}}
              transition={{ delay: i * 0.15, duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            >
              <div className="process-step__connector">
                <div className="process-step__number" style={{ color: step.color, borderColor: `${step.color}40`, background: `${step.color}10` }}>
                  {step.num}
                </div>
                {i < steps.length - 1 && <div className="process-step__line" style={{ background: `linear-gradient(180deg, ${step.color}60, ${steps[i+1].color}60)` }} />}
              </div>
              <div className="process-step__content">
                <div className="process-step__header">
                  <h3 className="process-step__title">{step.title}</h3>
                  <span className="process-step__duration" style={{ color: step.color, background: `${step.color}18` }}>{step.duration}</span>
                </div>
                <p className="process-step__desc">{step.desc}</p>
                <div className="process-step__deliverables">
                  {step.deliverables.map((d) => (
                    <div key={d} className="deliverable-item">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={step.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                      <span>{d}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <style>{`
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
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0;
        }
        .process-step__number {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          border: 2px solid;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display);
          font-size: 1rem;
          font-weight: 700;
          flex-shrink: 0;
          z-index: 1;
        }
        .process-step__line {
          width: 2px;
          flex: 1;
          min-height: 60px;
        }
        .process-step__content {
          padding: 0 0 4rem 0;
        }
        .process-step:last-child .process-step__content {
          padding-bottom: 0;
        }
        .process-step__header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1rem;
          flex-wrap: wrap;
        }
        .process-step__title {
          font-size: 1.3rem;
          font-weight: 700;
          color: var(--color-text-primary);
        }
        .process-step__duration {
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.25rem 0.75rem;
          border-radius: 100px;
        }
        .process-step__desc {
          color: var(--color-text-secondary);
          line-height: 1.7;
          font-size: 0.95rem;
          margin-bottom: 1.5rem;
          max-width: 600px;
        }
        .process-step__deliverables {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.5rem;
        }
        .deliverable-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8rem;
          color: var(--color-text-secondary);
        }
        @media(max-width: 600px) {
          .process-step { grid-template-columns: 50px 1fr; gap: 1rem; }
          .process-step__number { width: 44px; height: 44px; font-size: 0.8rem; }
          .process-step__deliverables { grid-template-columns: 1fr; }
        }
      `}</style>
    </section>
  );
}
