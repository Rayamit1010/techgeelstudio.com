"use client";
import Link from "next/link";

const caseStudies: Record<string, {
  category: string; client: string; title: string; subtitle: string;
  industry: string; timeline: string; services: string[]; color: string;
  challenge: string; solution: string[]; results: { metric: string; label: string; desc: string }[];
  quote: string; quoteName: string; quoteRole: string;
}> = {
  "d2c-skincare-revenue-growth": {
    category: "E-Commerce / D2C", client: "D2C Skincare Brand", color: "#0AFF9D",
    title: "340% Revenue Growth for D2C Skincare Brand in 6 Months",
    subtitle: "How automation, AI, and CRM integration transformed a manual business into a high-growth machine.",
    industry: "Beauty & Skincare", timeline: "6 Months",
    services: ["Shopify Development", "Custom CRM", "WhatsApp Automation", "AI Support Agent", "SEO"],
    challenge: "The brand was processing orders manually, had no CRM to track customer data, zero automated follow-ups, and a support team drowning in repetitive tickets. Revenue was flatlined despite strong product-market fit.",
    solution: [
      "Built a custom Shopify store with optimized product pages and checkout flow, reducing cart abandonment by 34%.",
      "Integrated a CRM that automatically captured every customer interaction, order history, and support ticket.",
      "Deployed a WhatsApp Business automation — order confirmations, shipping updates, review requests, and reorder nudges.",
      "Built an AI support agent that resolved 80% of support tickets automatically, reducing response time from 6 hours to under 2 minutes.",
      "Implemented an SEO strategy targeting high-intent skincare keywords, growing organic traffic 220% over 6 months.",
    ],
    results: [
      { metric: "340%", label: "Revenue Increase", desc: "From ₹8L/month to ₹35L/month in 6 months." },
      { metric: "90%", label: "Support Ticket Reduction", desc: "AI agent resolves 9 in 10 queries without human input." },
      { metric: "4×", label: "Order Processing Speed", desc: "From 45 min average to 11 min per order." },
    ],
    quote: "We were doing everything manually and just surviving. After TechGeekStudio rebuilt our systems, we're thriving. The WhatsApp automation alone brought back 200+ lapsed customers.",
    quoteName: "Priya S.", quoteRole: "Founder, D2C Skincare Brand",
  },
  "real-estate-saas-lead-generation": {
    category: "Real Estate SaaS", client: "Property Lead Platform", color: "#7B2FFF",
    title: "8× ROAS and ₹680 CPL for Real Estate Lead Platform",
    subtitle: "Replacing spreadsheets with AI-powered CRM and smart PPC campaigns that transformed lead quality.",
    industry: "Real Estate", timeline: "4 Months",
    services: ["Custom CRM Development", "AI Lead Scoring", "Google Ads PPC", "Automated Follow-up Sequences"],
    challenge: "The client was managing 500+ leads per month on spreadsheets, sales reps were calling cold leads and missing hot ones, and Google Ads CPL had ballooned to ₹4,200 with poor conversion. Follow-ups were inconsistent.",
    solution: [
      "Built a custom CRM with AI lead scoring — every lead gets a 0–100 score based on engagement, budget signals, and intent data.",
      "Rebuilt Google Ads campaigns from scratch: keyword clustering, ad copy testing, negative keyword management, and audience layering.",
      "Created high-converting landing pages for each property type (luxury, affordable, commercial) with dedicated phone tracking.",
      "Deployed automated follow-up sequences: WhatsApp + email at D+0, D+2, D+5, D+14 post-lead-capture.",
      "Built a sales dashboard showing each rep their top 10 hottest leads every morning.",
    ],
    results: [
      { metric: "8×", label: "ROAS", desc: "From 1.2× to 8× return on ad spend in 4 months." },
      { metric: "₹680", label: "Cost Per Lead", desc: "Down from ₹4,200 — an 84% reduction." },
      { metric: "145", label: "Qualified Leads/Month", desc: "AI-scored leads with budget confirmation, up from 23/month." },
    ],
    quote: "Our sales team was chasing ghosts before. Now every lead they call has been pre-qualified by AI. Conversion rate went from 1.8% to 12% almost overnight.",
    quoteName: "Vikram M.", quoteRole: "CEO, Property Platform",
  },
  "b2b-saas-pipeline-growth": {
    category: "B2B SaaS", client: "Tech Startup", color: "#FF3CAC",
    title: "754% MQL Growth and 77% CAC Reduction for B2B SaaS Startup",
    subtitle: "Marketing automation, SEO, and an AI retention engine rebuilt this startup's entire growth engine.",
    industry: "SaaS / Technology", timeline: "8 Months",
    services: ["SEO Strategy", "Marketing Automation", "Product Analytics", "AI Retention Engine", "Content Marketing"],
    challenge: "The startup had product-market fit but couldn't scale acquisition. CAC was ₹18,000+ per customer, onboarding was manual and slow, churn was 22% monthly, and there was zero visibility into what was causing it.",
    solution: [
      "Implemented SEO targeting high-intent SaaS comparison and alternative keywords — 285 pages optimized over 4 months.",
      "Built a marketing automation stack: lead nurture sequences, trial-to-paid conversion flows, and NPS-triggered win-back campaigns.",
      "Deployed product analytics (Mixpanel-equivalent) to track in-app behavior and identify churn signals 14 days early.",
      "Built an AI retention engine that identified at-risk accounts and triggered personalized outreach automatically.",
      "Automated the entire onboarding flow — from signup to activation checklist completion, with guided tours and email support.",
    ],
    results: [
      { metric: "754%", label: "MQL Growth", desc: "From 45 to 385 qualified leads per month in 8 months." },
      { metric: "77%", label: "CAC Reduction", desc: "Customer acquisition cost down from ₹18,000 to ₹4,100." },
      { metric: "4×", label: "Pipeline Growth", desc: "Total sales pipeline quadrupled from ₹1.2Cr to ₹4.8Cr." },
    ],
    quote: "The AI retention engine was a revelation. It caught 80% of at-risk accounts before they churned and our monthly churn dropped from 22% to under 4% in 3 months.",
    quoteName: "Arun K.", quoteRole: "Co-Founder, B2B SaaS Startup",
  },
  "ecommerce-fashion-brand-seo": {
    category: "E-Commerce Fashion", client: "Fashion Brand", color: "#0AFF9D",
    title: "From 0 to 85K Monthly Organic Visitors for Fashion E-Commerce",
    subtitle: "Building an SEO foundation from scratch and scaling to market leadership in 9 months.",
    industry: "Fashion / E-Commerce", timeline: "9 Months",
    services: ["Technical SEO", "Content Strategy", "Link Building", "AI Content Creation", "Keyword Research"],
    challenge: "A new brand entering a crowded fashion e-commerce market with no domain authority, no content strategy, and competitors with years of SEO head-start. Organic traffic was effectively zero.",
    solution: [
      "Full technical SEO audit and fix — site speed, schema markup, canonical tags, international SEO, Core Web Vitals.",
      "Built a 200+ article content strategy targeting long-tail fashion keywords with AI-assisted content creation.",
      "Designed a category page SEO architecture optimized for both users and search crawlers.",
      "Executed a targeted link building campaign — fashion blogs, lifestyle publications, and press features.",
      "Built and submitted structured data for products, ratings, and breadcrumbs — increasing CTR by 34%.",
    ],
    results: [
      { metric: "85K", label: "Monthly Organic Visitors", desc: "From near-zero to 85,000 monthly sessions in 9 months." },
      { metric: "380+", label: "Keywords Ranking", desc: "Top 10 positions for 380+ target keywords." },
      { metric: "2.3×", label: "Organic Revenue", desc: "Organic channel now drives 2.3× more revenue than paid ads." },
    ],
    quote: "We launched expecting to rely on ads forever. Now organic is our biggest acquisition channel. TechGeekStudio basically built us an asset that pays dividends every month.",
    quoteName: "Meera P.", quoteRole: "CMO, Fashion Brand",
  },
  "healthcare-clinic-local-seo": {
    category: "Healthcare", client: "Clinic Chain", color: "#7B2FFF",
    title: "Dominating Local Search: 3× More Clinic Bookings via SEO",
    subtitle: "Local SEO, GMB optimization, and review management turned digital invisibility into market leadership.",
    industry: "Healthcare", timeline: "5 Months",
    services: ["Local SEO", "Google My Business Optimization", "Review Management", "Local Landing Pages", "Citation Building"],
    challenge: "A multi-city clinic chain with excellent medical staff but invisible online. Competitors dominated local pack rankings, Google reviews were unmanaged, and the website had no local SEO optimization. Most bookings came through expensive referrals.",
    solution: [
      "Audited and optimized all GMB listings — NAP consistency, photo optimization, service categories, Q&A management.",
      "Built city-specific landing pages for each clinic location with local schema markup and optimized content.",
      "Implemented a review generation system — automated SMS/email requests post-visit, review response management.",
      "Built 200+ local citations across directories, healthcare platforms, and map listings.",
      "Optimized the online booking flow — reduced steps from 7 to 3, mobile-optimized, click-to-call CTAs.",
    ],
    results: [
      { metric: "3×", label: "Clinic Bookings", desc: "Online bookings tripled within 5 months of implementation." },
      { metric: "#1", label: "Local Pack Rankings", desc: "Top 3 local pack positions across all target cities and specialties." },
      { metric: "4.8★", label: "Average Google Rating", desc: "Up from 3.9★ through proactive review management." },
    ],
    quote: "We went from being invisible on Google to showing up #1 for our most important search terms in 4 cities. Our reception team now handles 3× the booking volume.",
    quoteName: "Dr. Rajan S.", quoteRole: "Medical Director, Clinic Chain",
  },
  "automotive-ppc-campaign": {
    category: "Automotive Services", client: "Luxury Car Detailing", color: "#FF3CAC",
    title: "Premium Car Detailing Brand: 12× ROI on Google Ads in 3 Months",
    subtitle: "Precision targeting and conversion-optimized landing pages transformed wasteful ad spend into predictable revenue.",
    industry: "Automotive", timeline: "3 Months",
    services: ["Google Ads Management", "Landing Page Design", "Conversion Rate Optimization", "Retargeting Campaigns"],
    challenge: "The premium car detailing studio was spending ₹80,000/month on Google Ads with poor results — generic ads, no conversion tracking, landing page sending traffic to the homepage, and no retargeting strategy. CPL was over ₹1,200.",
    solution: [
      "Rebuilt Google Ads account structure with service-specific campaigns (PPF, ceramic coating, wraps, detailing) and tight keyword match types.",
      "Designed dedicated landing pages for each service with luxury aesthetics, trust signals, before/after galleries, and prominent CTAs.",
      "Implemented call tracking, form tracking, and Google Analytics 4 with full conversion attribution.",
      "Built a retargeting stack — Google Display + YouTube for car enthusiasts who visited but didn't convert.",
      "Created a negative keyword list of 200+ terms to eliminate wasted spend on non-buyers.",
    ],
    results: [
      { metric: "12×", label: "Ad ROI", desc: "₹80K monthly spend generating ₹9.6L in booked revenue." },
      { metric: "3.2%", label: "Conversion Rate", desc: "Up from 0.4% — landing page and offer optimization." },
      { metric: "₹180", label: "Cost Per Lead", desc: "Down from ₹1,200+ with better targeting and negative keywords." },
    ],
    quote: "I was about to kill the Google Ads budget entirely. TechGeekStudio rebuilt everything and now it's my most profitable channel. The ROI speaks for itself.",
    quoteName: "Arjun D.", quoteRole: "Owner, Luxury Car Detailing Studio",
  },
};

