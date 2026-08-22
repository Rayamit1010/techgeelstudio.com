"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";

// Floating metric cards that appear on the right side
const floatingCards = [
  {
    id: 1, icon: "📈", label: "Organic Traffic", value: "+340%",
    sub: "vs last quarter", color: "#0AFF9D", x: "8%", y: "5%", delay: 0.8,
  },
  {
    id: 2, icon: "🤖", label: "AI Content Score", value: "96/100",
    sub: "Human-undetectable", color: "#7B2FFF", x: "55%", y: "18%", delay: 1.0,
  },
  {
    id: 3, icon: "💰", label: "ROAS", value: "8.4×",
    sub: "Google & Meta Ads", color: "#FF3CAC", x: "2%", y: "55%", delay: 1.15,
  },
  {
    id: 4, icon: "🎯", label: "New Leads Today", value: "12",
    sub: "Via chatbot + forms", color: "#0AFF9D", x: "60%", y: "68%", delay: 1.3,
  },
  {
    id: 5, icon: "⚡", label: "Page Speed", value: "98",
    sub: "Core Web Vitals", color: "#7B2FFF", x: "30%", y: "82%", delay: 1.45,
  },
];

const typewriterPhrases = ["Rank #1 on Google.", "Convert Visitors.", "Dominate Your Niche.", "Engineer Growth."];

