"use client";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import Link from "next/link";
import type { CaseStudy } from "@/lib/case-study-data";
import CtaBanner from "@/components/sections/CtaBanner";

function Metric({ label, before, after, change, positive, color }: CaseStudy["results"][0] & { color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  return (
    <motion.div
      ref={ref}
      className="cs-metric"
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5 }}
    >
      <div className="cs-metric__label">{label}</div>
      <div className="cs-metric__values">
        <span className="cs-metric__before">{before}</span>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="cs-metric__arrow">
          <path d="M4 10h12M11 6l4 4-4 4" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span className="cs-metric__after" style={{ color }}>{after}</span>
      </div>
      <div className="cs-metric__change" style={{ color: positive ? color : "#FF6B6B", background: `${positive ? color : "#FF6B6B"}12` }}>
        {change}
      </div>
    </motion.div>
  );
}

// Simple bar chart using CSS
function BarChart({ data, color }: { data: CaseStudy["chartData"]; color: string }) {
  const maxVal = Math.max(...data.map((d) => d.after));
  return (
    <div className="cs-chart">
      <div className="cs-chart__bars">
        {data.map((d, i) => (
          <div key={i} className="cs-chart__col">
            <div className="cs-chart__pair">
              <div className="cs-chart__bar cs-chart__bar--before" style={{ height: `${(d.before / maxVal) * 100}%` }} title={`Before: ${d.before}`} />
              <div className="cs-chart__bar cs-chart__bar--after" style={{ height: `${(d.after / maxVal) * 100}%`, background: color }} title={`After: ${d.after}`} />
            </div>
            <div className="cs-chart__label">{d.label}</div>
          </div>
        ))}
      </div>
      <div className="cs-chart__legend">
        <span><span className="cs-chart__dot cs-chart__dot--before" /> Before TGS</span>
        <span><span className="cs-chart__dot cs-chart__dot--after" style={{ background: color }} /> After TGS</span>
      </div>
    </div>
  );
}

