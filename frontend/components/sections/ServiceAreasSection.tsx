const markets = [
  { name: "India", note: "Primary market", flag: "IN" },
  { name: "United Kingdom", note: "Remote support", flag: "UK" },
  { name: "United Arab Emirates", note: "Remote support", flag: "AE" },
  { name: "Australia", note: "Remote support", flag: "AU" },
];

const localBusinessSchema = {
  "@context": "https://schema.org", "@type": "ProfessionalService", "@id": "https://techgeekstudio.com/#organization",
  name: "TechGeekStudio", description: "Digital marketing support for teams in India, the United Kingdom, the United Arab Emirates, and Australia.", url: "https://techgeekstudio.com",
  telephone: "+91-93542-23369", email: "hello@techgeekstudio.com", address: { "@type": "PostalAddress", addressCountry: "IN" },
  areaServed: markets.map((market) => ({ "@type": "Country", name: market.name })),
};

export default function ServiceAreasSection() {
  return (
    <section className="areas-section section" id="service-areas" aria-labelledby="areas-heading">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />
      <div className="container">
        <div className="section-label">Global Reach</div>
        <h2 className="section-title" id="areas-heading">Serving Clients <span className="gradient-text">Across Four Markets</span></h2>
        <p className="section-subtitle">India-first digital marketing support for teams in India, the United Kingdom, the United Arab Emirates, and Australia. We work remotely and scope each engagement around the market and evidence available.</p>
        <div className="areas-stats">
          {[{ value: "India", label: "Primary Market" }, { value: "Remote", label: "Delivery Model" }, { value: "4", label: "Markets Listed" }, { value: "B2B + D2C", label: "Best Fit" }].map((stat) => (
            <div key={stat.label} className="areas-stat"><div className="areas-stat__value">{stat.value}</div><div className="areas-stat__label">{stat.label}</div></div>
          ))}
        </div>
        <div className="areas-regions">
          {markets.map((market) => (
            <div key={market.name} className="areas-region">
              <div className="areas-region__header"><span className="areas-region__icon" aria-hidden="true">{market.flag}</span><span className="areas-region__label">{market.name}</span></div>
              <div className="city-chip"><div><div className="city-name">{market.name}</div><div className="city-country">{market.note}</div></div></div>
            </div>
          ))}
        </div>
        <div className="areas-seo-text"><p><strong>Where we work:</strong> We provide SEO, paid media, social media, website, and automation support across these four markets. We do not publish city-specific service claims without evidence.</p></div>
        <div className="areas-cta"><p className="areas-cta__text">Have a different market in mind? Tell us what you need and we&apos;ll confirm fit.</p><a href="/contact" className="btn btn-primary">Get a Free Audit →</a></div>
      </div>
      <style>{`
        .areas-section { padding: var(--section-padding) 0; background: linear-gradient(180deg, var(--color-bg-dark) 0%, rgba(67,56,202,0.04) 50%, var(--color-bg-dark) 100%); }
        .areas-stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:1px; background:var(--color-border); border:1px solid var(--color-border); border-radius:var(--radius-xl); overflow:hidden; margin:2.5rem 0 3rem; }
        .areas-stat { padding:1.5rem; background:var(--color-bg-card); text-align:center; }
        .areas-stat__value { font-size:clamp(1.5rem,3vw,2rem); font-weight:800; font-family:var(--font-display); color:#2563EB; margin-bottom:.25rem; }
        .areas-stat__label { font-size:.8rem; color:var(--color-text-muted); font-weight:500; }
        .areas-regions { display:grid; grid-template-columns:repeat(4,1fr); gap:1.5rem; margin-bottom:2rem; }
        .areas-region { background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-xl); padding:1.5rem; }
        .areas-region__header { display:flex; align-items:center; gap:.625rem; margin-bottom:1.25rem; padding-bottom:.875rem; border-bottom:1px solid var(--color-border); }
        .areas-region__icon { font-size:.75rem; font-weight:800; color:#2563EB; border:1px solid rgba(37,99,235,.3); border-radius:4px; padding:2px 4px; }
        .areas-region__label { font-size:.9rem; font-weight:700; color:var(--color-text-primary); }
        .city-chip { padding:.4rem .625rem; border-radius:var(--radius-md); }
        .city-name { font-size:.8rem; font-weight:600; color:var(--color-text-primary); line-height:1.2; }
        .city-country { font-size:.7rem; color:var(--color-text-muted); line-height:1.2; }
        .areas-seo-text { padding:1.25rem 1.5rem; background:rgba(37,99,235,.03); border:1px solid rgba(37,99,235,.12); border-radius:var(--radius-lg); margin-bottom:2rem; font-size:.8rem; color:var(--color-text-muted); line-height:1.7; }
        .areas-seo-text strong { color:var(--color-text-secondary); }
        .areas-cta { display:flex; align-items:center; gap:1.5rem; flex-wrap:wrap; }
        .areas-cta__text { font-size:1rem; color:var(--color-text-secondary); margin:0; }
        @media (max-width:900px) { .areas-regions { grid-template-columns:repeat(2,minmax(0,1fr)); } }
        @media (max-width:600px) { .areas-stats,.areas-regions { grid-template-columns:repeat(2,minmax(0,1fr)); } .areas-cta { flex-direction:column; align-items:flex-start; gap:1rem; } }
      `}</style>
    </section>
  );
}
