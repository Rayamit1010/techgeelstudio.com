"use client";
import Link from "next/link";
import { HostingerPartnerBadge } from "@/components/common/HostingerPartner";

// Platforms the team sets up and runs for clients. Partner or certification
// badges are shown only with proof: Hostinger approved the partnership on
// 2026-09-14 and supplied the official badge. A claim like "Certified Google
// Partner" is publicly checkable, so add one only with the certificate or
// directory listing to back it.
const partners = [
  {
    category: "Search & Advertising",
    color: "#2563EB",
    items: [
      { name: "Google Ads", desc: "Search, Shopping, Performance Max, Display and YouTube campaigns, with conversion tracking set up before spend goes live.", badge: "Ads" },
      { name: "Meta Ads", desc: "Facebook and Instagram lead and sales campaigns, plus WhatsApp Business API integrations.", badge: "Ads" },
      { name: "Microsoft Advertising", desc: "Bing search campaigns for businesses whose buyers also search outside Google.", badge: "Ads" },
    ],
  },
  {
    category: "E-Commerce Platforms",
    color: "#4338CA",
    items: [
      { name: "Shopify", desc: "Theme customisation, app integrations and full store builds for D2C and B2B brands.", badge: "Ecommerce" },
      { name: "WooCommerce", desc: "WordPress stores with custom plugins, payment integrations and performance work.", badge: "Ecommerce" },
      { name: "Razorpay", desc: "Payment gateway setup, subscription billing and UPI payments for Indian businesses.", badge: "Payments" },
    ],
  },
  {
    category: "AI & Technology",
    color: "#7C3AED",
    items: [
      { name: "OpenAI API", desc: "AI agents and automations built on OpenAI models, with human review where it matters.", badge: "AI" },
      { name: "Anthropic Claude", desc: "Claude-powered content, support and reasoning workflows.", badge: "AI" },
      { name: "AWS", desc: "Cloud hosting, serverless functions and deployment automation for applications that need to scale.", badge: "Cloud" },
    ],
  },
  {
    category: "CRM & Automation",
    color: "#2563EB",
    items: [
      { name: "HubSpot", desc: "CRM setup, marketing automation and sales pipeline configuration.", badge: "CRM" },
      { name: "Zoho", desc: "Zoho CRM, Campaigns and Zoho One implementation for businesses that want an affordable CRM.", badge: "CRM" },
      { name: "n8n", desc: "Multi-step workflow automations connecting the tools a business already uses.", badge: "Automation" },
    ],
  },
];

const techStack = [
  { name: "Next.js", icon: "▲" }, { name: "React", icon: "⚛" }, { name: "Laravel", icon: "🔶" },
  { name: "Shopify", icon: "🛍" }, { name: "WordPress", icon: "W" }, { name: "AWS", icon: "☁️" },
  { name: "PostgreSQL", icon: "🐘" }, { name: "Redis", icon: "🔴" }, { name: "Docker", icon: "🐳" },
  { name: "Vercel", icon: "▲" }, { name: "Tailwind CSS", icon: "🎨" }, { name: "TypeScript", icon: "TS" },
];

