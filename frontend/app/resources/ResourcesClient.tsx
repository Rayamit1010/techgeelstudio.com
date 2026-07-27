"use client";
import Link from "next/link";

interface ResourceItem {
  category: string;
  color: string;
  icon: string;
  title: string;
  desc: string;
  type: string;
  pages: string;
  cta: string;
  href?: string; // when set, links to a live tool/page instead of the placeholder download
}

const resources: ResourceItem[] = [
  {
    category: "SEO",
    color: "#0AFF9D",
    icon: "🔍",
    title: "The 50-Point SEO Audit Checklist",
    desc: "The exact framework our team runs before any engagement — technical SEO, on-page, content, links, local, and conversion — with a self-scoring guide. Printable PDF.",
    type: "PDF Checklist",
    pages: "2 pages",
    cta: "Get it free",
    href: "/free-seo-checklist",
  },
  {
    category: "PPC",
    color: "#7B2FFF",
    icon: "📊",
    title: "PPC Budget Calculator & Template",
    desc: "Plan your Google & Meta ad budget in seconds: recommended channel split, estimated clicks and leads, and your cost per lead. Download a personalised plan.",
    type: "Free Tool",
    pages: "Instant",
    cta: "Use the tool",
    href: "/free-ppc-budget-template",
  },
  {
    category: "AI & Automation",
    color: "#FF3CAC",
    icon: "🤖",
    title: "AI Automation Playbook for SMBs",
    desc: "Step-by-step guide to automating lead capture, follow-up, customer support, and reporting using AI tools — without needing a developer.",
    type: "PDF Guide",
    pages: "32 pages",
    cta: "Download Free",
  },
  {
    category: "Content Marketing",
    color: "#0AFF9D",
    icon: "✍️",
    title: "Content Strategy Blueprint",
    desc: "The exact framework for building a content calendar that drives organic traffic. Includes keyword clustering, content briefs, and internal linking strategy.",
    type: "Template Pack",
    pages: "12 templates",
    cta: "Download Free",
  },
  {
    category: "Conversion Rate",
    color: "#7B2FFF",
    icon: "🎯",
    title: "Landing Page Conversion Audit Checklist",
    desc: "50-point checklist for auditing any landing page. Covers headline clarity, trust signals, CTA placement, form UX, mobile optimization, and page speed.",
    type: "PDF Checklist",
    pages: "16 pages",
    cta: "Download Free",
  },
  {
    category: "E-Commerce",
    color: "#FF3CAC",
    icon: "🛒",
    title: "Shopify Store Launch Checklist",
    desc: "Everything you need before going live: product pages, checkout optimization, trust badges, email flows, tracking setup, and SEO foundations.",
    type: "PDF Checklist",
    pages: "28 pages",
    cta: "Download Free",
  },
  {
    category: "Analytics",
    color: "#0AFF9D",
    icon: "📈",
    title: "GA4 Dashboard Templates",
    desc: "Pre-built Looker Studio templates for e-commerce, SaaS, and service businesses. Import and get clarity on your traffic, leads, and revenue in minutes.",
    type: "Dashboard Templates",
    pages: "5 templates",
    cta: "Download Free",
  },
  {
    category: "Social Media",
    color: "#7B2FFF",
    icon: "📱",
    title: "Social Media Content Calendar 2025",
    desc: "12-month social media calendar with 365 post ideas, optimal posting times, platform-specific format guidelines, and hashtag research frameworks.",
    type: "Spreadsheet Template",
    pages: "12 months",
    cta: "Download Free",
  },
  {
    category: "Lead Generation",
    color: "#FF3CAC",
    icon: "🧲",
    title: "The Cold Outreach Playbook",
    desc: "Email sequences, LinkedIn message scripts, and WhatsApp templates that get responses. Includes A/B tested subject lines and CTAs across 15 industries.",
    type: "Template Pack",
    pages: "22 templates",
    cta: "Download Free",
  },
];

const guides = [
  { icon: "📖", title: "What Is AI Marketing Automation? (2025 Guide)", tag: "AI & Automation", time: "8 min read", href: "/blog" },
  { icon: "📖", title: "How to Calculate ROI on Digital Marketing Spend", tag: "Analytics", time: "6 min read", href: "/blog" },
  { icon: "📖", title: "SEO vs PPC: Which Should You Prioritize in 2025?", tag: "SEO / PPC", time: "10 min read", href: "/blog" },
  { icon: "📖", title: "Building a WhatsApp Marketing Strategy from Scratch", tag: "Automation", time: "7 min read", href: "/blog" },
];

