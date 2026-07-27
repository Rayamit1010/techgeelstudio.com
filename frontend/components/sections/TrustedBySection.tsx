"use client";
import { useRef } from "react";
import { useGSAPWithRef, gsap, ScrollTrigger } from "@/hooks/useGSAP";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const clients = [
  { name: "Opulent Echoes",      category: "Jewellery",       color: "#0AFF9D" },
  { name: "Monk & Mei",          category: "Luxury Fashion",  color: "#7B2FFF" },
  { name: "AutoNexus",           category: "Automotive",      color: "#FF3CAC" },
  { name: "Label Iris",          category: "Designer Wear",   color: "#0AFF9D" },
  { name: "Fine Silver Jewels",  category: "Jewellery",       color: "#7B2FFF" },
  { name: "ShiftKey Labs",       category: "EdTech",          color: "#FF3CAC" },
  { name: "Let's Blujam",        category: "Hospitality",     color: "#0AFF9D" },
  { name: "SkillzRevo",          category: "Ed-Tech",         color: "#7B2FFF" },
  { name: "Montrose Pet Clinic", category: "Healthcare",      color: "#FF3CAC" },
  { name: "Nobarr",              category: "Fashion",         color: "#0AFF9D" },
  { name: "Healsyns",            category: "Supplements",     color: "#7B2FFF" },
  { name: "Lammer",              category: "Outdoor Apparel", color: "#FF3CAC" },
];

// Row 1 = all clients, Row 2 = clients in reverse order
const row1 = [...clients, ...clients];
const row2 = [...clients].reverse().concat([...clients].reverse());

export default function TrustedBySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const row1Ref   = useRef<HTMLDivElement>(null);
  const row2Ref   = useRef<HTMLDivElement>(null);

  useGSAPWithRef(
    () => {
      if (!row1Ref.current || !row2Ref.current) return;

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

      /* ── Row 2 — scrolls right continuously ─────────────────── */
      const totalWidth2 = row2Ref.current.scrollWidth / 2;
      gsap.fromTo(
        row2Ref.current,
        { x: -totalWidth2 },
        {
          x: 0,
          duration: 44,
          ease: "none",
          repeat: -1,
          modifiers: {
            x: gsap.utils.unitize((x) => -(Math.abs(parseFloat(x)) % totalWidth2)),
          },
        }
      );

      /* ── Header stats counter ───────────────────────────────── */
      const statNums = sectionRef.current?.querySelectorAll<HTMLElement>(".tb-stat-num");
      // Honest, verifiable numbers only: 12 client sites + 8 case studies shown
      // in /portfolio = 20+ projects; 16 cities; 12+ industries. (No inflated
      // "500+/98%" claims — over-claiming destroys trust with real buyers.)
      const targetVals = [20, 16, 12];
      statNums?.forEach((el, i) => {
        const proxy = { val: 0 };
        gsap.to(proxy, {
          val: targetVals[i],
          duration: 1.6,
          ease: "power2.out",
          delay: i * 0.12,
          scrollTrigger: { trigger: sectionRef.current, start: "top 85%", toggleActions: "play none none none" },
          onUpdate() { el.textContent = Math.round(proxy.val) + "+"; },
          onComplete() { el.textContent = targetVals[i] + "+"; },
        });
      });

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
      if (tl.targets && (tl.targets().includes(row1Ref.current) || tl.targets().includes(row2Ref.current))) {
        tl.pause();
      }
    });
  };
  const resumeRows = () => {
    gsap.globalTimeline.getChildren(true, false, true).forEach((tl) => {
      if (tl.targets && (tl.targets().includes(row1Ref.current) || tl.targets().includes(row2Ref.current))) {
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
          <a href="/portfolio" style={{ display: "inline-block", marginTop: "0.6rem", color: "#0AFF9D", fontSize: "0.85rem", fontWeight: 600, textDecoration: "none" }}>
            See the real client sites we&apos;ve built →
          </a>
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

      {/* Row 1 — left scroll */}
      <div
        className="tb-marquee-wrap"
        aria-hidden="true"
        onMouseEnter={pauseRows}
        onMouseLeave={resumeRows}
      >
        {/* Row 1 */}
        <div className="tb-track">
          <div ref={row1Ref} className="tb-row">
            {row1.map((c, i) => (
              <div key={i} className="tb-chip" style={{ "--chip-color": c.color } as React.CSSProperties}>
                <span className="tb-chip-dot" style={{ background: c.color }} />
                <span className="tb-chip-name">{c.name}</span>
                <span className="tb-chip-cat">{c.category}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Row 2 */}
        <div className="tb-track tb-track--r2">
          <div ref={row2Ref} className="tb-row">
            {row2.map((c, i) => (
              <div key={i} className="tb-chip tb-chip--alt" style={{ "--chip-color": c.color } as React.CSSProperties}>
                <span className="tb-chip-dot" style={{ background: c.color }} />
                <span className="tb-chip-name">{c.name}</span>
                <span className="tb-chip-cat">{c.category}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .trusted-by-v2 {
          padding: clamp(40px, 6vw, 64px) 0;
          background: var(--color-bg-card);
          border-top:    1px solid rgba(255,255,255,0.04);
          border-bottom: 1px solid rgba(255,255,255,0.04);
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
          font-size: 1.35rem; font-weight: 900;
          color: #0AFF9D; line-height: 1; letter-spacing: -0.03em;
        }
        .tb-stat-label { font-size: 0.65rem; color: var(--color-text-muted); font-weight: 600; }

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
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 100px;
          flex-shrink: 0;
          transition: border-color 0.25s, background 0.25s;
        }
        .tb-chip:hover {
          background: rgba(255,255,255,0.07);
          border-color: color-mix(in srgb, var(--chip-color) 30%, transparent);
        }
        .tb-chip--alt {
          background: rgba(255,255,255,0.025);
          border-color: rgba(255,255,255,0.05);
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
          background: rgba(255,255,255,0.06);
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
