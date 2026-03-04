"use client";
import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import CtaBanner from "@/components/sections/CtaBanner";

type BillingCycle = "monthly" | "annual";

const plans = [
  {
    name: "Starter",
    color: "#0AFF9D",
    monthly: 25000,
    annual: 20000,
    badge: null,
    desc: "Perfect for startups and small businesses starting their digital marketing journey.",
    features: [
      "SEO (10 keywords)",
      "Google Ads (up to ₹30K ad spend)",
      "Social media (2 platforms, 8 posts/mo)",
      "Monthly report",
      "Dedicated account manager",
      "Email support",
    ],
    notIncluded: ["Content marketing", "Web design", "Advanced analytics", "Priority support"],
  },
  {
    name: "Growth",
    color: "#7B2FFF",
    monthly: 55000,
    annual: 45000,
    badge: "Most Popular",
    desc: "For growing businesses ready to dominate their market with a full-funnel approach.",
    features: [
      "SEO (30 keywords + content)",
      "Google & Meta Ads (up to ₹1L ad spend)",
      "Social media (3 platforms, 20 posts/mo)",
      "Content marketing (4 blogs/mo)",
      "Conversion rate optimization",
      "Bi-weekly strategy calls",
      "Real-time performance dashboard",
      "Priority email + WhatsApp support",
    ],
    notIncluded: ["Web design", "Enterprise reporting"],
  },
  {
    name: "Dominator",
    color: "#FF3CAC",
    monthly: 120000,
    annual: 99000,
    badge: "Best ROI",
    desc: "For businesses ready to completely dominate their market across every channel.",
    features: [
      "Full SEO suite (unlimited keywords)",
      "All paid platforms (unlimited ad spend mgmt)",
      "Social media (all platforms, unlimited posts)",
      "Content marketing (12 blogs/mo)",
      "Web design updates included",
      "AI SEO Autopilot",
      "Weekly strategy calls",
      "Custom dashboards + reports",
      "Dedicated senior strategist",
      "24/7 WhatsApp support",
      "Performance guarantee in writing",
    ],
    notIncluded: [],
  },
];

const addons = [
  { name: "Extra Blog Posts", price: "₹3,500/post", desc: "SEO-optimized, AI-assisted, human-edited" },
  { name: "Landing Page Design", price: "₹15,000 one-time", desc: "Conversion-focused, mobile-first" },
  { name: "Google Shopping Setup", price: "₹20,000 one-time", desc: "Product feed + campaign structure" },
  { name: "Email Marketing", price: "₹18,000/mo", desc: "Drip sequences, newsletters, automation" },
  { name: "Video Ad Creative", price: "₹25,000/video", desc: "Script + editing for YouTube/Reels" },
  { name: "Technical SEO Audit", price: "₹12,000 one-time", desc: "Deep-dive 80-point technical audit" },
];

function formatINR(n: number) {
  return "₹" + n.toLocaleString("en-IN");
}

