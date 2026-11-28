"use client";
import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGSAPWithRef, gsap, loadGsap } from "@/hooks/useGSAP";
import CtaBanner from "@/components/sections/CtaBanner";
import { SERVICE_CTAS, SERVICE_PRICING, serviceSlugFromPath } from "@/lib/cta";
import { SERVICE_LINKS } from "@/lib/service-links";
import { SERVICE_TOPIC_ALIASES } from "@/lib/topics";
import topicReads from "@/lib/generated/topic-reads.json";
import { BOOKING_URL, BookCallLink } from "@/lib/booking";
import type { FeaturedRead, ProofCard } from "@/lib/proof-data";
import { PROG_CITY_NAMES, isConsolidatedPair } from "@/lib/prog-index";
import CalculatorPromo from "@/components/tools/CalculatorPromo";

// ─── Programmatic city cross-links ────────────────────────────────────────────
// Services that have /services/[slug]/[city] pages. The city list and the
// consolidated pairs come from lib/prog-index (kept light so location-data isn't
// pulled into every service page's client bundle). Keep in sync with
// lib/programmatic-data (PROG_SERVICES).
const PROG_SERVICE_NAMES: Record<string, string> = {
  "seo": "SEO",
  "ppc": "PPC",
  "social-media": "Social Media",
  "web-design": "Web Design",
  "content-marketing": "Content Marketing",
  "shopify": "Shopify",
  "app-development": "App Development",
  "graphic-design": "Graphic Design",
};

/** Internal-linking section: links a service page to its /services/[slug]/[city]
 *  variants (a second, keyword-relevant crawl path in addition to the /locations
 *  hub). Renders only for services that actually have programmatic city pages. */
