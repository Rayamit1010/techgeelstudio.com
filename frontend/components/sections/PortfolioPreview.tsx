"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const caseStudies = [
  {
    slug: "healthcare-seo-domination",
    tag: "SEO",
    tagColor: "#0AFF9D",
    industry: "Healthcare",
    title: "How We Took a Healthcare Brand from Page 5 to #1 in 90 Days",
    metrics: [
      { label: "Organic Traffic", value: "+340%", color: "#0AFF9D" },
      { label: "Keyword Rankings", value: "127 #1s", color: "#0AFF9D" },
      { label: "Revenue", value: "+$2.1M", color: "#0AFF9D" },
    ],
    gradient: "linear-gradient(135deg, #0AFF9D20 0%, transparent 60%)",
  },
  {
    slug: "ecommerce-ppc-roas",
    tag: "PPC",
    tagColor: "#7B2FFF",
    industry: "E-Commerce",
    title: "12.4x ROAS on Google Shopping for a 7-Figure E-Commerce Brand",
    metrics: [
      { label: "ROAS", value: "12.4x", color: "#7B2FFF" },
      { label: "CPA Reduction", value: "-61%", color: "#7B2FFF" },
      { label: "Ad Spend", value: "$180K/mo", color: "#7B2FFF" },
    ],
    gradient: "linear-gradient(135deg, #7B2FFF20 0%, transparent 60%)",
  },
  {
    slug: "d2c-social-growth",
    tag: "Social Media",
    tagColor: "#FF3CAC",
    industry: "D2C Beauty",
    title: "From 2K to 380K Followers — and $4.2M in Social-Attributed Revenue",
    metrics: [
      { label: "Follower Growth", value: "190x", color: "#FF3CAC" },
      { label: "Engagement Rate", value: "8.7%", color: "#FF3CAC" },
      { label: "Social Revenue", value: "$4.2M", color: "#FF3CAC" },
    ],
    gradient: "linear-gradient(135deg, #FF3CAC20 0%, transparent 60%)",
  },
];

export default function PortfolioPreview() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <section
      className="section-padding"
      ref={ref as React.RefObject<HTMLElement>}
      style={{ background: "var(--color-bg-dark)" }}
    >
      <div className="container">
        <motion.div
          className="portfolio-header"
          initial={{ opacity: 0, y: 30 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <div>
            <span className="section-label">Case Studies</span>
            <h2>Results That <span className="gradient-text-pink">Speak Loudest</span></h2>
            <p style={{ color: "var(--color-text-secondary)", marginTop: "0.75rem", maxWidth: 500 }}>
              Real clients, real numbers, real growth. No manufactured case studies.
            </p>
          </div>
          <Link href="/portfolio" className="btn btn-outline">
            View All Case Studies →
          </Link>
        </motion.div>

        <div className="portfolio-grid">
          {caseStudies.map((cs, i) => (
            <motion.div
              key={cs.slug}
              initial={{ opacity: 0, y: 50 }}
              animate={isVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.12, duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            >
              <Link href={`/portfolio/${cs.slug}`} className="case-study-card">
                <div className="case-study-bg" style={{ background: cs.gradient }} />
                <div className="case-study-top">
                  <span className="case-tag" style={{ color: cs.tagColor, background: `${cs.tagColor}18` }}>{cs.tag}</span>
                  <span className="case-industry">{cs.industry}</span>
                </div>
                <h3 className="case-title">{cs.title}</h3>
                <div className="case-metrics">
                  {cs.metrics.map((m) => (
                    <div key={m.label} className="case-metric">
                      <div className="case-metric__value" style={{ color: m.color }}>{m.value}</div>
                      <div className="case-metric__label">{m.label}</div>
                    </div>
                  ))}
                </div>
                <span className="case-cta" style={{ color: cs.tagColor }}>Read Case Study →</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      <style>{`
        .portfolio-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 3rem;
          gap: 2rem;
          flex-wrap: wrap;
        }
        .portfolio-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
        }
        .case-study-card {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          padding: 2rem;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          text-decoration: none;
          overflow: hidden;
          transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s;
        }
        .case-study-card:hover {
          border-color: var(--color-border-glow);
          transform: translateY(-6px);
          box-shadow: 0 24px 60px rgba(0,0,0,0.3);
        }
        .case-study-bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .case-study-top {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          position: relative;
        }
        .case-tag {
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          padding: 0.25rem 0.6rem;
          border-radius: 100px;
        }
        .case-industry {
          font-size: 0.75rem;
          color: var(--color-text-muted);
        }
        .case-title {
          font-size: 1rem;
          font-weight: 700;
          color: var(--color-text-primary);
          line-height: 1.4;
          position: relative;
        }
        .case-metrics {
          display: flex;
          gap: 1.5rem;
          position: relative;
        }
        .case-metric__value {
          font-family: var(--font-display);
          font-size: 1.4rem;
          font-weight: 800;
          line-height: 1;
        }
        .case-metric__label {
          font-size: 0.7rem;
          color: var(--color-text-muted);
          margin-top: 0.2rem;
        }
        .case-cta {
          font-size: 0.8rem;
          font-weight: 600;
          position: relative;
        }
        @media(max-width: 900px) { .portfolio-grid { grid-template-columns: 1fr; } }
        @media(max-width: 600px) { .portfolio-header { flex-direction: column; align-items: flex-start; } }
      `}</style>
    </section>
  );
}
