"use client";
import React, { useRef } from "react";
import Link from "next/link";
import { useGSAPWithRef, gsap } from "@/hooks/useGSAP";

const plans = [
  {
    name: "Starter",
    price: "₹25,000",
    period: "/month",
    tagline: "For startups getting off the ground",
    highlight: false,
    accent: "#2563EB",
    features: ["SEO (10 keywords)", "Google Ads (up to ₹30K ad spend)", "Social media (2 platforms)", "Monthly report + account manager"],
    cta: "Get Started",
    href: "/pricing",
  },
  {
    name: "Growth",
    price: "₹55,000",
    period: "/month",
    tagline: "Most popular for scaling brands",
    highlight: true,
    accent: "#4338CA",
    features: ["SEO + Google & Meta Ads", "Social media (3 platforms, 20 posts)", "4 content blogs/month", "Bi-weekly strategy calls", "Live performance dashboard", "Priority WhatsApp support"],
    cta: "Scale My Business",
    href: "/pricing",
  },
  {
    name: "Scale",
    price: "₹1.2L",
    period: "/month",
    tagline: "Full-stack growth across every channel",
    highlight: false,
    accent: "#7C3AED",
    features: ["Full SEO suite", "All paid platforms", "AI SEO Autopilot", "12 content blogs/month", "Web design updates included", "Weekly executive reviews"],
    cta: "Go Full-Stack",
    href: "/pricing",
  },
];

