"use client";
import React, { useRef, useState, useEffect } from "react";
import { useGSAPWithRef, gsap } from "@/hooks/useGSAP";

const testimonials = [
  {
    name: "Nitin Sharma",
    role: "Co-Founder",
    company: "Bloom Organics",
    sector: "D2C / Skincare",
    quote:
      "TechGeekStudio rebuilt our entire digital funnel — SEO, WhatsApp automation, and a custom CRM. Revenue tripled in 8 months and our support team went from drowning in tickets to handling almost nothing manually.",
    result: "3× revenue in 8 months",
    avatar: "N",
    accent: "#0AFF9D",
  },
  {
    name: "Priya Mehta",
    role: "Marketing Head",
    company: "UrbanNest Properties",
    sector: "Real Estate",
    quote:
      "Our cost-per-lead dropped from ₹4,200 to under ₹700 after they restructured our Google Ads campaigns and landing pages. The AI lead scoring alone saves my team 20 hours every week.",
    result: "CPL ₹4,200 → ₹680",
    avatar: "P",
    accent: "#7B2FFF",
  },
  {
    name: "Ravi Kumar",
    role: "CEO",
    company: "FlowDesk SaaS",
    sector: "B2B SaaS",
    quote:
      "We went from 40 MQLs a month to over 300 in under 6 months. They didn't just run ads — they fixed our onboarding, built an AI retention engine, and now we actually know what's working.",
    result: "7.5× MQL growth",
    avatar: "R",
    accent: "#FF3CAC",
  },
  {
    name: "Sunita Patel",
    role: "Director",
    company: "Horizon Edutech",
    sector: "EdTech",
    quote:
      "I was skeptical at first. The SEO content strategy alone added 12,000 monthly organic visitors in 4 months. The team is data-first and doesn't waste your time with vanity metrics.",
    result: "+12,000 organic visitors / month",
    avatar: "S",
    accent: "#0AFF9D",
  },
  {
    name: "Arjun Desai",
    role: "CMO",
    company: "PrimeLogistics.in",
    sector: "Logistics / B2B",
    quote:
      "We'd tried two agencies before. TechGeekStudio was different — they started with a full audit, fixed our tracking first, then ran paid. Our ROAS went from 1.8 to 6.4 within 90 days.",
    result: "ROAS 1.8 → 6.4",
    avatar: "A",
    accent: "#7B2FFF",
  },
  {
    name: "Deepika Rao",
    role: "Founder",
    company: "MindfulMoves Studio",
    sector: "Wellness / D2C",
    quote:
      "From near-zero to ₹18L/month in 5 months. The combination of content SEO, Instagram strategy, and automated WhatsApp follow-ups is genuinely what got us there.",
    result: "₹0 → ₹18L/month revenue",
    avatar: "D",
    accent: "#FF3CAC",
  },
];

const STARS = "★★★★★";