export default function ResourcesClient() {
  const handleDownload = (title: string) => {
    // In production, this would trigger a lead capture modal then download
    alert(`"${title}" — Resource will be sent to your email. (Lead capture coming soon)`);
  };

  return (
    <main>
      {/* Hero */}
      <section className="res-hero">
        <div className="container">
          <span className="section-label">Free Resources</span>
          <h1>Tools & Templates to <span className="gradient-text-mint">Grow Faster</span></h1>
          <p className="res-hero__sub">
            Everything we&apos;ve learned across 20+ projects — distilled into free, actionable frameworks you can use today.
          </p>
        </div>
      </section>

      {/* Resources Grid */}
      <section className="res-section">
        <div className="container">
          <div className="res-grid">
            {resources.map((r) => (
              <div key={r.title} className="res-card">
                <div className="res-card__top">
                  <div className="res-cat-row">
                    <span className="res-icon">{r.icon}</span>
                    <span className="res-category" style={{ color: r.color }}>{r.category}</span>
                    <span className="res-type">{r.type}</span>
                  </div>
                  <h3 className="res-title">{r.title}</h3>
                  <p className="res-desc">{r.desc}</p>
                </div>
                <div className="res-card__footer">
                  <span className="res-pages">{r.pages}</span>
                  {r.href ? (
                    <Link
                      href={r.href}
                      className="res-download-btn"
                      style={{ borderColor: r.color, color: r.color }}
                    >
                      {r.cta} →
                    </Link>
                  ) : (
                    <button
                      className="res-download-btn"
                      style={{ borderColor: r.color, color: r.color }}
                      onClick={() => handleDownload(r.title)}
                    >
                      {r.cta} ↓
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Guide Links */}
      <section className="res-guides-section">
        <div className="container">
          <div className="res-guides-header">
            <h2>Featured <span className="gradient-text-violet">Guides</span></h2>
            <Link href="/blog" className="res-see-all">See all articles →</Link>
          </div>
          <div className="res-guides-grid">
            {guides.map(g => (
              <Link key={g.title} href={g.href} className="res-guide-card">
                <span className="res-guide-icon">{g.icon}</span>
                <div>
                  <h3 className="res-guide-title">{g.title}</h3>
                  <div className="res-guide-meta">
                    <span className="res-guide-tag">{g.tag}</span>
                    <span className="res-guide-time">⏱ {g.time}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="res-cta-section">
        <div className="container">
          <div className="res-cta">
            <h2>Want a Custom <span className="gradient-text-mint">Growth Plan?</span></h2>
            <p>Free resources are great. A free audit tailored to YOUR business is better.</p>
            <Link href="/free-audit" className="btn btn-primary">Get Your Free Website Audit →</Link>
          </div>
        </div>
      </section>

      <style>{`
        .res-hero { padding: clamp(80px, 10vw, 100px) 0 clamp(40px, 6vw, 60px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); text-align: center; }
        .res-hero h1 { font-size: clamp(2rem, 4vw, 3.2rem); margin: 0.75rem 0 1.25rem; }
        .res-hero__sub { font-size: 1.05rem; color: var(--color-text-secondary); max-width: 540px; margin: 0 auto; line-height: 1.7; }
        .res-section { padding: clamp(56px, 8vw, 80px) 0; }
        .res-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.5rem; }
        @media (max-width: 680px) { .res-grid { grid-template-columns: 1fr; } }
        .res-card {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 18px; padding: 1.75rem;
          display: flex; flex-direction: column; justify-content: space-between; gap: 1.25rem;
          transition: border-color 0.25s, transform 0.25s;
        }
        .res-card:hover { transform: translateY(-3px); border-color: rgba(10,255,157,0.2); }
        .res-card__top { display: flex; flex-direction: column; gap: 0.75rem; }
        .res-cat-row { display: flex; align-items: center; gap: 8px; }
        .res-icon { font-size: 1.2rem; }
        .res-category { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; }
        .res-type { font-size: 0.7rem; color: var(--color-text-secondary); background: rgba(255,255,255,0.05); border-radius: 20px; padding: 2px 10px; margin-left: auto; }
        .res-title { font-size: 1rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.4; margin: 0; }
        .res-desc { font-size: 0.83rem; color: var(--color-text-secondary); line-height: 1.65; margin: 0; }
        .res-card__footer { display: flex; align-items: center; justify-content: space-between; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 1rem; }
        .res-pages { font-size: 0.78rem; color: var(--color-text-secondary); }
        .res-download-btn { background: transparent; border: 1px solid; border-radius: 8px; padding: 6px 16px; font-size: 0.82rem; font-weight: 600; cursor: pointer; transition: background 0.2s; }
        .res-download-btn:hover { background: rgba(255,255,255,0.05); }
        .res-guides-section { padding: 0 0 80px; }
        .res-guides-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5rem; }
        .res-guides-header h2 { font-size: 1.75rem; }
        .res-see-all { font-size: 0.875rem; font-weight: 600; color: #0AFF9D; text-decoration: none; }
        .res-guides-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; }
        @media (max-width: 640px) { .res-guides-grid { grid-template-columns: 1fr; } }
        .res-guide-card {
          display: flex; align-items: flex-start; gap: 1rem;
          background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px; padding: 1.25rem; text-decoration: none;
          transition: border-color 0.2s;
        }
        .res-guide-card:hover { border-color: rgba(123,47,255,0.3); }
        .res-guide-icon { font-size: 1.4rem; flex-shrink: 0; }
        .res-guide-title { font-size: 0.92rem; font-weight: 600; color: var(--color-text-primary); margin: 0 0 0.5rem; line-height: 1.4; }
        .res-guide-meta { display: flex; align-items: center; gap: 0.75rem; }
        .res-guide-tag { font-size: 0.7rem; background: rgba(123,47,255,0.1); border: 1px solid rgba(123,47,255,0.2); color: #B490FF; border-radius: 20px; padding: 2px 8px; }
        .res-guide-time { font-size: 0.72rem; color: var(--color-text-secondary); }
        .res-cta-section { padding: 0 0 80px; }
        .res-cta { text-align: center; max-width: 520px; margin: 0 auto; padding: 3rem; background: rgba(10,255,157,0.04); border: 1px solid rgba(10,255,157,0.15); border-radius: 24px; }
        .res-cta h2 { font-size: clamp(1.6rem, 3vw, 2.2rem); margin-bottom: 0.75rem; }
        .res-cta p { color: var(--color-text-secondary); margin-bottom: 1.75rem; }
      `}</style>
    </main>
  );
}