export default function PricingTeaser() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAPWithRef(
    () => {
      // Header reveal
      gsap.from(".pt-header", {
        opacity: 0, y: 30, duration: 0.6, ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current!,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      });

      // Cards stagger
      gsap.from(".pt-card", {
        opacity: 0, y: 30, duration: 0.5, ease: "power3.out",
        stagger: { amount: 0.3 },
        scrollTrigger: {
          trigger: sectionRef.current!,
          start: "top 75%",
          toggleActions: "play none none none",
        },
      });

      // Footnote
      gsap.from(".pt-footnote", {
        opacity: 0, duration: 0.4, ease: "power2.out",
        delay: 0.5,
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

  return (
    <section
      className="section-padding pt-teaser"
      ref={sectionRef}
      style={{ background: "linear-gradient(180deg, var(--color-bg-dark) 0%, rgba(255,255,255,0.8) 100%)" }}
    >
      <div className="container">
        <div className="pt-header">
          <span className="section-label">Transparent Pricing</span>
          <h2>
            Plans That <span className="gradient-text-mint">Grow With You</span>
          </h2>
          <p className="pt-subtitle">
            These monthly plans are for businesses in India, with no setup fee. Prices exclude GST and ad spend. Reporting follows your selected plan.
          </p>
          <p className="pt-market-note">
            Based in the U.S.?{" "}
            <Link href="/contact/?topic=us-business&request=usd-quote">
              Request a scoped quote in USD
            </Link>.
          </p>
        </div>

        <div className="pt-grid">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`pt-card ${plan.highlight ? "pt-card--featured" : ""}`}
              style={plan.highlight ? { borderColor: plan.accent, "--pt-glow": plan.accent } as React.CSSProperties : {}}
            >
              {plan.highlight && (
                <div className="pt-badge-popular">Most Popular</div>
              )}
              <div className="pt-plan-name" style={{ color: plan.accent }}>{plan.name}</div>
              <div className="pt-plan-tagline">{plan.tagline}</div>

              <div className="pt-price-row">
                <span className="pt-price">{plan.price}</span>
                <span className="pt-period">{plan.period}</span>
              </div>

              <ul className="pt-features">
                {plan.features.map((f) => (
                  <li key={f} className="pt-feature">
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ color: plan.accent, flexShrink: 0 }}>
                      <path d="M3 8l4 4 6-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href={plan.href}
                className={`pt-cta ${plan.highlight ? "pt-cta--primary" : "pt-cta--ghost"}`}
                style={plan.highlight ? {} : { borderColor: `${plan.accent}40`, color: plan.accent }}
              >
                {plan.cta}
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Link>
            </div>
          ))}
        </div>

        <p className="pt-footnote">
          All plans include a free onboarding audit.{" "}
          <Link href="/pricing" style={{ color: "var(--color-mint)", fontWeight: 600 }}>
            Compare all features →
          </Link>
        </p>
      </div>

      <style>{`
        .pt-teaser { position: relative; }
        .pt-header { text-align: center; margin-bottom: 3rem; }
        .pt-subtitle {
          color: var(--color-text-secondary); font-size: 0.95rem;
          max-width: 560px; margin: 0.9rem auto 0; line-height: 1.7;
        }

        .pt-market-note {
          color: var(--color-text-secondary); font-size: 0.95rem;
          margin: 0.75rem auto 0; line-height: 1.7;
        }
        .pt-market-note a {
          color: #1747bc; font-weight: 650;
          text-decoration: underline; text-underline-offset: 0.16em;
        }
        .pt-market-note a:focus-visible {
          outline: 2px solid #1747bc; outline-offset: 3px; border-radius: 2px;
        }

        .pt-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.25rem;
          align-items: stretch;
        }

        .pt-card {
          position: relative;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          padding: 2rem 1.75rem;
          display: flex;
          flex-direction: column;
          gap: 0;
          transition: transform 0.25s, box-shadow 0.25s;
        }
        .pt-card:hover { transform: translateY(-4px); }
        .pt-card--featured {
          background: linear-gradient(135deg, rgba(37,99,235,0.06) 0%, rgba(67,56,202,0.04) 100%);
          box-shadow: 0 0 0 1px var(--pt-glow, #2563EB), 0 16px 48px rgba(37,99,235,0.12);
        }

        .pt-badge-popular {
          position: absolute; top: -12px; left: 50%; transform: translateX(-50%);
          background: linear-gradient(90deg, #2563EB, #4338CA);
          color: #F8F9FA; font-size: 0.65rem; font-weight: 800;
          letter-spacing: 0.07em; text-transform: uppercase;
          padding: 4px 14px; border-radius: 100px;
          white-space: nowrap;
        }

        .pt-plan-name { font-size: 0.75rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 4px; }
        .pt-plan-tagline { font-size: 0.82rem; color: var(--color-text-secondary); margin-bottom: 1.5rem; }

        .pt-price-row { display: flex; align-items: baseline; gap: 4px; margin-bottom: 1.5rem; }
        .pt-price { font-size: 2.2rem; font-weight: 800; color: var(--color-text-primary); font-family: var(--font-display); letter-spacing: -0.04em; line-height: 1; }
        .pt-period { font-size: 0.85rem; color: var(--color-text-secondary); }

        .pt-features { list-style: none; display: flex; flex-direction: column; gap: 0.65rem; margin-bottom: 2rem; flex: 1; }
        .pt-feature { display: flex; align-items: flex-start; gap: 8px; font-size: 0.85rem; color: var(--color-text-secondary); line-height: 1.5; }

        .pt-cta {
          display: flex; align-items: center; justify-content: center; gap: 8px;
          padding: 0.8rem 1.25rem; border-radius: var(--radius-md);
          font-weight: 700; font-size: 0.875rem; text-decoration: none;
          transition: all 0.2s; margin-top: auto; width: 100%;
          font-family: var(--font-display); letter-spacing: -0.01em;
        }
        .pt-cta--primary {
          background: linear-gradient(135deg, #2563EB, #4338CA);
          color: #F8F9FA;
        }
        .pt-cta--primary:hover { box-shadow: 0 0 24px rgba(37,99,235,0.3); transform: translateY(-1px); }
        .pt-cta--ghost {
          background: transparent;
          border: 1px solid;
        }
        .pt-cta--ghost:hover { background: rgba(15,23,42,0.03); }

        .pt-footnote { text-align: center; color: var(--color-text-muted); font-size: 0.82rem; margin-top: 1.75rem; }

        @media (max-width: 900px) {
          .pt-grid { grid-template-columns: 1fr; max-width: 440px; margin: 0 auto; }
        }
        @media (max-width: 480px) {
          .pt-card { padding: 1.5rem 1.25rem; }
          .pt-price { font-size: 1.9rem; }
        }
      `}</style>
    </section>
  );
}
