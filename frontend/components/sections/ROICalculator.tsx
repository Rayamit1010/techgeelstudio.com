"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const industries = [
  "E-Commerce", "Real Estate", "Healthcare", "EdTech", "SaaS",
  "Retail", "Legal Services", "Finance", "Travel & Hospitality", "Other",
];

function formatCrore(value: number): string {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`;
  return `₹${value.toFixed(0)}`;
}

function formatTraffic(value: number): string {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
  return `${value}`;
}

// Industry-specific conversion rates and growth multipliers
const INDUSTRY_RATES: Record<string, { conversion: number; multiplier: number }> = {
  "E-Commerce":          { conversion: 0.022, multiplier: 3.8 },
  "Real Estate":         { conversion: 0.008, multiplier: 2.9 },
  "Healthcare":          { conversion: 0.015, multiplier: 3.2 },
  "EdTech":              { conversion: 0.018, multiplier: 3.5 },
  "SaaS":                { conversion: 0.025, multiplier: 4.1 },
  "Retail":              { conversion: 0.020, multiplier: 3.4 },
  "Legal Services":      { conversion: 0.010, multiplier: 3.0 },
  "Finance":             { conversion: 0.012, multiplier: 3.1 },
  "Travel & Hospitality":{ conversion: 0.016, multiplier: 3.3 },
  "Other":               { conversion: 0.015, multiplier: 3.0 },
};

function AnimatedNumber({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    const start = displayed;
    const diff = value - start;
    if (diff === 0) return;
    const duration = 800;
    let startTime: number | null = null;

    const animate = (ts: number) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(Math.round(start + eased * diff));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <span>{prefix}{formatTraffic(displayed)}{suffix}</span>;
}

export default function ROICalculator() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });
  const [revenue, setRevenue] = useState(5000000); // ₹50L
  const [industry, setIndustry] = useState("E-Commerce");
  const [traffic, setTraffic] = useState(5000);

  // Projections
  const rates = INDUSTRY_RATES[industry] || INDUSTRY_RATES["Other"];
  const projectedTraffic6m = Math.round(traffic * rates.multiplier);
  const newLeads = Math.round(projectedTraffic6m * rates.conversion);
  const avgOrderValue = Math.round(revenue / Math.max(newLeads * 0.1, 1));
  const revenueImpact = Math.round(newLeads * avgOrderValue * 0.15);

  const revenueSteps = [500000, 1000000, 2500000, 5000000, 10000000, 25000000, 50000000, 100000000];
  const revenueLabels = ["₹5L", "₹10L", "₹25L", "₹50L", "₹1Cr", "₹2.5Cr", "₹5Cr", "₹10Cr+"];

  return (
    <section
      className="roi-section section"
      ref={ref as React.RefObject<HTMLElement>}
      aria-labelledby="roi-heading"
    >
      <div className="container">
        <div
          className="roi-wrapper"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "none" : "translateY(30px)",
            transition: "opacity 0.6s ease, transform 0.6s ease",
          }}
        >
          {/* Header */}
          <div className="roi-header">
            <span className="section-label">ROI Calculator</span>
            <h2 className="roi-heading" id="roi-heading">
              How Much Could SEO <span className="gradient-text-mint">Grow Your Revenue?</span>
            </h2>
            <p className="roi-subheading">
              Adjust the sliders to see your projected growth. Based on real results from 500+ campaigns.
            </p>
          </div>

          <div className="roi-grid">
            {/* LEFT — Inputs */}
            <div className="roi-inputs">
              <div className="roi-field">
                <label className="roi-label">
                  Current Monthly Revenue
                  <span className="roi-label-value">{formatCrore(revenue)}</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={revenueSteps.length - 1}
                  step={1}
                  value={revenueSteps.indexOf(revenue) >= 0 ? revenueSteps.indexOf(revenue) : 3}
                  onChange={(e) => setRevenue(revenueSteps[parseInt(e.target.value)])}
                  className="roi-slider"
                  aria-label="Monthly revenue slider"
                />
                <div className="roi-slider-labels">
                  <span>₹5L</span><span>₹10Cr+</span>
                </div>
              </div>

              <div className="roi-field">
                <label className="roi-label">
                  Current Monthly Traffic
                  <span className="roi-label-value">{formatTraffic(traffic)} visitors</span>
                </label>
                <input
                  type="range"
                  min={500}
                  max={100000}
                  step={500}
                  value={traffic}
                  onChange={(e) => setTraffic(parseInt(e.target.value))}
                  className="roi-slider"
                  aria-label="Monthly traffic slider"
                />
                <div className="roi-slider-labels">
                  <span>500</span><span>100K</span>
                </div>
              </div>

              <div className="roi-field">
                <label className="roi-label">Your Industry</label>
                <div className="roi-industry-grid">
                  {industries.map((ind) => (
                    <button
                      key={ind}
                      className={`roi-industry-btn ${industry === ind ? "roi-industry-btn--active" : ""}`}
                      onClick={() => setIndustry(ind)}
                    >
                      {ind}
                    </button>
                  ))}
                </div>
              </div>

              <p className="roi-disclaimer">
                * Projections based on average results across 500+ campaigns. Actual results vary by competition, budget, and execution.
              </p>
            </div>

            {/* RIGHT — Outputs */}
            <div className="roi-outputs">
              <div className="roi-outputs-heading">Your 6-Month Projection</div>

              <div className="roi-metrics">
                <div className="roi-metric">
                  <div className="roi-metric__icon" style={{ color: "#0AFF9D" }}>📈</div>
                  <div className="roi-metric__value" style={{ color: "#0AFF9D" }}>
                    <AnimatedNumber value={projectedTraffic6m} />
                  </div>
                  <div className="roi-metric__label">Projected Monthly Traffic</div>
                  <div className="roi-metric__delta">
                    +{Math.round((rates.multiplier - 1) * 100)}% from current
                  </div>
                </div>

                <div className="roi-metric">
                  <div className="roi-metric__icon" style={{ color: "#7B2FFF" }}>🎯</div>
                  <div className="roi-metric__value" style={{ color: "#7B2FFF" }}>
                    <AnimatedNumber value={newLeads} />
                  </div>
                  <div className="roi-metric__label">New Leads / Month</div>
                  <div className="roi-metric__delta">
                    {(rates.conversion * 100).toFixed(1)}% conversion rate
                  </div>
                </div>

                <div className="roi-metric roi-metric--featured">
                  <div className="roi-metric__icon" style={{ color: "#FF3CAC" }}>💰</div>
                  <div className="roi-metric__value" style={{ color: "#FF3CAC", fontSize: "2rem" }}>
                    {formatCrore(revenueImpact)}
                  </div>
                  <div className="roi-metric__label">Estimated Revenue Impact</div>
                  <div className="roi-metric__delta">Per month by month 6</div>
                </div>
              </div>

              <div className="roi-cta-block">
                <p className="roi-cta-copy">
                  Ready to make these numbers real? Get your custom growth plan in 30 minutes — free.
                </p>
                <Link href="/get-seo-audit" className="btn btn-primary roi-cta-btn">
                  Get My Free Growth Plan →
                </Link>
                <p className="roi-cta-note">No credit card. No commitment. Just strategy.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .roi-section { background: var(--color-bg-dark); }
        .roi-wrapper { }
        .roi-header { text-align: center; margin-bottom: 3rem; }
        .roi-heading { font-size: clamp(1.6rem, 3vw, 2.5rem); font-weight: 800; margin: 1rem 0 0.75rem; }
        .roi-subheading { color: var(--color-text-secondary); font-size: 1rem; max-width: 520px; margin: 0 auto; }

        .roi-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 3rem;
          align-items: start;
        }

        /* Inputs */
        .roi-inputs { display: flex; flex-direction: column; gap: 2rem; }
        .roi-field { display: flex; flex-direction: column; gap: 0.6rem; }
        .roi-label {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--color-text-primary);
        }
        .roi-label-value {
          font-family: var(--font-mono);
          font-size: 0.8rem;
          color: #0AFF9D;
          background: rgba(10,255,157,0.1);
          padding: 0.15rem 0.6rem;
          border-radius: 100px;
        }
        .roi-slider {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 4px;
          background: var(--color-border);
          border-radius: 4px;
          outline: none;
          cursor: pointer;
        }
        .roi-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #0AFF9D;
          cursor: pointer;
          box-shadow: 0 0 0 3px rgba(10,255,157,0.2);
          transition: box-shadow 0.2s;
        }
        .roi-slider::-webkit-slider-thumb:hover { box-shadow: 0 0 0 6px rgba(10,255,157,0.15); }
        .roi-slider::-moz-range-thumb {
          width: 18px; height: 18px; border-radius: 50%;
          background: #0AFF9D; cursor: pointer; border: none;
        }
        .roi-slider-labels {
          display: flex;
          justify-content: space-between;
          font-size: 0.65rem;
          color: var(--color-text-muted);
        }
        .roi-industry-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .roi-industry-btn {
          padding: 0.35rem 0.75rem;
          font-size: 0.75rem;
          border-radius: 100px;
          border: 1px solid var(--color-border);
          background: transparent;
          color: var(--color-text-secondary);
          cursor: pointer;
          font-family: inherit;
          transition: all 0.15s;
        }
        .roi-industry-btn:hover { border-color: rgba(10,255,157,0.4); color: var(--color-text-primary); }
        .roi-industry-btn--active {
          background: rgba(10,255,157,0.12);
          border-color: #0AFF9D;
          color: #0AFF9D;
          font-weight: 700;
        }
        .roi-disclaimer {
          font-size: 0.72rem;
          color: var(--color-text-muted);
          line-height: 1.5;
          border-top: 1px solid var(--color-border);
          padding-top: 1rem;
        }

        /* Outputs */
        .roi-outputs {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          position: sticky;
          top: 100px;
        }
        .roi-outputs-heading {
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--color-text-muted);
        }
        .roi-metrics { display: flex; flex-direction: column; gap: 1rem; }
        .roi-metric {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
          padding: 1rem 1.25rem;
          background: var(--color-bg);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          transition: border-color 0.3s;
        }
        .roi-metric--featured {
          background: rgba(255,60,172,0.04);
          border-color: rgba(255,60,172,0.25);
        }
        .roi-metric__icon { font-size: 1.1rem; }
        .roi-metric__value { font-size: 1.5rem; font-weight: 800; font-family: var(--font-display); letter-spacing: -0.03em; }
        .roi-metric__label { font-size: 0.8rem; color: var(--color-text-secondary); font-weight: 500; }
        .roi-metric__delta { font-size: 0.72rem; color: var(--color-text-muted); }

        .roi-cta-block {
          border-top: 1px solid var(--color-border);
          padding-top: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .roi-cta-copy { font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.5; }
        .roi-cta-btn { width: 100%; text-align: center; justify-content: center; }
        .roi-cta-note { font-size: 0.7rem; color: var(--color-text-muted); text-align: center; }

        @media (max-width: 900px) {
          .roi-grid { grid-template-columns: 1fr; }
          .roi-outputs { position: static; }
        }
        @media (max-width: 600px) {
          .roi-header { text-align: left; }
          .roi-subheading { text-align: left; }
        }
      `}</style>
    </section>
  );
}
