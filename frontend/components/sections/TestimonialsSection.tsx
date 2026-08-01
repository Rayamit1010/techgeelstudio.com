"use client";
import Link from "next/link";

// Honest proof section. We don't publish invented testimonials or star ratings —
// the real client brands are shown in TrustedBySection + /portfolio, and we connect
// prospects with references on request. This section explains how we prove our work.
const proofPoints = [
  {
    icon: "🔍",
    title: "See the actual work",
    text: "Every brand we showcase is a live site you can open and inspect — not a screenshot or a stock logo. Browse the real client sites in our portfolio.",
    accent: "#2563EB",
  },
  {
    icon: "🤝",
    title: "References on request",
    text: "Talking to a founder who's worked with us beats any quote we could print. Ask, and we'll connect you with a real client in your space.",
    accent: "#4338CA",
  },
  {
    icon: "📊",
    title: "Reporting you can check",
    text: "We report on the metrics that move your business — traffic, leads, revenue — in a shared dashboard you can open any time. No vanity numbers.",
    accent: "#7C3AED",
  },
];

export default function TestimonialsSection() {
  return (
    <section className="section-padding tst-section">
      <div className="container">
        <div className="tst-header">
          <span className="section-label">Client Proof</span>
          <h2>
            Proof Over <span className="gradient-text-mint">Promises</span>
          </h2>
          <p className="tst-subtitle">
            We&apos;d rather show you real work than post invented five-star quotes. Here&apos;s how we
            prove results — verifiably.
          </p>
        </div>

        <div className="tst-grid">
          {proofPoints.map((p) => (
            <div key={p.title} className="tst-card">
              <span className="tst-card__icon" style={{ background: `${p.accent}14`, color: p.accent }}>
                {p.icon}
              </span>
              <h3 className="tst-card__title">{p.title}</h3>
              <p className="tst-card__text">{p.text}</p>
            </div>
          ))}
        </div>

        <div className="tst-cta">
          <Link href="/portfolio" className="btn btn-primary">See the live client sites</Link>
          <Link href="/testimonials" className="btn btn-outline">More client proof</Link>
        </div>
      </div>

      <style>{`
        .tst-section { background: var(--color-bg); }
        .tst-header { text-align: center; margin-bottom: 2.5rem; }
        .tst-subtitle { color: var(--color-text-secondary); max-width: 580px; margin: 0.9rem auto 0; line-height: 1.7; font-size: 0.95rem; }
        .tst-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; }
        @media (max-width: 800px) { .tst-grid { grid-template-columns: 1fr; } }
        .tst-card {
          background: var(--color-bg-card); border: 1px solid var(--color-border);
          border-radius: var(--radius-xl); padding: 2rem;
          display: flex; flex-direction: column; gap: 0.85rem;
          transition: border-color 0.25s, transform 0.25s;
        }
        .tst-card:hover { transform: translateY(-3px); border-color: rgba(37,99,235,0.22); }
        .tst-card__icon { width: 48px; height: 48px; border-radius: 13px; display: flex; align-items: center; justify-content: center; font-size: 1.4rem; }
        .tst-card__title { font-size: 1.1rem; font-weight: 700; color: var(--color-text-primary); margin: 0; }
        .tst-card__text { font-size: 0.9rem; color: var(--color-text-secondary); line-height: 1.7; margin: 0; }
        .tst-cta { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; margin-top: 2.5rem; }
      `}</style>
    </section>
  );
}