export default function CaseStudyDetailClient({ slug }: { slug: string }) {
  const cs = caseStudies[slug];
  if (!cs) {
    return (
      <main style={{ padding: "120px 0", textAlign: "center" }}>
        <div className="container">
          <h1>Case Study Not Found</h1>
          <p style={{ color: "var(--color-text-secondary)", marginBottom: "2rem" }}>This case study doesn&apos;t exist yet.</p>
          <Link href="/case-studies" className="btn btn-primary">View All Case Studies</Link>
        </div>
      </main>
    );
  }

  return (
    <main>
      {/* Hero */}
      <section className="csd-hero">
        <div className="container">
          <div className="csd-breadcrumb">
            <Link href="/">Home</Link> <span>/</span>
            <Link href="/case-studies">Case Studies</Link> <span>/</span>
            <span>{cs.client}</span>
          </div>
          <span className="section-label">{cs.category}</span>
          <h1 className="csd-title">{cs.title}</h1>
          <p className="csd-subtitle">{cs.subtitle}</p>
          <div className="csd-meta">
            <span>🏭 {cs.industry}</span>
            <span>⏱ {cs.timeline}</span>
            {cs.services.slice(0,3).map(s => <span key={s}>⚡ {s}</span>)}
          </div>
        </div>
      </section>

      {/* Results Banner */}
      <section className="csd-results-banner">
        <div className="container">
          <div className="csd-results-grid">
            {cs.results.map(r => (
              <div key={r.label} className="csd-result-card">
                <span className="csd-result-metric" style={{ color: cs.color }}>{r.metric}</span>
                <span className="csd-result-label">{r.label}</span>
                <p className="csd-result-desc">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="csd-content">
        <div className="container">
          <div className="csd-content__grid">
            <div className="csd-main">
              {/* Challenge */}
              <div className="csd-section">
                <h2><span style={{ color: "#FF3CAC" }}>01.</span> The Challenge</h2>
                <p>{cs.challenge}</p>
              </div>

              {/* Solution */}
              <div className="csd-section">
                <h2><span style={{ color: "#7B2FFF" }}>02.</span> Our Solution</h2>
                <ul className="csd-solution-list">
                  {cs.solution.map((s, i) => (
                    <li key={i}>
                      <span className="csd-step-num" style={{ color: cs.color }}>{String(i+1).padStart(2, "0")}</span>
                      <p>{s}</p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Quote */}
              <blockquote className="csd-quote">
                <p>&quot;{cs.quote}&quot;</p>
                <footer>
                  <strong>{cs.quoteName}</strong>
                  <span>{cs.quoteRole}</span>
                </footer>
              </blockquote>
            </div>

            {/* Sidebar */}
            <aside className="csd-sidebar">
              <div className="csd-sidebar__card">
                <h3>Services Delivered</h3>
                <ul>
                  {cs.services.map(s => <li key={s}><span style={{ color: cs.color }}>✓</span> {s}</li>)}
                </ul>
              </div>
              <div className="csd-sidebar__card csd-cta-card">
                <h3>Want Similar Results?</h3>
                <p>Get a free audit and custom growth roadmap for your business.</p>
                <Link href="/free-audit" className="btn btn-primary" style={{ width: "100%", textAlign: "center", marginTop: "0.75rem" }}>Get Free Audit →</Link>
                <Link href="/contact" className="btn btn-outline" style={{ width: "100%", textAlign: "center", marginTop: "0.75rem" }}>Talk to an Expert</Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Back */}
      <section style={{ padding: "40px 0 80px" }}>
        <div className="container" style={{ textAlign: "center" }}>
          <Link href="/case-studies" className="btn btn-outline">← View All Case Studies</Link>
        </div>
      </section>

      <style>{`
        .csd-hero { padding: clamp(80px, 10vw, 100px) 0 clamp(40px, 6vw, 60px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); }
        .csd-breadcrumb { display: flex; align-items: center; gap: 8px; font-size: 0.8rem; color: var(--color-text-secondary); margin-bottom: 1.5rem; }
        .csd-breadcrumb a { color: var(--color-text-secondary); text-decoration: none; } .csd-breadcrumb a:hover { color: #0AFF9D; }
        .csd-breadcrumb span { color: rgba(255,255,255,0.2); }
        .csd-title { font-size: clamp(1.8rem, 3.5vw, 3rem); margin: 0.75rem 0 1rem; line-height: 1.2; max-width: 800px; }
        .csd-subtitle { font-size: 1.05rem; color: var(--color-text-secondary); max-width: 680px; line-height: 1.7; margin-bottom: 1.5rem; }
        .csd-meta { display: flex; flex-wrap: wrap; gap: 1rem; }
        .csd-meta span { font-size: 0.82rem; color: var(--color-text-secondary); background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 4px 12px; }
        .csd-results-banner { background: rgba(255,255,255,0.02); border-top: 1px solid rgba(255,255,255,0.05); border-bottom: 1px solid rgba(255,255,255,0.05); padding: 40px 0; }
        .csd-results-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; }
        @media (max-width: 640px) { .csd-results-grid { grid-template-columns: 1fr; } }
        .csd-result-card { text-align: center; padding: 1.5rem; }
        .csd-result-metric { display: block; font-size: clamp(2rem, 4vw, 3rem); font-weight: 900; line-height: 1; margin-bottom: 0.4rem; }
        .csd-result-label { display: block; font-size: 0.85rem; font-weight: 700; color: var(--color-text-primary); margin-bottom: 0.4rem; }
        .csd-result-desc { font-size: 0.8rem; color: var(--color-text-secondary); margin: 0; }
        .csd-content { padding: clamp(56px, 8vw, 80px) 0; }
        .csd-content__grid { display: grid; grid-template-columns: 1fr 320px; gap: 4rem; align-items: start; }
        @media (max-width: 900px) { .csd-content__grid { grid-template-columns: 1fr; } }
        .csd-main { display: flex; flex-direction: column; gap: 3rem; }
        .csd-section h2 { font-size: 1.6rem; margin-bottom: 1.25rem; }
        .csd-section p { color: var(--color-text-secondary); line-height: 1.8; font-size: 1rem; }
        .csd-solution-list { list-style: none; display: flex; flex-direction: column; gap: 1.25rem; }
        .csd-solution-list li { display: flex; align-items: flex-start; gap: 1rem; }
        .csd-step-num { font-size: 0.75rem; font-weight: 900; font-family: 'JetBrains Mono', monospace; flex-shrink: 0; margin-top: 4px; }
        .csd-solution-list p { color: var(--color-text-secondary); line-height: 1.7; margin: 0; }
        .csd-quote { border-left: 3px solid #0AFF9D; padding: 1.5rem 2rem; background: rgba(10,255,157,0.04); border-radius: 0 12px 12px 0; margin: 0; }
        .csd-quote p { font-size: 1.1rem; font-style: italic; color: var(--color-text-primary); line-height: 1.7; margin-bottom: 1rem; }
        .csd-quote footer { display: flex; flex-direction: column; gap: 2px; }
        .csd-quote strong { font-size: 0.9rem; color: #0AFF9D; }
        .csd-quote span { font-size: 0.8rem; color: var(--color-text-secondary); }
        .csd-sidebar { display: flex; flex-direction: column; gap: 1.5rem; position: sticky; top: 100px; }
        .csd-sidebar__card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 1.5rem; }
        .csd-sidebar__card h3 { font-size: 1rem; margin-bottom: 1rem; color: var(--color-text-primary); }
        .csd-sidebar__card ul { list-style: none; display: flex; flex-direction: column; gap: 8px; }
        .csd-sidebar__card ul li { font-size: 0.85rem; color: var(--color-text-secondary); display: flex; align-items: center; gap: 8px; }
        .csd-cta-card { border-color: rgba(10,255,157,0.2); background: rgba(10,255,157,0.04); }
        .csd-cta-card h3 { color: #0AFF9D; }
        .csd-cta-card p { font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.6; }
      `}</style>
    </main>
  );
}
