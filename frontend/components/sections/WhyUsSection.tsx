"use client";
import { motion } from "framer-motion";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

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
    title: "48-Hour Onboarding",
    desc: "From signed contract to active campaigns in 48 hours. Our streamlined process means zero wasted time. You brief us, we execute — no 3-week onboarding marathons.",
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
    desc: "Month-to-month agreements. We earn your business every single month. If we're not hitting targets, you're free to walk — though in 5 years, only 3 clients ever have.",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
      </svg>
    ),
    color: "#FF3CAC",
    title: "Performance Guarantees",
    desc: "We guarantee minimum 40% improvement in organic traffic within 90 days of SEO engagement, or you get a free month. Accountability is built into our contracts.",
  },
];

export default function WhyUsSection() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <section
      className="section-padding why-us-section"
      ref={ref as React.RefObject<HTMLElement>}
      style={{ background: "linear-gradient(180deg, var(--color-bg-dark) 0%, var(--color-bg) 100%)" }}
    >
      <div className="container">
        <div className="why-us-inner">
          {/* Left sticky header */}
          <motion.div
            className="why-us-header"
            initial={{ opacity: 0, x: -40 }}
            animate={isVisible ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <span className="section-label">Why TechGeekStudio</span>
            <h2>We Don&apos;t Just Manage<br /><span className="gradient-text-violet">Campaigns. We Build</span><br />Growth Engines.</h2>
            <p style={{ color: "var(--color-text-secondary)", marginTop: "1.5rem", lineHeight: 1.7 }}>
              Most agencies sell you a package. We build you a system — one that compounds over time, learns from data, and outperforms the competition month after month.
            </p>
            <div className="why-us-stat">
              <div className="stat-number">97%</div>
              <div className="stat-label">Client Retention Rate</div>
            </div>
          </motion.div>

          {/* Right grid */}
          <div className="why-us-grid">
            {advantages.map((adv, i) => (
              <motion.div
                key={adv.title}
                className="advantage-card"
                initial={{ opacity: 0, y: 40 }}
                animate={isVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.1 + i * 0.08, duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
              >
                <div className="advantage-icon" style={{ color: adv.color, background: `${adv.color}18` }}>
                  {adv.icon}
                </div>
                <div>
                  <h4 className="advantage-title">{adv.title}</h4>
                  <p className="advantage-desc">{adv.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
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
          padding: 1.5rem;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          display: inline-block;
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
        }
        .stat-label {
          font-size: 0.875rem;
          color: var(--color-text-secondary);
          margin-top: 0.25rem;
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
          transition: border-color 0.3s, transform 0.3s;
        }
        .advantage-card:hover {
          border-color: var(--color-border-glow);
          transform: translateY(-3px);
        }
        .advantage-icon {
          width: 52px;
          height: 52px;
          min-width: 52px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-md);
        }
        .advantage-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--color-text-primary);
          margin-bottom: 0.5rem;
        }
        .advantage-desc {
          font-size: 0.8rem;
          color: var(--color-text-secondary);
          line-height: 1.6;
        }
        @media(max-width: 1024px) {
          .why-us-inner { grid-template-columns: 1fr; gap: 3rem; }
          .why-us-header { position: static; }
        }
        @media(max-width: 600px) {
          .why-us-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </section>
  );
}
