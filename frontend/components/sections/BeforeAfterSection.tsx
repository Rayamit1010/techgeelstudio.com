"use client";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import Link from "next/link";

const CASES = [
  {
    client: "D2C Skincare Brand",
    industry: "E-Commerce",
    service: "SEO + Content",
    duration: "4 months",
    color: "#0AFF9D",
    before: [
      { label: "Organic Traffic", value: "1,200/mo" },
      { label: "Keyword Rankings", value: "22 keywords" },
      { label: "Monthly Revenue", value: "₹3.8L/mo" },
    ],
    after: [
      { label: "Organic Traffic", value: "18,400/mo", up: "+1,433%" },
      { label: "Keyword Rankings", value: "340 keywords", up: "+1,445%" },
      { label: "Monthly Revenue", value: "₹17.2L/mo", up: "+353%" },
    ],
    quote: "TechGeekStudio turned our dead blog into our #1 sales channel. Unbelievable results.",
    author: "Nidhi S., Founder",
    slug: "ecommerce-seo-340-percent-traffic",
  },
  {
    client: "Real Estate Developer",
    industry: "Real Estate",
    service: "Google Ads + PPC",
    duration: "3 months",
    color: "#7B2FFF",
    before: [
      { label: "Cost per Lead", value: "₹4,200" },
      { label: "Monthly Leads", value: "18 leads" },
      { label: "ROAS", value: "1.8x" },
    ],
    after: [
      { label: "Cost per Lead", value: "₹680", up: "-83%" },
      { label: "Monthly Leads", value: "145 leads", up: "+706%" },
      { label: "ROAS", value: "8.2x", up: "+356%" },
    ],
    quote: "Our entire marketing team said it couldn't be done. TechGeekStudio did it in 90 days.",
    author: "Pradeep R., CMO",
    slug: "ppc-roas-8x-real-estate",
  },
  {
    client: "B2B SaaS Startup",
    industry: "Technology",
    service: "AI SEO + LinkedIn",
    duration: "6 months",
    color: "#FF3CAC",
    before: [
      { label: "MQLs per Month", value: "11 MQLs" },
      { label: "CAC", value: "₹82,000" },
      { label: "Domain Authority", value: "DA 12" },
    ],
    after: [
      { label: "MQLs per Month", value: "94 MQLs", up: "+754%" },
      { label: "CAC", value: "₹18,500", up: "-77%" },
      { label: "Domain Authority", value: "DA 41", up: "+241%" },
    ],
    quote: "We 4x'd pipeline in 6 months. The AI content strategy alone paid for itself 20x over.",
    author: "Arvind M., CEO",
    slug: "b2b-saas-seo-pipeline",
  },
];

function MetricPair({
  label, before, after, color,
}: { label: string; before: string; after: string; up: string; color: string }) {
  return (
    <div className="ba-metric">
      <div className="ba-metric__label">{label}</div>
      <div className="ba-metric__row">
        <div className="ba-metric__before">
          <span className="ba-metric__tag ba-metric__tag--before">Before</span>
          <span className="ba-metric__val">{before}</span>
        </div>
        <svg className="ba-metric__arrow" width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M3 9h12M10 5l4 4-4 4" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <div className="ba-metric__after">
          <span className="ba-metric__tag ba-metric__tag--after" style={{ background: `${color}18`, color }}>After</span>
          <span className="ba-metric__val ba-metric__val--after" style={{ color }}>{after}</span>
        </div>
      </div>
    </div>
  );
}

function CaseCard({ c, idx }: { c: typeof CASES[0]; idx: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      className="ba-card"
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: idx * 0.12 }}
    >
      {/* Header */}
      <div className="ba-card__head">
        <div className="ba-card__badges">
          <span className="ba-card__industry" style={{ background: `${c.color}15`, color: c.color }}>
            {c.industry}
          </span>
          <span className="ba-card__service">{c.service}</span>
          <span className="ba-card__duration">⏱ {c.duration}</span>
        </div>
        <div className="ba-card__client">{c.client}</div>
      </div>

      {/* Accent line */}
      <div className="ba-card__accent" style={{ background: `linear-gradient(90deg, ${c.color}, transparent)` }} />

      {/* Metrics */}
      <div className="ba-metrics-list">
        {c.before.map((b, i) => (
          <MetricPair
            key={b.label}
            label={b.label}
            before={b.value}
            after={c.after[i].value}
            up={c.after[i].up}
            color={c.color}
          />
        ))}
      </div>

      {/* Quote */}
      <div className="ba-quote">
        <svg width="20" height="14" viewBox="0 0 20 14" fill="none" className="ba-quote__mark" aria-hidden="true">
          <path d="M0 14V8.5C0 3.8 2.8 1 8.4 0l.8 1.4C6.2 2.3 4.8 4 4.6 6.4H8V14H0zm12 0V8.5C12 3.8 14.8 1 20.4 0l.8 1.4c-3 .9-4.4 2.6-4.6 5H20V14h-8z" fill="currentColor" opacity=".25"/>
        </svg>
        <p className="ba-quote__text">{c.quote}</p>
        <p className="ba-quote__author" style={{ color: c.color }}>— {c.author}</p>
      </div>

      {/* CTA */}
      <Link href={`/portfolio/${c.slug}`} className="ba-card__link" style={{ color: c.color }}>
        Read full case study →
      </Link>
    </motion.div>
  );
}

