"use client";
import Link from "next/link";

const caseStudies = [
  {
    slug: "d2c-skincare-revenue-growth",
    category: "E-Commerce / D2C",
    client: "Skincare Brand",
    title: "340% Revenue Growth for D2C Skincare Brand in 6 Months",
    challenge: "Manual order processing, zero automation, no CRM, losing customers to competitors",
    services: ["Shopify Development", "CRM Integration", "WhatsApp Automation", "AI Support Agent"],
    results: [
      { metric: "340%", label: "Revenue Increase" },
      { metric: "90%", label: "Support Tickets Reduced" },
      { metric: "4×", label: "Order Processing Speed" },
    ],
    color: "#0AFF9D",
    timeline: "6 Months",
    industry: "Beauty & Skincare",
  },
  {
    slug: "real-estate-saas-lead-generation",
    category: "Real Estate SaaS",
    client: "Property Platform",
    title: "8× ROAS and ₹680 CPL for Real Estate Lead Platform",
    challenge: "Spreadsheet-based lead tracking, missed follow-ups, ₹4,200 CPL on Google Ads",
    services: ["Custom CRM", "AI Lead Scoring", "PPC Management", "Automated Follow-up"],
    results: [
      { metric: "8×", label: "ROAS Achieved" },
      { metric: "₹680", label: "Cost Per Lead" },
      { metric: "145", label: "Qualified Leads/Month" },
    ],
    color: "#7B2FFF",
    timeline: "4 Months",
    industry: "Real Estate",
  },
  {
    slug: "b2b-saas-pipeline-growth",
    category: "B2B SaaS",
    client: "Tech Startup",
    title: "754% MQL Growth and 77% CAC Reduction for B2B SaaS Startup",
    challenge: "Manual onboarding, no product analytics, high churn, leaking ad budget",
    services: ["Marketing Automation", "SEO", "Product Analytics", "AI Retention Engine"],
    results: [
      { metric: "754%", label: "MQL Growth" },
      { metric: "77%", label: "CAC Reduction" },
      { metric: "4×", label: "Pipeline Growth" },
    ],
    color: "#FF3CAC",
    timeline: "8 Months",
    industry: "SaaS / Tech",
  },
  {
    slug: "ecommerce-fashion-brand-seo",
    category: "E-Commerce Fashion",
    client: "Fashion Brand",
    title: "From 0 to 85K Monthly Organic Visitors for Fashion E-Commerce",
    challenge: "New brand with no SEO presence, competing against established players",
    services: ["Technical SEO", "Content Marketing", "Link Building", "AI Content Strategy"],
    results: [
      { metric: "85K", label: "Monthly Organic Visitors" },
      { metric: "380+", label: "Keywords Ranking" },
      { metric: "2.3×", label: "Organic Revenue" },
    ],
    color: "#0AFF9D",
    timeline: "9 Months",
    industry: "Fashion / E-Commerce",
  },
  {
    slug: "healthcare-clinic-local-seo",
    category: "Healthcare",
    client: "Multi-City Clinic Chain",
    title: "Dominating Local Search: 3× More Clinic Bookings via SEO",
    challenge: "Low Google Maps visibility, zero local SEO strategy, losing patients to competitors",
    services: ["Local SEO", "GMB Optimization", "Review Management", "Landing Pages"],
    results: [
      { metric: "3×", label: "Clinic Bookings" },
      { metric: "#1", label: "Local Pack Rankings" },
      { metric: "4.8★", label: "Avg Google Rating" },
    ],
    color: "#7B2FFF",
    timeline: "5 Months",
    industry: "Healthcare",
  },
  {
    slug: "automotive-ppc-campaign",
    category: "Automotive Services",
    client: "Luxury Car Detailing",
    title: "Premium Car Detailing Brand: 12× ROI on Google Ads in 3 Months",
    challenge: "Wasted ad spend with no targeting strategy, generic landing pages, low conversion rate",
    services: ["Google Ads Management", "Landing Page Optimization", "Conversion Tracking", "Retargeting"],
    results: [
      { metric: "12×", label: "Ad ROI" },
      { metric: "3.2%", label: "Conversion Rate" },
      { metric: "₹180", label: "Cost Per Lead" },
    ],
    color: "#FF3CAC",
    timeline: "3 Months",
    industry: "Automotive",
  },
];

