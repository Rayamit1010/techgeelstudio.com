"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useGSAPWithRef, gsap, loadGsap } from "@/hooks/useGSAP";
import { useExperiment } from "@/components/common/Experiment";
import { trackExperimentClick } from "@/lib/analytics";

const proofPoints = [
  {
    value: "From ₹25,000", label: "Published monthly plans", color: "#2563EB",
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12M6 8h12M9.5 13H6l7 8M6 8c6 0 6 5 0 5"/></svg>,
  },
  {
    value: "Selected work", label: "Websites you can inspect", color: "#4338CA",
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18z"/></svg>,
  },
  {
    value: "Monthly plans", label: "Cancel with 15 days written notice", color: "#7C3AED",
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0"/></svg>,
  },
  {
    value: "1 business day", label: "We reply to every enquiry", color: "#FFB800",
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>,
  },
];

const typewriterPhrases = [
  "See which channel brings leads.",
  "Stop paying for clicks that never convert.",
  "Rank for what your buyers search.",
  "Turn enquiries into customers.",
];

const METRIC_CARDS = [
  { label: "Search Audit",   value: "SEO",    sub: "Intent + technical gaps",   color: "#2563EB", icon: "📈", cls: "hv-card--tl" },
  { label: "Content Review", value: "Briefs", sub: "Human-edited AI support",   color: "#4338CA", icon: "🤖", cls: "hv-card--tr" },
  { label: "Ads Review",     value: "PPC",    sub: "Waste + tracking gaps",     color: "#7C3AED", icon: "💰", cls: "hv-card--ml" },
  { label: "Lead Quality",   value: "CRO",    sub: "Forms + follow-up",         color: "#2563EB", icon: "🎯", cls: "hv-card--mr" },
  { label: "Performance",    value: "CWV",    sub: "Core Web Vitals",           color: "#4338CA", icon: "⚡", cls: "hv-card--bl" },
];