export default function PricingClient() {
  const [billing, setBilling] = useState<BillingCycle>("monthly");
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <>
      {/* Hero */}
      <section className="section-padding" style={{ background: "var(--color-bg-dark)" }}>
        <div className="container">
          <motion.div className="pricing-hero" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="section-label">Pricing</span>
            <h1>Transparent Pricing. <span className="gradient-text-mint">Real Results.</span></h1>
            <p className="pricing-lead">No hidden fees. No long-term contracts. Just performance-backed plans that scale with your business.</p>
            <div className="billing-toggle">
              <button className={billing === "monthly" ? "active" : ""} onClick={() => setBilling("monthly")}>Monthly</button>
              <button className={billing === "annual" ? "active" : ""} onClick={() => setBilling("annual")}>
                Annual <span className="save-badge">Save 20%</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Plans */}
      <section className="section-padding" ref={ref as React.RefObject<HTMLElement>} style={{ background: "var(--color-bg)" }}>
        <div className="container">
          <div className="plans-grid">
            {plans.map((plan, i) => (
              <motion.div
                key={plan.name}
                className={`plan-card card ${plan.badge === "Most Popular" ? "plan-featured" : ""}`}
                style={plan.badge === "Most Popular" ? { borderColor: plan.color, boxShadow: `0 0 40px ${plan.color}20` } : {}}
                initial={{ opacity: 0, y: 50 }}
                animate={isVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              >
                {plan.badge && (
                  <div className="plan-badge" style={{ background: plan.color, color: "#000" }}>{plan.badge}</div>
                )}
                <div className="plan-header">
                  <div className="plan-name" style={{ color: plan.color }}>{plan.name}</div>
                  <div className="plan-price">
                    <span className="price-amount">{formatINR(billing === "annual" ? plan.annual : plan.monthly)}</span>
                    <span className="price-period">/mo</span>
                  </div>
                  {billing === "annual" && (
                    <div className="price-savings">Save {formatINR((plan.monthly - plan.annual) * 12)}/year</div>
                  )}
                  <p className="plan-desc">{plan.desc}</p>
                </div>
                <div className="plan-features">
                  {plan.features.map((f) => (
                    <div key={f} className="feature-item included">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={plan.color} strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                      <span>{f}</span>
                    </div>
                  ))}
                  {plan.notIncluded.map((f) => (
                    <div key={f} className="feature-item excluded">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
                <Link
                  href="/contact"
                  className={`btn ${plan.badge === "Most Popular" ? "btn-primary" : "btn-outline"}`}
                  style={{ width: "100%", textAlign: "center" }}
                >
                  Get Started →
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Enterprise */}
          <motion.div
            className="enterprise-card card"
            initial={{ opacity: 0, y: 30 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.4, duration: 0.5 }}
            style={{ marginTop: "2rem" }}
          >
            <div>
              <h3>Enterprise / Custom</h3>
              <p>Multi-brand, multi-location, or enterprise needs? We build custom packages for ₹3L+/mo budgets with dedicated teams and SLA guarantees.</p>
            </div>
            <Link href="/contact" className="btn btn-outline" style={{ whiteSpace: "nowrap" }}>Talk to Us →</Link>
          </motion.div>
        </div>
      </section>

      {/* Add-ons */}
      <section className="section-padding" style={{ background: "var(--color-bg-dark)" }}>
        <div className="container">
          <div className="section-center-header" style={{ textAlign: "center", marginBottom: "3rem" }}>
            <span className="section-label">Add-Ons</span>
            <h2>Supercharge Any Plan</h2>
          </div>
          <div className="addons-grid">
            {addons.map((a) => (
              <div key={a.name} className="addon-card card">
                <div className="addon-name">{a.name}</div>
                <div className="addon-price">{a.price}</div>
                <div className="addon-desc">{a.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-padding" style={{ background: "var(--color-bg)" }}>
        <div className="container" style={{ maxWidth: 760 }}>
          <div style={{ textAlign: "center", marginBottom: "3rem" }}>
            <span className="section-label">FAQ</span>
            <h2>Pricing Questions Answered</h2>
          </div>
          {[
            { q: "Are there setup fees?", a: "No setup fees for any plan. You pay only the monthly rate from day one." },
            { q: "Can I cancel anytime?", a: "Yes. All plans are month-to-month. We request 15 days notice but there are no penalties for cancelling." },
            { q: "Is ad spend included in the price?", a: "No. Our fees cover management and strategy. Ad spend goes directly to Google/Meta and is separate." },
            { q: "Do you work with businesses outside India?", a: "Yes! We work with clients globally. Pricing for non-India clients is in USD — contact us for rates." },
            { q: "What if I don't see results?", a: "Dominator plan clients get a performance guarantee in writing. If we miss agreed targets, you get a free month." },
          ].map(({ q, a }) => (
            <details key={q} className="faq-item">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <CtaBanner />

      <style>{`
        .pricing-hero { text-align: center; }
        .pricing-hero h1 { font-size: clamp(2rem, 4vw, 3rem); font-weight: 800; margin: 1rem 0; }
        .pricing-lead { font-size: 1.1rem; color: var(--color-text-secondary); max-width: 560px; margin: 0 auto 2rem; }
        .billing-toggle { display: inline-flex; align-items: center; gap: 0; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 100px; padding: 4px; }
        .billing-toggle button { padding: 0.5rem 1.5rem; border-radius: 100px; border: none; background: transparent; color: var(--color-text-secondary); cursor: pointer; font-size: 0.875rem; font-weight: 500; transition: all 0.2s; display: flex; align-items: center; gap: 0.5rem; }
        .billing-toggle button.active { background: var(--color-mint); color: #000; font-weight: 700; }
        .save-badge { background: rgba(10,255,157,0.2); color: #0AFF9D; font-size: 0.7rem; padding: 0.15rem 0.5rem; border-radius: 100px; }
        .plans-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
        .plan-card { display: flex; flex-direction: column; gap: 1.5rem; padding: 2rem; position: relative; overflow: visible; }
        .plan-featured { transform: scale(1.03); }
        .plan-badge { position: absolute; top: -12px; left: 50%; transform: translateX(-50%); padding: 0.2rem 1rem; border-radius: 100px; font-size: 0.7rem; font-weight: 700; white-space: nowrap; }
        .plan-name { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; }
        .plan-price { display: flex; align-items: baseline; gap: 0.25rem; margin: 0.5rem 0; }
        .price-amount { font-family: var(--font-display); font-size: 2.2rem; font-weight: 800; color: var(--color-text-primary); }
        .price-period { font-size: 0.875rem; color: var(--color-text-secondary); }
        .price-savings { font-size: 0.75rem; color: #0AFF9D; margin-top: -0.5rem; }
        .plan-desc { font-size: 0.8rem; color: var(--color-text-secondary); line-height: 1.6; }
        .plan-features { display: flex; flex-direction: column; gap: 0.6rem; flex: 1; }
        .feature-item { display: flex; gap: 0.5rem; align-items: flex-start; font-size: 0.8rem; }
        .feature-item.included { color: var(--color-text-secondary); }
        .feature-item.excluded { color: var(--color-text-muted); }
        .enterprise-card { display: flex; justify-content: space-between; align-items: center; padding: 2rem; gap: 2rem; flex-wrap: wrap; }
        .enterprise-card h3 { font-weight: 700; margin-bottom: 0.5rem; }
        .enterprise-card p { font-size: 0.875rem; color: var(--color-text-secondary); }
        .addons-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; }
        .addon-card { padding: 1.5rem; }
        .addon-name { font-weight: 700; color: var(--color-text-primary); margin-bottom: 0.25rem; }
        .addon-price { color: #0AFF9D; font-size: 0.875rem; font-weight: 600; margin-bottom: 0.5rem; }
        .addon-desc { font-size: 0.8rem; color: var(--color-text-secondary); }
        .faq-item { padding: 1.25rem 0; border-bottom: 1px solid var(--color-border); }
        .faq-item summary { font-weight: 600; cursor: pointer; color: var(--color-text-primary); list-style: none; display: flex; justify-content: space-between; }
        .faq-item summary::-webkit-details-marker { display: none; }
        .faq-item p { margin-top: 0.75rem; font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.7; }
        @media(max-width: 900px) { .plans-grid { grid-template-columns: 1fr; } .plan-featured { transform: none; } .addons-grid { grid-template-columns: 1fr 1fr; } }
        @media(max-width: 600px) { .addons-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
