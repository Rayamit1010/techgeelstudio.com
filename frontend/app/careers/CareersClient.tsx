"use client";
import Link from "next/link";

const openRoles = [
  {
    title: "Senior SEO Strategist",
    type: "Full-time",
    mode: "Remote",
    experience: "3–5 years",
    category: "Marketing",
    color: "#0AFF9D",
    desc: "Lead SEO strategy for 10+ clients simultaneously. You'll own keyword research, content planning, technical audits, and link building campaigns. AI tools are part of the workflow.",
    skills: ["Technical SEO", "GSC & GA4", "Content Strategy", "Link Building", "Ahrefs/SEMrush"],
  },
  {
    title: "Performance Marketing Manager",
    type: "Full-time",
    mode: "Remote",
    experience: "2–4 years",
    category: "Marketing",
    color: "#7B2FFF",
    desc: "Manage Google Ads, Meta Ads, and LinkedIn campaigns across 15+ client accounts. You'll be responsible for ROAS, CPL optimization, and monthly reporting.",
    skills: ["Google Ads", "Meta Ads", "GA4", "Conversion Tracking", "Looker Studio"],
  },
  {
    title: "Full-Stack Developer (Next.js + Laravel)",
    type: "Full-time",
    mode: "Remote",
    experience: "2–5 years",
    category: "Engineering",
    color: "#FF3CAC",
    desc: "Build client websites, internal tools, and AI-powered features. Stack is Next.js 15, TypeScript, Tailwind, Laravel 11. You should love shipping fast and iterating faster.",
    skills: ["Next.js", "TypeScript", "Laravel / PHP", "PostgreSQL", "AWS / Vercel"],
  },
  {
    title: "AI / Automation Engineer",
    type: "Full-time",
    mode: "Remote",
    experience: "2–4 years",
    category: "Engineering",
    color: "#0AFF9D",
    desc: "Build AI agents, RAG systems, and workflow automations for clients. You'll work with OpenAI, Claude, LangChain, and n8n to solve real business problems.",
    skills: ["Python", "LangChain", "OpenAI API", "n8n / Make", "Vector DBs"],
  },
  {
    title: "UI/UX Designer",
    type: "Full-time",
    mode: "Remote",
    experience: "2–4 years",
    category: "Design",
    color: "#7B2FFF",
    desc: "Design landing pages, web apps, and marketing assets. You'll work closely with developers and marketers to create experiences that convert. Figma is your home.",
    skills: ["Figma", "UI Design", "Prototyping", "Design Systems", "Conversion Design"],
  },
  {
    title: "Content Marketing Specialist",
    type: "Full-time",
    mode: "Remote",
    experience: "1–3 years",
    category: "Marketing",
    color: "#FF3CAC",
    desc: "Write SEO-optimized content, case studies, email campaigns, and social posts for our clients. AI tools are used daily — you don't replace them, you direct them.",
    skills: ["SEO Writing", "AI Prompt Engineering", "Email Copywriting", "Social Content", "Keyword Research"],
  },
];

const perks = [
  { icon: "🏠", title: "100% Remote", desc: "Work from anywhere in India. No commute, no office politics." },
  { icon: "⚡", title: "AI-First Tools", desc: "Every team member gets access to premium AI tools — no limits." },
  { icon: "📈", title: "Fast Growth", desc: "6-year-old but still growing fast. Your work has real impact." },
  { icon: "🧠", title: "Learn Constantly", desc: "Weekly learning sessions, conference budget, and course reimbursement." },
  { icon: "💰", title: "Competitive Pay", desc: "Market-rate salaries with performance bonuses and equity potential." },
  { icon: "🤝", title: "Small & Senior Team", desc: "No bureaucracy. Direct access to founders and senior team members." },
];