export default function HeroSection() {
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const heroRef    = useRef<HTMLElement>(null);
  const sceneRef   = useRef<HTMLDivElement>(null);
  const orb1Ref    = useRef<HTMLDivElement>(null);
  const orb2Ref    = useRef<HTMLDivElement>(null);
  const orb3Ref    = useRef<HTMLDivElement>(null);
  const mouseRef   = useRef({ x: 0, y: 0 });

  const [auditUrl,  setAuditUrl]  = useState("");
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [typing,    setTyping]    = useState(true);

  // A/B test: primary hero CTA copy (results in GA4 via experiment_view / cta_click).
  const heroCta     = useExperiment("hero_primary_cta", ["control", "v1"]);
  // Category headline vs the buyer's actual question. Conversion is the
  // same hero CTA click, so both experiments read from one funnel.
  const heroTitle   = useExperiment("hero_headline", ["control", "v1"]);
  const heroCtaText = heroCta === "v1" ? "Claim My Free Audit" : "Get Free Audit";


  // Typewriter effect
  useEffect(() => {
    const phrase = typewriterPhrases[phraseIdx];
    if (typing) {
      if (displayed.length < phrase.length) {
        const t = setTimeout(() => setDisplayed(phrase.slice(0, displayed.length + 1)), 55);
        return () => clearTimeout(t);
      } else {
        const t = setTimeout(() => setTyping(false), 1800);
        return () => clearTimeout(t);
      }
    } else {
      if (displayed.length > 0) {
        const t = setTimeout(() => setDisplayed(displayed.slice(0, -1)), 30);
        return () => clearTimeout(t);
      } else {
        const t = setTimeout(() => { setPhraseIdx(i => (i + 1) % typewriterPhrases.length); setTyping(true); }, 0);
        return () => clearTimeout(t);
      }
    }
  }, [displayed, typing, phraseIdx]);

  // ── GSAP: entrance timeline + scroll parallax + float animations ──
  useGSAPWithRef(
    () => {
      const container = heroRef.current!;

      // Staggered entrance timeline
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl
        .from(".hero__badge",        { opacity: 0, y: 16, duration: 0.5 }, 0.15)
        .from(".hero__title",        { opacity: 0, y: 32, duration: 0.7, ease: "power4.out" }, 0.3)
        .from(".hero__typewriter",   { opacity: 0, duration: 0.4 }, 0.6)
        .from(".hero__subtitle",     { opacity: 0, y: 16, duration: 0.5 }, 0.75)
        .from(".hero__ctas",         { opacity: 0, y: 16, duration: 0.4 }, 0.9)
        .from(".hero__trust",        { opacity: 0, duration: 0.4 }, 1.0)
        .from(".hero__answers",      { opacity: 0, duration: 0.4 }, 1.05)
        .from(".hero__diff",         { opacity: 0, y: 12, duration: 0.4 }, 1.15)
        .from(".hero__stats",        { opacity: 0, y: 16, duration: 0.4 }, 1.2)
        .from(".hero__mobile-cards", { opacity: 0, y: 20, duration: 0.4 }, 1.3);

      // Metric cards entrance
      gsap.from(".hv-card", {
        opacity: 0, scale: 0.7, y: 16,
        duration: 0.5, ease: "back.out(1.7)",
        stagger: { amount: 0.6, from: "center" },
        delay: 0.7,
      });

      // Float animation — scoped to inner floater so entrance animations don't conflict
      container.querySelectorAll<HTMLElement>(".hv-card__floater").forEach((el, i) => {
        gsap.to(el, {
          y: i % 2 === 0 ? -7 : -5,
          duration: 3.5 + i * 0.4,
          repeat: -1, yoyo: true,
          ease: "sine.inOut",
          delay: i * 0.5 + 0.7,
        });
      });

      // ScrollTrigger: parallax orbs
      const orbConfigs = [
        { el: orb1Ref.current, y: -80 },
        { el: orb2Ref.current, y: -140 },
        { el: orb3Ref.current, y: -50 },
      ];
      orbConfigs.forEach(({ el, y }) => {
        if (!el) return;
        gsap.to(el, {
          y,
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });
      });

      // ScrollTrigger: content fade on scroll
      const grid = container.querySelector<HTMLElement>(".hero__grid");
      if (grid) {
        gsap.to(grid, {
          opacity: 0, y: -60,
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: "400px top",
            scrub: 1,
          },
        });
      }
    },
    heroRef,
    []
  );

  // ── Mouse parallax — GSAP quickTo ──
  // GSAP is loaded on demand (see hooks/useGSAP), so this plain effect must
  // wait for it. Reading `gsap` synchronously here threw
  // "Cannot read properties of undefined (reading 'quickTo')" on every load.
  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;

    let cancelled = false;
    let onMove: ((e: MouseEvent) => void) | null = null;

    loadGsap()
      .then(() => {
        if (cancelled) return;
        const qx = gsap.quickTo(el, "x", { duration: 0.4, ease: "power2.out" });
        const qy = gsap.quickTo(el, "y", { duration: 0.4, ease: "power2.out" });
        onMove = (e: MouseEvent) => {
          const nx = (e.clientX / window.innerWidth  - 0.5) * 2;
          const ny = (e.clientY / window.innerHeight - 0.5) * 2;
          mouseRef.current = { x: nx, y: ny };
          qx(nx * -6);
          qy(ny * -6);
        };
        window.addEventListener("mousemove", onMove);
      })
      .catch(() => {
        /* No parallax without GSAP — the hero is fully usable regardless. */
      });

    return () => {
      cancelled = true;
      if (onMove) window.removeEventListener("mousemove", onMove);
      if (gsap) gsap.killTweensOf(el);
    };
  }, []);

  // ── Particle canvas ──
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // Perf: skip the decorative particle animation on mobile and when the
    // visitor prefers reduced motion. It's a full-window requestAnimationFrame
    // loop with O(n²) connection work — real battery and main-thread cost on
    // phones for a purely cosmetic background (the dot-grid + orbs remain).
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (window.innerWidth < 768 || reduceMotion) return;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    type Particle = { x: number; y: number; vx: number; vy: number; r: number; opacity: number };
    const particles: Particle[] = Array.from({ length: 45 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.5 + 0.5,
      opacity: Math.random() * 0.5 + 0.2,
    }));
    const CONN_DIST_SQ = 130 * 130;
    const MAX_CONNECTIONS = 60;
    let rafId: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const mx = (mouseRef.current.x * 0.5 + 0.5) * canvas.width;
      const my = (mouseRef.current.y * 0.5 + 0.5) * canvas.height;
      for (const p of particles) {
        const dx = p.x - mx, dy = p.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) { p.vx += dx / dist * 0.08; p.vy += dy / dist * 0.08; }
        p.vx *= 0.995; p.vy *= 0.995;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(37,99,235,${p.opacity})`;
        ctx.fill();
      }
      let connCount = 0;
      outer: for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d2 = dx * dx + dy * dy;
          if (d2 < CONN_DIST_SQ) {
            const d = Math.sqrt(d2);
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(67,56,202,${(1 - d / 130) * 0.25})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
            if (++connCount >= MAX_CONNECTIONS) break outer;
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(rafId); window.removeEventListener("resize", resize); };
  }, []);

  return (
    <section ref={heroRef} className="hero" id="hero">
      {/* Subtle dot-grid background */}
      <div className="hero__bg-grid" aria-hidden="true" />

      {/* Particle Canvas */}
      <canvas ref={canvasRef} className="hero__canvas" aria-hidden="true" />

      {/* Parallax Gradient Orbs — GSAP-animated via ref */}
      <div ref={orb1Ref} className="orb orb-violet" style={{ width: 700, height: 700, top: "-15%", right: "-8%", opacity: 0.55 }} />
      <div ref={orb2Ref} className="orb orb-mint"   style={{ width: 500, height: 500, bottom: "5%", left: "-8%", opacity: 0.35 }} />
      <div ref={orb3Ref} className="orb"            style={{ width: 300, height: 300, top: "30%", left: "40%", background: "radial-gradient(circle, rgba(124,58,237,0.13), transparent)", borderRadius: "50%" }} />

      {/* ── Main Content Grid ── */}
      <div className="container hero__grid">

        {/* ── LEFT — Text Content ── */}
        <div className="hero__left">

          {/* Badge */}
          <div>
            <span className="hero__badge">
              <span className="hero__badge-dot" />
              Delhi-based · clients in India, the UK, Australia and the UAE
            </span>
          </div>

          {/* Title — keyword-rich, customer-centric. No <br> inside words — causes
               "Customersfrom" concatenation in static HTML export. */}
          <h1 className="hero__title">
            {heroTitle === "v1" ? (
              <>
                Know Which Marketing{" "}
                <span className="hero__title-accent">Actually Pays</span>
                <span className="hero__title-plain"> for Itself</span>
              </>
            ) : (
              <>
                More Customers{" "}
                <span className="hero__title-accent">from Google &amp; Ads</span>
                <span className="hero__title-plain"> for Your Business</span>
              </>
            )}
          </h1>

          {/* Typewriter */}
          <div className="hero__typewriter">
            <span className="hero__typewriter-text">{displayed}</span>
            <span className="hero__cursor" />
          </div>

          {/* Subtitle — direct, specific, benefit-led */}
          <p className="hero__subtitle">
            SEO, Google Ads and websites for businesses that want enquiries, not dashboards — with every lead tracked back to the channel that produced it.
          </p>

          {/* CTAs */}
          <div className="hero__ctas">
            {/* Primary CTA: direct link — always works, no JS dependency */}
            <form
              className="hero__audit"
              onSubmit={(e) => {
                e.preventDefault();
                trackExperimentClick("hero_primary_cta", heroCta);
                trackExperimentClick("hero_headline", heroTitle);
                const site = auditUrl.trim();
                window.location.href = site
                  ? `/free-website-audit/?url=${encodeURIComponent(site)}`
                  : "/free-website-audit/";
              }}
            >
              <input
                type="text"
                inputMode="url"
                className="hero__audit-input"
                placeholder="yourwebsite.com"
                aria-label="Your website address"
                value={auditUrl}
                onChange={(e) => setAuditUrl(e.target.value)}
              />
              <button type="submit" className="hero__btn-primary">
                <span className="hero__btn-shimmer" />
                {heroCtaText}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </form>
            <Link href="/contact" className="hero__btn-ghost">
              Book Free Call
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Link>
            <a
              href="https://wa.me/919354223369?text=Hi%2C%20I%27d%20like%20a%20free%20growth%20audit%20for%20my%20business."
              target="_blank"
              rel="noopener noreferrer"
              className="hero__btn-whatsapp"
              aria-label="Chat on WhatsApp"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.122 1.528 5.855L.057 23.857a.5.5 0 0 0 .614.614l6.004-1.471A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.82 9.82 0 0 1-5.032-1.387l-.36-.214-3.733.914.933-3.636-.234-.374A9.818 9.818 0 0 1 2.182 12C2.182 6.57 6.57 2.182 12 2.182S21.818 6.57 21.818 12 17.43 21.818 12 21.818z"/>
              </svg>
              WhatsApp
            </a>
          </div>

          {/* Trust micro-copy */}
          <div className="hero__trust">
            <span className="hero__trust-item">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M8 1l1.8 3.6L14 5.6l-3 2.9.7 4.1L8 10.5l-3.7 2.1.7-4.1-3-2.9 4.2-.6z" fill="#FFB800"/></svg>
              No lock-in contracts
            </span>
            <span className="hero__trust-dot" />
            <span className="hero__trust-item">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M13 4L6 11 3 8" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Free instant site audit
            </span>
            <span className="hero__trust-dot" />
            <span className="hero__trust-item">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="#4338CA" strokeWidth="1.5"/><path d="M8 5v3.5l2 1" stroke="#4338CA" strokeWidth="1.5" strokeLinecap="round"/></svg>
              90-day plan, reporting by plan
            </span>
          </div>

          {/* The three questions a buyer asks first, answered before they scroll.
               No star rating here: the business has no public reviews yet, and an
               unsourced ★★★★★ is exactly the kind of proof we removed elsewhere. */}
          <div className="hero__answers">
            <Link href="/services" className="hero__answer sheen">
              <span className="hero__answer-k">What we do</span>
              <span className="hero__answer-v">SEO, Google Ads, websites</span>
              <span className="hero__answer-n">and the tracking that ties them to leads</span>
            </Link>
            <Link href="/pricing" className="hero__answer sheen">
              <span className="hero__answer-k">What it costs</span>
              <span className="hero__answer-v">From ₹25,000/month</span>
              <span className="hero__answer-n">published plans, no lock-in</span>
            </Link>
            <Link href="/portfolio" className="hero__answer sheen">
              <span className="hero__answer-k">What proof</span>
              <span className="hero__answer-v">Selected websites you can inspect</span>
              <span className="hero__answer-n">open them and judge for yourself</span>
            </Link>
          </div>

          {/* What makes us different from the bigger agencies a buyer is also
               looking at. Every line here is verifiable on this site. */}
          <div className="hero__diff">
            <span className="hero__diff-lead">Why us, not a bigger agency</span>
            <span className="hero__diff-item">You work with the people doing the work</span>
            <span className="hero__diff-item">Every lead traced to its channel</span>
            <span className="hero__diff-item">Free tools with no signup required</span>
          </div>

          {/* Stats bar */}
          <div className="hero__stats">
            {proofPoints.map((s) => (
              <div key={s.label} className="hero-stat" style={{ "--stat-color": s.color } as React.CSSProperties}>
                <div className="hero-stat__icon-wrap">{s.icon}</div>
                <div className="hero-stat__body">
                  <span className="hero-stat__value">{s.value}</span>
                  <span className="hero-stat__label">{s.label}</span>
                </div>
              </div>
            ))}
          </div>

          {/* ── Mobile metric cards (only ≤768px) ── */}
          <div className="hero__mobile-cards">
            <div className="hero__mobile-cards-label">What we audit</div>
            <div className="hero__mobile-cards-grid">
              {METRIC_CARDS.map((c) => (
                <div key={c.label} className="hero__mc" style={{ "--mc-color": c.color } as React.CSSProperties}>
                  <span className="hero__mc-icon">{c.icon}</span>
                  <span className="hero__mc-value">{c.value}</span>
                  <span className="hero__mc-label">{c.label}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* ── RIGHT — AI Orbital Visualization ── */}
        <div className="hero__right" aria-hidden="true">
          <div ref={sceneRef} className="hv-scene">

            {/* Central AI Orb */}
            <div className="hv-orb-wrap">
              <div className="hv-glow--outer" />
              <div className="hv-ring hv-ring--1"><div className="hv-ring-dot hv-ring-dot--1" /></div>
              <div className="hv-ring hv-ring--2"><div className="hv-ring-dot hv-ring-dot--2" /></div>
              <div className="hv-ring hv-ring--3"><div className="hv-ring-dot hv-ring-dot--3" /></div>

              {/* Central AI-orb visual (globe removed — was a heavy three.js WebGL asset) */}
              <div className="earth">
                <div className="earth-atmo"/>
              </div>
            </div>

            {/* Floating Metric Cards — GSAP float on inner wrapper */}
            {METRIC_CARDS.map((c) => (
              <div key={c.label} className={`hv-card ${c.cls}`}>
                <div className="hv-card__floater">
                  <div className="hv-card__icon">{c.icon}</div>
                  <div className="hv-card__value" style={{ color: c.color }}>{c.value}</div>
                  <div className="hv-card__label">{c.label}</div>
                  <div className="hv-card__sub">{c.sub}</div>
                  <div className="hv-card__glow" style={{ background: `radial-gradient(circle at 30% 30%, ${c.color}20, transparent 60%)` }} />
                </div>
              </div>
            ))}

            {/* SVG connection lines */}
            <svg className="hv-lines" viewBox="0 0 500 500" fill="none">
              <defs>
                <linearGradient id="lg1" x1="0%"   y1="0%"   x2="100%" y2="100%"><stop offset="0%" stopColor="#2563EB" stopOpacity="0.6"/><stop offset="100%" stopColor="#2563EB" stopOpacity="0"/></linearGradient>
                <linearGradient id="lg2" x1="100%" y1="0%"   x2="0%"   y2="100%"><stop offset="0%" stopColor="#4338CA" stopOpacity="0.5"/><stop offset="100%" stopColor="#4338CA" stopOpacity="0"/></linearGradient>
                <linearGradient id="lg3" x1="0%"   y1="50%"  x2="100%" y2="50%"> <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.5"/><stop offset="100%" stopColor="#7C3AED" stopOpacity="0"/></linearGradient>
              </defs>
              <line x1="250" y1="250" x2="90"  y2="95"  stroke="url(#lg1)" strokeWidth="1" strokeDasharray="4 6" className="hv-line"/>
              <line x1="250" y1="250" x2="410" y2="95"  stroke="url(#lg2)" strokeWidth="1" strokeDasharray="4 6" className="hv-line hv-line--2"/>
              <line x1="250" y1="250" x2="60"  y2="265" stroke="url(#lg3)" strokeWidth="1" strokeDasharray="4 6" className="hv-line hv-line--3"/>
              <line x1="250" y1="250" x2="430" y2="260" stroke="url(#lg1)" strokeWidth="1" strokeDasharray="4 6" className="hv-line hv-line--4"/>
              <line x1="250" y1="250" x2="100" y2="400" stroke="url(#lg2)" strokeWidth="1" strokeDasharray="4 6" className="hv-line hv-line--5"/>
            </svg>
          </div>
        </div>
      </div>

      {/* Scroll hint */}
      <div className="hero__scroll-hint" aria-hidden="true">
        <span>Scroll</span>
        <div className="hero__scroll-line" />
      </div>

      {/* ══════════════════════════ STYLES ══════════════════════════ */}
      <style>{`
        /* ── Base ── */
        .hero {
          position: relative;
          min-height: 100svh;
          display: flex;
          align-items: center;
          background: var(--gradient-hero);
          overflow: hidden;
          padding-top: 90px;
          padding-bottom: 48px;
        }

        /* Dot-grid overlay */
        .hero__bg-grid {
          position: absolute; inset: 0; pointer-events: none; z-index: 0;
          background-image:
            radial-gradient(circle, rgba(37,99,235,0.12) 1px, transparent 1px);
          background-size: 44px 44px;
          mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 75%);
          -webkit-mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 75%);
        }

        .hero__canvas { position: absolute; inset: 0; pointer-events: none; opacity: 0.4; z-index: 0; }
        /* Perf: the particle canvas is desktop-only (see the guarded effect). */
        @media (max-width: 767px) { .hero__canvas { display: none; } }
        @media (prefers-reduced-motion: reduce) { .hero__canvas { display: none; } }
        .orb { position: absolute; border-radius: 50%; filter: blur(80px); pointer-events: none; z-index: 0; }
        .orb-violet { background: radial-gradient(circle, rgba(67,56,202,0.5), transparent 70%); }
        .orb-mint   { background: radial-gradient(circle, rgba(37,99,235,0.35), transparent 70%); }

        /* ── Layout Grid ── */
        .hero__grid {
          position: relative; z-index: 2;
          display: grid;
          grid-template-columns: minmax(0,1.05fr) minmax(0,0.95fr);
          gap: 3rem;
          align-items: center;
          width: 100%; max-width: 1300px;
        }
        .hero__left { display: flex; flex-direction: column; gap: 0; min-width: 0; }

        /* ── Badge ── */
        .hero__badge {
          display: inline-flex; align-items: center; gap: 8px;
          margin-bottom: 1.5rem;
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase;
          color: #2563EB;
          background: rgba(37,99,235,0.08);
          border: 1px solid rgba(37,99,235,0.25);
          border-radius: 100px; padding: 6px 14px;
          position: relative; overflow: hidden;
        }
        .hero__badge::after {
          content: ""; position: absolute; inset: 0;
          background: linear-gradient(90deg, transparent 0%, rgba(37,99,235,0.15) 50%, transparent 100%);
          animation: badge-shimmer 3s ease-in-out infinite;
          transform: translateX(-100%);
        }
        @keyframes badge-shimmer { 0%{transform:translateX(-100%)} 60%,100%{transform:translateX(100%)} }
        .hero__badge-dot {
          width: 6px; height: 6px; border-radius: 50%; background: #2563EB; flex-shrink: 0;
          animation: badge-pulse 2s ease-in-out infinite;
          box-shadow: 0 0 6px #2563EB;
        }
        @keyframes badge-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(1.5)} }

        /* ── Title ── */
        .hero__title {
          font-size: clamp(2.5rem, 4.2vw, 4.6rem);
          font-weight: 700;
          line-height: 1.05;
          letter-spacing: -0.04em;
          margin-bottom: 0.85rem;
          font-family: var(--font-display);
        }
        .hero__title-accent {
          background: linear-gradient(135deg, #2563EB 0%, #4338CA 50%, #7C3AED 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: title-gradient-shift 5s ease-in-out infinite alternate;
        }
        @keyframes title-gradient-shift {
          0%   { background-position: 0%   50%; }
          100% { background-position: 100% 50%; }
        }
        .hero__title-plain { color: var(--color-text-primary); }
        .hero__title-break { display: none; }

        /* ── Typewriter ── */
        .hero__typewriter {
          font-size: clamp(1rem, 1.7vw, 1.22rem);
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: 0.9rem;
          min-height: 1.6em;
          font-family: var(--font-display);
          letter-spacing: -0.01em;
        }
        .hero__typewriter-text { color: #2563EB; }
        .hero__cursor {
          display: inline-block; width: 2px; height: 1.1em;
          background: #2563EB; margin-left: 2px; vertical-align: middle;
          animation: blink 1s step-end infinite;
          box-shadow: 0 0 8px #2563EB;
        }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }

        /* ── Subtitle ── */
        .hero__subtitle {
          font-size: clamp(0.9rem, 1.4vw, 1.05rem);
          color: var(--color-text-secondary);
          line-height: 1.7; max-width: 560px;
          margin-bottom: 1.4rem; font-weight: 400;
        }

        /* ── CTA Buttons ── */
        .hero__ctas { display: flex; gap: 0.875rem; flex-wrap: wrap; margin-bottom: 1rem; align-items: center; }

        .hero__audit { display: flex; align-items: stretch; gap: 0.5rem; flex-wrap: wrap; flex: 0 1 auto; }
        .hero__audit-input {
          width: 190px; min-width: 0; flex: 0 1 190px;
          padding: 0.85rem 1rem;
          font-size: 0.95rem; font-family: inherit;
          color: var(--color-text-primary);
          background: #fff;
          border: 1px solid rgba(15,23,42,0.18);
          border-radius: 12px;
          transition: border-color .2s, box-shadow .2s;
        }
        .hero__audit-input::placeholder { color: rgba(15,23,42,0.4); }
        .hero__audit-input:focus {
          outline: none; border-color: #2563EB;
          box-shadow: 0 0 0 3px rgba(37,99,235,0.16);
        }
        @media (max-width: 600px) { .hero__audit { width: 100%; } .hero__audit-input { min-width: 0; width: 100%; flex: 1 1 100%; } }

        .hero__btn-primary {
          position: relative; overflow: hidden;
          display: inline-flex; align-items: center; gap: 10px;
          padding: 0.85rem 1.75rem;
          background: linear-gradient(135deg, #2563EB, #00d480);
          color: #000; font-weight: 800; font-size: 0.95rem;
          border: none; border-radius: 12px; cursor: pointer;
          box-shadow: 0 0 0 0 rgba(37,99,235,0.4), 0 4px 24px rgba(37,99,235,0.3);
          animation: cta-pulse 2.5s ease-out infinite;
          transition: transform 0.2s, box-shadow 0.2s;
          font-family: var(--font-display);
          letter-spacing: -0.01em;
        }
        .hero__btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(37,99,235,0.45); }
        .hero__btn-shimmer {
          position: absolute; inset: 0;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent);
          transform: translateX(-100%);
          animation: btn-shimmer 2.5s ease-in-out infinite;
        }
        @keyframes btn-shimmer { 0%{transform:translateX(-100%)} 50%,100%{transform:translateX(100%)} }
        @keyframes cta-pulse {
          0%,100% { box-shadow: 0 4px 24px rgba(67,56,202,0.35); }
          50%      { box-shadow: 0 4px 36px rgba(37,99,235,0.45), 0 0 0 6px rgba(37,99,235,0.08); }
        }

        .hero__btn-ghost {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 0.85rem 1.5rem;
          background: rgba(15, 23, 42, 0.05);
          border: 1px solid rgba(15, 23, 42, 0.15);
          color: var(--color-text-primary);
          font-weight: 600; font-size: 0.9rem;
          border-radius: 12px; text-decoration: none;
          transition: all 0.2s; backdrop-filter: blur(8px);
          font-family: var(--font-display);
        }
        .hero__btn-ghost:hover { border-color: rgba(15, 23, 42, 0.35); background: rgba(15, 23, 42, 0.09); transform: translateY(-1px); }

        .hero__btn-whatsapp {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 0.85rem 1.25rem;
          background: rgba(37,211,102,0.12);
          border: 1px solid rgba(37,211,102,0.35);
          color: #25D366;
          font-weight: 700; font-size: 0.9rem;
          border-radius: 12px; text-decoration: none;
          transition: all 0.2s; backdrop-filter: blur(8px);
          font-family: var(--font-display);
          letter-spacing: -0.01em; white-space: nowrap;
        }
        .hero__btn-whatsapp:hover { background: rgba(37,211,102,0.2); border-color: rgba(37,211,102,0.6); transform: translateY(-1px); color: #25D366; }

        /* ── Trust micro-copy ── */
        .hero__trust {
          display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;
          margin-bottom: 1rem;
        }
        .hero__trust-item { display: flex; align-items: center; gap: 4px; font-size: 0.73rem; color: var(--color-text-secondary); font-weight: 500; }
        .hero__trust-dot { width: 3px; height: 3px; border-radius: 50%; background: rgba(15, 23, 42, 0.2); flex-shrink: 0; }

        /* ── Social proof ── */
        .hero__answers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 1rem; max-width: 640px; }
        .hero__answer { display: flex; flex-direction: column; gap: 1px; padding: 12px 14px; border: 1px solid var(--color-border); border-radius: 12px; background: var(--color-bg-card); text-decoration: none; transition: border-color .2s, transform .2s; }
        .hero__answer:hover, .hero__answer:focus-visible { border-color: #2563EB; transform: translateY(-2px); }
        .hero__answer-k { font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-text-muted, var(--color-text-secondary)); font-weight: 700; }
        .hero__answer-v { font-size: 0.95rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.3; }
        .hero__answer-n { font-size: 0.75rem; color: var(--color-text-secondary); line-height: 1.45; }
        @media (max-width: 640px) { .hero__answers { grid-template-columns: 1fr; } }
        @media (prefers-reduced-motion: reduce) { .hero__answer { transition: none; } .hero__answer:hover { transform: none; } }
        .hero__proof { display: flex; align-items: center; gap: 12px; margin-bottom: 1.75rem; flex-wrap: wrap; }
        .hero__proof-avatars { display: flex; }
        .hero__avatar { width: 32px; height: 32px; border-radius: 50%; border: 2px solid var(--color-bg-dark); display: flex; align-items: center; justify-content: center; font-size: 0.65rem; font-weight: 700; color: #000; margin-left: -8px; }
        .hero__proof-avatars .hero__avatar:first-child { margin-left: 0; }
        .hero__proof-stars { color: #FFB800; font-size: 0.75rem; margin-bottom: 2px; }
        .hero__proof-text { font-size: 0.78rem; color: var(--color-text-secondary); }

        /* ── Differentiator strip ── */
        .hero__diff {
          display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;
          margin-bottom: 1rem;
        }
        .hero__diff-lead {
          font-size: 0.62rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
          color: #7C3AED;
        }
        .hero__diff-item {
          font-size: 0.72rem; font-weight: 600; color: var(--color-text-secondary);
          background: rgba(37,99,235,0.06);
          border: 1px solid rgba(37,99,235,0.16);
          border-radius: 100px; padding: 4px 11px;
          transition: border-color .2s, transform .2s;
        }
        .hero__diff-item:hover { border-color: rgba(37,99,235,0.4); transform: translateY(-1px); }
        @media (prefers-reduced-motion: reduce) { .hero__diff-item { transition: none; } .hero__diff-item:hover { transform: none; } }
        @media (max-width: 600px) { .hero__diff-lead { display: none; } .hero__diff-item { font-size: 0.68rem; } }

        /* ── Stats bar ── */
        .hero__stats {
          display: grid; grid-template-columns: repeat(4, 1fr);
          padding: 0;
          background: rgba(15, 23, 42, 0.03);
          border: 1px solid rgba(15, 23, 42, 0.09);
          border-radius: 18px;
          backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
          position: relative; overflow: hidden;
        }
        .hero__stats::before {
          content:""; position:absolute; inset:0; border-radius:18px;
          background: linear-gradient(135deg, rgba(37,99,235,0.06) 0%, rgba(67,56,202,0.04) 50%, rgba(124,58,237,0.03) 100%);
          pointer-events: none;
        }
        .hero-stat {
          display: flex; align-items: center; gap: 0.7rem;
          padding: 1rem 1rem;
          border-right: 1px solid rgba(15, 23, 42, 0.07);
          position: relative; cursor: default;
          transition: background 0.2s ease;
        }
        .hero-stat:last-child { border-right: none; }
        .hero-stat:hover { background: rgba(15,23,42,0.03); }
        .hero-stat:hover .hero-stat__icon-wrap {
          transform: scale(1.1);
          box-shadow: 0 0 14px color-mix(in srgb, var(--stat-color) 40%, transparent);
        }
        .hero-stat__icon-wrap {
          width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          background: color-mix(in srgb, var(--stat-color) 14%, transparent);
          color: var(--stat-color);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .hero-stat__body { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
        .hero-stat__value {
          font-size: 0.95rem; font-weight: 800;
          color: var(--stat-color);
          font-family: var(--font-display); letter-spacing: -0.02em;
          line-height: 1.15; white-space: nowrap;
        }
        .hero-stat__label {
          font-size: 0.62rem; color: rgba(15, 23, 42, 0.38);
          font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }

        /* ── Mobile metric cards (only on mobile) ── */
        .hero__mobile-cards { display: none; margin-top: 1.75rem; }
        .hero__mobile-cards-label { font-size: 0.62rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--color-text-muted, rgba(15, 23, 42, 0.35)); margin-bottom: 0.75rem; }
        .hero__mobile-cards-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.6rem; }
        .hero__mc {
          display: flex; flex-direction: column; align-items: center; gap: 4px;
          padding: 0.85rem 0.5rem;
          background: rgba(15,23,42,0.03);
          border: 1px solid rgba(var(--mc-color, 255,255,255), 0.12);
          border-radius: 12px;
          border-color: color-mix(in srgb, var(--mc-color) 20%, transparent);
          backdrop-filter: blur(12px); text-align: center;
        }
        .hero__mc-icon  { font-size: 1.2rem; line-height: 1; }
        .hero__mc-value { font-size: 1rem; font-weight: 800; color: var(--mc-color); font-family: var(--font-display); letter-spacing: -0.02em; line-height: 1.1; }
        .hero__mc-label { font-size: 0.58rem; color: var(--color-text-secondary); font-weight: 600; }

        /* ── RIGHT scene ── */
        .hero__right { position: relative; height: 580px; }
        .hv-scene { position: relative; width: 100%; height: 100%; }

        /* Central orb */
        .hv-orb-wrap { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); width: 210px; height: 210px; }
        .hv-glow--outer { position: absolute; inset: -90px; border-radius: 50%; background: radial-gradient(circle, rgba(30,100,200,0.28) 0%, rgba(37,99,235,0.06) 50%, transparent 70%); animation: orb-breathe 5s ease-in-out infinite; pointer-events: none; }
        @keyframes orb-breathe { 0%,100%{transform:scale(1);opacity:0.7} 50%{transform:scale(1.12);opacity:1} }

        /* Orbital rings */
        .hv-ring { position: absolute; inset: -40px; border-radius: 50%; border: 1.5px dashed rgba(37,99,235,0.22); animation: ring-spin 12s linear infinite; }
        .hv-ring--2 { inset: -72px; border-color: rgba(67,56,202,0.18); animation-duration: 18s; animation-direction: reverse; }
        .hv-ring--3 { inset: -106px; border-color: rgba(124,58,237,0.13); animation-duration: 24s; }
        @keyframes ring-spin { to { transform: rotate(360deg); } }
        .hv-ring-dot { position: absolute; border-radius: 50%; top: -4px; left: 50%; margin-left: -4px; width: 8px; height: 8px; }
        .hv-ring-dot--1 { background: #2563EB; box-shadow: 0 0 10px #2563EB, 0 0 20px rgba(37,99,235,0.5); }
        .hv-ring-dot--2 { width: 6px; height: 6px; top: -3px; margin-left: -3px; background: #4338CA; box-shadow: 0 0 10px #4338CA, 0 0 20px rgba(67,56,202,0.5); }
        .hv-ring-dot--3 { width: 5px; height: 5px; top: -2.5px; margin-left: -2.5px; background: #7C3AED; box-shadow: 0 0 8px #7C3AED, 0 0 16px rgba(124,58,237,0.4); }

        /* Earth — Three.js WebGL canvas */
        .earth { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; box-shadow: 0 0 50px rgba(20,80,200,0.60), 0 0 100px rgba(30,90,200,0.22), 0 0 180px rgba(15,60,180,0.10); border: 1px solid rgba(90,160,255,0.32); }
        .earth canvas { display: block; }

        /* Atmosphere — glowing blue rim outside the sphere */
        .earth-atmo {
          position: absolute; inset: -10px; border-radius: 50%; pointer-events: none;
          background: radial-gradient(ellipse at 50% 50%,
            transparent 52%,
            rgba(60,140,255,0.06) 68%,
            rgba(50,120,255,0.14) 80%,
            rgba(40,100,240,0.22) 88%,
            rgba(30,80,220,0.12) 94%,
            transparent 100%
          );
          box-shadow:
            0 0 10px 4px rgba(100,190,255,0.70),
            0 0 28px 10px rgba(50,130,255,0.42),
            0 0 55px 22px rgba(25,90,220,0.20),
            0 0 90px 36px rgba(15,60,200,0.08),
            inset 0 0 28px rgba(70,150,255,0.12);
        }

        /* Metric cards */
        .hv-card {
          position: absolute; z-index: 10;
          background: rgba(10,10,28,0.85);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 14px; padding: 14px 16px;
          backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
          box-shadow: 0 16px 48px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255, 255, 255, 0.06);
          min-width: 128px; overflow: hidden;
          transition: transform 0.25s, box-shadow 0.25s;
        }
        .hv-card:hover { transform: translateY(-4px) scale(1.03); box-shadow: 0 20px 60px rgba(0,0,0,0.6); }
        .hv-card--tl  { top:  5%; left:  2%; }
        .hv-card--tr  { top:  5%; right: 1%; }
        .hv-card--ml  { top: 42%; left:  0; }
        .hv-card--mr  { top: 40%; right: 1%; }
        .hv-card--bl  { bottom: 7%; left: 7%; }
        .hv-card__floater { position: relative; }
        .hv-card__icon  { font-size: 1.3rem; margin-bottom: 6px; }
        .hv-card__value { font-size: 1.4rem; font-weight: 800; font-family: var(--font-display); letter-spacing: -0.03em; line-height: 1; }
        .hv-card__label { font-size: 0.65rem; font-weight: 600; color: #F0F0FF; margin-top: 4px; }
        .hv-card__sub   { font-size: 0.58rem; color: rgba(255, 255, 255, 0.6); margin-top: 2px; }
        .hv-card__glow  { position: absolute; inset: 0; pointer-events: none; }

        /* Connection lines */
        .hv-lines { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 5; }
        .hv-line { animation: line-flow 3s linear infinite; }
        .hv-line--2 { animation-delay: -1s; }
        .hv-line--3 { animation-delay: -0.5s; }
        .hv-line--4 { animation-delay: -2s; }
        .hv-line--5 { animation-delay: -1.5s; }
        @keyframes line-flow { from{stroke-dashoffset:0} to{stroke-dashoffset:-100} }

        /* Scroll hint */
        .hero__scroll-hint { position: absolute; bottom: 28px; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 6px; color: var(--color-text-secondary); font-size: 0.62rem; letter-spacing: 0.12em; text-transform: uppercase; font-weight: 500; z-index: 3; }
        .hero__scroll-line { width: 1.5px; height: 36px; background: linear-gradient(to bottom, #2563EB, transparent); animation: scroll-bounce 2s ease-in-out infinite; }
        @keyframes scroll-bounce { 0%,100%{transform:scaleY(1);opacity:1} 50%{transform:scaleY(0.4);opacity:0.2} }

        /* ══ RESPONSIVE ══ */

        @media (max-width: 1100px) {
          .hero__grid { grid-template-columns: minmax(0,1.1fr) minmax(0,0.9fr); gap: 2rem; }
          .hero__right { height: 500px; }
          .hv-card { min-width: 110px; padding: 10px 12px; }
          .hv-card__value { font-size: 1.2rem; }
        }

        @media (max-width: 960px) {
          .hero__grid { grid-template-columns: 1fr; gap: 0; }
          .hero__right { display: none; }
          .hero__mobile-cards { display: block; }
          .hero__subtitle { max-width: 100%; }
          .hero__title { font-size: clamp(2.2rem, 7vw, 3.4rem); }
        }

        @media (max-width: 600px) {
          .hero { padding-top: 76px; padding-bottom: 2.5rem; }
          .hero__title { font-size: clamp(2rem, 9vw, 3rem); letter-spacing: -0.035em; }
          .hero__title-break { display: inline; }
          .hero__ctas { flex-direction: column; align-items: stretch; }
          .hero__btn-primary,
          .hero__btn-ghost,
          .hero__btn-whatsapp { justify-content: center; width: 100%; }
          .hero__stats { grid-template-columns: repeat(2,1fr); }
          .hero-stat:nth-child(2) { border-right: none; }
          .hero-stat:nth-child(3) { border-top: 1px solid rgba(15, 23, 42, 0.07); }
          .hero-stat:nth-child(4) { border-top: 1px solid rgba(15, 23, 42, 0.07); border-right: none; }
          .hero-stat { padding: 0.75rem 0.85rem; gap: 0.6rem; }
          .hero-stat__icon-wrap { width: 32px; height: 32px; border-radius: 8px; }
          .hero-stat__value { font-size: 0.88rem; }
          .hero-stat__label { font-size: 0.6rem; }
          .hero__proof { flex-wrap: wrap; }
          .hero__badge { font-size: 0.65rem; white-space: normal; }
          .hero__mobile-cards-grid { grid-template-columns: repeat(3,1fr); }
          .hero__trust { gap: 0.4rem; }
        }

        @media (max-width: 400px) {
          .hero__title { font-size: clamp(1.8rem, 8.5vw, 2.4rem); }
          .hero__subtitle { font-size: 0.87rem; }
          .hero__typewriter { font-size: 0.92rem; }
          .hero__mobile-cards-grid { grid-template-columns: repeat(3,1fr); gap: 0.4rem; }
          .hero__mc { padding: 0.7rem 0.35rem; }
          .hero__mc-value { font-size: 0.9rem; }
          .hero__btn-primary,
          .hero__btn-ghost { font-size: 0.87rem; padding: 0.75rem 1.25rem; }
        }
      `}</style>
    </section>
  );
}