function ServiceCities({ slug: slugProp }: { slug?: string }) {
  // The `slug` prop is set inconsistently across the service pages, so fall back
  // to deriving it from the pathname (/services/<slug>) — reliable for all pages.
  const pathname = usePathname();
  const fromPath = pathname?.match(/^\/services\/([^/]+)\/?$/)?.[1];
  const slug = slugProp || fromPath;
  if (!slug || !PROG_SERVICE_NAMES[slug]) return null;
  const name = PROG_SERVICE_NAMES[slug];
  const cities = Object.entries(PROG_CITY_NAMES).filter(([city]) => !isConsolidatedPair(slug, city));
  if (cities.length === 0) return null;
  return (
    <section className="section-padding" style={{ background: "var(--color-bg-card)", borderTop: "1px solid var(--color-border)" }}>
      <div className="container">
        <div style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 2rem" }}>
          <span className="section-label">Local Coverage</span>
          <h2 style={{ fontSize: "clamp(1.4rem,3vw,2rem)", fontWeight: 800, margin: "0.75rem 0" }}>{name} Services by City</h2>
          <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.7 }}>
            We deliver {name} to businesses across India. Explore a city near you.
          </p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", justifyContent: "center", maxWidth: 940, margin: "0 auto" }}>
          {cities.map(([citySlug, cityName]) => (
            <Link
              key={citySlug}
              href={`/services/${slug}/${citySlug}/`}
              style={{
                display: "inline-block", padding: "0.5rem 1rem", borderRadius: 100,
                border: "1px solid var(--color-border)", background: "var(--color-bg)",
                color: "var(--color-text-secondary)", textDecoration: "none",
                fontSize: "0.85rem", fontWeight: 600,
              }}
            >
              {name} in {cityName}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Stat Counter ─────────────────────────────────────────────────────────────
function StatCounter({ value, label, color }: { value: string; label: string; color: string }) {
  return (
    <div className="sdt-stat">
      <div className="sdt-stat__value" style={{ color }}>{value}</div>
      <div className="sdt-stat__label">{label}</div>
    </div>
  );
}

// ─── Hero Graphic — GSAP-powered ─────────────────────────────────────────────
const PARTICLES = [
  { style: { top: "22%", left: "12%" } as React.CSSProperties, delay: 0 },
  { style: { top: "15%", right: "18%" } as React.CSSProperties, delay: 0.7 },
  { style: { top: "65%", right: "12%" } as React.CSSProperties, delay: 1.2 },
  { style: { bottom: "20%", left: "18%" } as React.CSSProperties, delay: 0.4 },
  { style: { top: "45%", left: "8%" } as React.CSSProperties, delay: 1.8 },
];

function HeroGraphic({ color }: { color: string }) {
  const graphicRef = useRef<HTMLDivElement>(null);

  useGSAPWithRef(
    () => {
      const container = graphicRef.current!;

      // Entrance slide-in
      gsap.from(container, { opacity: 0, x: 50, duration: 0.8, delay: 0.3, ease: "power3.out" });

      // Center circle pulse (GSAP for dynamic color in box-shadow)
      const center = container.querySelector<HTMLElement>(".sdt-ring-center");
      if (center) {
        gsap.fromTo(
          center,
          { scale: 1, boxShadow: `0 0 20px ${color}20` },
          { scale: 1.06, boxShadow: `0 0 40px ${color}40`, duration: 1.25, repeat: -1, yoyo: true, ease: "sine.inOut" }
        );
      }

      // Metric card floats
      (
        [
          [".sdt-metric-card--tl", -6, 3.2, 0.0],
          [".sdt-metric-card--br",  6, 3.8, 0.0],
          [".sdt-metric-card--bl", -4, 4.5, 0.0],
        ] as [string, number, number, number][]
      ).forEach(([cls, y, dur]) => {
        const el = container.querySelector<HTMLElement>(cls);
        if (el) gsap.to(el, { y, duration: dur, repeat: -1, yoyo: true, ease: "sine.inOut" });
      });

      // Floating particles
      container.querySelectorAll<HTMLElement>(".sdt-particle").forEach((el, i) => {
        gsap.fromTo(
          el,
          { y: 0, opacity: 0.15 },
          {
            y: -16, opacity: 0.8,
            duration: 2.5 + i * 0.4,
            repeat: -1, yoyo: true,
            ease: "sine.inOut",
            delay: PARTICLES[i]?.delay ?? 0,
          }
        );
      });
    },
    graphicRef,
    [color]
  );

  return (
    <div ref={graphicRef} className="sdt-graphic">
      {/* Dot grid */}
      <div className="sdt-graphic__grid" />

      {/* Glow backdrop */}
      <div
        className="sdt-graphic__glow"
        style={{ background: `radial-gradient(ellipse at center, ${color}18 0%, transparent 65%)` }}
      />

      {/* Outer rotating ring — CSS animation */}
      <div className="sdt-ring sdt-ring--outer" style={{ borderColor: `${color}30` }}>
        <span className="sdt-orbit-dot sdt-orbit-dot--n" style={{ background: color }} />
        <span className="sdt-orbit-dot sdt-orbit-dot--e" style={{ background: color }} />
        <span className="sdt-orbit-dot sdt-orbit-dot--s" style={{ background: color }} />
        <span className="sdt-orbit-dot sdt-orbit-dot--w" style={{ background: color }} />
      </div>

      {/* Middle ring — counter-rotate (CSS) */}
      <div className="sdt-ring sdt-ring--mid" style={{ borderColor: `${color}15` }} />

      {/* Center pulsing circle — GSAP handles scale+glow */}
      <div
        className="sdt-ring-center"
        style={{ borderColor: `${color}60`, background: `rgba(255,255,255,0.9)` }}
      >
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      </div>

      {/* Floating metric card — top left */}
      <div className="sdt-metric-card sdt-metric-card--tl">
        <div className="sdt-metric-icon" style={{ color }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
        </div>
        <span className="sdt-metric-val" style={{ color }}>Audit</span>
        <span className="sdt-metric-lbl">Growth Leaks</span>
      </div>

      {/* Floating metric card — bottom right */}
      <div className="sdt-metric-card sdt-metric-card--br">
        <div className="sdt-metric-icon" style={{ color }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <span className="sdt-metric-val" style={{ color }}>Weekly</span>
        <span className="sdt-metric-lbl">Signal Review</span>
      </div>

      {/* Floating metric card — bottom left */}
      <div className="sdt-metric-card sdt-metric-card--bl">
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
      </div>

      {/* Floating particles */}
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className="sdt-particle"
          style={{ ...p.style, background: color }}
        />
      ))}

      {/* Corner decorators */}
      <span className="sdt-corner sdt-corner--tl" style={{ borderColor: `${color}40` }} />
      <span className="sdt-corner sdt-corner--br" style={{ borderColor: `${color}40` }} />
    </div>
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
  /** Optional long-form content blocks (adds SEO depth). Rendered after the process section. */
  longForm?: { heading: string; body: string[] }[];
}

// ─── Schema Generator ─────────────────────────────────────────────────────────
function ServiceSchemas({ title, titleHighlight, subtitle, slug }: Pick<ServiceDetailProps, "title" | "titleHighlight" | "subtitle" | "slug">) {
  const fullTitle = SERVICE_CTAS[slug || ""]?.h1 ?? `${title} ${titleHighlight}`;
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
  color, badge, title, titleHighlight, subtitle, heroStats, services, process, faq,
  slug, proofItems = [], featuredReads = [], hideSchemas = false, longForm = [],
}: ServiceDetailProps) {
  const heroRef          = useRef<HTMLElement>(null);
  const currentPath      = usePathname();
  const serviceKey       = slug && SERVICE_CTAS[slug] ? slug : serviceSlugFromPath(currentPath) ?? "";
  const cta              = SERVICE_CTAS[serviceKey];
  const pricing          = SERVICE_PRICING[serviceKey];

  // Hand-picked reads first, then the newest posts on this topic from the
  // build-time list (scripts/generate-topic-reads.mjs), so new posts are
  // linked from their service page instead of starting life orphaned.
  const generatedReads = (topicReads as Record<string, FeaturedRead[]>)[SERVICE_TOPIC_ALIASES[serviceKey] ?? serviceKey] ?? [];
  const reads = [...featuredReads, ...generatedReads]
    .filter((r, i, all) => all.findIndex((x) => x.href.replace(/\/$/, "") === r.href.replace(/\/$/, "")) === i)
    .slice(0, 6);
  const servicesSectionRef = useRef<HTMLElement>(null);
  const processSectionRef  = useRef<HTMLElement>(null);
  const proofSectionRef    = useRef<HTMLElement>(null);
  const faqSectionRef      = useRef<HTMLElement>(null);
  const faqRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const hasProofContent = proofItems.length > 0 || reads.length > 0;

  // Hero entrance
  useGSAPWithRef(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".section-label",      { opacity: 0, x: -20, duration: 0.5 }, 0.0)
        .from(".sdt-title",          { opacity: 0, y: 30, duration: 0.7 }, 0.1)
        .from(".sdt-subtitle",       { opacity: 0, y: 20, duration: 0.6 }, 0.2)
        .from(".sdt-stats",          { opacity: 0, y: 20, duration: 0.6 }, 0.3)
        .from(".sdt-hero-actions",   { opacity: 0, y: 20, duration: 0.6 }, 0.45);
    },
    heroRef,
    []
  );

  // Services section
  useGSAPWithRef(
    () => {
      gsap.from(".sdt-services-hdr", {
        opacity: 0, y: 30, duration: 0.6, ease: "power3.out",
        scrollTrigger: { trigger: servicesSectionRef.current!, start: "top 80%", toggleActions: "play none none none" },
      });
      gsap.from(".sdt-service-card", {
        opacity: 0, y: 30, duration: 0.5, ease: "power2.out",
        stagger: { amount: 0.4 },
        scrollTrigger: { trigger: servicesSectionRef.current!, start: "top 72%", toggleActions: "play none none none" },
      });
    },
    servicesSectionRef,
    []
  );

  // Process section
  useGSAPWithRef(
    () => {
      gsap.from(".sdt-process-hdr", {
        opacity: 0, y: 30, duration: 0.6, ease: "power3.out",
        scrollTrigger: { trigger: processSectionRef.current!, start: "top 80%", toggleActions: "play none none none" },
      });
      gsap.from(".sdt-process-step", {
        opacity: 0, x: -40, duration: 0.6, ease: "power3.out",
        stagger: { amount: 0.6 },
        scrollTrigger: { trigger: processSectionRef.current!, start: "top 75%", toggleActions: "play none none none" },
      });
      gsap.from(".sdt-connector", {
        scaleY: 0, transformOrigin: "top", duration: 0.5, ease: "power2.out",
        stagger: { amount: 0.4 },
        scrollTrigger: { trigger: processSectionRef.current!, start: "top 70%", toggleActions: "play none none none" },
      });
    },
    processSectionRef,
    []
  );

  // Proof section (hook always called; exits early if ref is null)
  useGSAPWithRef(
    () => {
      gsap.from(".sdt-proof-header", {
        opacity: 0, y: 30, duration: 0.6, ease: "power3.out",
        scrollTrigger: { trigger: proofSectionRef.current!, start: "top 80%", toggleActions: "play none none none" },
      });
      gsap.from(".sdt-proof-card", {
        opacity: 0, y: 24, duration: 0.5, ease: "power2.out",
        stagger: { amount: 0.3 },
        scrollTrigger: { trigger: proofSectionRef.current!, start: "top 75%", toggleActions: "play none none none" },
      });
      gsap.from(".sdt-reads-panel", {
        opacity: 0, x: 24, duration: 0.55, ease: "power3.out",
        scrollTrigger: { trigger: proofSectionRef.current!, start: "top 75%", toggleActions: "play none none none" },
      });
    },
    proofSectionRef,
    []
  );

  // FAQ section
  useGSAPWithRef(
    () => {
      gsap.from(".sdt-faq-header", {
        opacity: 0, y: 30, duration: 0.6, ease: "power3.out",
        scrollTrigger: { trigger: faqSectionRef.current!, start: "top 80%", toggleActions: "play none none none" },
      });
      gsap.from(".sdt-faq-item", {
        opacity: 0, y: 20, duration: 0.5, ease: "power2.out",
        stagger: { amount: 0.3 },
        scrollTrigger: { trigger: faqSectionRef.current!, start: "top 75%", toggleActions: "play none none none" },
      });
    },
    faqSectionRef,
    []
  );

  // FAQ accordion — GSAP height animation.
  // Waits for the on-demand GSAP chunk: this effect also runs on mount (with
  // openFaq null it takes the collapse branch), so reading `gsap` synchronously
  // would throw before the chunk arrives.
  useEffect(() => {
    let cancelled = false;

    loadGsap()
      .then(() => {
        if (cancelled) return;
        faq.forEach(({ q }) => {
          const el = faqRefs.current.get(q);
          if (!el) return;
          if (openFaq === q) {
            gsap.to(el, { height: "auto", opacity: 1, duration: 0.28, ease: "power2.out" });
          } else {
            gsap.to(el, { height: 0, opacity: 0, duration: 0.22, ease: "power2.in" });
          }
        });
      })
      .catch(() => {
        /* Without GSAP the panels keep their CSS state; the FAQ still works. */
      });

    return () => { cancelled = true; };
  }, [openFaq, faq]);

  return (
    <>
      {!hideSchemas && <ServiceSchemas title={title} titleHighlight={titleHighlight} subtitle={subtitle} slug={slug} />}

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <section ref={heroRef} className="sdt-hero-section">
        <div className="sdt-orb sdt-orb--1" style={{ background: `${color}15` }} />
        <div className="sdt-orb sdt-orb--2" />
        <div className="sdt-orb sdt-orb--3" style={{ background: `${color}08` }} />

        <div className="container">
          <div className="sdt-hero-grid">
            {/* Left — text content */}
            <div className="sdt-hero-content">
              {/* The H1 names the service ("SEO Services"). It used to be the
                  slogan, so no service page's main heading contained the
                  keyword it should rank for. Same look: the keyword keeps the
                  small label style, the slogan keeps the large title style. */}
              <h1 className="section-label sdt-h1">{cta?.h1 ?? badge}</h1>

              <p className="sdt-title">
                {title}
                <br />
                <span className="sdt-title-hl" style={{ color }}>{titleHighlight}</span>
              </p>

              <p className="sdt-subtitle">{subtitle}</p>

              <div className="sdt-stats">
                {heroStats.map((s) => (
                  <StatCounter key={s.label} value={s.value} label={s.label} color={color} />
                ))}
              </div>

              <div className="sdt-hero-actions">
                <Link href={cta?.href ?? "/contact/"} className="btn btn-primary">
                  {cta ? `${cta.label} →` : "Get Free Strategy Call →"}
                </Link>
                {BOOKING_URL
                  ? <BookCallLink className="btn btn-ghost">Book a Strategy Call</BookCallLink>
                  : <Link href="/pricing/" className="btn btn-ghost">View Pricing</Link>}
              </div>
            </div>

            {/* Right — animated graphic */}
            <HeroGraphic color={color} />
          </div>
        </div>
      </section>

      {/* ── SERVICES GRID ─────────────────────────────────────────────────── */}
      <section
        ref={servicesSectionRef}
        className="section-padding sdt-services-section"
        style={{ background: "var(--color-bg)" }}
      >
        <div className="sdt-grid-bg" />
        <div className="container">
          <div className="sdt-services-hdr" style={{ marginBottom: "3rem" }}>
            <span className="section-label">What&apos;s Included</span>
            <h2>Everything You Need to <span style={{ color }}>Improve</span></h2>
          </div>

          <div className="sdt-services-grid">
            {services.map((svc, i) => (
              <div key={svc.title} className="sdt-service-card">
                <div className="sdt-card-stripe" style={{ background: color }} />
                <div className="sdt-card-glow" style={{ background: `${color}06` }} />
                <div className="sdt-service-num" style={{ color, background: `${color}15` }}>
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="sdt-service-title">{svc.title}</h3>
                <p className="sdt-service-desc">{svc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROCESS ───────────────────────────────────────────────────────── */}
      <section
        ref={processSectionRef}
        className="section-padding sdt-process-section"
        style={{ background: "var(--color-bg-dark)" }}
      >
        <div className="sdt-process-glow" style={{ background: `radial-gradient(ellipse at 50% 0%, ${color}10 0%, transparent 60%)` }} />

        <div className="container">
          <div className="sdt-process-hdr" style={{ marginBottom: "3rem" }}>
            <span className="section-label">Our Process</span>
            <h2>How We Deliver <span style={{ color }}>Results</span></h2>
          </div>

          <div className="sdt-process">
            {process.map((p, i) => (
              <div key={p.step} className="sdt-process-step">
                <div className="sdt-process-left">
                  <div
                    className="sdt-process-num"
                    style={{ color, borderColor: `${color}50`, background: `${color}10` }}
                  >
                    {p.step}
                  </div>
                  {i < process.length - 1 && (
                    <div
                      className="sdt-connector"
                      style={{ background: `linear-gradient(to bottom, ${color}50, transparent)` }}
                    />
                  )}
                </div>
                <div className="sdt-process-body">
                  <h3 className="sdt-process-title">{p.title}</h3>
                  <p className="sdt-process-desc">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── LONG-FORM CONTENT (SEO depth) ─────────────────────────────────── */}
      {longForm.length > 0 && (
        <section className="section-padding sdt-longform" style={{ background: "var(--color-bg)" }}>
          <div className="container sdt-lf-wrap">
            {longForm.map((blk) => (
              <article key={blk.heading} className="sdt-lf-block">
                <h2 className="sdt-lf-h">
                  <span className="sdt-lf-bar" style={{ background: color }} />
                  {blk.heading}
                </h2>
                {blk.body.map((para, i) => (
                  <p key={i} className="sdt-lf-p">{para}</p>
                ))}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ── PROOF ─────────────────────────────────────────────────────────── */}
      {hasProofContent && (
        <section
          ref={proofSectionRef}
          className="section-padding sdt-proof-section"
          style={{ background: "var(--color-bg)" }}
        >
          <div className="container">
            <div className="sdt-proof-header">
              <span className="section-label">Proof &amp; Next Reads</span>
              <h2>Execution You Can <span style={{ color }}>Inspect</span></h2>
              <p className="sdt-proof-intro">
                We pair live delivery examples with topic-specific reads so this service page supports both trust and topical authority.
              </p>
            </div>

            <div className="sdt-proof-grid">
              {proofItems.length > 0 && (
                <div className="sdt-proof-cards">
                  {proofItems.map((item) => (
                    <a
                      key={`${item.company}-${item.service}`}
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="sdt-proof-card"
                    >
                      <div className="sdt-proof-card__top">
                        <span className="sdt-proof-card__label" style={{ color, background: `${color}12` }}>{item.service}</span>
                        <span className="sdt-proof-card__company">{item.company}</span>
                      </div>
                      <p className="sdt-proof-card__summary">{item.summary}</p>
                      <p className="sdt-proof-card__outcome">{item.outcome}</p>
                      <span className="sdt-proof-card__cta" style={{ color }}>Open site →</span>
                    </a>
                  ))}
                </div>
              )}

              {reads.length > 0 && (
                <div className="sdt-reads-panel">
                  <div className="sdt-reads-panel__header">
                    <h3>Guides on this topic</h3>
                    <p>Practical articles from our blog if you want to understand the work before you talk to us.</p>
                  </div>
                  <div className="sdt-read-list">
                    {reads.map((read) => (
                      <Link key={read.href} href={read.href} className="sdt-read-item">
                        <span className="sdt-read-item__category" style={{ color }}>{read.category}</span>
                        <h4>{read.title}</h4>
                        <p>{read.summary}</p>
                        <span className="sdt-read-item__cta" style={{ color }}>Read article →</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── PRICING ─────────────────────────────────────────────────────── */}
      {pricing && cta && (
        <section className="sdt-pricing section-padding" aria-labelledby="sdt-pricing-title">
          <div className="container">
            <div className="sdt-pricing-card">
              <div className="sdt-pricing-main">
                <span className="section-label">Pricing</span>
                <h2 id="sdt-pricing-title" className="sdt-pricing-title">
                  {pricing.from ? <>From <span style={{ color }}>{pricing.from}</span></> : "Custom quote"}
                </h2>
                <p className="sdt-pricing-note">{pricing.note}</p>
              </div>
              {pricing.includes.length > 0 && (
                <ul className="sdt-pricing-list">
                  {pricing.includes.map((item) => (
                    <li key={item}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>
                      {item}
                    </li>
                  ))}
                </ul>
              )}
              <div className="sdt-pricing-actions">
                <Link href={cta.href} className="btn btn-primary">{`${cta.label} →`}</Link>
                {pricing.from && <Link href="/pricing/" className="btn btn-ghost">See all plans</Link>}
              </div>
            </div>
          </div>
        </section>
      )}

      {faq.length > 0 && (
      <>
      {/* ── FAQ ───────────────────────────────────────────────────────────── */}
      <section
        ref={faqSectionRef}
        className="section-padding"
        style={{ background: "var(--color-bg)" }}
      >
        <div className="container" style={{ maxWidth: 760 }}>
          <div className="sdt-faq-header">
            <span className="section-label">FAQ</span>
            <h2>Common Questions</h2>
          </div>

          {faq.map(({ q, a }, index) => (
            <div
              key={q}
              className={`sdt-faq-item${openFaq === q ? " sdt-faq-item--open" : ""}`}
            >
              <button
                className="sdt-faq-q"
                aria-expanded={openFaq === q}
                aria-controls={`service-faq-${index}`}
                onClick={() => setOpenFaq(openFaq === q ? null : q)}
              >
                <span>{q}</span>
                <span
                  className="sdt-faq-icon"
                  style={{ color: openFaq === q ? color : "var(--color-text-secondary)" }}
                >
                  +
                </span>
              </button>
              {/* Always-mounted answer div — GSAP animates height/opacity */}
              <div
                className="sdt-faq-a"
                id={`service-faq-${index}`}
                ref={(el) => {
                  if (el) faqRefs.current.set(q, el);
                  else faqRefs.current.delete(q);
                }}
                style={{ overflow: "hidden", height: 0, opacity: 0 }}
              >
                <p>{a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      </>
      )}

      {SERVICE_LINKS[serviceKey]?.length > 0 && (
        <section className="section-padding" aria-labelledby="related-service-title">
          <div className="container">
            <h2 id="related-service-title">Choose the right next step</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {SERVICE_LINKS[serviceKey].map((item) => (
                <li key={item.href}><Link href={item.href} className="card block p-6">{item.label} →</Link></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CalculatorPromo service={serviceKey} />

      <ServiceCities slug={slug} />

      <CtaBanner />

      <style>{`
        /* ── HERO ──────────────────────────────────────────────────────── */
        .sdt-hero-section {
          position: relative;
          padding: clamp(80px, 8vw, 6rem) 0 clamp(3rem, 6vw, 5rem);
          background: var(--color-bg-dark);
          overflow: hidden;
        }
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
          background: rgba(67,56,202,0.1);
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
        .sdt-h1 { margin: 0 0 0.25rem; line-height: 1.4; }
        .sdt-pricing { background: var(--color-bg-dark); }
        .sdt-pricing-card {
          display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 2rem 3rem; align-items: center;
          background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 20px; padding: clamp(1.5rem, 4vw, 2.75rem);
        }
        .sdt-pricing-title { font-size: clamp(1.8rem, 3.4vw, 2.6rem); margin: 0.5rem 0 0.75rem; }
        .sdt-pricing-note { margin: 0; color: var(--color-text-secondary); line-height: 1.7; max-width: 52ch; }
        .sdt-pricing-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.6rem; }
        .sdt-pricing-list li { display: flex; gap: 0.6rem; align-items: flex-start; font-size: 0.95rem; color: var(--color-text-primary); }
        .sdt-pricing-list svg { flex-shrink: 0; margin-top: 4px; }
        .sdt-pricing-actions { grid-column: 1 / -1; display: flex; gap: 1rem; flex-wrap: wrap; }
        @media (max-width: 860px) { .sdt-pricing-card { grid-template-columns: 1fr; } }
        .sdt-title {
          font-family: var(--font-display);
          color: var(--color-text-primary);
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
          background-image: radial-gradient(circle, rgba(15, 23, 42, 0.07) 1px, transparent 1px);
          background-size: 28px 28px;
          border-radius: 20px;
          mask-image: radial-gradient(ellipse at center, black 40%, transparent 78%);
        }
        .sdt-graphic__glow {
          position: absolute; inset: 0;
          border-radius: 20px;
        }
        /* Rings — CSS-animated rotation */
        .sdt-ring {
          position: absolute;
          border: 1.5px dashed;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
        }
        .sdt-ring--outer {
          width: 200px; height: 200px;
          animation: sdt-spin-cw 22s linear infinite;
        }
        .sdt-ring--mid {
          width: 140px; height: 140px;
          animation: sdt-spin-ccw 14s linear infinite;
        }
        @keyframes sdt-spin-cw  { to { transform: rotate(360deg); } }
        @keyframes sdt-spin-ccw { to { transform: rotate(-360deg); } }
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
          background: rgba(255,255,255,0.88);
          border: 1px solid rgba(15, 23, 42, 0.08);
          border-radius: 12px;
          padding: 10px 14px;
          display: flex; flex-direction: column; gap: 3px;
          backdrop-filter: blur(12px);
          box-shadow: 0 3px 10px rgba(15,23,42,0.05), 0 10px 28px rgba(15,23,42,0.09);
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
            linear-gradient(rgba(15, 23, 42, 0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(15, 23, 42, 0.025) 1px, transparent 1px);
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
          transition: border-color 0.3s, box-shadow 0.3s, transform 0.25s;
        }
        .sdt-service-card:hover {
          border-color: rgba(15, 23, 42, 0.12);
          box-shadow: 0 6px 16px rgba(15,23,42,0.06), 0 18px 44px rgba(15,23,42,0.11);
          transform: translateY(-4px);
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
          transition: box-shadow 0.3s, transform 0.2s;
          cursor: default;
        }
        .sdt-process-num:hover { transform: scale(1.1); }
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
          box-shadow: 0 6px 16px rgba(15,23,42,0.06), 0 18px 44px rgba(15,23,42,0.10);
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
          background: rgba(15, 23, 42, 0.02);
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
        .sdt-faq-item { border-bottom: 1px solid var(--color-border); }
        .sdt-faq-q {
          width: 100%; background: none; border: none; cursor: pointer;
          padding: 1.3rem 0;
          display: flex; align-items: center; justify-content: space-between; gap: 1rem;
          font-family: inherit; font-size: 0.97rem; font-weight: 600;
          color: var(--color-text-primary); text-align: left;
          transition: color 0.2s;
        }
        .sdt-faq-icon {
          font-size: 1.5rem; line-height: 1; flex-shrink: 0; font-weight: 300;
          transition: transform 0.22s ease;
        }
        .sdt-faq-item--open .sdt-faq-icon { transform: rotate(45deg); }
        .sdt-faq-a { overflow: hidden; }
        .sdt-faq-a p { padding: 0 0 1.3rem; font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.8; }

        /* ── LONG-FORM CONTENT ─────────────────────────────────────────── */
        .sdt-lf-wrap { max-width: 820px; }
        .sdt-lf-block { margin-bottom: 2.25rem; }
        .sdt-lf-block:last-child { margin-bottom: 0; }
        .sdt-lf-h {
          display: flex; align-items: center; gap: 0.7rem;
          font-size: clamp(1.2rem, 2.3vw, 1.55rem); font-weight: 800;
          line-height: 1.3; margin-bottom: 0.9rem; color: var(--color-text-primary);
        }
        .sdt-lf-bar { width: 4px; height: 1.1em; border-radius: 2px; flex-shrink: 0; }
        .sdt-lf-p { font-size: 0.97rem; color: var(--color-text-secondary); line-height: 1.85; margin-bottom: 0.9rem; }
        .sdt-lf-p:last-child { margin-bottom: 0; }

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
          .sdt-graphic { display: none; }
        }
      `}</style>
    </>
  );
}
