"use client";
import { useRef } from "react";
import Link from "next/link";
import { useGSAPWithRef, gsap } from "@/hooks/useGSAP";


// Screenshots of client sites that are live right now, captured from the
// same URLs the portfolio links to. Proof a visitor can click and check.
const clients = [
  { slug: "ganga-developers", name: "Ganga Developers", url: "https://gangadevelopers.in", category: "Real Estate" },
  { slug: "rof-developers", name: "ROF Developers", url: "https://rofdevelopers.in", category: "Real Estate" },
  { slug: "rof-gurugram", name: "ROF Gurugram", url: "https://rofgurugram.in", category: "Real Estate" },
  { slug: "smartworld-india", name: "Smartworld India", url: "https://smartworldindia.com", category: "Real Estate" },
  { slug: "m3m-antalya-hills", name: "M3M Antalya Hills", url: "https://m3mantalyahills.in", category: "Real Estate" },
  { slug: "m3m-new-launch", name: "M3M New Launch", url: "https://m3mnewlaunch.co.in", category: "Real Estate" },
  { slug: "opulent-echoes", name: "Opulent Echoes", url: "https://opulentechoes.com", category: "Fashion" },
  { slug: "monk-mei", name: "Monk & Mei", url: "https://monkandmei.com", category: "Fashion" },
  { slug: "fine-silver-jewels", name: "Fine Silver Jewels", url: "https://finesilverjewels.com", category: "Jewelry" },
  { slug: "label-iris", name: "Label Iris", url: "https://labeliris.com", category: "Fashion" },
  { slug: "autonexus", name: "AutoNexus", url: "https://autonexus.in", category: "Automotive" },
  { slug: "detailing-bull", name: "Detailing Bull", url: "https://detailingbull.com", category: "Automotive" },
  { slug: "let-s-blujam", name: "Let's Blujam", url: "https://letsblujam.com", category: "Hospitality" },
  { slug: "montrose-pet-clinic", name: "Montrose Pet Clinic", url: "https://montrosepetclinic.com", category: "Healthcare" },
  { slug: "shiftkey-labs", name: "ShiftKey Labs", url: "https://shiftkeylabs.ca", category: "IT Services" },
  { slug: "skillzrevo", name: "SkillzRevo", url: "https://skillzrevo.com", category: "Ed-Tech" },
  { slug: "verma-driving-school", name: "Verma Driving School", url: "https://vermadrivingschool.com.au", category: "Driving" },
  { slug: "craze-neurons", name: "Craze Neurons", url: "https://crazeneurons.com", category: "Education" },
  { slug: "fin-trench", name: "Fin-Trench", url: "https://fin-trench.com", category: "Finance" },
  { slug: "ledgerprime", name: "LedgerPrime", url: "https://ledgerprime.in", category: "Accounting" },
  { slug: "dollars-accounting", name: "Dollars Accounting", url: "https://dollarsaccounting.com", category: "Accounting" },
];

// Row 1 = all clients, Row 2 = clients in reverse order
const row1 = [...clients, ...clients];

export default function TrustedBySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const row1Ref   = useRef<HTMLDivElement>(null);

  useGSAPWithRef(
    () => {
      if (!row1Ref.current) return;

      /* ── Row 1 — scrolls left continuously ─────────────────── */
      const totalWidth1 = row1Ref.current.scrollWidth / 2;
      gsap.to(row1Ref.current, {
        x: -totalWidth1,
        duration: 38,
        ease: "none",
        repeat: -1,
        modifiers: {
          x: gsap.utils.unitize((x) => parseFloat(x) % totalWidth1),
        },
      });

      /* Header stats (20+/16+/12+) render statically in the markup and fade in
         with the header below — no JS counter that can flash "0". Numbers are
         honest and conservative: the portfolio now lists 23 live client sites
         plus 8 case studies; 16 cities;
         12+ industries. Never re-inflate to "500+/98%". */

      /* ── Section fade-in ────────────────────────────────────── */
      const headerEl = sectionRef.current?.querySelector(".trusted-header");
      if (headerEl) gsap.fromTo(
        headerEl,
        { opacity: 0, y: 24 },
        {
          opacity: 1, y: 0, duration: 0.7, ease: "power2.out",
          scrollTrigger: { trigger: sectionRef.current, start: "top 85%" },
        }
      );
    },
    sectionRef,
    []
  );

  /* Pause both rows on hover */
  const pauseRows = () => {
    gsap.globalTimeline.getChildren(true, false, true).forEach((tl) => {
      if (tl.targets && tl.targets().includes(row1Ref.current)) {
        tl.pause();
      }
    });
  };
  const resumeRows = () => {
    gsap.globalTimeline.getChildren(true, false, true).forEach((tl) => {
      if (tl.targets && tl.targets().includes(row1Ref.current)) {
        tl.resume();
      }
    });
  };

  return (
    <section className="trusted-by-v2" ref={sectionRef}>
      {/* Header */}
      <div className="container trusted-header">
        <div className="tb-left">
          <p className="tb-eyebrow">Trusted by growth-focused brands</p>
          <p className="tb-sub">12+ industries · India, US, UAE & beyond</p>
          <Link href="/portfolio" style={{ display: "inline-block", marginTop: "0.6rem", color: "#2563EB", fontSize: "0.85rem", fontWeight: 600, textDecoration: "none" }}>
            See the real client sites we&apos;ve built →
          </Link>
        </div>
        <div className="tb-stats">
          {[
            { label: "Projects", value: 20 },
            { label: "Cities", value: 16 },
            { label: "Industries", value: 12 },
          ].map(({ label, value }) => (
            <div key={label} className="tb-stat">
              <span className="tb-stat-num">{value}+</span>
              <span className="tb-stat-label">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* One marquee of real client sites. The duplicate half is hidden from
           assistive tech so links aren't announced twice. */}
      <div className="tb-marquee-wrap" onMouseEnter={pauseRows} onMouseLeave={resumeRows}>
        <div className="tb-track">
          <div ref={row1Ref} className="tb-row">
            {row1.map((c, i) => (
              <a
                key={`${c.slug}-${i}`}
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="tb-shot"
                aria-hidden={i >= clients.length ? true : undefined}
                tabIndex={i >= clients.length ? -1 : undefined}
              >
                <span className="tb-shot-frame">
                  <img src={`/clients/${c.slug}.webp`} alt={`${c.name} website built by TechGeekStudio`} width={640} height={400} loading="lazy" decoding="async" />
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
        .tb-shot { display: flex; flex-direction: column; gap: 8px; width: 260px; flex-shrink: 0; text-decoration: none; }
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
        .tb-shot-meta { display: flex; align-items: baseline; gap: 8px; padding-left: 2px; }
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
          position: relative; overflow: hidden;
          mask-image: linear-gradient(90deg, transparent, black 6%, black 94%, transparent);
          -webkit-mask-image: linear-gradient(90deg, transparent, black 6%, black 94%, transparent);
        }
        .tb-row {
          display: flex; gap: 0.75rem;
          will-change: transform;
          white-space: nowrap;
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
