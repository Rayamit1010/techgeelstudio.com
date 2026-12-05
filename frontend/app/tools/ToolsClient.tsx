"use client";
import Link from "next/link";

const tools = [
  { href: "/tools/marketing-roi-calculator", icon: "💹", tag: "Calculator", title: "Marketing ROI Calculator", desc: "See the return, cost per customer and payback on a marketing budget, with agency fees counted.", accent: "#4338CA" },
  { href: "/tools/website-cost-calculator", icon: "🧱", tag: "Calculator", title: "Website Cost Calculator", desc: "Scope your website, see what drives its cost and the yearly running costs, and get a quote.", accent: "#7C3AED" },
  { href: "/tools/seo-roi-calculator", icon: "📈", tag: "Calculator", title: "SEO ROI Calculator", desc: "Estimate the leads, customers and revenue organic search can return on your SEO spend.", accent: "#2563EB" },
  { href: "/tools/cost-per-lead-calculator", icon: "🎯", tag: "Calculator", title: "Cost Per Lead Calculator", desc: "Work out your CPL, cost per customer (CAC) and return on ad spend from any campaign.", accent: "#4338CA" },
  { href: "/tools/ai-agent-savings-calculator", icon: "🤖", tag: "Calculator", title: "AI Automation Savings Calculator", desc: "See the net savings, payback and ROI of automating repetitive work with an AI agent.", accent: "#7C3AED" },
  { href: "/tools/ad-budget-calculator", icon: "💸", tag: "Calculator", title: "Ad Budget Split Calculator", desc: "Split a monthly budget between Google and Meta and compare the leads and cost per lead each returns.", accent: "#2563EB" },
  { href: "/free-website-audit", icon: "🔍", tag: "Instant tool", title: "AI Website Audit", desc: "Get an instant, automated audit of any website's SEO, speed and technical health.", accent: "#2563EB" },
  { href: "/free-seo-checklist/", icon: "✅", tag: "Download", title: "50-Point SEO Checklist", desc: "The exact printable framework our team uses before every client engagement.", accent: "#4338CA" },
  { href: "/free-google-ads-audit", icon: "📋", tag: "Instant tool", title: "Google Ads Audit Scorecard", desc: "Answer 16 questions about your Google Ads account and get a score and a prioritised fix list.", accent: "#4338CA" },
  { href: "/free-local-seo-audit", icon: "📍", tag: "Instant tool", title: "Local SEO Audit Scorecard", desc: "Answer 16 questions about your Google Business Profile, reviews and listings and get a score and a fix list.", accent: "#2563EB" },
  { href: "/free-ppc-budget-template/", icon: "📊", tag: "Download", title: "PPC Budget Template", desc: "Plan and split your paid-ad budget across channels with a ready-made template.", accent: "#7C3AED" },
];

export default function ToolsClient() {
  return (
    <div>
      <section className="thub-hero">
        <div className="container">
          <span className="section-label">Free Tools &amp; Resources</span>
          <p className="thub-embed-note">Every calculator below can be embedded on your own site, free — the code is on each tool&apos;s page.</p>
          <h1>Free Marketing <span className="gradient-text-mint">Tools</span></h1>
          <p className="thub-sub">Practical calculators and resources to plan your growth — no signup, no fluff. Built by the team at TechGeekStudio.</p>
        </div>
      </section>

      <section className="thub-section">
        <div className="container">
          <div className="thub-grid">
            {tools.map((t) => (
              <Link key={t.href} href={t.href} className="thub-card">
                <span className="thub-card__icon" style={{ background: `${t.accent}14`, color: t.accent }}>{t.icon}</span>
                <span className="thub-card__tag">{t.tag}</span>
                <h2 className="thub-card__title">{t.title}</h2>
                <p className="thub-card__desc">{t.desc}</p>
                <span className="thub-card__cta">Open →</span>
              </Link>
            ))}
          </div>

          <div className="thub-bottom">
            <h2>Want the analysis done for you?</h2>
            <p>Our team will run a full SEO, ads and growth audit on your business — with a prioritised 90-day plan.</p>
            <div className="thub-bottom__btns">
              <Link href="/free-audit" className="btn btn-primary">Get a Free Audit</Link>
              <Link href="/contact" className="btn btn-outline">Talk to Us</Link>
            </div>
            <p className="thub-bottom__more">
              Prefer to read first? Browse our <Link href="/guides">free marketing guides</Link>.
            </p>
          </div>
        </div>
      </section>

      <style>{`
        .thub-hero { padding: clamp(76px, 9vw, 100px) 0 clamp(28px, 4vw, 44px); text-align: center; background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); }
        .thub-hero h1 { font-size: clamp(2.1rem, 4vw, 3.1rem); margin: 0.6rem 0 1rem; }
        .thub-sub { color: var(--color-text-secondary); max-width: 600px; margin: 0 auto; font-size: 1.05rem; line-height: 1.7; }
        .thub-section { padding: clamp(36px, 5vw, 56px) 0 clamp(56px, 8vw, 88px); }
        .thub-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.25rem; }
        @media (max-width: 860px) { .thub-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (max-width: 560px) { .thub-grid { grid-template-columns: 1fr; } }
        .thub-card { display: flex; flex-direction: column; align-items: flex-start; gap: 0.6rem; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 16px; padding: 1.6rem; text-decoration: none; transition: border-color 0.25s, transform 0.25s; }
        .thub-card:hover, .thub-card:focus-visible { border-color: #789580; background: #f1f5ed; }
        .thub-card__icon { width: 46px; height: 46px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.35rem; }
        .thub-card__tag { color: #20523e; font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; }
        .thub-card__title { font-size: 1.1rem; font-weight: 700; color: var(--color-text-primary); margin: 0; }
        .thub-card__desc { font-size: 0.88rem; color: var(--color-text-secondary); line-height: 1.6; margin: 0; flex: 1; }
        .thub-card__cta { font-size: 0.85rem; font-weight: 700; color: #20523e; margin-top: 0.25rem; }
        .thub-bottom { text-align: center; margin-top: clamp(48px, 7vw, 72px); max-width: 560px; margin-left: auto; margin-right: auto; }
        .thub-bottom h2 { font-size: clamp(1.5rem, 3vw, 2.1rem); margin-bottom: 0.75rem; }
        .thub-bottom p { color: var(--color-text-secondary); margin-bottom: 1.75rem; line-height: 1.6; }
        .thub-bottom__btns { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }
        .thub-bottom__more { margin-top: 1.25rem; font-size: 0.88rem; color: var(--color-text-secondary); }
        .thub-bottom__more a { color: #20523e; font-weight: 600; text-decoration: none; }
        .thub-bottom__more a:hover { text-decoration: underline; }
      `}</style>
    </div>
  );
}