export default function TestimonialsSection() {
  const sectionRef  = useRef<HTMLElement>(null);
  const featuredRef = useRef<HTMLDivElement>(null);
  const thumbsRef   = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const isFirstMount = useRef(true);

  const prev = () => setActive((i) => (i - 1 + testimonials.length) % testimonials.length);
  const next = () => setActive((i) => (i + 1) % testimonials.length);

  // Entrance animations on scroll
  useGSAPWithRef(
    () => {
      // Header reveal
      gsap.from(".tst-header", {
        opacity: 0, y: 30, duration: 0.6, ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current!,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      });

      // Featured card reveal
      gsap.from(".tst-featured", {
        opacity: 0, y: 24, duration: 0.5, ease: "power3.out",
        delay: 0.15,
        scrollTrigger: {
          trigger: sectionRef.current!,
          start: "top 75%",
          toggleActions: "play none none none",
        },
      });

      // Thumbs stagger
      gsap.from(".tst-thumb", {
        opacity: 0, y: 20, duration: 0.4, ease: "power2.out",
        stagger: 0.07,
        delay: 0.3,
        scrollTrigger: {
          trigger: sectionRef.current!,
          start: "top 70%",
          toggleActions: "play none none none",
        },
      });
    },
    sectionRef,
    []
  );

  // Animate featured card on slide change (skip on first mount)
  useEffect(() => {
    if (isFirstMount.current) { isFirstMount.current = false; return; }
    const el = featuredRef.current;
    if (!el) return;
    gsap.fromTo(el,
      { opacity: 0, y: 16, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "power2.out" }
    );
  }, [active]);

  return (
    <section
      className="section-padding tst-section"
      ref={sectionRef}
    >
      <div className="container">
        {/* Header */}
        <div className="tst-header">
          <span className="section-label">Client Results</span>
          <h2>
            What Clients Say After{" "}
            <span className="gradient-text-mint">Working With Us</span>
          </h2>
          <p className="tst-subtitle">
            Real outcomes from real campaigns. No inflated metrics, no cherry-picked exceptions.
          </p>
        </div>

        {/* Featured testimonial */}
        <div ref={featuredRef} className="tst-featured">
          <div className="tst-featured__quote-mark" aria-hidden="true">&quot;</div>

          <p className="tst-featured__text">
            {testimonials[active].quote}
          </p>

          <div className="tst-featured__footer">
            <div className="tst-featured__author">
              <div
                className="tst-avatar tst-avatar--lg"
                style={{ background: testimonials[active].accent, color: "#050510" }}
              >
                {testimonials[active].avatar}
              </div>
              <div>
                <div className="tst-author-name">{testimonials[active].name}</div>
                <div className="tst-author-role">
                  {testimonials[active].role}, {testimonials[active].company}
                  <span
                    className="tst-sector-tag"
                    style={{ borderColor: `${testimonials[active].accent}40`, color: testimonials[active].accent }}
                  >
                    {testimonials[active].sector}
                  </span>
                </div>
              </div>
            </div>

            <div className="tst-featured__result" style={{ borderColor: `${testimonials[active].accent}30` }}>
              <div className="tst-stars">{STARS}</div>
              <div
                className="tst-result-value"
                style={{ color: testimonials[active].accent }}
              >
                {testimonials[active].result}
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="tst-nav">
            <button className="tst-nav__btn" onClick={prev} aria-label="Previous testimonial">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <div className="tst-dots">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  className={`tst-dot ${i === active ? "tst-dot--active" : ""}`}
                  onClick={() => setActive(i)}
                  aria-label={`Go to testimonial ${i + 1}`}
                  style={i === active ? { background: testimonials[active].accent } : {}}
                />
              ))}
            </div>
            <button className="tst-nav__btn" onClick={next} aria-label="Next testimonial">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Thumbnail row */}
        <div ref={thumbsRef} className="tst-thumbs">
          {testimonials.map((t, i) => (
            <button
              key={t.name}
              className={`tst-thumb ${i === active ? "tst-thumb--active" : ""}`}
              onClick={() => setActive(i)}
              style={i === active ? { borderColor: t.accent, background: `${t.accent}0D` } : {}}
            >
              <div
                className="tst-avatar tst-avatar--sm"
                style={{ background: t.accent, color: "#050510" }}
              >
                {t.avatar}
              </div>
              <div className="tst-thumb__body">
                <div className="tst-thumb__name">{t.name}</div>
                <div className="tst-thumb__company">{t.company}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <style>{`
        .tst-section { background: var(--color-bg); }

        .tst-header { text-align: center; margin-bottom: 2.5rem; }
        .tst-subtitle {
          color: var(--color-text-secondary);
          max-width: 580px; margin: 0.9rem auto 0;
          line-height: 1.7; font-size: 0.95rem;
        }

        /* Featured card */
        .tst-featured {
          position: relative;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          padding: 2.75rem 3rem 2rem;
          margin-bottom: 1.5rem;
          overflow: hidden;
        }
        .tst-featured::before {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(10,255,157,0.04) 0%, rgba(123,47,255,0.03) 100%);
          pointer-events: none;
        }
        .tst-featured__quote-mark {
          font-family: Georgia, serif;
          font-size: 6rem;
          line-height: 1;
          color: rgba(10,255,157,0.18);
          position: absolute;
          top: 1rem; left: 2rem;
          pointer-events: none;
          user-select: none;
        }

        .tst-featured__text {
          font-size: clamp(1rem, 1.55vw, 1.2rem);
          color: var(--color-text-primary);
          line-height: 1.75;
          font-weight: 400;
          max-width: 780px;
          margin-bottom: 2rem;
          position: relative; z-index: 1;
          padding-top: 1rem;
        }

        .tst-featured__footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
          flex-wrap: wrap;
          position: relative; z-index: 1;
        }

        .tst-featured__author { display: flex; align-items: center; gap: 1rem; }

        .tst-avatar {
          border-radius: 50%; display: flex; align-items: center; justify-content: center;
          font-weight: 700; flex-shrink: 0;
        }
        .tst-avatar--lg { width: 52px; height: 52px; font-size: 1.1rem; }
        .tst-avatar--sm { width: 34px; height: 34px; font-size: 0.75rem; }

        .tst-author-name { font-weight: 700; color: var(--color-text-primary); font-size: 0.95rem; margin-bottom: 3px; }
        .tst-author-role { font-size: 0.78rem; color: var(--color-text-secondary); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .tst-sector-tag {
          font-size: 0.65rem; font-weight: 700; letter-spacing: 0.05em;
          text-transform: uppercase; border: 1px solid; border-radius: 100px;
          padding: 1px 7px;
        }

        .tst-featured__result {
          text-align: right;
          border: 1px solid;
          border-radius: var(--radius-md);
          padding: 0.75rem 1.25rem;
          background: rgba(255,255,255,0.02);
          flex-shrink: 0;
        }
        .tst-stars { color: #FFB800; font-size: 0.8rem; margin-bottom: 4px; }
        .tst-result-value { font-weight: 800; font-size: 1rem; font-family: var(--font-display); letter-spacing: -0.02em; }

        /* Navigation */
        .tst-nav { display: flex; align-items: center; justify-content: center; gap: 1rem; margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--color-border); }
        .tst-nav__btn {
          width: 36px; height: 36px; border-radius: 50%;
          border: 1px solid var(--color-border);
          background: transparent; color: var(--color-text-secondary);
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: all 0.2s;
        }
        .tst-nav__btn:hover { border-color: var(--color-primary); color: var(--color-primary); background: rgba(10,255,157,0.06); }
        .tst-dots { display: flex; gap: 6px; align-items: center; }
        .tst-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: rgba(255,255,255,0.15);
          border: none; cursor: pointer; transition: all 0.2s; padding: 0;
        }
        .tst-dot--active { width: 20px; border-radius: 100px; }

        /* Thumbnail strip */
        .tst-thumbs {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 0.75rem;
        }
        .tst-thumb {
          display: flex; align-items: center; gap: 0.6rem;
          padding: 0.75rem 0.875rem;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          cursor: pointer; transition: all 0.2s;
          text-align: left;
        }
        .tst-thumb:hover { border-color: rgba(255,255,255,0.2); background: rgba(255,255,255,0.04); }
        .tst-thumb--active { transform: translateY(-2px); box-shadow: 0 4px 20px rgba(0,0,0,0.3); }
        .tst-thumb__body { min-width: 0; }
        .tst-thumb__name { font-size: 0.75rem; font-weight: 700; color: var(--color-text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .tst-thumb__company { font-size: 0.65rem; color: var(--color-text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        @media (max-width: 1024px) {
          .tst-thumbs { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 768px) {
          .tst-featured { padding: 1.75rem 1.5rem 1.5rem; }
          .tst-featured__footer { flex-direction: column; align-items: flex-start; }
          .tst-featured__result { text-align: left; width: 100%; }
          .tst-thumbs { grid-template-columns: repeat(2, 1fr); }
          .tst-thumb__body { display: none; }
          .tst-thumb { justify-content: center; }
        }
        @media (max-width: 480px) {
          .tst-featured__text { font-size: 0.95rem; }
          .tst-thumbs { grid-template-columns: repeat(3, 1fr); gap: 0.5rem; }
        }
      `}</style>
    </section>
  );
}