export default function CareersClient() {
  return (
    <main>
      {/* Hero */}
      <section className="car-hero">
        <div className="container">
          <span className="section-label">We&apos;re Hiring</span>
          <h1>Build the <span className="gradient-text-mint">AI-Powered Future</span> of Marketing With Us</h1>
          <p className="car-hero__sub">
            TechGeekStudio is a remote-first team of marketers, developers, designers, and AI builders. We work on hard problems for real businesses — and we&apos;re growing.
          </p>
          <div className="car-hero__badges">
            <span>🌍 100% Remote</span>
            <span>⚡ AI-First Culture</span>
            <span>📈 6-Year-Old Startup Energy</span>
            <span>🇮🇳 India-Based Team</span>
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="car-perks-section">
        <div className="container">
          <h2 className="car-section-title">Why <span className="gradient-text-violet">TechGeekStudio?</span></h2>
          <div className="car-perks-grid">
            {perks.map(p => (
              <div key={p.title} className="car-perk-card">
                <span className="car-perk-icon">{p.icon}</span>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Roles */}
      <section className="car-roles-section">
        <div className="container">
          <h2 className="car-section-title">Open <span className="gradient-text-mint">Positions</span></h2>
          <div className="car-roles-grid">
            {openRoles.map(r => (
              <div key={r.title} className="car-role-card">
                <div className="car-role__header">
                  <div>
                    <span className="car-role-cat" style={{ color: r.color }}>{r.category}</span>
                    <h3 className="car-role-title">{r.title}</h3>
                  </div>
                  <div className="car-role-badges">
                    <span className="car-badge">{r.type}</span>
                    <span className="car-badge">{r.mode}</span>
                    <span className="car-badge">{r.experience}</span>
                  </div>
                </div>
                <p className="car-role-desc">{r.desc}</p>
                <div className="car-role-skills">
                  {r.skills.map(s => <span key={s} className="car-skill-tag">{s}</span>)}
                </div>
                <a
                  href={`mailto:careers@techgeekstudio.com?subject=Application: ${r.title}`}
                  className="car-apply-btn"
                  style={{ borderColor: r.color, color: r.color }}
                >
                  Apply Now →
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Spontaneous Application */}
      <section className="car-open-section">
        <div className="container">
          <div className="car-open-card">
            <span className="car-open-icon">✉️</span>
            <div>
              <h3>Don&apos;t See Your Role?</h3>
              <p>We&apos;re always interested in exceptional talent. Send us your resume and tell us what you&apos;d build at TechGeekStudio.</p>
            </div>
            <a href="mailto:careers@techgeekstudio.com?subject=Spontaneous Application" className="btn btn-outline">
              Send Open Application
            </a>
          </div>
        </div>
      </section>

      <style>{`
        .car-hero { padding: clamp(80px, 10vw, 100px) 0 clamp(40px, 6vw, 60px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); }
        .car-hero h1 { font-size: clamp(2rem, 4vw, 3.2rem); margin: 0.75rem 0 1.25rem; max-width: 760px; line-height: 1.15; }
        .car-hero__sub { font-size: 1.05rem; color: var(--color-text-secondary); max-width: 560px; line-height: 1.7; margin-bottom: 2rem; }
        .car-hero__badges { display: flex; flex-wrap: wrap; gap: 0.75rem; }
        .car-hero__badges span { font-size: 0.85rem; font-weight: 600; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; padding: 6px 16px; color: var(--color-text-secondary); }
        .car-perks-section { padding: clamp(56px, 8vw, 80px) 0 clamp(40px, 6vw, 60px); }
        .car-section-title { font-size: clamp(1.8rem, 3vw, 2.4rem); margin-bottom: 2.5rem; }
        .car-perks-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
        @media (max-width: 760px) { .car-perks-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 500px) { .car-perks-grid { grid-template-columns: 1fr; } }
        .car-perk-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 16px; padding: 1.75rem; }
        .car-perk-icon { font-size: 2rem; display: block; margin-bottom: 0.75rem; }
        .car-perk-card h3 { font-size: 1rem; font-weight: 700; margin-bottom: 0.5rem; color: var(--color-text-primary); }
        .car-perk-card p { font-size: 0.85rem; color: var(--color-text-secondary); line-height: 1.6; margin: 0; }
        .car-roles-section { padding: 0 0 80px; }
        .car-roles-grid { display: flex; flex-direction: column; gap: 1.25rem; }
        .car-role-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 18px; padding: 2rem; display: flex; flex-direction: column; gap: 1.25rem; transition: border-color 0.25s; }
        .car-role-card:hover { border-color: rgba(10,255,157,0.2); }
        .car-role__header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1.5rem; flex-wrap: wrap; }
        .car-role-cat { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; display: block; margin-bottom: 4px; }
        .car-role-title { font-size: 1.2rem; font-weight: 700; color: var(--color-text-primary); margin: 0; }
        .car-role-badges { display: flex; flex-wrap: wrap; gap: 6px; align-items: flex-start; }
        .car-badge { font-size: 0.72rem; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; padding: 3px 10px; color: var(--color-text-secondary); }
        .car-role-desc { font-size: 0.88rem; color: var(--color-text-secondary); line-height: 1.7; margin: 0; }
        .car-role-skills { display: flex; flex-wrap: wrap; gap: 6px; }
        .car-skill-tag { font-size: 0.72rem; background: rgba(10,255,157,0.07); border: 1px solid rgba(10,255,157,0.15); color: #0AFF9D; border-radius: 20px; padding: 3px 10px; }
        .car-apply-btn { align-self: flex-start; background: transparent; border: 1px solid; border-radius: 10px; padding: 8px 20px; font-size: 0.875rem; font-weight: 600; text-decoration: none; transition: background 0.2s; cursor: pointer; }
        .car-apply-btn:hover { background: rgba(255,255,255,0.05); }
        .car-open-section { padding: 0 0 80px; }
        .car-open-card { display: flex; align-items: center; gap: 2rem; background: rgba(123,47,255,0.06); border: 1px solid rgba(123,47,255,0.2); border-radius: 20px; padding: 2.5rem; flex-wrap: wrap; }
        .car-open-icon { font-size: 2.5rem; flex-shrink: 0; }
        .car-open-card h3 { font-size: 1.2rem; font-weight: 700; margin-bottom: 0.4rem; }
        .car-open-card p { font-size: 0.875rem; color: var(--color-text-secondary); margin: 0; }
        .car-open-card .btn { flex-shrink: 0; margin-left: auto; }
        @media (max-width: 640px) { .car-open-card { flex-direction: column; } .car-open-card .btn { margin-left: 0; } }
      `}</style>
    </main>
  );
}
