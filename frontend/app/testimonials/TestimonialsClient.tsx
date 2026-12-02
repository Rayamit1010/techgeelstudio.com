"use client";
import Link from "next/link";

// Real, verified client brands we've designed & built — the same roster shown
// across the site (TrustedBySection / portfolio). No invented quotes or ratings.
const clients = [
  { name: "Opulent Echoes",      category: "Jewellery",       avatar: "OE", accent: "#2563EB" },
  { name: "Monk & Mei",          category: "Luxury Fashion",  avatar: "MM", accent: "#4338CA" },
  { name: "AutoNexus",           category: "Automotive",      avatar: "AN", accent: "#7C3AED" },
  { name: "Label Iris",          category: "Designer Wear",   avatar: "LI", accent: "#2563EB" },
  { name: "Fine Silver Jewels",  category: "Jewellery",       avatar: "FS", accent: "#4338CA" },
  { name: "ShiftKey Labs",       category: "EdTech",          avatar: "SK", accent: "#7C3AED" },
  { name: "Let's Blujam",        category: "Hospitality",     avatar: "LB", accent: "#2563EB" },
  { name: "SkillzRevo",          category: "Ed-Tech",         avatar: "SR", accent: "#4338CA" },
  { name: "Montrose Pet Clinic", category: "Healthcare",      avatar: "MP", accent: "#7C3AED" },
  { name: "Nobarr",              category: "Fashion",         avatar: "NB", accent: "#2563EB" },
  { name: "Healsyns",            category: "Supplements",     avatar: "HS", accent: "#4338CA" },
  { name: "Lammer",              category: "Outdoor Apparel", avatar: "LM", accent: "#7C3AED" },
];

const principles = [
  { icon: "🔍", title: "See the actual work", text: "Every brand here is a live site you can open and inspect — not a screenshot or a stock logo." },
  { icon: "🤝", title: "References on request", text: "Talking to a founder who's worked with us beats any quote we could print. Ask and we'll connect you." },
  { icon: "📊", title: "Results you can measure", text: "We report on the metrics that matter to your business — traffic, leads, revenue — in a shared dashboard." },
];