export default function PartnersClient() {
  return (
    <main>
      {/* Hero */}
      <section className="pt-hero">
        <div className="container">
          <span className="section-label">Platforms We Work With</span>
          <h1>The Platforms Behind <span className="gradient-text-mint">Our Client Work</span></h1>
          <p className="pt-hero__sub">
            These are the ad platforms, stores, CRMs and AI tools we set up and run for clients. We pick whichever fits your business, not whichever pays us.
          </p>
        </div>
      </section>

      {/* Verified partnership */}
      <section className="pt-verified">
        <div className="container">
          <div className="pt-verified__card">
            <HostingerPartnerBadge width={240} />
            <div>
              <span className="section-label">Official Partner</span>
              <h2 className="pt-verified__title">Hostinger Partner</h2>
              <p className="pt-verified__desc">
                TechGeekStudio is an official Hostinger partner. We set up and manage Hostinger hosting for client websites
                in accounts the client owns, and can share Hostinger&apos;s partner offers when you sign up.
              </p>
              <Link href="/services/web-development/" className="btn btn-outline">Website development &amp; hosting</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Partners Grid */}
      <section className="pt-grid-section">
        <div className="container">
          {partners.map((group) => (
            <div key={group.category} className="pt-group">
              <h2 className="pt-group__title" style={{ borderLeftColor: group.color }}>{group.category}</h2>
              <div className="pt-items">
                {group.items.map(p => (
                  <div key={p.name} className="pt-item">
                    <div className="pt-item__header">
                      <h3 className="pt-item__name">{p.name}</h3>
                      <span className="pt-badge" style={{ color: group.color, borderColor: group.color }}>{p.badge}</span>
                    </div>
                    <p className="pt-item__desc">{p.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tech Stack */}
      <section className="pt-stack-section">
        <div className="container">
          <h2 className="pt-section-title">Technology <span className="gradient-text-violet">Stack</span></h2>
          <p className="pt-stack-desc">We choose the right tool for the job — not the trendy one. Here&apos;s what powers our client work.</p>
          <div className="pt-stack-grid">
            {techStack.map(t => (
              <div key={t.name} className="pt-stack-item">
                <span className="pt-stack-icon">{t.icon}</span>
                <span className="pt-stack-name">{t.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Become a Partner */}
      <section className="pt-join-section">
        <div className="container">
          <div className="pt-join-card">
            <div className="pt-join-content">
              <h2>Become a <span className="gradient-text-mint">Referral Partner</span></h2>
              <p>Are you a freelancer, consultant, or agency that works with Indian businesses? Partner with us and earn 15% recurring commission on every client you refer.</p>
              <ul className="pt-join-points">
                <li>✅ 15% recurring commission for 12 months</li>
                <li>✅ Dedicated partner dashboard to track referrals</li>
                <li>✅ Co-marketing opportunities and case studies</li>
                <li>✅ Priority access to our AI tools and frameworks</li>
              </ul>
            </div>
            <div className="pt-join-cta">
              <a href="mailto:partners@techgeekstudio.com?subject=Partner Program Inquiry" className="btn btn-primary" style={{ marginBottom: "1rem" }}>
                Apply as a Partner
              </a>
              <Link href="/contact" className="btn btn-outline">Learn More</Link>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .pt-hero { padding: clamp(80px, 10vw, 100px) 0 clamp(40px, 6vw, 60px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); }
        .pt-hero h1 { font-size: clamp(2rem, 3.5vw, 3rem); margin: 0.75rem 0 1.25rem; max-width: 720px; line-height: 1.15; }
        .pt-hero__sub { font-size: 1.05rem; color: var(--color-text-secondary); max-width: 560px; line-height: 1.7; }
        .pt-verified { padding: clamp(40px, 6vw, 56px) 0 0; }
        .pt-verified__card { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 1.5rem 2.5rem; align-items: center; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 20px; padding: clamp(1.5rem, 4vw, 2.25rem); }
        .pt-verified__title { font-size: clamp(1.4rem, 2.6vw, 1.9rem); margin: 0.5rem 0 0.5rem; }
        .pt-verified__desc { color: var(--color-text-secondary); line-height: 1.7; margin: 0 0 1.25rem; max-width: 60ch; }
        @media (max-width: 720px) { .pt-verified__card { grid-template-columns: 1fr; } }
        .pt-grid-section { padding: clamp(56px, 8vw, 80px) 0; }
        .pt-group { margin-bottom: 3.5rem; }
        .pt-group__title { font-size: 1rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-text-secondary); border-left: 3px solid; padding-left: 12px; margin-bottom: 1.5rem; }
        .pt-items { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; }
        @media (max-width: 900px) { .pt-items { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 560px) { .pt-items { grid-template-columns: 1fr; } }
        .pt-item { background: rgba(15, 23, 42, 0.03); border: 1px solid rgba(15, 23, 42, 0.07); border-radius: 16px; padding: 1.5rem; transition: border-color 0.25s, transform 0.25s; }
        .pt-item:hover { transform: translateY(-3px); border-color: rgba(37,99,235,0.2); }
        .pt-item__header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; margin-bottom: 0.75rem; flex-wrap: wrap; }
        .pt-item__name { font-size: 1rem; font-weight: 700; color: var(--color-text-primary); margin: 0; }
        .pt-badge { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; border: 1px solid; border-radius: 20px; padding: 2px 10px; white-space: nowrap; }
        .pt-item__desc { font-size: 0.85rem; color: var(--color-text-secondary); line-height: 1.65; margin: 0; }
        .pt-stack-section { padding: 0 0 80px; }
        .pt-section-title { font-size: clamp(1.8rem, 3vw, 2.4rem); margin-bottom: 0.75rem; }
        .pt-stack-desc { color: var(--color-text-secondary); font-size: 0.95rem; margin-bottom: 2rem; }
        .pt-stack-grid { display: flex; flex-wrap: wrap; gap: 1rem; }
        .pt-stack-item { display: flex; align-items: center; gap: 8px; background: rgba(15,23,42,0.03); border: 1px solid rgba(15, 23, 42, 0.08); border-radius: 10px; padding: 8px 16px; transition: border-color 0.2s; }
        .pt-stack-item:hover { border-color: rgba(37,99,235,0.2); }
        .pt-stack-icon { font-size: 1rem; }
        .pt-stack-name { font-size: 0.875rem; font-weight: 600; color: var(--color-text-primary); }
        .pt-join-section { padding: 0 0 80px; }
        .pt-join-card { display: grid; grid-template-columns: 1fr auto; gap: 3rem; align-items: start; background: rgba(37,99,235,0.04); border: 1px solid rgba(37,99,235,0.15); border-radius: 24px; padding: 3rem; }
        @media (max-width: 760px) { .pt-join-card { grid-template-columns: 1fr; } }
        .pt-join-content h2 { font-size: clamp(1.6rem, 3vw, 2.2rem); margin-bottom: 0.75rem; }
        .pt-join-content p { color: var(--color-text-secondary); line-height: 1.7; margin-bottom: 1.5rem; }
        .pt-join-points { list-style: none; display: flex; flex-direction: column; gap: 8px; }
        .pt-join-points li { font-size: 0.9rem; color: var(--color-text-secondary); }
        .pt-join-cta { display: flex; flex-direction: column; min-width: 200px; }
        .pt-join-cta .btn { text-align: center; width: 100%; }
      `}</style>
    </main>
  );
}
