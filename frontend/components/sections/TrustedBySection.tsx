const brands = [
  "Tata Digital", "Reliance Retail", "Myntra", "Nykaa", "Zepto",
  "PolicyBazaar", "HDFC Bank", "Meesho", "Swiggy", "Urban Company",
  "OYO Hotels", "UpGrad",
];

export default function TrustedBySection() {
  const doubled = [...brands, ...brands];
  return (
    <section className="trusted section-padding">
      <div className="container">
        <p className="trusted__label">Trusted by India&apos;s fastest-growing brands</p>
      </div>
      <div className="trusted__marquee-wrap">
        <div className="trusted__marquee-track marquee-track">
          {doubled.map((b, i) => <div key={i} className="trusted__brand">{b}</div>)}
        </div>
      </div>
      <div className="trusted__marquee-wrap" style={{ marginTop: 12 }}>
        <div className="trusted__marquee-track marquee-track-reverse">
          {[...doubled].reverse().map((b, i) => <div key={i} className="trusted__brand trusted__brand--dim">{b}</div>)}
        </div>
      </div>
      <style>{`
        .trusted { background: var(--color-bg-card); overflow: hidden; max-width: 100vw; }
        .trusted__label { text-align: center; font-size: 0.75rem; letter-spacing: 0.15em; text-transform: uppercase; color: var(--color-text-secondary); font-family: var(--font-mono); margin-bottom: 2rem; }
        .trusted__marquee-wrap { position: relative; overflow: hidden; max-width: 100vw; mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent); -webkit-mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent); }
        .trusted__marquee-track { gap: 0; }
        .trusted__brand { display: flex; align-items: center; justify-content: center; padding: 8px 20px; margin: 0 5px; background: rgba(255,255,255,0.04); border: 1px solid rgba(123,47,255,0.15); border-radius: 8px; color: var(--color-text-secondary); font-size: 0.82rem; font-weight: 600; white-space: nowrap; font-family: var(--font-mono); letter-spacing: 0.03em; flex-shrink: 0; transition: all 0.2s; }
        .trusted__brand--dim { opacity: 0.5; }
        .trusted__brand:hover { color: var(--color-primary); border-color: rgba(10,255,157,0.25); }
        @media (max-width: 600px) {
          .trusted__brand { font-size: 0.75rem; padding: 6px 14px; }
          .trusted__label { font-size: 0.68rem; margin-bottom: 1.25rem; }
        }
      `}</style>
    </section>
  );
}
