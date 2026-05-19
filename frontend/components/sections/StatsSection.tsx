"use client";
import CountUp from "react-countup";
import { useInView } from "react-intersection-observer";

const stats = [
  { value: 500,  suffix: "+", label: "Projects Delivered",      color: "#0AFF9D", icon: "🚀", desc: "Across SEO, PPC, Web & AI" },
  { value: 50,   suffix: "Cr+", label: "Revenue Generated",     color: "#7B2FFF", icon: "💰", prefix: "₹", desc: "For our clients combined" },
  { value: 10,   suffix: "M+", label: "Users Reached",          color: "#FF3CAC", icon: "👥", desc: "On platforms we manage" },
  { value: 98,   suffix: "%",  label: "Client Retention",       color: "#0AFF9D", icon: "⭐", desc: "Month-over-month" },
  { value: 15,   suffix: "+",  label: "Cities Served",          color: "#7B2FFF", icon: "📍", desc: "Across India" },
  { value: 6,    suffix: " Yrs", label: "Deep Experience",      color: "#FF3CAC", icon: "🏆", desc: "Since 2020" },
];

export default function StatsSection() {
  const { ref, inView } = useInView({ threshold: 0.2, triggerOnce: true });

  return (
    <section className="stats-section" ref={ref}>
      <div className="container">
        <div className="stats-header">
          <span className="section-label">By The Numbers</span>
          <h2>Results That <span className="gradient-text-mint">Speak Louder</span> Than Promises</h2>
        </div>
        <div className="stats-grid">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className="stat-card"
              style={{
                animationDelay: `${i * 0.08}s`,
                opacity: inView ? 1 : 0,
                transform: inView ? "translateY(0)" : "translateY(32px)",
                transition: `opacity 0.55s ease ${i * 0.08}s, transform 0.55s ease ${i * 0.08}s`,
              }}
            >
              <div className="stat-card__icon">{s.icon}</div>
              <div className="stat-card__number" style={{ color: s.color }}>
                {s.prefix || ""}
                {inView ? (
                  <CountUp end={s.value} duration={2.2} delay={i * 0.08} separator="," />
                ) : (
                  0
                )}
                {s.suffix}
              </div>
              <div className="stat-card__label">{s.label}</div>
              <div className="stat-card__desc">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .stats-section {
          background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%);
          padding: 80px 0;
          overflow: hidden;
          position: relative;
        }
        .stats-section::before {
          content: '';
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          width: 600px; height: 600px;
          background: radial-gradient(circle, rgba(10,255,157,0.04) 0%, transparent 70%);
          pointer-events: none;
        }
        .stats-header {
          text-align: center;
          margin-bottom: 3.5rem;
        }
        .stats-header h2 {
          font-size: clamp(1.8rem, 3vw, 2.6rem);
          margin-top: 0.5rem;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 1.5rem;
        }
        .stat-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 20px;
          padding: 2rem 1.25rem;
          text-align: center;
          transition: transform 0.25s, border-color 0.25s, box-shadow 0.25s;
          cursor: default;
        }
        .stat-card:hover {
          transform: translateY(-6px);
          border-color: rgba(10,255,157,0.25);
          box-shadow: 0 16px 48px rgba(0,0,0,0.3);
        }
        .stat-card__icon { font-size: 1.8rem; margin-bottom: 0.75rem; }
        .stat-card__number {
          font-size: clamp(1.8rem, 2.5vw, 2.4rem);
          font-weight: 900;
          font-family: var(--font-display);
          letter-spacing: -0.03em;
          line-height: 1;
          margin-bottom: 0.5rem;
        }
        .stat-card__label {
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--color-text-primary);
          margin-bottom: 0.3rem;
        }
        .stat-card__desc {
          font-size: 0.72rem;
          color: var(--color-text-secondary);
          line-height: 1.4;
        }
        @media (max-width: 1100px) { .stats-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 640px)  { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
      `}</style>
    </section>
  );
}
