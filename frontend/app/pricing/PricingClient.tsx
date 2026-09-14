"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { useGSAPWithRef, gsap } from "@/hooks/useGSAP";
import CtaBanner from "@/components/sections/CtaBanner";
import { useExperiment } from "@/components/common/Experiment";
import { trackExperimentClick, trackPricingCTA } from "@/lib/analytics";

type BillingCycle = "monthly" | "annual";

const plans = [
  {
    name: "Starter",
    color: "#2563EB",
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
    color: "#4338CA",
    monthly: 55000,
    annual: 45000,
    badge: "Most Popular",
    desc: "For growing businesses ready to improve search, paid media, content, and conversion together.",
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
    name: "Scale",
    color: "#7C3AED",
    monthly: 120000,
    annual: 99000,
    badge: "Best ROI",
    desc: "For businesses ready to coordinate growth across every important channel.",
    features: [
      "Full SEO suite (expanded keyword set)",
      "All relevant paid platforms",
      "Social media content systems",
      "Content marketing (12 blogs/mo)",
      "Web design updates included",
      "AI SEO Autopilot",
      "Weekly strategy calls",
      "Custom dashboards + reports",
      "Dedicated senior strategist",
      "Priority WhatsApp support",
      "Custom roadmap and SLA options",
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

function ROICalculator() {
  const [revenue, setRevenue] = useState(500000);
  const [traffic, setTraffic] = useState(5000);
  const [plan, setPlan] = useState<"Starter" | "Growth" | "Scale">("Growth");

  const multipliers: Record<string, { traffic: number; conv: number; rev: number }> = {
    Starter: { traffic: 1.4, conv: 1.15, rev: 1.35 },
    Growth: { traffic: 1.8, conv: 1.3, rev: 1.65 },
    Scale: { traffic: 2.5, conv: 1.55, rev: 2.4 },
  };
  const m = multipliers[plan];
  const projTraffic = Math.round(traffic * m.traffic);
  const projRevenue = Math.round(revenue * m.rev);
  const gain = projRevenue - revenue;
  const planCost = plan === "Starter" ? 25000 : plan === "Growth" ? 55000 : 120000;
  const roi = Math.round(((gain - planCost * 6) / (planCost * 6)) * 100);

  const fmt = (n: number) => "₹" + n.toLocaleString("en-IN");

  const sectionRef = useRef<HTMLDivElement>(null);
  useGSAPWithRef(
    () => {
      gsap.from(".roi-card", {
        opacity: 0,
        y: 30,
        duration: 0.6,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current!, start: "top 80%", toggleActions: "play none none none" },
      });
    },
    sectionRef,
    []
  );

  return (
    <section className="section-padding roi-section" style={{ background: "var(--color-bg-dark)" }} ref={sectionRef}>
      <div className="container">
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <span className="section-label">ROI Calculator</span>
          <h2>
            See Your <span className="gradient-text-mint">Projected Growth</span>
          </h2>
          <p style={{ color: "var(--color-text-secondary)", maxWidth: 480, margin: "0.75rem auto 0" }}>
            An illustration using assumed growth multipliers, not measured client results. Your actual results depend on industry, competition, and execution.
          </p>
        </div>
        <div
          className="roi-card"
          style={{
            background: "var(--color-bg-card)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-xl)",
            padding: "2.5rem",
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "2rem", marginBottom: "2.5rem" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--color-text-secondary)" }}>
                Current Monthly Revenue
              </label>
              <input
                type="range"
                min={100000}
                max={5000000}
                step={50000}
                value={revenue}
                onChange={(e) => setRevenue(Number(e.target.value))}
                style={{
                  width: "100%",
                  height: "4px",
                  borderRadius: "4px",
                  background: "rgba(15, 23, 42, 0.1)",
                  outline: "none",
                  cursor: "pointer",
                }}
              />
              <span style={{ fontSize: "1.1rem", fontWeight: 800, color: "#2563EB" }}>{fmt(revenue)}/mo</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--color-text-secondary)" }}>
                Current Monthly Website Traffic
              </label>
              <input
                type="range"
                min={500}
                max={100000}
                step={500}
                value={traffic}
                onChange={(e) => setTraffic(Number(e.target.value))}
                style={{
                  width: "100%",
                  height: "4px",
                  borderRadius: "4px",
                  background: "rgba(15, 23, 42, 0.1)",
                  outline: "none",
                  cursor: "pointer",
                }}
              />
              <span style={{ fontSize: "1.1rem", fontWeight: 800, color: "#2563EB" }}>
                {traffic.toLocaleString("en-IN")} visitors
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--color-text-secondary)" }}>
                Selected Plan
              </label>
              <div style={{ display: "flex", gap: 0, background: "rgba(15,23,42,0.03)", border: "1px solid rgba(15, 23, 42, 0.08)", borderRadius: "10px", overflow: "hidden" }}>
                {(["Starter", "Growth", "Scale"] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPlan(p)}
                    style={{
                      flex: 1,
                      background: plan === p ? "#4338CA" : "transparent",
                      border: "none",
                      padding: "10px",
                      fontSize: "0.85rem",
                      fontWeight: 600,
                      color: plan === p ? "#fff" : "var(--color-text-secondary)",
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.5rem" }}>
            <div
              style={{
                background: "rgba(15,23,42,0.03)",
                border: "1px solid rgba(15, 23, 42, 0.08)",
                borderRadius: "16px",
                padding: "1.5rem",
                display: "flex",
                flexDirection: "column",
                gap: "4px",
                textAlign: "center",
              }}
            >
              <span style={{ fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--color-text-secondary)" }}>
                Projected Traffic
              </span>
              <span style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)", fontWeight: 700, lineHeight: 1.1, color: "#2563EB" }}>
                {projTraffic.toLocaleString("en-IN")}/mo
              </span>
              <span style={{ fontSize: "0.78rem", color: "var(--color-text-secondary)" }}>
                +{Math.round((m.traffic - 1) * 100)}% increase
              </span>
            </div>
            <div
              style={{
                background: "rgba(15,23,42,0.03)",
                border: "1px solid rgba(15, 23, 42, 0.08)",
                borderRadius: "16px",
                padding: "1.5rem",
                display: "flex",
                flexDirection: "column",
                gap: "4px",
                textAlign: "center",
              }}
            >
              <span style={{ fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--color-text-secondary)" }}>
                Projected Revenue
              </span>
              <span style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)", fontWeight: 700, lineHeight: 1.1, color: "#4338CA" }}>
                {fmt(projRevenue)}/mo
              </span>
              <span style={{ fontSize: "0.78rem", color: "var(--color-text-secondary)" }}>
                +{fmt(gain)} additional
              </span>
            </div>
            <div
              style={{
                background: "rgba(124,58,237,0.04)",
                border: "1px solid rgba(124,58,237,0.25)",
                borderRadius: "16px",
                padding: "1.5rem",
                display: "flex",
                flexDirection: "column",
                gap: "4px",
                textAlign: "center",
              }}
            >
              <span style={{ fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--color-text-secondary)" }}>
                6-Month ROI Estimate
              </span>
              <span style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)", fontWeight: 700, lineHeight: 1.1, color: "#7C3AED" }}>
                {roi > 0 ? `${roi}%` : "Calculating..."}
              </span>
              <span style={{ fontSize: "0.78rem", color: "var(--color-text-secondary)" }}>
                Based on {plan} plan
              </span>
            </div>
          </div>
          <p style={{ fontSize: "0.72rem", color: "var(--color-text-secondary)", textAlign: "center", margin: "1.5rem 0 0" }}>
            *Illustrative projection from assumed multipliers, not client data. Not a guarantee. Results vary by industry, budget, and competition.
          </p>
        </div>
      </div>
    </section>
  );
}

export default function PricingClient() {
  const [billing, setBilling] = useState<BillingCycle>("monthly");
  const heroRef = useRef<HTMLElement>(null);
  const plansRef = useRef<HTMLElement>(null);

  // A/B test: pricing plan CTA copy (results in GA4).
  const pricingCta     = useExperiment("pricing_cta", ["control", "v1"]);
  const pricingCtaText = pricingCta === "v1" ? "Start Free Consultation →" : "Get Started →";

  useGSAPWithRef(
    () => {
      gsap.from(".pricing-hero", {
        opacity: 0,
        y: 40,
        duration: 0.6,
        ease: "power3.out",
      });
    },
    heroRef,
    []
  );

  useGSAPWithRef(
    () => {
      gsap.from(".plan-card", {
        opacity: 0,
        y: 50,
        duration: 0.5,
        ease: "power3.out",
        stagger: { amount: 0.1 },
        scrollTrigger: { trigger: plansRef.current!, start: "top 75%", toggleActions: "play none none none" },
      });
    },
    plansRef,
    []
  );

  return (
    <>
      <section className="section-padding" style={{ background: "var(--color-bg-dark)" }} ref={heroRef}>
        <div className="container">
          <div className="pricing-hero" style={{ textAlign: "center" }}>
            <span className="section-label">Pricing</span>
            <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 800, margin: "1rem 0" }}>
              Transparent Pricing. <span className="gradient-text-mint">Real Results.</span>
            </h1>
            <p
              className="pricing-lead"
              style={{
                fontSize: "1.1rem",
                color: "var(--color-text-secondary)",
                maxWidth: 560,
                margin: "0 auto 2rem",
              }}
            >
              No hidden fees. No long-term contracts. Practical plans that scale with your business and reporting needs.
            </p>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0,
                background: "var(--color-bg-card)",
                border: "1px solid var(--color-border)",
                borderRadius: "100px",
                padding: "4px",
              }}
            >
              <button
                onClick={() => setBilling("monthly")}
                style={{
                  padding: "0.5rem 1.5rem",
                  borderRadius: "100px",
                  border: "none",
                  background: billing === "monthly" ? "var(--color-mint)" : "transparent",
                  color: billing === "monthly" ? "#000" : "var(--color-text-secondary)",
                  cursor: "pointer",
                  fontSize: "0.875rem",
                  fontWeight: billing === "monthly" ? 700 : 500,
                  transition: "all 0.2s",
                }}
              >
                Monthly
              </button>
              <button
                onClick={() => setBilling("annual")}
                style={{
                  padding: "0.5rem 1.5rem",
                  borderRadius: "100px",
                  border: "none",
                  background: billing === "annual" ? "var(--color-mint)" : "transparent",
                  color: billing === "annual" ? "#000" : "var(--color-text-secondary)",
                  cursor: "pointer",
                  fontSize: "0.875rem",
                  fontWeight: billing === "annual" ? 700 : 500,
                  transition: "all 0.2s",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                Annual{" "}
                <span
                  style={{
                    background: billing === "annual" ? "rgba(0,0,0,0.2)" : "rgba(37,99,235,0.2)",
                    color: billing === "annual" ? "#000" : "#2563EB",
                    fontSize: "0.7rem",
                    padding: "0.15rem 0.5rem",
                    borderRadius: "100px",
                  }}
                >
                  Save 20%
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding" style={{ background: "var(--color-bg)" }} ref={plansRef}>
        <div className="container">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.5rem" }}>
            {plans.map((plan) => (
              <div
                key={plan.name}
                className="plan-card"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1.5rem",
                  padding: "2rem",
                  position: "relative",
                  overflow: "visible",
                  background: "var(--color-bg-card)",
                  border: plan.badge === "Most Popular" ? `1px solid ${plan.color}` : "1px solid var(--color-border)",
                  borderRadius: "var(--radius-xl)",
                  boxShadow: plan.badge === "Most Popular" ? `0 0 40px ${plan.color}20` : "none",
                }}
              >
                {plan.badge && (
                  <div
                    style={{
                      position: "absolute",
                      top: "-12px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      padding: "0.2rem 1rem",
                      borderRadius: "100px",
                      background: plan.color,
                      color: "#000",
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {plan.badge}
                  </div>
                )}
                <div>
                  <div style={{ color: plan.color, fontFamily: "var(--font-display)", fontSize: "1.1rem", fontWeight: 700 }}>
                    {plan.name}
                  </div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "0.25rem", margin: "0.5rem 0" }}>
                    <span style={{ fontFamily: "var(--font-display)", fontSize: "2.2rem", fontWeight: 800, color: "var(--color-text-primary)" }}>
                      {formatINR(billing === "annual" ? plan.annual : plan.monthly)}
                    </span>
                    <span style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>/mo</span>
                  </div>
                  {billing === "annual" && (
                    <div style={{ fontSize: "0.75rem", color: "#2563EB", marginTop: "-0.5rem" }}>
                      Save {formatINR((plan.monthly - plan.annual) * 12)}/year
                    </div>
                  )}
                  <p style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
                    {plan.desc}
                  </p>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", flex: 1 }}>
                  {plan.features.map((f) => (
                    <div key={f} style={{ display: "flex", gap: "0.5rem", alignItems: "flex-start", fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={plan.color} strokeWidth="2.5" style={{ flexShrink: 0 }}>
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>{f}</span>
                    </div>
                  ))}
                  {plan.notIncluded.map((f) => (
                    <div key={f} style={{ display: "flex", gap: "0.5rem", alignItems: "flex-start", fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="2" style={{ flexShrink: 0 }}>
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
                <Link
                  href="/contact"
                  onClick={() => { trackPricingCTA(plan.name); trackExperimentClick("pricing_cta", pricingCta); }}
                  style={{
                    width: "100%",
                    textAlign: "center",
                    padding: "0.8rem 1.25rem",
                    borderRadius: "var(--radius-md)",
                    fontWeight: 700,
                    fontSize: "0.875rem",
                    textDecoration: "none",
                    background: plan.badge === "Most Popular" ? "linear-gradient(135deg, #2563EB, #4338CA)" : "transparent",
                    color: plan.badge === "Most Popular" ? "#000" : "inherit",
                    border: plan.badge === "Most Popular" ? "none" : `1px solid var(--color-border)`,
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  {pricingCtaText}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ROICalculator />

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
            { q: "What if I don't see results?", a: "We set realistic targets before execution, review progress transparently, and adjust the roadmap when data shows a better path." },
          ].map(({ q, a }) => (
            <details key={q} style={{ padding: "1.25rem 0", borderBottom: "1px solid var(--color-border)" }}>
              <summary style={{ fontWeight: 600, cursor: "pointer", color: "var(--color-text-primary)", listStyle: "none", display: "flex", justifyContent: "space-between" }}>
                {q}
              </summary>
              <p style={{ marginTop: "0.75rem", fontSize: "0.875rem", color: "var(--color-text-secondary)", lineHeight: 1.7 }}>
                {a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
