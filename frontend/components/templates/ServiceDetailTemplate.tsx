"use client";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import CtaBanner from "@/components/sections/CtaBanner";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import type { FeaturedRead, ProofCard } from "@/lib/proof-data";

// ─── Animated Stat Counter ───────────────────────────────────────────────────
function StatCounter({ value, label, color }: { value: string; label: string; color: string }) {
  return (
    <div className="sdt-stat">
      <div className="sdt-stat__value" style={{ color }}>{value}</div>
      <div className="sdt-stat__label">{label}</div>
    </div>
  );
}

// ─── Hero Graphic Panel ───────────────────────────────────────────────────────
function HeroGraphic({ color }: { color: string }) {
  return (
    <motion.div
      className="sdt-graphic"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
    >
      {/* Dot grid */}
      <div className="sdt-graphic__grid" />

      {/* Glow backdrop */}
      <div
        className="sdt-graphic__glow"
        style={{ background: `radial-gradient(ellipse at center, ${color}18 0%, transparent 65%)` }}
      />

      {/* Outer rotating ring */}
      <motion.div
        className="sdt-ring sdt-ring--outer"
        animate={{ rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
        style={{ borderColor: `${color}30` }}
      >
        {/* Orbit dots at NSEW positions */}
        <span className="sdt-orbit-dot sdt-orbit-dot--n" style={{ background: color }} />
        <span className="sdt-orbit-dot sdt-orbit-dot--e" style={{ background: color }} />
        <span className="sdt-orbit-dot sdt-orbit-dot--s" style={{ background: color }} />
        <span className="sdt-orbit-dot sdt-orbit-dot--w" style={{ background: color }} />
      </motion.div>

      {/* Middle ring — counter-rotate */}
      <motion.div
        className="sdt-ring sdt-ring--mid"
        animate={{ rotate: -360 }}
        transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
        style={{ borderColor: `${color}15` }}
      />

      {/* Center pulsing circle */}
      <motion.div
        className="sdt-ring-center"
        animate={{ scale: [1, 1.06, 1], boxShadow: [`0 0 20px ${color}20`, `0 0 40px ${color}40`, `0 0 20px ${color}20`] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        style={{ borderColor: `${color}60`, background: `rgba(13,13,31,0.9)` }}
      >
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      </motion.div>

      {/* Floating metric card — top left */}
      <motion.div
        className="sdt-metric-card sdt-metric-card--tl"
        animate={{ y: [-6, 6] }}
        transition={{ duration: 3.2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
      >
        <div className="sdt-metric-icon" style={{ color }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
        </div>
        <span className="sdt-metric-val" style={{ color }}>Audit</span>
        <span className="sdt-metric-lbl">Growth Leaks</span>
      </motion.div>

      {/* Floating metric card — bottom right */}
      <motion.div
        className="sdt-metric-card sdt-metric-card--br"
        animate={{ y: [6, -6] }}
        transition={{ duration: 3.8, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
      >
        <div className="sdt-metric-icon" style={{ color }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <span className="sdt-metric-val" style={{ color }}>Weekly</span>
        <span className="sdt-metric-lbl">Signal Review</span>
      </motion.div>

      {/* Floating metric card — bottom left */}
      <motion.div
        className="sdt-metric-card sdt-metric-card--bl"
        animate={{ y: [-4, 4] }}
        transition={{ duration: 4.5, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
      >
        <div className="sdt-metric-icon" style={{ color }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <span className="sdt-metric-val" style={{ color }}>90 Day</span>
        <span className="sdt-metric-lbl">Roadmap</span>
      </motion.div>

      {/* Floating particles */}
      {(
        [
          { style: { top: "22%", left: "12%" } as React.CSSProperties, delay: 0 },
          { style: { top: "15%", right: "18%" } as React.CSSProperties, delay: 0.7 },
          { style: { top: "65%", right: "12%" } as React.CSSProperties, delay: 1.2 },
          { style: { bottom: "20%", left: "18%" } as React.CSSProperties, delay: 0.4 },
          { style: { top: "45%", left: "8%" } as React.CSSProperties, delay: 1.8 },
        ]
      ).map((p, i) => (
        <motion.span
          key={i}
          className="sdt-particle"
          style={{ ...p.style, background: color }}
          animate={{ y: [0, -16, 0], opacity: [0.15, 0.8, 0.15] }}
          transition={{ duration: 2.5 + i * 0.4, repeat: Infinity, delay: p.delay }}
        />
      ))}

      {/* Corner decorators */}
      <span className="sdt-corner sdt-corner--tl" style={{ borderColor: `${color}40` }} />
      <span className="sdt-corner sdt-corner--br" style={{ borderColor: `${color}40` }} />
    </motion.div>
  );
}

// ─── Interface ────────────────────────────────────────────────────────────────
interface ServiceDetailProps {
  color: string;
  badge: string;
  title: string;
  titleHighlight: string;
  subtitle: string;
  heroStats: { value: string; label: string }[];
  services: { title: string; desc: string }[];
  process: { step: string; title: string; desc: string }[];
  faq: { q: string; a: string }[];
  slug?: string;
  proofItems?: ProofCard[];
  featuredReads?: FeaturedRead[];
  /** Pass true when the parent page already injects its own Service/BreadcrumbList JSON-LD */
  hideSchemas?: boolean;
}

// ─── Schema Generator ─────────────────────────────────────────────────────────
function ServiceSchemas({ title, titleHighlight, subtitle, slug }: Pick<ServiceDetailProps, "title" | "titleHighlight" | "subtitle" | "slug">) {
  const fullTitle = `${title} ${titleHighlight}`;
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: fullTitle,
    description: subtitle,
    provider: {
      "@type": "Organization",
      name: "TechGeekStudio",
      url: "https://techgeekstudio.com",
    },
    areaServed: { "@type": "Country", name: "India" },
    url: `https://techgeekstudio.com/services/${slug || ""}`,
  };

  // NOTE: FAQPage schema is intentionally omitted here.
  // The FAQSection component below each service page handles FAQPage JSON-LD
  // to avoid duplicate schema blocks on the same page.

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
      { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
      { "@type": "ListItem", position: 3, name: fullTitle, item: `https://techgeekstudio.com/services/${slug || ""}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
    </>
  );
}

// ─── Main Template ────────────────────────────────────────────────────────────
export default function ServiceDetailTemplate({
  color, badge, title, titleHighlight, subtitle, heroStats, services, process, faq, slug, proofItems = [], featuredReads = [], hideSchemas = false,
}: ServiceDetailProps) {
  const { ref: servicesSectionRef, isVisible: servicesVisible } = useScrollAnimation({ threshold: 0.1 });
  const { ref: processSectionRef, isVisible: processVisible } = useScrollAnimation({ threshold: 0.1 });
  const { ref: proofSectionRef, isVisible: proofVisible } = useScrollAnimation({ threshold: 0.1 });
  const { ref: faqSectionRef, isVisible: faqVisible } = useScrollAnimation({ threshold: 0.1 });
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const hasProofContent = proofItems.length > 0 || featuredReads.length > 0;

  return (
    <>
      {!hideSchemas && <ServiceSchemas title={title} titleHighlight={titleHighlight} subtitle={subtitle} slug={slug} />}
      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="sdt-hero-section">
        {/* Animated background orbs */}
        <div className="sdt-orb sdt-orb--1" style={{ background: `${color}15` }} />
        <div className="sdt-orb sdt-orb--2" />
        <div className="sdt-orb sdt-orb--3" style={{ background: `${color}08` }} />

        <div className="container">
          <div className="sdt-hero-grid">
            {/* Left — text content */}
            <div className="sdt-hero-content">
              <motion.span
                className="section-label"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                {badge}
              </motion.span>

              <motion.h1
                className="sdt-title"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
              >
                {title}
                <br />
                <span className="sdt-title-hl" style={{ color }}>{titleHighlight}</span>
              </motion.h1>

              <motion.p
                className="sdt-subtitle"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                {subtitle}
              </motion.p>

              <motion.div
                className="sdt-stats"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                {heroStats.map((s) => (
                  <StatCounter key={s.label} value={s.value} label={s.label} color={color} />
                ))}
              </motion.div>

              <motion.div
                className="sdt-hero-actions"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.45 }}
              >
                <Link href="/contact" className="btn btn-primary">Get Free Strategy Call →</Link>
                <Link href="/pricing" className="btn btn-ghost">View Pricing</Link>
              </motion.div>
            </div>

            {/* Right — animated graphic */}
            <HeroGraphic color={color} />
          </div>
        </div>
      </section>

      {/* ── SERVICES GRID ─────────────────────────────────────────────────── */}
      <section
        className="section-padding sdt-services-section"
        ref={servicesSectionRef as React.RefObject<HTMLElement>}
        style={{ background: "var(--color-bg)" }}
      >
        <div className="sdt-grid-bg" />
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={servicesVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            style={{ marginBottom: "3rem" }}
          >
            <span className="section-label">What&apos;s Included</span>
            <h2>Everything You Need to <span style={{ color }}>Improve</span></h2>
          </motion.div>

          <div className="sdt-services-grid">
            {services.map((svc, i) => (
              <motion.div
                key={svc.title}
                className="sdt-service-card"
                initial={{ opacity: 0, y: 30 }}
                animate={servicesVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.06, duration: 0.5 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
              >
                <div className="sdt-card-stripe" style={{ background: color }} />
                <div className="sdt-card-glow" style={{ background: `${color}06` }} />
                <div className="sdt-service-num" style={{ color, background: `${color}15` }}>
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h4 className="sdt-service-title">{svc.title}</h4>
                <p className="sdt-service-desc">{svc.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROCESS ───────────────────────────────────────────────────────── */}
      <section
        className="section-padding sdt-process-section"
        ref={processSectionRef as React.RefObject<HTMLElement>}
        style={{ background: "var(--color-bg-dark)" }}
      >
        {/* Radial glow */}
        <div className="sdt-process-glow" style={{ background: `radial-gradient(ellipse at 50% 0%, ${color}10 0%, transparent 60%)` }} />

        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={processVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            style={{ marginBottom: "3rem" }}
          >
            <span className="section-label">Our Process</span>
            <h2>How We Deliver <span style={{ color }}>Results</span></h2>
          </motion.div>

          <div className="sdt-process">
            {process.map((p, i) => (
              <motion.div
                key={p.step}
                className="sdt-process-step"
                initial={{ opacity: 0, x: -40 }}
                animate={processVisible ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: i * 0.12, duration: 0.6 }}
              >
                <div className="sdt-process-left">
                  <motion.div
                    className="sdt-process-num"
                    style={{ color, borderColor: `${color}50`, background: `${color}10` }}
                    whileHover={{ scale: 1.1, boxShadow: `0 0 24px ${color}40` }}
                    transition={{ duration: 0.2 }}
                  >
                    {p.step}
                  </motion.div>
                  {i < process.length - 1 && (
                    <motion.div
                      className="sdt-connector"
                      style={{ background: `linear-gradient(to bottom, ${color}50, transparent)` }}
                      initial={{ scaleY: 0 }}
                      animate={processVisible ? { scaleY: 1 } : {}}
                      transition={{ delay: i * 0.12 + 0.3, duration: 0.5 }}
                    />
                  )}
                </div>
                <div className="sdt-process-body">
                  <h4 className="sdt-process-title">{p.title}</h4>
                  <p className="sdt-process-desc">{p.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {hasProofContent && (
        <section
          className="section-padding sdt-proof-section"
          ref={proofSectionRef as React.RefObject<HTMLElement>}
          style={{ background: "var(--color-bg)" }}
        >
          <div className="container">
            <motion.div
              className="sdt-proof-header"
              initial={{ opacity: 0, y: 30 }}
              animate={proofVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6 }}
            >
              <span className="section-label">Proof & Next Reads</span>
              <h2>Execution You Can <span style={{ color }}>Inspect</span></h2>
              <p className="sdt-proof-intro">
                We pair live delivery examples with topic-specific reads so this service page supports both trust and topical authority.
              </p>
            </motion.div>

            <div className="sdt-proof-grid">
              {proofItems.length > 0 && (
                <div className="sdt-proof-cards">
                  {proofItems.map((item, index) => (
                    <motion.a
                      key={`${item.company}-${item.service}`}
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="sdt-proof-card"
                      initial={{ opacity: 0, y: 24 }}
                      animate={proofVisible ? { opacity: 1, y: 0 } : {}}
                      transition={{ delay: index * 0.08, duration: 0.5 }}
                    >
                      <div className="sdt-proof-card__top">
                        <span className="sdt-proof-card__label" style={{ color, background: `${color}12` }}>{item.service}</span>
                        <span className="sdt-proof-card__company">{item.company}</span>
                      </div>
                      <p className="sdt-proof-card__summary">{item.summary}</p>
                      <p className="sdt-proof-card__outcome">{item.outcome}</p>
                      <span className="sdt-proof-card__cta" style={{ color }}>Open site →</span>
                    </motion.a>
                  ))}
                </div>
              )}

              {featuredReads.length > 0 && (
                <motion.div
                  className="sdt-reads-panel"
                  initial={{ opacity: 0, x: 24 }}
                  animate={proofVisible ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.55 }}
                >
                  <div className="sdt-reads-panel__header">
                    <h3>Content cluster support</h3>
                    <p>Useful reads connected to this service so visitors and search engines can move deeper into the topic.</p>
                  </div>
                  <div className="sdt-read-list">
                    {featuredReads.map((read) => (
                      <Link key={read.href} href={read.href} className="sdt-read-item">
                        <span className="sdt-read-item__category" style={{ color }}>{read.category}</span>
                        <h4>{read.title}</h4>
                        <p>{read.summary}</p>
                        <span className="sdt-read-item__cta" style={{ color }}>Read article →</span>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── FAQ ───────────────────────────────────────────────────────────── */}
      <section
        className="section-padding"
        ref={faqSectionRef as React.RefObject<HTMLElement>}
        style={{ background: "var(--color-bg)" }}
      >
        <div className="container" style={{ maxWidth: 760 }}>
          <motion.div
            className="sdt-faq-header"
            initial={{ opacity: 0, y: 30 }}
            animate={faqVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <span className="section-label">FAQ</span>
            <h2>Common Questions</h2>
          </motion.div>

          {faq.map(({ q, a }, i) => (
            <motion.div
              key={q}
              className={`sdt-faq-item${openFaq === q ? " sdt-faq-item--open" : ""}`}
              initial={{ opacity: 0, y: 20 }}
              animate={faqVisible ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.04, duration: 0.5 }}
            >
              <button
                className="sdt-faq-q"
                onClick={() => setOpenFaq(openFaq === q ? null : q)}
              >
                <span>{q}</span>
                <motion.span
                  className="sdt-faq-icon"
                  style={{ color: openFaq === q ? color : "var(--color-text-secondary)" }}
                  animate={{ rotate: openFaq === q ? 45 : 0 }}
                  transition={{ duration: 0.22 }}
                >
                  +
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {openFaq === q && (
                  <motion.div
                    className="sdt-faq-a"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: "easeInOut" }}
                  >
                    <p>{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </section>

      <CtaBanner />

      <style>{`
        /* ── HERO ──────────────────────────────────────────────────────── */
        .sdt-hero-section {
          position: relative;
          padding: 6rem 0 5rem;
          background: var(--color-bg-dark);
          overflow: hidden;
        }
        /* Animated background orbs */
        .sdt-orb {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(90px);
        }
        .sdt-orb--1 {
          width: 560px; height: 560px;
          top: -180px; right: -80px;
          animation: sdt-orb1 14s ease-in-out infinite;
        }
        .sdt-orb--2 {
          width: 380px; height: 380px;
          bottom: -100px; left: 5%;
          background: rgba(123,47,255,0.1);
          animation: sdt-orb2 18s ease-in-out infinite;
        }
        .sdt-orb--3 {
          width: 260px; height: 260px;
          top: 40%; left: 30%;
          animation: sdt-orb3 11s ease-in-out infinite;
        }
        @keyframes sdt-orb1 {
          0%,100% { transform: translate(0,0) scale(1); }
          33% { transform: translate(-40px, 25px) scale(1.08); }
          66% { transform: translate(25px, -35px) scale(0.93); }
        }
        @keyframes sdt-orb2 {
          0%,100% { transform: translate(0,0); }
          50% { transform: translate(50px, -25px); }
        }
        @keyframes sdt-orb3 {
          0%,100% { transform: translate(0,0) scale(1); opacity: 0.5; }
          50% { transform: translate(-25px, 25px) scale(1.15); opacity: 1; }
        }
        /* Hero 2-col grid */
        .sdt-hero-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          align-items: center;
          min-height: 500px;
          position: relative;
          z-index: 1;
        }
        .sdt-hero-content { position: relative; }
        .sdt-title {
          font-size: clamp(2.1rem, 4vw, 3.4rem);
          font-weight: 800;
          line-height: 1.1;
          margin: 1rem 0 1.5rem;
          letter-spacing: -0.02em;
        }
        .sdt-title-hl {
          position: relative;
          display: inline-block;
        }
        .sdt-title-hl::after {
          content: '';
          position: absolute;
          bottom: -3px; left: 0; right: 0;
          height: 3px;
          background: currentColor;
          border-radius: 2px;
          opacity: 0.35;
        }
        .sdt-subtitle {
          font-size: 1.05rem;
          color: var(--color-text-secondary);
          max-width: 500px;
          line-height: 1.8;
        }
        .sdt-stats { display: flex; gap: 2.5rem; flex-wrap: wrap; margin: 2.5rem 0; }
        .sdt-stat__value { font-family: var(--font-display); font-size: 2rem; font-weight: 800; line-height: 1; }
        .sdt-stat__label { font-size: 0.7rem; color: var(--color-text-secondary); margin-top: 0.3rem; text-transform: uppercase; letter-spacing: 0.06em; }
        .sdt-hero-actions { display: flex; gap: 1rem; flex-wrap: wrap; margin-top: 2rem; }

        /* ── HERO GRAPHIC ──────────────────────────────────────────────── */
        .sdt-graphic {
          position: relative;
          height: 460px;
          display: flex; align-items: center; justify-content: center;
        }
        .sdt-graphic__grid {
          position: absolute; inset: 0;
          background-image: radial-gradient(circle, rgba(255,255,255,0.07) 1px, transparent 1px);
          background-size: 28px 28px;
          border-radius: 20px;
          mask-image: radial-gradient(ellipse at center, black 40%, transparent 78%);
        }
        .sdt-graphic__glow {
          position: absolute; inset: 0;
          border-radius: 20px;
        }
        /* Rings */
        .sdt-ring {
          position: absolute;
          border: 1.5px dashed;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
        }
        .sdt-ring--outer { width: 200px; height: 200px; }
        .sdt-ring--mid   { width: 140px; height: 140px; }
        /* Orbit dots */
        .sdt-orbit-dot {
          position: absolute;
          width: 9px; height: 9px;
          border-radius: 50%;
          box-shadow: 0 0 8px currentColor;
        }
        .sdt-orbit-dot--n { top: -4px; left: calc(50% - 4.5px); }
        .sdt-orbit-dot--e { right: -4px; top: calc(50% - 4.5px); }
        .sdt-orbit-dot--s { bottom: -4px; left: calc(50% - 4.5px); }
        .sdt-orbit-dot--w { left: -4px; top: calc(50% - 4.5px); }
        /* Center circle */
        .sdt-ring-center {
          position: absolute;
          width: 84px; height: 84px;
          border: 1.5px solid;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          backdrop-filter: blur(6px);
          z-index: 2;
        }
        /* Metric cards */
        .sdt-metric-card {
          position: absolute;
          background: rgba(13,13,31,0.88);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          padding: 10px 14px;
          display: flex; flex-direction: column; gap: 3px;
          backdrop-filter: blur(12px);
          box-shadow: 0 8px 32px rgba(0,0,0,0.4);
          min-width: 120px; z-index: 3;
        }
        .sdt-metric-card--tl { top: 50px; left: 10px; }
        .sdt-metric-card--br { bottom: 70px; right: 10px; }
        .sdt-metric-card--bl { bottom: 70px; left: 10px; }
        .sdt-metric-icon { display: flex; margin-bottom: 2px; }
        .sdt-metric-val { font-family: var(--font-display); font-size: 1.05rem; font-weight: 700; }
        .sdt-metric-lbl { font-size: 0.62rem; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
        /* Particles */
        .sdt-particle {
          position: absolute;
          width: 4px; height: 4px;
          border-radius: 50%;
        }
        /* Corner decorators */
        .sdt-corner {
          position: absolute;
          width: 24px; height: 24px;
          border-style: solid;
          border-width: 0;
        }
        .sdt-corner--tl {
          top: 14px; left: 14px;
          border-top-width: 2px; border-left-width: 2px;
          border-top-left-radius: 6px;
        }
        .sdt-corner--br {
          bottom: 14px; right: 14px;
          border-bottom-width: 2px; border-right-width: 2px;
          border-bottom-right-radius: 6px;
        }

        /* ── SERVICES ──────────────────────────────────────────────────── */
        .sdt-services-section { position: relative; }
        .sdt-grid-bg {
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
        }
        .sdt-services-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.25rem;
        }
        .sdt-service-card {
          position: relative;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          display: flex; flex-direction: column; gap: 0.75rem;
          overflow: hidden;
          cursor: default;
          transition: border-color 0.3s, box-shadow 0.3s;
        }
        .sdt-service-card:hover {
          border-color: rgba(255,255,255,0.12);
          box-shadow: 0 16px 48px rgba(0,0,0,0.3);
        }
        .sdt-card-stripe {
          position: absolute; top: 0; left: 0;
          width: 3px; height: 100%;
          opacity: 0.7;
          transition: opacity 0.3s;
        }
        .sdt-service-card:hover .sdt-card-stripe { opacity: 1; }
        .sdt-card-glow {
          position: absolute; inset: 0;
          opacity: 0;
          transition: opacity 0.35s;
          pointer-events: none;
        }
        .sdt-service-card:hover .sdt-card-glow { opacity: 1; }
        .sdt-service-num {
          width: 36px; height: 36px;
          border-radius: var(--radius-md);
          display: flex; align-items: center; justify-content: center;
          font-size: 0.72rem; font-weight: 700; font-family: var(--font-mono);
          flex-shrink: 0;
        }
        .sdt-service-title { font-size: 1rem; font-weight: 700; color: var(--color-text-primary); }
        .sdt-service-desc  { font-size: 0.85rem; color: var(--color-text-secondary); line-height: 1.65; }

        /* ── PROCESS ───────────────────────────────────────────────────── */
        .sdt-process-section { position: relative; }
        .sdt-process-glow {
          position: absolute;
          top: 0; left: 0; right: 0; height: 50%;
          pointer-events: none;
        }
        .sdt-process { display: flex; flex-direction: column; }
        .sdt-process-step { display: flex; gap: 1.5rem; }
        .sdt-process-left { display: flex; flex-direction: column; align-items: center; flex-shrink: 0; }
        .sdt-process-num {
          width: 52px; height: 52px; min-width: 52px;
          border-radius: 50%; border: 2px solid;
          display: flex; align-items: center; justify-content: center;
          font-family: var(--font-display); font-size: 0.9rem; font-weight: 700;
          transition: box-shadow 0.3s;
          cursor: default;
        }
        .sdt-connector {
          width: 2px; height: 40px;
          transform-origin: top;
          flex-shrink: 0;
          margin: 4px 0;
        }
        .sdt-process-body { padding: 0.6rem 0 2.2rem; }
        .sdt-process-title { font-weight: 700; color: var(--color-text-primary); margin-bottom: 0.4rem; font-size: 1rem; }
        .sdt-process-desc  { font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.75; }

        /* ── PROOF ─────────────────────────────────────────────────────── */
        .sdt-proof-section { position: relative; }
        .sdt-proof-header {
          max-width: 720px;
          margin-bottom: 2.5rem;
        }
        .sdt-proof-intro {
          margin-top: 0.9rem;
          color: var(--color-text-secondary);
          line-height: 1.75;
          font-size: 0.95rem;
        }
        .sdt-proof-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.2fr) minmax(280px, 0.8fr);
          gap: 1.5rem;
          align-items: start;
        }
        .sdt-proof-cards {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
        }
        .sdt-proof-card {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          min-height: 100%;
          text-decoration: none;
          color: inherit;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 1.35rem;
          transition: transform 0.25s, border-color 0.25s, box-shadow 0.25s;
        }
        .sdt-proof-card:hover {
          transform: translateY(-4px);
          border-color: var(--color-border-glow);
          box-shadow: 0 16px 48px rgba(0,0,0,0.26);
        }
        .sdt-proof-card__top {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }
        .sdt-proof-card__label {
          width: fit-content;
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          padding: 0.25rem 0.55rem;
          border-radius: 999px;
        }
        .sdt-proof-card__company {
          font-size: 1rem;
          font-weight: 700;
          color: var(--color-text-primary);
        }
        .sdt-proof-card__summary,
        .sdt-proof-card__outcome {
          font-size: 0.84rem;
          line-height: 1.65;
          color: var(--color-text-secondary);
        }
        .sdt-proof-card__outcome {
          padding-top: 0.85rem;
          border-top: 1px solid var(--color-border);
        }
        .sdt-proof-card__cta {
          font-size: 0.8rem;
          font-weight: 700;
          margin-top: auto;
        }
        .sdt-reads-panel {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: 1.5rem;
        }
        .sdt-reads-panel__header h3 {
          font-size: 1.1rem;
          font-weight: 700;
          margin-bottom: 0.55rem;
        }
        .sdt-reads-panel__header p {
          color: var(--color-text-secondary);
          font-size: 0.88rem;
          line-height: 1.65;
        }
        .sdt-read-list {
          display: flex;
          flex-direction: column;
          gap: 0.9rem;
          margin-top: 1.25rem;
        }
        .sdt-read-item {
          display: block;
          text-decoration: none;
          background: rgba(255,255,255,0.02);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 1rem;
          transition: border-color 0.25s, transform 0.25s;
        }
        .sdt-read-item:hover {
          border-color: var(--color-border-glow);
          transform: translateY(-2px);
        }
        .sdt-read-item__category {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: 0.55rem;
        }
        .sdt-read-item h4 {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--color-text-primary);
          line-height: 1.45;
        }
        .sdt-read-item p {
          font-size: 0.82rem;
          color: var(--color-text-secondary);
          line-height: 1.65;
          margin-top: 0.55rem;
        }
        .sdt-read-item__cta {
          display: inline-block;
          margin-top: 0.75rem;
          font-size: 0.8rem;
          font-weight: 700;
        }

        /* ── FAQ ───────────────────────────────────────────────────────── */
        .sdt-faq-header { text-align: center; margin-bottom: 3rem; }
        .sdt-faq-item { border-bottom: 1px solid var(--color-border); overflow: hidden; }
        .sdt-faq-q {
          width: 100%; background: none; border: none; cursor: pointer;
          padding: 1.3rem 0;
          display: flex; align-items: center; justify-content: space-between; gap: 1rem;
          font-family: inherit; font-size: 0.97rem; font-weight: 600;
          color: var(--color-text-primary); text-align: left;
          transition: color 0.2s;
        }
        .sdt-faq-item--open .sdt-faq-q { color: var(--color-text-primary); }
        .sdt-faq-icon { font-size: 1.5rem; line-height: 1; flex-shrink: 0; font-weight: 300; }
        .sdt-faq-a { overflow: hidden; }
        .sdt-faq-a p { padding: 0 0 1.3rem; font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.8; }

        /* ── RESPONSIVE ────────────────────────────────────────────────── */
        @media (max-width: 900px) {
          .sdt-hero-grid { grid-template-columns: 1fr; min-height: auto; }
          .sdt-graphic { height: 320px; }
          .sdt-metric-card--bl { display: none; }
          .sdt-ring--outer { width: 160px; height: 160px; }
          .sdt-ring--mid { width: 110px; height: 110px; }
          .sdt-ring-center { width: 68px; height: 68px; }
          .sdt-proof-grid { grid-template-columns: 1fr; }
          .sdt-proof-cards { grid-template-columns: 1fr; }
        }
        @media (max-width: 700px) {
          .sdt-services-grid { grid-template-columns: 1fr; }
          .sdt-graphic { height: 240px; }
          .sdt-ring--outer { width: 120px; height: 120px; }
          .sdt-ring--mid   { width:  80px; height:  80px; }
          .sdt-ring-center { width:  56px; height:  56px; }
          .sdt-metric-card--br { right: 0; }
          .sdt-metric-card--tl { left: 0; }
        }
        @media (max-width: 500px) {
          .sdt-hero { padding-top: 90px; }
          .sdt-hero-title { font-size: clamp(1.8rem, 7.5vw, 2.6rem); }
          .sdt-stats-row { grid-template-columns: repeat(2, 1fr); gap: 0.5rem; }
          .sdt-stat { padding: 0.875rem; }
          .sdt-graphic { display: none; }
          .sdt-tab-bar { gap: 0.25rem; }
          .sdt-tab { font-size: 0.75rem; padding: 0.4rem 0.6rem; }
          .sdt-faqs-grid { grid-template-columns: 1fr; }
          .sdt-process-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  );
}