export default function CaseStudyClient({ cs }: { cs: CaseStudy }) {
  const titleRef = useRef<HTMLDivElement>(null);
  const titleInView = useInView(titleRef, { once: true });

  return (
    <>
      {/* Hero */}
      <section className="cs-hero">
        <div className="container">
          <motion.div ref={titleRef} initial={{ opacity: 0, y: 30 }} animate={titleInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}>
            <div className="cs-breadcrumb">
              <Link href="/portfolio">Portfolio</Link>
              <span> / </span>
              <Link href="/case-studies">Case Studies</Link>
              <span> / </span>
              <span style={{ color: cs.color }}>{cs.client}</span>
            </div>
            <div className="cs-badges">
              <span className="cs-badge" style={{ background: `${cs.color}15`, color: cs.color }}>{cs.industry}</span>
              <span className="cs-badge cs-badge--svc">{cs.service}</span>
              <span className="cs-badge cs-badge--dur">⏱ {cs.duration}</span>
            </div>
            <h1 className="cs-hero-title">{cs.heroHeadline}</h1>
            <p className="cs-hero-sub">{cs.heroSub}</p>
            <p className="cs-hero-tagline" style={{ color: cs.color }}>{cs.tagline}</p>
          </motion.div>
        </div>
      </section>

      {/* Key results grid */}
      <section className="cs-results-section">
        <div className="container">
          <h2 className="cs-section-title">Results at a Glance</h2>
          <div className="cs-metrics-grid">
            {cs.results.map((r) => (
              <Metric key={r.label} {...r} color={cs.color} />
            ))}
          </div>
        </div>
      </section>

      {/* Challenge + Approach */}
      <section className="cs-detail-section">
        <div className="container">
          <div className="cs-two-col">
            <div>
              <h2 className="cs-section-title">The Challenge</h2>
              <p className="cs-body-text">{cs.challenge}</p>
            </div>
            <div>
              <h2 className="cs-section-title">Our Approach</h2>
              <ol className="cs-approach-list">
                {cs.approach.map((step, i) => (
                  <li key={i}>
                    <span className="cs-step-num" style={{ background: `${cs.color}18`, color: cs.color }}>{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Chart */}
      <section className="cs-chart-section">
        <div className="container cs-chart-inner">
          <div>
            <h2 className="cs-section-title">Growth Trajectory</h2>
            <p className="cs-body-text" style={{ marginBottom: "2rem" }}>Month-over-month performance from engagement start to campaign completion.</p>
            <BarChart data={cs.chartData} color={cs.color} />
          </div>
          {/* Timeline */}
          <div>
            <h2 className="cs-section-title">Month-by-Month Timeline</h2>
            <div className="cs-timeline">
              {cs.timeline.map((t, i) => (
                <motion.div
                  key={i}
                  className="cs-timeline-item"
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                >
                  <div className="cs-timeline-dot" style={{ background: cs.color }} />
                  <div className="cs-timeline-content">
                    <div className="cs-timeline-month" style={{ color: cs.color }}>{t.month}</div>
                    <div className="cs-timeline-milestone">{t.milestone}</div>
                    <div className="cs-timeline-detail">{t.detail}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="cs-testimonial-section">
        <div className="container">
          <div className="cs-testimonial-card" style={{ borderColor: `${cs.color}25` }}>
            <svg width="32" height="22" viewBox="0 0 32 22" fill="none" className="cs-quote-mark" aria-hidden="true">
              <path d="M0 22V13.5C0 6 4.5 1.5 13.5 0l1.2 2.2c-4.8 1.4-7 4.2-7.4 8H13V22H0zm18 0V13.5C18 6 22.5 1.5 31.5 0l1.2 2.2c-4.8 1.4-7 4.2-7.4 8H31V22H18z" fill="currentColor" opacity=".15"/>
            </svg>
            <blockquote className="cs-testimonial-quote">"{cs.testimonial.quote}"</blockquote>
            <div className="cs-testimonial-author">
              <div className="cs-testimonial-avatar" style={{ background: `${cs.color}20`, color: cs.color }}>
                {cs.testimonial.author.split(" ").map((n) => n[0]).join("")}
              </div>
              <div>
                <div className="cs-testimonial-name">{cs.testimonial.author}</div>
                <div className="cs-testimonial-title">{cs.testimonial.title}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cs-cta-section">
        <div className="container">
          <h2>Want results like this for <span style={{ color: cs.color }}>your business?</span></h2>
          <p>Book a free strategy call — we&apos;ll show you exactly what&apos;s possible in 90 days.</p>
          <div className="cs-cta-btns">
            <Link href={`/contact?service=${encodeURIComponent(cs.service)}`} className="btn btn-primary">Book Free Strategy Call →</Link>
            <Link href={`/services/${cs.serviceSlug}`} className="btn btn-ghost">View {cs.service} Service</Link>
          </div>
        </div>
      </section>

      <CtaBanner />

      <style>{`
        /* ── HERO ─────────────────────────────────────────────────────────── */
        .cs-hero { padding: 7rem 0 4rem; background: var(--color-bg-dark); border-bottom: 1px solid rgba(255,255,255,0.06); }
        .cs-breadcrumb { font-size: 0.78rem; color: var(--color-text-secondary); margin-bottom: 1.5rem; }
        .cs-breadcrumb a { color: var(--color-text-secondary); text-decoration: none; transition: color 0.2s; }
        .cs-breadcrumb a:hover { color: var(--color-text-primary); }
        .cs-badges { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 1.25rem; }
        .cs-badge { font-size: 0.7rem; font-weight: 700; padding: 4px 12px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.05em; }
        .cs-badge--svc { background: rgba(255,255,255,0.06); color: var(--color-text-secondary); }
        .cs-badge--dur { background: rgba(255,255,255,0.05); color: var(--color-text-secondary); }
        .cs-hero-title { font-size: clamp(2.5rem, 6vw, 4.5rem); line-height: 1.05; margin-bottom: 0.75rem; letter-spacing: -0.04em; }
        .cs-hero-sub { font-size: clamp(1rem, 2vw, 1.25rem); color: var(--color-text-secondary); margin-bottom: 0.5rem; max-width: 600px; }
        .cs-hero-tagline { font-size: 1rem; font-weight: 700; }

        /* ── SECTIONS ─────────────────────────────────────────────────────── */
        .cs-results-section, .cs-detail-section, .cs-chart-section, .cs-testimonial-section, .cs-cta-section { padding: 5rem 0; }
        .cs-results-section { background: var(--color-bg); }
        .cs-detail-section  { background: var(--color-bg-dark); }
        .cs-chart-section   { background: var(--color-bg); }
        .cs-testimonial-section { background: var(--color-bg-dark); }
        .cs-cta-section { background: var(--color-bg); text-align: center; }
        .cs-cta-section h2 { font-size: clamp(1.5rem, 3vw, 2.5rem); margin-bottom: 0.75rem; }
        .cs-cta-section p { color: var(--color-text-secondary); margin-bottom: 2rem; font-size: 1rem; }
        .cs-cta-btns { display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap; }

        .cs-section-title { font-size: 1.4rem; margin-bottom: 1.5rem; }
        .cs-body-text { font-size: 0.95rem; color: var(--color-text-secondary); line-height: 1.8; }

        /* ── METRICS GRID ─────────────────────────────────────────────────── */
        .cs-metrics-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; }
        .cs-metric { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 16px; padding: 1.5rem; }
        .cs-metric__label { font-size: 0.72rem; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.06em; font-weight: 600; margin-bottom: 0.65rem; }
        .cs-metric__values { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 0.65rem; }
        .cs-metric__before { font-size: 1rem; color: var(--color-text-secondary); font-family: var(--font-display); font-weight: 600; }
        .cs-metric__after  { font-size: 1.15rem; font-weight: 800; font-family: var(--font-display); }
        .cs-metric__change { font-size: 0.75rem; font-weight: 700; display: inline-block; padding: 3px 10px; border-radius: 20px; }

        /* ── TWO-COL ──────────────────────────────────────────────────────── */
        .cs-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; }
        .cs-approach-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.75rem; }
        .cs-approach-list li { display: flex; align-items: flex-start; gap: 12px; font-size: 0.9rem; color: var(--color-text-secondary); line-height: 1.6; }
        .cs-step-num { flex-shrink: 0; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 700; }

        /* ── CHART ────────────────────────────────────────────────────────── */
        .cs-chart-inner { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: start; }
        .cs-chart { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 16px; padding: 1.5rem; }
        .cs-chart__bars { display: flex; align-items: flex-end; gap: 8px; height: 160px; margin-bottom: 0.75rem; }
        .cs-chart__col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; height: 100%; justify-content: flex-end; }
        .cs-chart__pair { display: flex; align-items: flex-end; gap: 3px; height: 140px; }
        .cs-chart__bar { width: 12px; border-radius: 3px 3px 0 0; transition: height 0.6s ease; }
        .cs-chart__bar--before { background: rgba(255,255,255,0.12); }
        .cs-chart__label { font-size: 0.62rem; color: var(--color-text-secondary); white-space: nowrap; }
        .cs-chart__legend { display: flex; gap: 1rem; font-size: 0.72rem; color: var(--color-text-secondary); }
        .cs-chart__dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 4px; }
        .cs-chart__dot--before { background: rgba(255,255,255,0.15); }

        /* ── TIMELINE ─────────────────────────────────────────────────────── */
        .cs-timeline { display: flex; flex-direction: column; gap: 0; position: relative; }
        .cs-timeline::before { content: ""; position: absolute; left: 10px; top: 10px; bottom: 10px; width: 1.5px; background: rgba(255,255,255,0.08); }
        .cs-timeline-item { display: flex; gap: 1.25rem; padding: 0 0 1.5rem 0; position: relative; }
        .cs-timeline-dot { width: 21px; height: 21px; border-radius: 50%; flex-shrink: 0; margin-top: 2px; border: 3px solid var(--color-bg); }
        .cs-timeline-content { flex: 1; }
        .cs-timeline-month { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 3px; }
        .cs-timeline-milestone { font-size: 0.95rem; font-weight: 700; color: var(--color-text-primary); margin-bottom: 4px; }
        .cs-timeline-detail { font-size: 0.82rem; color: var(--color-text-secondary); line-height: 1.6; }

        /* ── TESTIMONIAL ──────────────────────────────────────────────────── */
        .cs-testimonial-card { border: 1px solid; border-radius: 24px; padding: 3rem; max-width: 800px; margin: 0 auto; position: relative; }
        .cs-quote-mark { margin-bottom: 1rem; }
        .cs-testimonial-quote { font-size: clamp(1rem, 2vw, 1.25rem); line-height: 1.7; color: var(--color-text-primary); font-style: italic; margin-bottom: 1.5rem; }
        .cs-testimonial-author { display: flex; align-items: center; gap: 1rem; }
        .cs-testimonial-avatar { width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.9rem; flex-shrink: 0; }
        .cs-testimonial-name { font-weight: 700; font-size: 0.95rem; }
        .cs-testimonial-title { font-size: 0.8rem; color: var(--color-text-secondary); }

        /* ── RESPONSIVE ───────────────────────────────────────────────────── */
        @media (max-width: 960px) {
          .cs-metrics-grid { grid-template-columns: repeat(2, 1fr); }
          .cs-two-col, .cs-chart-inner { grid-template-columns: 1fr; gap: 2.5rem; }
        }
        @media (max-width: 600px) {
          .cs-metrics-grid { grid-template-columns: 1fr; }
          .cs-hero { padding-top: 5rem; }
          .cs-testimonial-card { padding: 1.75rem; }
        }
      `}</style>
    </>
  );
}
