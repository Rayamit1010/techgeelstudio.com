"use client";
import Link from "next/link";
import Image from "next/image";


// Screenshots of client sites that are serving right now, captured from the
// same URLs the portfolio links to. Proof a visitor can click and check.
// Sites that returned 403/503/404 when captured are NOT listed here: a proof
// strip that links to an error page is worse than no strip. Re-check before
// adding any back (scratchpad shots.js).
const clients = [
  { slug: "smartworld-india", name: "Smartworld India", url: "https://smartworldindia.com", category: "Real Estate" },
  { slug: "m3m-antalya-hills", name: "M3M Antalya Hills", url: "https://m3mantalyahills.in", category: "Real Estate" },
  { slug: "opulent-echoes", name: "Opulent Echoes", url: "https://opulentechoes.com", category: "Fashion" },
  { slug: "monk-mei", name: "Monk & Mei", url: "https://monkandmei.com", category: "Fashion" },
  { slug: "fine-silver-jewels", name: "Fine Silver Jewels", url: "https://finesilverjewels.com", category: "Jewelry" },
  { slug: "label-iris", name: "Label Iris", url: "https://labeliris.com", category: "Fashion" },
  { slug: "autonexus", name: "AutoNexus", url: "https://autonexus.in", category: "Automotive" },
  { slug: "detailing-bull", name: "Detailing Bull", url: "https://detailingbull.com", category: "Automotive" },
  { slug: "let-s-blujam", name: "Let's Blujam", url: "https://letsblujam.com", category: "Hospitality" },
  { slug: "shiftkey-labs", name: "ShiftKey Labs", url: "https://shiftkeylabs.ca", category: "IT Services" },
  { slug: "skillzrevo", name: "SkillzRevo", url: "https://skillzrevo.com", category: "Ed-Tech" },
  { slug: "verma-driving-school", name: "Verma Driving School", url: "https://vermadrivingschool.com.au", category: "Driving" },
  { slug: "craze-neurons", name: "Craze Neurons", url: "https://crazeneurons.com", category: "Education" },
  { slug: "fin-trench", name: "Fin-Trench", url: "https://fin-trench.com", category: "Finance" },
  { slug: "ledgerprime", name: "LedgerPrime", url: "https://ledgerprime.in", category: "Accounting" },
  { slug: "dollars-accounting", name: "Dollars Accounting", url: "https://dollarsaccounting.com", category: "Accounting" },
];