export default function CaseStudiesClient() {
  return (
    <main>
      {/* Hero */}
      <section className="cs-hero">
        <div className="container">
          <div className="cs-hero__inner">
            <span className="section-label">Case Studies</span>
            <h1>Proof, Not <span className="gradient-text-mint">Promises</span></h1>
            <p className="cs-hero__sub">
              Real results from real clients. Every number here is verified, every story is told with permission.
            </p>
            <div className="cs-hero__stats">
              <div className="cs-stat"><span>500+</span><label>Projects Delivered</label></div>
              <div className="cs-stat"><span>₹50Cr+</span><label>Revenue Generated</label></div>
              <div className="cs-stat"><span>98%</span><label>Client Retention</label></div>
              <div className="cs-stat"><span>6 Yrs</span><label>Deep Experience</label></div>
            </div>
          </div>
        </div>
      </section>

      {/* Case Studies Grid */}
      <section className="cs-grid-section">
        <div className="container">
          <div className="cs-grid">
            {caseStudies.map((cs, i) => (
              <div key={cs.slug} className="cs-card" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="cs-card__top">
                  <div className="cs-card__meta">
                    <span className="cs-category">{cs.category}</span>
                    <span className="cs-timeline">⏱ {cs.timeline}</span>
                  </div>
                  <h2 className="cs-card__title">{cs.title}</h2>
                  <p className="cs-card__challenge"><strong>Challenge:</strong> {cs.challenge}</p>
                  <div className="cs-services">
                    {cs.services.map(s => <span key={s} className="cs-service-tag">{s}</span>)}
                  </div>
                </div>
                <div className="cs-card__results">
                  {cs.results.map(r => (
                    <div key={r.label} className="cs-result-item">
                      <span className="cs-result-metric" style={{ color: cs.color }}>{r.metric}</span>
                      <span className="cs-result-label">{r.label}</span>
                    </div>
                  ))}
                </div>
                <div className="cs-card__footer">
                  <span className="cs-industry">🏭 {cs.industry}</span>
                  <Link href={`/case-studies/${cs.slug}`} className="cs-read-more">
                    Read Full Case Study →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cs-cta-section">
        <div className="container">
          <div className="cs-cta">
            <h2>Ready to Be Our Next <span className="gradient-text-violet">Success Story?</span></h2>
            <p>Let&apos;s audit your current setup and build your custom growth roadmap — free of charge.</p>
            <div className="cs-cta__btns">
              <Link href="/free-audit" className="btn btn-primary">Get Free Audit 🎯</Link>
              <Link href="/contact" className="btn btn-outline">Talk to an Expert</Link>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .cs-hero { padding: clamp(80px, 10vw, 100px) 0 clamp(40px, 6vw, 60px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); }
        .cs-hero__inner { text-align: center; }
        .cs-hero__inner h1 { font-size: clamp(2.2rem, 4.5vw, 3.5rem); margin: 0.75rem 0 1.25rem; }
        .cs-hero__sub { font-size: 1.1rem; color: var(--color-text-secondary); max-width: 540px; margin: 0 auto 2.5rem; line-height: 1.7; }
        .cs-hero__stats { display: flex; justify-content: center; gap: 2.5rem; flex-wrap: wrap; }
        .cs-stat { text-align: center; }
        .cs-stat span { display: block; font-size: clamp(1.8rem, 3vw, 2.5rem); font-weight: 900; color: #0AFF9D; line-height: 1; }
        .cs-stat label { font-size: 0.8rem; color: var(--color-text-secondary); margin-top: 4px; display: block; }
        .cs-grid-section { padding: clamp(56px, 8vw, 80px) 0; }
        .cs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 1.75rem; }
        @media (max-width: 768px) { .cs-grid { grid-template-columns: 1fr; } }
        .cs-card {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px;
          padding: 2rem;
          display: flex; flex-direction: column; gap: 1.5rem;
          transition: border-color 0.25s, transform 0.25s, box-shadow 0.25s;
        }
        .cs-card:hover { transform: translateY(-4px); border-color: rgba(10,255,157,0.2); box-shadow: 0 12px 40px rgba(0,0,0,0.25); }
        .cs-card__top { display: flex; flex-direction: column; gap: 0.75rem; }
        .cs-card__meta { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
        .cs-category { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #0AFF9D; background: rgba(10,255,157,0.08); border: 1px solid rgba(10,255,157,0.2); border-radius: 20px; padding: 3px 10px; }
        .cs-timeline { font-size: 0.78rem; color: var(--color-text-secondary); }
        .cs-card__title { font-size: 1.1rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.4; margin: 0; }
        .cs-card__challenge { font-size: 0.83rem; color: var(--color-text-secondary); line-height: 1.5; margin: 0; }
        .cs-services { display: flex; flex-wrap: wrap; gap: 6px; }
        .cs-service-tag { font-size: 0.72rem; background: rgba(123,47,255,0.1); border: 1px solid rgba(123,47,255,0.2); color: #B490FF; border-radius: 20px; padding: 3px 10px; }
        .cs-card__results { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; background: rgba(255,255,255,0.02); border-radius: 12px; padding: 1.25rem; }
        .cs-result-item { text-align: center; }
        .cs-result-metric { display: block; font-size: 1.5rem; font-weight: 900; line-height: 1; margin-bottom: 4px; }
        .cs-result-label { font-size: 0.72rem; color: var(--color-text-secondary); line-height: 1.3; }
        .cs-card__footer { display: flex; align-items: center; justify-content: space-between; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 1rem; }
        .cs-industry { font-size: 0.78rem; color: var(--color-text-secondary); }
        .cs-read-more { font-size: 0.85rem; font-weight: 600; color: #0AFF9D; text-decoration: none; transition: gap 0.2s; }
        .cs-read-more:hover { text-decoration: underline; }
        .cs-cta-section { padding: clamp(56px, 8vw, 80px) 0; }
        .cs-cta { text-align: center; max-width: 600px; margin: 0 auto; }
        .cs-cta h2 { font-size: clamp(1.8rem, 3.5vw, 2.8rem); margin-bottom: 1rem; }
        .cs-cta p { color: var(--color-text-secondary); font-size: 1.05rem; margin-bottom: 2rem; line-height: 1.6; }
        .cs-cta__btns { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }
      `}</style>
    </main>
  );
}