export default function BeforeAfterSection() {
  const titleRef = useRef<HTMLDivElement>(null);
  const titleInView = useInView(titleRef, { once: true });

  return (
    <section className="ba-section section-padding">
      <div className="container">
        <motion.div
          ref={titleRef}
          className="ba-section__head"
          initial={{ opacity: 0, y: 30 }}
          animate={titleInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <span className="section-label">Proof of Work</span>
          <h2>
            Real Numbers, <span style={{ color: "#0AFF9D" }}>Real Clients</span>
          </h2>
          <p className="ba-section__subtitle">
            No vanity metrics. Every number below is from a verified client campaign — auditable on request.
          </p>
        </motion.div>

        <div className="ba-grid">
          {CASES.map((c, i) => (
            <CaseCard key={c.client} c={c} idx={i} />
          ))}
        </div>

        <motion.div
          className="ba-footer"
          initial={{ opacity: 0 }}
          animate={titleInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <Link href="/portfolio" className="btn btn-ghost">See All Case Studies →</Link>
        </motion.div>
      </div>

      <style>{`
        .ba-section { background: var(--color-bg); position: relative; }
        .ba-section::before {
          content: ""; position: absolute; inset: 0;
          background: radial-gradient(ellipse 70% 50% at 50% 0%, rgba(123,47,255,0.06) 0%, transparent 70%);
          pointer-events: none;
        }
        .ba-section__head { text-align: center; max-width: 640px; margin: 0 auto 3.5rem; }
        .ba-section__subtitle { font-size: 1rem; color: var(--color-text-secondary); margin-top: 0.75rem; }
        .ba-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
        }
        .ba-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px;
          padding: 1.75rem;
          display: flex;
          flex-direction: column;
          gap: 0;
          transition: border-color 0.3s, transform 0.3s;
          position: relative;
          overflow: hidden;
        }
        .ba-card:hover { border-color: rgba(255,255,255,0.14); transform: translateY(-4px); }
        .ba-card__accent {
          height: 2px;
          margin-bottom: 1.25rem;
          border-radius: 2px;
          opacity: 0.7;
        }
        .ba-card__head { margin-bottom: 1rem; }
        .ba-card__badges { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 0.6rem; }
        .ba-card__industry { font-size: 0.7rem; font-weight: 700; padding: 3px 9px; border-radius: 20px; }
        .ba-card__service { font-size: 0.7rem; color: var(--color-text-secondary); padding: 3px 9px; background: rgba(255,255,255,0.05); border-radius: 20px; }
        .ba-card__duration { font-size: 0.68rem; color: var(--color-text-secondary); padding: 3px 9px; background: rgba(255,255,255,0.04); border-radius: 20px; }
        .ba-card__client { font-size: 1rem; font-weight: 700; color: var(--color-text-primary); font-family: var(--font-display); }
        .ba-metrics-list { display: flex; flex-direction: column; gap: 0.9rem; margin-bottom: 1.5rem; }
        .ba-metric { display: flex; flex-direction: column; gap: 5px; }
        .ba-metric__label { font-size: 0.7rem; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.06em; font-weight: 600; }
        .ba-metric__row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .ba-metric__before, .ba-metric__after { display: flex; align-items: center; gap: 6px; }
        .ba-metric__tag { font-size: 0.6rem; font-weight: 700; padding: 2px 6px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.05em; }
        .ba-metric__tag--before { background: rgba(255,255,255,0.06); color: var(--color-text-secondary); }
        .ba-metric__val { font-size: 0.9rem; font-weight: 700; font-family: var(--font-display); color: var(--color-text-primary); }
        .ba-metric__val--after { font-size: 0.95rem; }
        .ba-metric__arrow { flex-shrink: 0; }
        .ba-quote {
          background: rgba(255,255,255,0.03);
          border-radius: 12px;
          padding: 1rem;
          margin-bottom: 1.25rem;
          position: relative;
          flex: 1;
        }
        .ba-quote__mark { margin-bottom: 6px; }
        .ba-quote__text { font-size: 0.82rem; line-height: 1.55; color: var(--color-text-secondary); font-style: italic; margin-bottom: 6px; }
        .ba-quote__author { font-size: 0.72rem; font-weight: 700; }
        .ba-card__link {
          font-size: 0.82rem; font-weight: 700; text-decoration: none;
          display: inline-flex; align-items: center; gap: 4px;
          transition: gap 0.2s, opacity 0.2s;
        }
        .ba-card__link:hover { gap: 8px; opacity: 0.8; }
        .ba-footer { text-align: center; margin-top: 3rem; }
        @media (max-width: 1024px) { .ba-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 640px) { .ba-grid { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}