export default function HeroSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [displayed, setDisplayed] = useState("");
  const [typing, setTyping] = useState(true);

  const { scrollY } = useScroll();
  const parallaxY1 = useTransform(scrollY, [0, 600], [0, -80]);
  const parallaxY2 = useTransform(scrollY, [0, 600], [0, -140]);
  const parallaxY3 = useTransform(scrollY, [0, 600], [0, -50]);
  const contentOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const contentY = useTransform(scrollY, [0, 400], [0, -60]);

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
        setPhraseIdx((i) => (i + 1) % typewriterPhrases.length);
        setTyping(true);
      }
    }
  }, [displayed, typing, phraseIdx]);

  // Mouse parallax tracker
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      mouseRef.current = { x: nx, y: ny };
      setMousePos({ x: nx * 12, y: ny * 12 });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // Particle canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Respect prefers-reduced-motion and skip on low-end devices
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isLowEnd = typeof navigator !== "undefined" && (navigator as Navigator & { hardwareConcurrency?: number }).hardwareConcurrency !== undefined && ((navigator as Navigator & { hardwareConcurrency: number }).hardwareConcurrency < 4);
    if (prefersReduced || isLowEnd) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    type Particle = { x: number; y: number; vx: number; vy: number; r: number; opacity: number };
    const isMobile = window.innerWidth <= 768;
    const particleCount = isMobile ? 20 : 40;
    const particles: Particle[] = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.5 + 0.5,
      opacity: Math.random() * 0.5 + 0.2,
    }));

    let rafId: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const mx = (mouseRef.current.x * 0.5 + 0.5) * canvas.width;
      const my = (mouseRef.current.y * 0.5 + 0.5) * canvas.height;

      for (const p of particles) {
        // Subtle mouse repulsion (desktop only)
        if (!isMobile) {
          const dx = p.x - mx, dy = p.y - my;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            p.vx += dx / dist * 0.08;
            p.vy += dy / dist * 0.08;
          }
        }
        p.vx *= 0.995; p.vy *= 0.995;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(10,255,157,${p.opacity})`;
        ctx.fill();
      }

      // Connection lines — desktop only (O(n²), too heavy for mobile)
      if (!isMobile) {
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < 130) {
              const alpha = (1 - d / 130) * 0.25;
              ctx.beginPath();
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.strokeStyle = `rgba(123,47,255,${alpha})`;
              ctx.lineWidth = 0.6;
              ctx.stroke();
            }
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
      {/* Particle Canvas */}
      <canvas ref={canvasRef} className="hero__canvas" aria-hidden="true" />

      {/* Parallax Gradient Orbs */}
      <motion.div className="orb orb-violet" style={{ y: parallaxY1, width: 700, height: 700, top: "-15%", right: "-8%", opacity: 0.6 }} />
      <motion.div className="orb orb-mint" style={{ y: parallaxY2, width: 500, height: 500, bottom: "5%", left: "-8%", opacity: 0.4 }} />
      <motion.div className="orb" style={{ y: parallaxY3, width: 300, height: 300, top: "30%", left: "40%", background: "radial-gradient(circle, rgba(255,60,172,0.15), transparent)", borderRadius: "50%" }} />

      {/* Main Content Grid */}
      <motion.div className="container hero__grid" style={{ opacity: contentOpacity, y: contentY }}>

        {/* LEFT — Text Content */}
        <div className="hero__left">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.5 }}>
            <span className="badge badge-mint hero__badge">
              <span className="hero__badge-dot" />
              🚀 India&apos;s #1 AI-Powered Marketing Agency
              <span className="hero__badge-urgency">· Only 3 spots left in May</span>
            </span>
          </motion.div>

          {/* H1 uses CSS animation (no JS delay) for optimal LCP */}
          <h1 className="hero__title hero__title--animate">
            We Make Brands<br />
            <span className="gradient-text">Rank, Convert</span><br />
            &amp; Dominate
          </h1>

          {/* Typewriter line */}
          <motion.div className="hero__typewriter" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
            <span className="hero__typewriter-text">{displayed}</span>
            <span className="hero__cursor" />
          </motion.div>

          <motion.p className="hero__subtitle" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.5 }}>
            Stop losing customers to competitors. Our AI-powered SEO, paid ads &amp; content engine delivers <strong>measurable ROI within 90 days</strong> — backed by 500+ brands scaled across India.
          </motion.p>

          <motion.div className="hero__ctas" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
            <Link href="/contact" className="btn btn-primary hero__btn-primary">
              Claim My Free Audit
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </Link>
            <a
              href="https://www.youtube.com/@techgeekstudio"
              target="_blank"
              rel="noopener noreferrer"
              className="hero__video-btn"
              aria-label="Watch our results reel"
            >
              <span className="hero__video-play">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <polygon points="3,1 13,7 3,13" fill="currentColor"/>
                </svg>
              </span>
              <span>Watch Results Reel</span>
            </a>
          </motion.div>

          <motion.div className="hero__urgency-strip" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.0 }}>
            <span className="hero__urgency-dot" />
            <span>⚡ 3 of 5 strategy slots filled this week — <strong>book yours now</strong></span>
          </motion.div>

          {/* Social proof row */}
          <motion.div className="hero__proof" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.05 }}>
            <div className="hero__proof-avatars">
              {["N","S","P","R"].map((l, i) => (
                <div key={i} className="hero__avatar" style={{ background: ["#7B2FFF","#0AFF9D","#FF3CAC","#7B2FFF"][i], zIndex: 4 - i }}>
                  {l}
                </div>
              ))}
            </div>
            <div>
              <div className="hero__proof-stars">★★★★★</div>
              <div className="hero__proof-text">Trusted by <strong>500+ brands</strong> across India</div>
            </div>
          </motion.div>

          {/* Mobile KPI strip — replaces hero__right on small screens */}
          <motion.div className="hero__mobile-kpi" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.35 }} aria-hidden="true">
            {floatingCards.map((card) => (
              <div key={card.id} className="hero__kpi-chip">
                <span className="hero__kpi-icon">{card.icon}</span>
                <span className="hero__kpi-value" style={{ color: card.color }}>{card.value}</span>
                <span className="hero__kpi-label">{card.label}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* RIGHT — Floating Dashboard Cards */}
        <div className="hero__right" aria-hidden="true">
          <motion.div
            className="hero__cards-area"
            style={{ x: mousePos.x * -0.6, y: mousePos.y * -0.6 }}
            transition={{ type: "spring", stiffness: 80, damping: 20 }}
          >
            {/* Central mock dashboard window */}
            <motion.div
              className="hero__dashboard-window"
              initial={{ opacity: 0, scale: 0.85, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            >
              <div className="hero__win-bar">
                <span className="hero__win-dot" style={{ background: "#FF5F57" }} />
                <span className="hero__win-dot" style={{ background: "#FEBC2E" }} />
                <span className="hero__win-dot" style={{ background: "#28C840" }} />
                <span className="hero__win-title">TechGeekStudio AI Dashboard</span>
              </div>
              <div className="hero__win-body">
                <div className="hero__chart-area">
                  <div className="hero__chart-label">Organic Sessions — Last 90 Days</div>
                  <div className="hero__chart">
                    {[35, 42, 38, 55, 62, 58, 72, 68, 80, 76, 88, 95].map((h, i) => (
                      <motion.div key={i} className="hero__bar"
                        initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
                        transition={{ delay: 1.0 + i * 0.06, duration: 0.4 }}
                        style={{ height: `${h}%`, background: i > 8 ? "var(--color-primary)" : "rgba(10,255,157,0.3)" }}
                      />
                    ))}
                  </div>
                </div>
                <div className="hero__win-metrics">
                  {[
                    { label: "Avg. Position", value: "#2.3", up: true },
                    { label: "Click Rate", value: "8.7%", up: true },
                    { label: "Conversions", value: "243", up: true },
                  ].map((m) => (
                    <div key={m.label} className="hero__metric">
                      <div className="hero__metric-val">{m.value} <span className="hero__metric-arrow">↑</span></div>
                      <div className="hero__metric-lbl">{m.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Floating metric cards */}
            {floatingCards.map((card) => (
              <motion.div
                key={card.id}
                className="hero__float-card"
                style={{ left: card.x, top: card.y }}
                initial={{ opacity: 0, scale: 0.7, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: card.delay, duration: 0.5, ease: "backOut" }}
              >
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3 + card.id * 0.4, repeat: Infinity, ease: "easeInOut", delay: card.id * 0.3 }}
                >
                  <div className="hero__float-icon">{card.icon}</div>
                  <div className="hero__float-value" style={{ color: card.color }}>{card.value}</div>
                  <div className="hero__float-label">{card.label}</div>
                  <div className="hero__float-sub">{card.sub}</div>
                </motion.div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      <div className="hero__scroll-hint" aria-hidden="true">
        <span>Scroll</span>
        <div className="hero__scroll-line" />
      </div>

      <style>{`
        .hero {
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          background: var(--gradient-hero);
          overflow: hidden;
          padding-top: 90px;
          padding-bottom: 40px;
        }
        .hero__canvas { position: absolute; inset: 0; pointer-events: none; opacity: 0.45; z-index: 0; }
        .orb { position: absolute; border-radius: 50%; filter: blur(80px); pointer-events: none; z-index: 0; }
        .orb-violet { background: radial-gradient(circle, rgba(123,47,255,0.5), transparent 70%); }
        .orb-mint { background: radial-gradient(circle, rgba(10,255,157,0.35), transparent 70%); }

        .hero__grid {
          position: relative;
          z-index: 2;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: center;
          width: 100%;
          max-width: 1280px;
        }
        .hero__left { display: flex; flex-direction: column; gap: 0; }
        .hero__badge { display: inline-flex; align-items: center; gap: 8px; margin-bottom: 1.5rem; font-size: 0.75rem; flex-wrap: wrap; }
        .hero__badge-dot { width: 6px; height: 6px; border-radius: 50%; background: #0AFF9D; animation: pulse 2s ease-in-out infinite; flex-shrink: 0; }
        .hero__badge-urgency { color: #FF3CAC; font-weight: 600; }
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(1.4)} }

        .hero__title {
          font-size: clamp(2.4rem, 4.5vw, 4.5rem);
          font-weight: 800;
          line-height: 1.1;
          letter-spacing: -0.035em;
          margin-bottom: 1rem;
          font-family: var(--font-display);
        }
        .hero__typewriter {
          font-size: clamp(1rem, 1.8vw, 1.25rem);
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: 1.25rem;
          min-height: 1.6em;
          font-family: var(--font-display);
          letter-spacing: -0.01em;
        }
        .hero__typewriter-text { color: var(--color-primary); }
        .hero__cursor { display: inline-block; width: 2px; height: 1em; background: var(--color-primary); margin-left: 2px; vertical-align: middle; animation: blink 1s step-end infinite; }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }

        .hero__subtitle {
          font-size: clamp(0.925rem, 1.5vw, 1.075rem);
          color: var(--color-text-secondary);
          line-height: 1.75;
          max-width: 540px;
          margin-bottom: 2rem;
          font-weight: 400;
        }
        .hero__subtitle strong { color: var(--color-text-primary); font-weight: 600; }
        /* LCP-safe: H1 animates via CSS — no JS delay, renders immediately */
        @keyframes heroTitleIn {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .hero__title--animate {
          animation: heroTitleIn 0.7s cubic-bezier(0.22, 0.61, 0.36, 1) both;
        }
        .hero__ctas { display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 0.75rem; align-items: center; }
        .hero__btn-primary { gap: 10px; }
        .hero__video-btn {
          display: inline-flex; align-items: center; gap: 10px;
          font-size: 0.88rem; font-weight: 600; color: var(--color-text-primary);
          text-decoration: none; transition: opacity 0.2s, transform 0.2s;
          padding: 0 4px;
        }
        .hero__video-btn:hover { opacity: 0.8; transform: translateX(2px); }
        .hero__video-play {
          width: 38px; height: 38px; border-radius: 50%;
          background: rgba(255,255,255,0.08);
          border: 1.5px solid rgba(255,255,255,0.18);
          display: flex; align-items: center; justify-content: center;
          color: var(--color-primary);
          transition: background 0.2s, border-color 0.2s;
          flex-shrink: 0;
          backdrop-filter: blur(6px);
        }
        .hero__video-btn:hover .hero__video-play {
          background: rgba(10,255,157,0.12); border-color: var(--color-primary);
        }
        .hero__urgency-strip { display: flex; align-items: center; gap: 8px; margin-bottom: 1.25rem; font-size: 0.78rem; color: var(--color-text-secondary); }
        .hero__urgency-dot { width: 7px; height: 7px; border-radius: 50%; background: #FF3CAC; flex-shrink: 0; animation: pulse 1.5s ease-in-out infinite; }
        .hero__urgency-strip strong { color: #FF3CAC; }

        .hero__proof { display: flex; align-items: center; gap: 12px; margin-bottom: 2rem; }
        .hero__proof-avatars { display: flex; }
        .hero__avatar { width: 32px; height: 32px; border-radius: 50%; border: 2px solid var(--color-bg-dark); display: flex; align-items: center; justify-content: center; font-size: 0.65rem; font-weight: 700; color: #000; margin-left: -8px; }
        .hero__proof-avatars .hero__avatar:first-child { margin-left: 0; }
        .hero__proof-stars { color: #FFB800; font-size: 0.75rem; margin-bottom: 2px; }
        .hero__proof-text { font-size: 0.8rem; color: var(--color-text-secondary); }
        .hero__proof-text strong { color: var(--color-text-primary); }


        /* RIGHT — Cards */
        .hero__right { position: relative; height: 560px; }
        .hero__cards-area { position: relative; width: 100%; height: 100%; will-change: transform; }

        .hero__dashboard-window {
          position: absolute;
          top: 5%;
          left: 5%;
          right: 5%;
          background: rgba(13,13,31,0.92);
          border: 1px solid rgba(123,47,255,0.35);
          border-radius: 16px;
          overflow: hidden;
          backdrop-filter: blur(20px);
          box-shadow: 0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05);
        }
        .hero__win-bar {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 10px 14px;
          background: rgba(255,255,255,0.03);
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .hero__win-dot { width: 11px; height: 11px; border-radius: 50%; }
        .hero__win-title { margin-left: 8px; font-size: 0.72rem; color: var(--color-text-secondary); font-weight: 500; }
        .hero__win-body { padding: 16px; }
        .hero__chart-area { margin-bottom: 14px; }
        .hero__chart-label { font-size: 0.7rem; color: var(--color-text-secondary); margin-bottom: 10px; font-weight: 500; }
        .hero__chart { display: flex; align-items: flex-end; gap: 4px; height: 80px; }
        .hero__bar { flex: 1; border-radius: 3px 3px 0 0; transform-origin: bottom; transition: height 0.3s ease; }
        .hero__win-metrics { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; }
        .hero__metric { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 10px; padding: 10px 12px; }
        .hero__metric-val { font-size: 1.1rem; font-weight: 700; color: var(--color-text-primary); font-family: var(--font-display); letter-spacing: -0.02em; }
        .hero__metric-arrow { font-size: 0.7rem; color: #0AFF9D; }
        .hero__metric-lbl { font-size: 0.65rem; color: var(--color-text-secondary); margin-top: 2px; }

        /* Floating cards */
        .hero__float-card {
          position: absolute;
          background: rgba(13,13,31,0.9);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 14px;
          padding: 12px 14px;
          backdrop-filter: blur(20px);
          box-shadow: 0 16px 40px rgba(0,0,0,0.5);
          min-width: 130px;
          z-index: 10;
        }
        .hero__float-icon { font-size: 1.2rem; margin-bottom: 4px; }
        .hero__float-value { font-size: 1.3rem; font-weight: 800; font-family: var(--font-display); letter-spacing: -0.03em; }
        .hero__float-label { font-size: 0.65rem; font-weight: 600; color: var(--color-text-primary); margin-top: 2px; }
        .hero__float-sub { font-size: 0.6rem; color: var(--color-text-secondary); margin-top: 1px; }

        .hero__scroll-hint {
          position: absolute;
          bottom: 32px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          color: var(--color-text-secondary);
          font-size: 0.65rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          font-family: var(--font-body);
          z-index: 3;
          font-weight: 500;
        }
        .hero__scroll-line { width: 1.5px; height: 36px; background: linear-gradient(to bottom, var(--color-primary), transparent); animation: scroll-bounce 2s ease-in-out infinite; }
        @keyframes scroll-bounce { 0%,100%{transform:scaleY(1);opacity:1} 50%{transform:scaleY(0.4);opacity:0.2} }

        @media (max-width: 1024px) {
          .hero__grid { grid-template-columns: 1fr; gap: 2rem; }
          .hero__right { height: 380px; }
        }
        /* Mobile KPI strip */
        .hero__mobile-kpi { display: none; }

        @media (max-width: 768px) {
          .hero { padding-top: 80px; padding-bottom: 3rem; }
          .hero__right { display: none; }
          .hero__grid { padding: 0; }
          .hero__title { font-size: clamp(2rem, 8vw, 3.2rem); }
          .hero__ctas { flex-direction: column; align-items: stretch; }
          .hero__ctas .btn { justify-content: center; text-align: center; }

          .hero__proof { flex-wrap: wrap; }
          .hero__badge { font-size: 0.68rem; }
          .hero__urgency-strip { font-size: 0.72rem; }

          /* KPI strip */
          .hero__mobile-kpi {
            display: flex;
            gap: 0.6rem;
            overflow-x: auto;
            padding: 0.75rem 0 0.25rem;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            margin-top: 0.25rem;
          }
          .hero__mobile-kpi::-webkit-scrollbar { display: none; }
          .hero__kpi-chip {
            flex: 0 0 auto;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 3px;
            background: rgba(255,255,255,0.04);
            border: 1px solid rgba(255,255,255,0.08);
            border-radius: 12px;
            padding: 10px 14px;
            min-width: 92px;
            text-align: center;
          }
          .hero__kpi-icon { font-size: 1.1rem; }
          .hero__kpi-value { font-size: 1rem; font-weight: 800; font-family: var(--font-display); letter-spacing: -0.02em; }
          .hero__kpi-label { font-size: 0.6rem; color: var(--color-text-secondary); font-weight: 500; white-space: nowrap; }
        }
        @media (max-width: 480px) {
          .hero__title { font-size: clamp(1.85rem, 7.5vw, 2.6rem); }

          .hero__subtitle { font-size: 0.9rem; }
        }
      `}</style>
    </section>
  );
}
