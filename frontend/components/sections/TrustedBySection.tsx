"use client";

const clients = [
  { name: "Opulent Echoes",      category: "Jewellery",     url: "https://opulentechoes.com" },
  { name: "Monk & Mei",          category: "Luxury Fashion", url: "https://monkandmei.com" },
  { name: "AutoNexus",           category: "Automotive",    url: "https://autonexus.in" },
  { name: "Label Iris",          category: "Designer Wear", url: "https://labeliris.com" },
  { name: "Fine Silver Jewels",  category: "Jewellery",     url: "https://finesilverjewels.com" },
  { name: "ShiftKey Labs",       category: "EdTech",        url: "https://shiftkeylabs.ca" },
  { name: "Let's Blujam",        category: "Hospitality",   url: "https://letsblujam.com" },
  { name: "SkillzRevo",          category: "Ed-Tech",       url: "https://skillzrevo.com" },
  { name: "Montrose Pet Clinic", category: "Healthcare",    url: "https://montrosepetclinic.com" },
  { name: "Nobarr",              category: "Fashion",       url: "https://nobarr.com" },
  { name: "Healsyns",            category: "Supplements",   url: "https://healsyns.com" },
  { name: "Lammer",              category: "Outdoor Apparel", url: "https://lammer.in" },
];

// Duplicate for seamless infinite scroll
const marqueeItems = [...clients, ...clients];

export default function TrustedBySection() {
  return (
    <section className="trusted-by">
      <div className="trusted-by__header container">
        <p className="trusted-by__label">Trusted by growth-focused brands</p>
        <div className="trusted-by__divider" />
        <p className="trusted-by__stats">
          <span><strong>500+</strong> Projects</span>
          <span><strong>98%</strong> Retention</span>
          <span><strong>15+</strong> Industries</span>
        </p>
      </div>

      <div className="trusted-by__marquee-wrap" aria-hidden="true">
        <div className="trusted-by__marquee">
          {marqueeItems.map((c, i) => (
            <div key={i} className="trusted-by__item">
              <span className="trusted-by__dot" />
              <span className="trusted-by__name">{c.name}</span>
              <span className="trusted-by__cat">{c.category}</span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .trusted-by {
          padding: 48px 0;
          background: var(--color-bg-card);
          border-top: 1px solid rgba(255,255,255,0.04);
          border-bottom: 1px solid rgba(255,255,255,0.04);
          overflow: hidden;
        }
        .trusted-by__header {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          margin-bottom: 1.75rem;
          flex-wrap: wrap;
        }
        .trusted-by__label {
          font-size: 0.72rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--color-text-secondary);
          font-family: var(--font-mono);
          white-space: nowrap;
        }
        .trusted-by__divider {
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,0.07);
          min-width: 40px;
        }
        .trusted-by__stats {
          display: flex;
          gap: 1.5rem;
          font-size: 0.8rem;
          color: var(--color-text-secondary);
          white-space: nowrap;
        }
        .trusted-by__stats strong { color: #0AFF9D; margin-right: 3px; }

        /* Marquee */
        .trusted-by__marquee-wrap {
          position: relative;
          mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
          -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
        }
        .trusted-by__marquee {
          display: flex;
          gap: 0;
          animation: marquee-scroll 40s linear infinite;
          width: max-content;
        }
        .trusted-by__marquee:hover { animation-play-state: paused; }
        @keyframes marquee-scroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .trusted-by__item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 28px;
          border-right: 1px solid rgba(255,255,255,0.05);
          white-space: nowrap;
          cursor: default;
          transition: background 0.2s;
        }
        .trusted-by__item:hover { background: rgba(255,255,255,0.02); }
        .trusted-by__dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #0AFF9D;
          flex-shrink: 0;
          opacity: 0.6;
        }
        .trusted-by__name {
          font-size: 0.9rem;
          font-weight: 700;
          color: var(--color-text-primary);
          letter-spacing: -0.01em;
        }
        .trusted-by__cat {
          font-size: 0.72rem;
          color: var(--color-text-secondary);
          background: rgba(255,255,255,0.05);
          border-radius: 20px;
          padding: 2px 8px;
        }
        @media (max-width: 640px) {
          .trusted-by__stats { display: none; }
          .trusted-by__divider { display: none; }
        }
      `}</style>
    </section>
  );
}