// Row 1 = all clients, Row 2 = clients in reverse order
export default function TrustedBySection() {
  return (
    <section className="trusted-by-v2">
      {/* Header */}
      <div className="container trusted-header">
        <div className="tb-left">
          <p className="tb-eyebrow">Trusted by growth-focused brands</p>
          <p className="tb-sub">Selected websites · India and international markets</p>
          <Link href="/portfolio" style={{ display: "inline-block", marginTop: "0.6rem", color: "#2563EB", fontSize: "0.85rem", fontWeight: 600, textDecoration: "none" }}>
            See the real client sites we&apos;ve built →
          </Link>
        </div>
        <div className="tb-stats">
          {[
            { label: "Websites", value: "Selected" },
            { label: "Markets", value: "India + global" },
            { label: "Proof", value: "Open links" },
          ].map(({ label, value }) => (
            <div key={label} className="tb-stat">
              <span className="tb-stat-num">{value}</span>
              <span className="tb-stat-label">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* User-controlled carousel: keyboard, touch and trackpad scrolling. */}
      <div className="tb-marquee-wrap">
        <div className="tb-track" tabIndex={0} role="region" aria-label="Client website examples — scroll horizontally">
          <div className="tb-row">
            {clients.map((c) => (
              <a
                key={c.slug}
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="tb-shot"
              >
                <span className="tb-shot-frame">
                  <Image src={`/clients/${c.slug}.webp`} alt={`${c.name} website built by TechGeekStudio`} width={640} height={400} loading="lazy" />
                  <span className="tb-shot-open">Open site ↗</span>
                </span>
                <span className="tb-shot-meta">
                  <span className="tb-shot-name">{c.name}</span>
                  <span className="tb-shot-cat">{c.category}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .trusted-by-v2 {
          padding: clamp(40px, 6vw, 64px) 0;
          background: var(--color-bg-card);
          border-top:    1px solid rgba(15,23,42,0.03);
          border-bottom: 1px solid rgba(15,23,42,0.03);
          overflow: hidden;
        }

        /* ── Header ─────────────────────────────────────────────── */
        .trusted-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
          margin-bottom: 2rem;
          flex-wrap: wrap;
        }
        .tb-left { display: flex; flex-direction: column; gap: 0.25rem; }
        .tb-eyebrow {
          font-size: 0.72rem; letter-spacing: 0.12em;
          text-transform: uppercase; color: var(--color-text-secondary);
          font-family: var(--font-mono);
        }
        .tb-sub { font-size: 0.75rem; color: var(--color-text-muted); }

        .tb-stats {
          display: flex; gap: 2rem; align-items: center; flex-wrap: wrap;
        }
        .tb-stat { display: flex; flex-direction: column; align-items: center; gap: 2px; }
        .tb-stat-num {
          font-family: var(--font-display);
          font-size: 1.35rem; font-weight: 700;
          color: #2563EB; line-height: 1; letter-spacing: -0.03em;
        }
        .tb-stat-label { font-size: 0.65rem; color: var(--color-text-muted); font-weight: 600; }

        /* ── Screenshot cards ────────────────────────────────────── */
        .tb-shot { display: flex; flex-direction: column; gap: 8px; width: 260px; flex-shrink: 0; scroll-snap-align: start; text-decoration: none; }
        .tb-shot-frame {
          position: relative; display: block; overflow: hidden;
          border-radius: 14px; border: 1px solid var(--color-border);
          background: #fff; aspect-ratio: 16 / 10;
          box-shadow: 0 6px 20px rgba(15,23,42,0.07);
          transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease;
        }
        .tb-shot-frame img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
        .tb-shot-open {
          position: absolute; inset: auto 0 0 0; padding: 7px 10px;
          font-size: 0.72rem; font-weight: 700; color: #fff;
          background: linear-gradient(to top, rgba(15,23,42,0.82), rgba(15,23,42,0));
          opacity: 0; transition: opacity .25s ease;
        }
        .tb-shot:hover .tb-shot-frame, .tb-shot:focus-visible .tb-shot-frame {
          transform: translateY(-4px); border-color: #2563EB;
          box-shadow: 0 14px 34px rgba(37,99,235,0.18);
        }
        .tb-shot:hover .tb-shot-open, .tb-shot:focus-visible .tb-shot-open { opacity: 1; }
        .tb-shot-meta { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; padding-left: 2px; }
        .tb-shot-name { font-size: 0.85rem; font-weight: 700; color: var(--color-text-primary); }
        .tb-shot-cat { font-size: 0.7rem; color: var(--color-text-secondary); }
        @media (max-width: 600px) { .tb-shot { width: 210px; } }
        @media (prefers-reduced-motion: reduce) { .tb-shot-frame { transition: none; } }

        /* ── Marquee wrapper ─────────────────────────────────────── */
        .tb-marquee-wrap {
          display: flex; flex-direction: column; gap: 0.75rem;
          cursor: default;
        }
        .tb-track {
          position: relative; overflow-x: auto; overflow-y: hidden;
          max-width: 100%; scroll-snap-type: x proximity; overscroll-behavior-inline: contain;
          padding: .5rem clamp(1rem, 4vw, 2.5rem) 1rem;
        }
        .tb-row {
          display: flex; gap: 0.75rem;
          white-space: normal;
          width: max-content;
        }

        /* ── Chips ───────────────────────────────────────────────── */
        .tb-chip {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 0.65rem 1.25rem;
          background: rgba(15,23,42,0.03);
          border: 1px solid rgba(15, 23, 42, 0.08);
          border-radius: 100px;
          flex-shrink: 0;
          transition: border-color 0.25s, background 0.25s;
        }
        .tb-chip:hover {
          background: rgba(15, 23, 42, 0.07);
          border-color: color-mix(in srgb, var(--chip-color) 30%, transparent);
        }
        .tb-chip--alt {
          background: rgba(15, 23, 42, 0.025);
          border-color: rgba(15, 23, 42, 0.05);
        }
        .tb-chip-dot {
          width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; opacity: 0.8;
        }
        .tb-chip-name {
          font-size: 0.875rem; font-weight: 700;
          color: var(--color-text-primary);
          letter-spacing: -0.01em;
        }
        .tb-chip-cat {
          font-size: 0.65rem; color: var(--color-text-secondary);
          background: rgba(15, 23, 42, 0.06);
          border-radius: 20px; padding: 2px 8px;
        }

        /* ── Responsive ──────────────────────────────────────────── */
        @media (max-width: 640px) {
          .tb-stats { gap: 1.25rem; }
          .tb-stat-num { font-size: 1.1rem; }
          .trusted-header { flex-direction: column; align-items: flex-start; }
        }
      `}</style>
    </section>
  );
}