export default function TestimonialsClient() {
  return (
    <main>
      {/* Hero */}
      <section className="tm-hero">
        <div className="container">
          <span className="section-label">Client Proof</span>
          <h1>Proof Over <span className="gradient-text-mint">Promises</span></h1>
          <p className="tm-hero__sub">
            We&apos;d rather show you real work than post invented five-star quotes. Below are real client
            brands we&apos;ve designed and built — and we&apos;re glad to connect you with references on request.
          </p>
          <div className="tm-hero__trust">
            <div className="tm-trust-badge"><strong>20+</strong><span>Projects Delivered</span></div>
            <div className="tm-trust-badge"><strong>16</strong><span>Cities Served</span></div>
            <div className="tm-trust-badge"><strong>12+</strong><span>Industries</span></div>
          </div>
        </div>
      </section>

      {/* How we prove our work */}
      <section className="tm-principles">
        <div className="container">
          <div className="tm-principles__grid">
            {principles.map((p) => (
              <div key={p.title} className="tm-principle">
                <span className="tm-principle__icon">{p.icon}</span>
                <strong className="tm-principle__title">{p.title}</strong>
                <p className="tm-principle__text">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Real client grid */}
      <section className="tm-section">
        <div className="container">
          <div className="tm-section-head">
            <h2>Real client brands we&apos;ve built</h2>
            <p>Live sites we designed, built, or grow — across jewellery, fashion, healthcare, hospitality and more.</p>
          </div>
          <div className="tm-grid">
            {clients.map((c) => (
              <div key={c.name} className="tm-card">
                <div className="tm-card__header">
                  <div className="tm-avatar" style={{ background: `linear-gradient(135deg, ${c.accent}, #2563EB)` }}>{c.avatar}</div>
                  <div>
                    <strong className="tm-name">{c.name}</strong>
                    <span className="tm-role">{c.category}</span>
                  </div>
                </div>
                <p className="tm-text">A live client project — design, build &amp; ongoing growth.</p>
                <span className="tm-category-tag" style={{ color: c.accent, borderColor: `${c.accent}33`, background: `${c.accent}12` }}>{c.category}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="tm-cta-section">
        <div className="container">
          <div className="tm-cta">
            <h2>Want to see the work in detail?</h2>
            <p>Explore the full portfolio, or get a free audit and we&apos;ll show you exactly what we&apos;d do for your business.</p>
            <div className="tm-cta__btns">
              <Link href="/portfolio" className="btn btn-primary">See the Portfolio</Link>
              <Link href="/free-audit" className="btn btn-outline">Get a Free Audit</Link>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .tm-hero { padding: clamp(80px, 10vw, 100px) 0 clamp(40px, 6vw, 60px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); text-align: center; }
        .tm-hero h1 { font-size: clamp(2.2rem, 4vw, 3.2rem); margin: 0.75rem 0 1.25rem; }
        .tm-hero__sub { font-size: 1.05rem; color: var(--color-text-secondary); max-width: 620px; margin: 0 auto 2.5rem; line-height: 1.7; }
        .tm-hero__trust { display: flex; justify-content: center; gap: 2.5rem; flex-wrap: wrap; }
        .tm-trust-badge { text-align: center; }
        .tm-trust-badge strong { display: block; font-size: clamp(1.8rem, 3vw, 2.4rem); font-weight: 700; color: #2563EB; }
        .tm-trust-badge span { display: block; font-size: 0.8rem; color: var(--color-text-secondary); }

        .tm-principles { padding: clamp(40px, 6vw, 56px) 0 0; }
        .tm-principles__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; }
        @media (max-width: 760px) { .tm-principles__grid { grid-template-columns: 1fr; } }
        .tm-principle { background: rgba(15,23,42,0.03); border: 1px solid rgba(15,23,42,0.07); border-radius: 14px; padding: 1.5rem; text-align: left; }
        .tm-principle__icon { font-size: 1.5rem; line-height: 1; }
        .tm-principle__title { display: block; margin: 0.75rem 0 0.4rem; font-size: 1rem; font-weight: 700; color: var(--color-text-primary); }
        .tm-principle__text { margin: 0; font-size: 0.88rem; color: var(--color-text-secondary); line-height: 1.6; }

        .tm-section { padding: clamp(56px, 8vw, 80px) 0; }
        .tm-section-head { text-align: center; max-width: 620px; margin: 0 auto 2.5rem; }
        .tm-section-head h2 { font-size: clamp(1.6rem, 3vw, 2.2rem); margin-bottom: 0.6rem; }
        .tm-section-head p { color: var(--color-text-secondary); font-size: 0.98rem; line-height: 1.6; margin: 0; }
        .tm-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
        @media (max-width: 960px) { .tm-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 600px) { .tm-grid { grid-template-columns: 1fr; } }
        .tm-card {
          background: rgba(15,23,42,0.03); border: 1px solid rgba(15,23,42,0.07);
          border-radius: 16px; padding: 1.75rem;
          display: flex; flex-direction: column; gap: 1rem;
          transition: border-color 0.25s, transform 0.25s;
        }
        .tm-card:hover { transform: translateY(-3px); border-color: rgba(37,99,235,0.2); }
        .tm-card__header { display: flex; align-items: center; gap: 12px; }
        .tm-avatar { width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.82rem; color: #fff; flex-shrink: 0; }
        .tm-name { display: block; font-size: 0.95rem; font-weight: 700; color: var(--color-text-primary); }
        .tm-role { display: block; font-size: 0.75rem; color: var(--color-text-secondary); }
        .tm-text { font-size: 0.88rem; color: var(--color-text-secondary); line-height: 1.7; margin: 0; }
        .tm-category-tag { font-size: 0.7rem; border: 1px solid; border-radius: 20px; padding: 3px 10px; align-self: flex-start; font-weight: 600; }
        .tm-cta-section { padding: clamp(56px, 8vw, 80px) 0; }
        .tm-cta { text-align: center; max-width: 560px; margin: 0 auto; }
        .tm-cta h2 { font-size: clamp(1.8rem, 3.5vw, 2.6rem); margin-bottom: 1rem; }
        .tm-cta p { color: var(--color-text-secondary); font-size: 1rem; margin-bottom: 2rem; line-height: 1.6; }
        .tm-cta__btns { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }
      `}</style>
    </main>
  );
}
