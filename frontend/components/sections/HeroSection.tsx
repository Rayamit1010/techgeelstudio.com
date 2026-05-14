"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion";

const proofPoints = [
  { value: "SEO + PPC", label: "Primary Growth Channels" },
  { value: "90 Days", label: "Roadmap Horizon" },
  { value: "Weekly", label: "Reporting Rhythm" },
  { value: "India-first", label: "Market Focus" },
];

const typewriterPhrases = ["Find revenue leaks.", "Prioritize search demand.", "Improve paid efficiency.", "Turn traffic into leads."];

function ProofPoint({ value, label }: { value: string; label: string }) {
  return (
    <div className="hero-stat">
      <span className="hero-stat__value">{value}</span>
      <span className="hero-stat__label">{label}</span>
    </div>
  );
}

export default function HeroSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const sceneX = useMotionValue(0);
  const sceneY = useMotionValue(0);
  const springX = useSpring(sceneX, { stiffness: 60, damping: 18 });
  const springY = useSpring(sceneY, { stiffness: 60, damping: 18 });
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
        const t = setTimeout(() => {
          setPhraseIdx((i) => (i + 1) % typewriterPhrases.length);
          setTyping(true);
        }, 0);
        return () => clearTimeout(t);
      }
    }
  }, [displayed, typing, phraseIdx]);

  // Mouse parallax tracker
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      mouseRef.current = { x: nx, y: ny };
      sceneX.set(nx * -6);
      sceneY.set(ny * -6);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [sceneX, sceneY]);

  // Particle canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    type Particle = { x: number; y: number; vx: number; vy: number; r: number; opacity: number };
    const particles: Particle[] = Array.from({ length: 90 }, () => ({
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
        // Subtle mouse repulsion
        const dx = p.x - mx, dy = p.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          p.vx += dx / dist * 0.08;
          p.vy += dy / dist * 0.08;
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

      // Connection lines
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
              AI-assisted SEO, ads, and conversion strategy
            </span>
          </motion.div>

          <motion.h1 className="hero__title" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.7, ease: [0.76, 0, 0.24, 1] }}>
            Growth Systems for<br />
            <span className="gradient-text">Search, Ads</span><br />
            &amp; Better Leads
          </motion.h1>

          {/* Typewriter line */}
          <motion.div className="hero__typewriter" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
            <span className="hero__typewriter-text">{displayed}</span>
            <span className="hero__cursor" />
          </motion.div>

          <motion.p className="hero__subtitle" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.5 }}>
            TechGeekStudio helps Indian service, SaaS, and commerce brands turn organic search, paid media, and website journeys into a cleaner pipeline with sharper priorities and measurable experiments.
          </motion.p>

          <motion.div className="hero__ctas" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
            <button
              className="btn btn-primary hero__btn-primary hero__btn-glow"
              style={{ cursor: "pointer" }}
              onClick={() => window.dispatchEvent(new CustomEvent("open-audit-popup"))}
            >
              Get My Growth Audit
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
            <Link href="/portfolio" className="btn btn-ghost">See Selected Work</Link>
          </motion.div>

          {/* Focus ticker */}
          <motion.div className="hero__ticker-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
            <span className="hero__ticker-live">
              <span className="hero__ticker-dot" />
              Audit focus
            </span>
            <div className="hero__ticker-track">
              <div className="hero__ticker-inner">
                {[
                  "Technical SEO crawlability and indexation gaps",
                  "Google Ads budget waste and landing-page mismatch",
                  "Lead-form friction and conversion drop-off points",
                  "Content gaps by service, city, and buyer intent",
                  "Internal links, schema, and search snippet quality",
                  "WhatsApp, chatbot, and follow-up automation gaps",
                ].concat([
                  "Technical SEO crawlability and indexation gaps",
                  "Google Ads budget waste and landing-page mismatch",
                  "Lead-form friction and conversion drop-off points",
                  "Content gaps by service, city, and buyer intent",
                ]).map((item, i) => (
                  <span key={i} className="hero__ticker-item">{item}</span>
                ))}
              </div>
            </div>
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
              <div className="hero__proof-text">Strategy, implementation, and reporting handled by one growth team</div>
            </div>
          </motion.div>

          {/* Proof points */}
          <motion.div className="hero__stats" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }}>
            {proofPoints.map((s) => <ProofPoint key={s.label} {...s} />)}
          </motion.div>
        </div>

        {/* RIGHT — AI Orbital Visualization */}
        <div className="hero__right" aria-hidden="true">
          <motion.div
            className="hv-scene"
            style={{ x: springX, y: springY }}
          >
            {/* ── Central AI Orb ── */}
            <div className="hv-orb-wrap">
              {/* Outer ambient glow */}
              <div className="hv-glow hv-glow--outer" />
              {/* Orbital rings */}
              <div className="hv-ring hv-ring--1">
                <div className="hv-ring-dot hv-ring-dot--1" />
              </div>
              <div className="hv-ring hv-ring--2">
                <div className="hv-ring-dot hv-ring-dot--2" />
              </div>
              <div className="hv-ring hv-ring--3">
                <div className="hv-ring-dot hv-ring-dot--3" />
              </div>
              {/* Earth Globe */}
              <div className="earth">
                {/* Scrolling surface with continents */}
                <div className="earth-clip">
                  <div className="earth-surface">
                    <svg width="1256" height="200" viewBox="0 0 1256 200" xmlns="http://www.w3.org/2000/svg">
                      <defs>
                        <linearGradient id="eg-ocean" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#0c3d6e"/>
                          <stop offset="38%" stopColor="#052245"/>
                          <stop offset="62%" stopColor="#052245"/>
                          <stop offset="100%" stopColor="#0c3d6e"/>
                        </linearGradient>
                      </defs>
                      {/* Deep ocean with depth gradient */}
                      <rect width="1256" height="200" fill="url(#eg-ocean)"/>
                      {/* Equatorial light band */}
                      <rect x="0" y="88" width="1256" height="24" fill="rgba(20,100,180,0.06)"/>
                      {/* Latitude lines */}
                      <line x1="0" y1="50" x2="1256" y2="50" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5"/>
                      <line x1="0" y1="100" x2="1256" y2="100" stroke="rgba(255,255,255,0.07)" strokeWidth="0.5"/>
                      <line x1="0" y1="150" x2="1256" y2="150" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5"/>
                      {/* === CONTINENTS SET 1 (0–628) === */}
                      {/* Greenland - ice sheet */}
                      <path d="M42,0 L78,0 L80,22 L60,34 L36,28 Z" fill="#c8e5f0" opacity="0.9"/>
                      {/* North America - temperate forest */}
                      <path d="M5,22 L50,5 L125,0 L158,18 L168,48 L158,78 L136,108 L112,128 L86,120 L58,90 L28,55 L8,38 Z" fill="#2d8020"/>
                      {/* NA southwest desert */}
                      <path d="M122,72 L158,70 L168,92 L156,110 L136,108 Z" fill="#c4913a" opacity="0.5"/>
                      {/* Central America - tropical */}
                      <path d="M112,128 L128,142 L118,158 L102,150 Z" fill="#1a8030"/>
                      {/* South America - Amazon */}
                      <path d="M118,158 L162,150 L178,170 L170,200 L142,200 L108,190 L95,168 Z" fill="#1a8030"/>
                      {/* Andes ridge */}
                      <path d="M110,170 L123,156 L128,184 L112,198 Z" fill="#7a6040" opacity="0.42"/>
                      {/* Iceland */}
                      <path d="M392,20 L408,16 L412,30 L396,36 Z" fill="#5a8a50" opacity="0.85"/>
                      {/* UK */}
                      <path d="M406,22 L418,18 L420,36 L408,40 Z" fill="#2d8020" opacity="0.9"/>
                      {/* Scandinavia */}
                      <path d="M446,2 L478,0 L482,16 L472,32 L452,36 L442,22 Z" fill="#2d8020" opacity="0.9"/>
                      {/* Europe */}
                      <path d="M420,18 L468,14 L474,30 L468,56 L452,74 L432,76 L416,60 L412,38 Z" fill="#3a8820"/>
                      {/* Africa main - savanna/jungle */}
                      <path d="M418,66 L468,58 L498,62 L524,82 L542,110 L544,150 L526,184 L498,200 L470,200 L448,192 L432,172 L424,146 L420,116 L416,88 Z" fill="#4a9030"/>
                      {/* Sahara desert overlay */}
                      <path d="M418,66 L468,58 L498,62 L524,82 L528,118 L496,118 L460,108 L432,96 L418,82 Z" fill="#c49040" opacity="0.60"/>
                      {/* Madagascar */}
                      <path d="M554,130 L564,126 L570,148 L562,166 L548,162 Z" fill="#4a9030" opacity="0.85"/>
                      {/* Arabia - desert */}
                      <path d="M490,68 L528,64 L542,80 L532,114 L516,116 L500,100 L488,84 Z" fill="#d4a040"/>
                      {/* Turkey/Caucasus */}
                      <path d="M468,54 L504,50 L514,62 L508,76 L490,78 L470,72 Z" fill="#3a8820" opacity="0.9"/>
                      {/* Russia/N.Asia - taiga */}
                      <path d="M472,0 L628,0 L628,74 L600,90 L578,84 L558,70 L540,56 L524,40 L506,30 L486,24 L470,14 Z" fill="#4a8840"/>
                      {/* Siberian snow tint */}
                      <path d="M558,0 L628,0 L628,28 L592,26 L572,14 Z" fill="#8abccc" opacity="0.30"/>
                      {/* India */}
                      <path d="M540,78 L572,74 L582,92 L580,128 L560,150 L544,142 L538,114 Z" fill="#3a8820"/>
                      {/* Sri Lanka */}
                      <path d="M568,152 L576,150 L578,162 L570,164 Z" fill="#3a8820" opacity="0.9"/>
                      {/* East Asia */}
                      <path d="M580,58 L628,46 L628,120 L614,130 L598,124 L582,110 L578,88 Z" fill="#4a8840"/>
                      {/* SE Asia peninsula - tropical */}
                      <path d="M600,120 L620,116 L624,142 L610,150 L596,140 Z" fill="#1a8030" opacity="0.9"/>
                      {/* Australia - outback red */}
                      <path d="M588,140 L628,132 L628,190 L618,200 L594,200 L578,188 L576,164 Z" fill="#9a4a28"/>
                      {/* Australia coastal green */}
                      <path d="M588,140 L628,132 L628,150 L618,148 L600,150 L590,153 Z" fill="#3a8030" opacity="0.48"/>
                      <path d="M612,190 L628,185 L628,200 L618,200 Z" fill="#3a8030" opacity="0.48"/>

                      {/* === CONTINENTS SET 2 (628–1256) === */}
                      <path d="M670,0 L706,0 L708,22 L688,34 L664,28 Z" fill="#c8e5f0" opacity="0.9"/>
                      <path d="M633,22 L678,5 L753,0 L786,18 L796,48 L786,78 L764,108 L740,128 L714,120 L686,90 L656,55 L636,38 Z" fill="#2d8020"/>
                      <path d="M750,72 L786,70 L796,92 L784,110 L764,108 Z" fill="#c4913a" opacity="0.5"/>
                      <path d="M740,128 L756,142 L746,158 L730,150 Z" fill="#1a8030"/>
                      <path d="M746,158 L790,150 L806,170 L798,200 L770,200 L736,190 L723,168 Z" fill="#1a8030"/>
                      <path d="M738,170 L751,156 L756,184 L740,198 Z" fill="#7a6040" opacity="0.42"/>
                      <path d="M1020,20 L1036,16 L1040,30 L1024,36 Z" fill="#5a8a50" opacity="0.85"/>
                      <path d="M1034,22 L1046,18 L1048,36 L1036,40 Z" fill="#2d8020" opacity="0.9"/>
                      <path d="M1074,2 L1106,0 L1110,16 L1100,32 L1080,36 L1070,22 Z" fill="#2d8020" opacity="0.9"/>
                      <path d="M1048,18 L1096,14 L1102,30 L1096,56 L1080,74 L1060,76 L1044,60 L1040,38 Z" fill="#3a8820"/>
                      <path d="M1046,66 L1096,58 L1126,62 L1152,82 L1170,110 L1172,150 L1154,184 L1126,200 L1098,200 L1076,192 L1060,172 L1052,146 L1048,116 L1044,88 Z" fill="#4a9030"/>
                      <path d="M1046,66 L1096,58 L1126,62 L1152,82 L1156,118 L1124,118 L1088,108 L1060,96 L1046,82 Z" fill="#c49040" opacity="0.60"/>
                      <path d="M1182,130 L1192,126 L1198,148 L1190,166 L1176,162 Z" fill="#4a9030" opacity="0.85"/>
                      <path d="M1118,68 L1156,64 L1170,80 L1160,114 L1144,116 L1128,100 L1116,84 Z" fill="#d4a040"/>
                      <path d="M1096,54 L1132,50 L1142,62 L1136,76 L1118,78 L1098,72 Z" fill="#3a8820" opacity="0.9"/>
                      <path d="M1100,0 L1256,0 L1256,74 L1228,90 L1206,84 L1186,70 L1168,56 L1152,40 L1134,30 L1114,24 L1098,14 Z" fill="#4a8840"/>
                      <path d="M1186,0 L1256,0 L1256,28 L1220,26 L1200,14 Z" fill="#8abccc" opacity="0.30"/>
                      <path d="M1168,78 L1200,74 L1210,92 L1208,128 L1188,150 L1172,142 L1166,114 Z" fill="#3a8820"/>
                      <path d="M1196,58 L1256,46 L1256,120 L1242,130 L1226,124 L1210,110 L1206,88 Z" fill="#4a8840"/>
                      <path d="M1228,120 L1248,116 L1252,142 L1238,150 L1224,140 Z" fill="#1a8030" opacity="0.9"/>
                      <path d="M1216,140 L1256,132 L1256,190 L1246,200 L1222,200 L1206,188 L1204,164 Z" fill="#9a4a28"/>
                      <path d="M1216,140 L1256,132 L1256,150 L1246,148 L1228,150 L1218,153 Z" fill="#3a8030" opacity="0.48"/>
                      <path d="M1240,190 L1256,185 L1256,200 L1246,200 Z" fill="#3a8030" opacity="0.48"/>
                    </svg>
                  </div>
                </div>
                {/* Cloud layer - scrolls slightly faster */}
                <div className="earth-cloud-clip">
                  <div className="earth-clouds">
                    <svg width="1256" height="200" viewBox="0 0 1256 200" xmlns="http://www.w3.org/2000/svg">
                      {/* Cloud Set 1 */}
                      <ellipse cx="62" cy="38" rx="44" ry="11" fill="rgba(255,255,255,0.36)"/>
                      <ellipse cx="80" cy="32" rx="32" ry="9" fill="rgba(255,255,255,0.3)"/>
                      <ellipse cx="42" cy="43" rx="24" ry="7" fill="rgba(255,255,255,0.25)"/>
                      <ellipse cx="195" cy="74" rx="40" ry="10" fill="rgba(255,255,255,0.27)"/>
                      <ellipse cx="215" cy="67" rx="28" ry="8" fill="rgba(255,255,255,0.23)"/>
                      <ellipse cx="328" cy="52" rx="52" ry="12" fill="rgba(255,255,255,0.32)"/>
                      <ellipse cx="352" cy="45" rx="36" ry="9" fill="rgba(255,255,255,0.27)"/>
                      <ellipse cx="155" cy="128" rx="46" ry="10" fill="rgba(255,255,255,0.25)"/>
                      <ellipse cx="174" cy="121" rx="30" ry="8" fill="rgba(255,255,255,0.21)"/>
                      <ellipse cx="445" cy="88" rx="42" ry="10" fill="rgba(255,255,255,0.29)"/>
                      <ellipse cx="466" cy="81" rx="28" ry="8" fill="rgba(255,255,255,0.25)"/>
                      <ellipse cx="538" cy="27" rx="56" ry="12" fill="rgba(255,255,255,0.32)"/>
                      <ellipse cx="560" cy="20" rx="38" ry="10" fill="rgba(255,255,255,0.27)"/>
                      <ellipse cx="388" cy="162" rx="44" ry="10" fill="rgba(255,255,255,0.25)"/>
                      <ellipse cx="408" cy="155" rx="28" ry="8" fill="rgba(255,255,255,0.21)"/>
                      <ellipse cx="252" cy="172" rx="36" ry="9" fill="rgba(255,255,255,0.22)"/>
                      <ellipse cx="578" cy="107" rx="33" ry="8" fill="rgba(255,255,255,0.27)"/>
                      <ellipse cx="595" cy="100" rx="22" ry="7" fill="rgba(255,255,255,0.21)"/>
                      {/* Cloud Set 2 (offset +628) */}
                      <ellipse cx="690" cy="38" rx="44" ry="11" fill="rgba(255,255,255,0.36)"/>
                      <ellipse cx="708" cy="32" rx="32" ry="9" fill="rgba(255,255,255,0.3)"/>
                      <ellipse cx="670" cy="43" rx="24" ry="7" fill="rgba(255,255,255,0.25)"/>
                      <ellipse cx="823" cy="74" rx="40" ry="10" fill="rgba(255,255,255,0.27)"/>
                      <ellipse cx="843" cy="67" rx="28" ry="8" fill="rgba(255,255,255,0.23)"/>
                      <ellipse cx="956" cy="52" rx="52" ry="12" fill="rgba(255,255,255,0.32)"/>
                      <ellipse cx="980" cy="45" rx="36" ry="9" fill="rgba(255,255,255,0.27)"/>
                      <ellipse cx="783" cy="128" rx="46" ry="10" fill="rgba(255,255,255,0.25)"/>
                      <ellipse cx="802" cy="121" rx="30" ry="8" fill="rgba(255,255,255,0.21)"/>
                      <ellipse cx="1073" cy="88" rx="42" ry="10" fill="rgba(255,255,255,0.29)"/>
                      <ellipse cx="1094" cy="81" rx="28" ry="8" fill="rgba(255,255,255,0.25)"/>
                      <ellipse cx="1166" cy="27" rx="56" ry="12" fill="rgba(255,255,255,0.32)"/>
                      <ellipse cx="1188" cy="20" rx="38" ry="10" fill="rgba(255,255,255,0.27)"/>
                      <ellipse cx="1016" cy="162" rx="44" ry="10" fill="rgba(255,255,255,0.25)"/>
                      <ellipse cx="1036" cy="155" rx="28" ry="8" fill="rgba(255,255,255,0.21)"/>
                      <ellipse cx="880" cy="172" rx="36" ry="9" fill="rgba(255,255,255,0.22)"/>
                      <ellipse cx="1206" cy="107" rx="33" ry="8" fill="rgba(255,255,255,0.27)"/>
                      <ellipse cx="1223" cy="100" rx="22" ry="7" fill="rgba(255,255,255,0.21)"/>
                    </svg>
                  </div>
                </div>
                {/* Polar ice caps */}
                <div className="earth-ice earth-ice--n"/>
                <div className="earth-ice earth-ice--s"/>
                {/* Day/night shadow */}
                <div className="earth-shadow"/>
                {/* Shine */}
                <div className="earth-shine"/>
                {/* Atmosphere rim */}
                <div className="earth-atmo"/>
              </div>
            </div>

            {/* ── Floating Metric Cards ── */}
            {[
              { label: "Search Audit", value: "SEO", sub: "Intent + technical gaps", color: "#0AFF9D", icon: "📈", cls: "hv-card--tl", delay: 0.7 },
              { label: "Content Review", value: "Briefs", sub: "Human-edited AI support", color: "#7B2FFF", icon: "🤖", cls: "hv-card--tr", delay: 0.9 },
              { label: "Ads Review", value: "PPC", sub: "Waste + tracking gaps", color: "#FF3CAC", icon: "💰", cls: "hv-card--ml", delay: 1.05 },
              { label: "Lead Quality", value: "CRO", sub: "Forms + follow-up", color: "#0AFF9D", icon: "🎯", cls: "hv-card--mr", delay: 1.2 },
              { label: "Performance", value: "CWV", sub: "Core Web Vitals", color: "#7B2FFF", icon: "⚡", cls: "hv-card--bl", delay: 1.35 },
            ].map((c, i) => (
              <motion.div
                key={c.label}
                className={`hv-card ${c.cls}`}
                initial={{ opacity: 0, scale: 0.7, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: c.delay, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
              >
                <motion.div
                  animate={{ y: [0, i % 2 === 0 ? -7 : -5, 0] }}
                  transition={{ duration: 3.5 + i * 0.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.5 }}
                >
                  <div className="hv-card__icon">{c.icon}</div>
                  <div className="hv-card__value" style={{ color: c.color }}>{c.value}</div>
                  <div className="hv-card__label">{c.label}</div>
                  <div className="hv-card__sub">{c.sub}</div>
                  <div className="hv-card__glow" style={{ background: `radial-gradient(circle at 30% 30%, ${c.color}20, transparent 60%)` }} />
                </motion.div>
              </motion.div>
            ))}

            {/* ── SVG connection lines from orb to cards ── */}
            <svg className="hv-lines" viewBox="0 0 500 500" fill="none">
              <defs>
                <linearGradient id="lg1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0AFF9D" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#0AFF9D" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="lg2" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#7B2FFF" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#7B2FFF" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="lg3" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#FF3CAC" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#FF3CAC" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line x1="250" y1="250" x2="90" y2="95" stroke="url(#lg1)" strokeWidth="1" strokeDasharray="4 6" className="hv-line" />
              <line x1="250" y1="250" x2="410" y2="95" stroke="url(#lg2)" strokeWidth="1" strokeDasharray="4 6" className="hv-line hv-line--2" />
              <line x1="250" y1="250" x2="60" y2="265" stroke="url(#lg3)" strokeWidth="1" strokeDasharray="4 6" className="hv-line hv-line--3" />
              <line x1="250" y1="250" x2="430" y2="260" stroke="url(#lg1)" strokeWidth="1" strokeDasharray="4 6" className="hv-line hv-line--4" />
              <line x1="250" y1="250" x2="100" y2="400" stroke="url(#lg2)" strokeWidth="1" strokeDasharray="4 6" className="hv-line hv-line--5" />
            </svg>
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
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 4rem;
          align-items: center;
          width: 100%;
          max-width: 1280px;
        }
        .hero__left { display: flex; flex-direction: column; gap: 0; min-width: 0; overflow: hidden; }
        .hero__badge { display: inline-flex; align-items: center; gap: 8px; margin-bottom: 1.5rem; font-size: 0.75rem; }
        .hero__badge-dot { width: 6px; height: 6px; border-radius: 50%; background: #0AFF9D; animation: pulse 2s ease-in-out infinite; }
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
        .hero__ctas { display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.25rem; }
        .hero__btn-primary { gap: 10px; }
        .hero__btn-glow { box-shadow: 0 0 0 0 rgba(10,255,157,0.4); animation: cta-glow-pulse 2.5s ease-out infinite; }
        @keyframes cta-glow-pulse { 0% { box-shadow: 0 4px 20px rgba(123,47,255,0.4); } 50% { box-shadow: 0 4px 32px rgba(10,255,157,0.35), 0 0 0 6px rgba(10,255,157,0.06); } 100% { box-shadow: 0 4px 20px rgba(123,47,255,0.4); } }

        /* Live ticker */
        .hero__ticker-wrap { display: flex; align-items: center; gap: 10px; margin-bottom: 1.75rem; overflow: hidden; max-width: 100%; }
        .hero__ticker-live { display: flex; align-items: center; gap: 5px; font-size: 0.62rem; font-weight: 700; color: #FF3CAC; letter-spacing: 0.08em; text-transform: uppercase; flex-shrink: 0; background: rgba(255,60,172,0.1); border: 1px solid rgba(255,60,172,0.2); border-radius: 100px; padding: 3px 8px; }
        .hero__ticker-dot { width: 5px; height: 5px; border-radius: 50%; background: #FF3CAC; animation: pulse 1.2s ease-in-out infinite; }
        .hero__ticker-track { flex: 1; overflow: hidden; mask-image: linear-gradient(90deg, transparent, black 8%, black 92%, transparent); -webkit-mask-image: linear-gradient(90deg, transparent, black 8%, black 92%, transparent); }
        .hero__ticker-inner { display: flex; gap: 0; white-space: nowrap; animation: ticker-scroll 32s linear infinite; }
        @keyframes ticker-scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .hero__ticker-inner:hover { animation-play-state: paused; }
        .hero__ticker-item { font-size: 0.72rem; color: var(--color-text-secondary); padding: 0 2rem; position: relative; }
        .hero__ticker-item::after { content: "·"; position: absolute; right: 0; top: 50%; transform: translateY(-50%); color: rgba(255,255,255,0.15); }

        .hero__proof { display: flex; align-items: center; gap: 12px; margin-bottom: 2rem; }
        .hero__proof-avatars { display: flex; }
        .hero__avatar { width: 32px; height: 32px; border-radius: 50%; border: 2px solid var(--color-bg-dark); display: flex; align-items: center; justify-content: center; font-size: 0.65rem; font-weight: 700; color: #000; margin-left: -8px; }
        .hero__proof-avatars .hero__avatar:first-child { margin-left: 0; }
        .hero__proof-stars { color: #FFB800; font-size: 0.75rem; margin-bottom: 2px; }
        .hero__proof-text { font-size: 0.8rem; color: var(--color-text-secondary); }
        .hero__proof-text strong { color: var(--color-text-primary); }

        .hero__stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          padding: 1.25rem 1rem;
          background: rgba(255,255,255,0.035);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }
        .hero-stat {
          display: flex;
          flex-direction: column;
          gap: 3px;
          padding: 0 1rem;
          border-right: 1px solid var(--color-border);
          min-width: 0;
        }
        .hero-stat:last-child { border-right: none; }
        .hero-stat__value {
          font-size: clamp(1.4rem, 2.5vw, 1.9rem);
          font-weight: 800;
          color: var(--color-primary);
          line-height: 1;
          font-family: var(--font-display);
          letter-spacing: -0.03em;
        }
        .hero-stat__label { font-size: 0.72rem; color: var(--color-text-secondary); font-weight: 500; }

        /* RIGHT — AI Visualization Scene */
        .hero__right { position: relative; height: 560px; }
        .hv-scene { position: relative; width: 100%; height: 100%; }

        /* ── Central orb ── */
        .hv-orb-wrap {
          position: absolute; top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          width: 200px; height: 200px;
        }
        .hv-glow--outer {
          position: absolute; inset: -80px; border-radius: 50%;
          background: radial-gradient(circle, rgba(30,100,200,0.3) 0%, rgba(10,255,157,0.07) 50%, transparent 70%);
          animation: orb-breathe 5s ease-in-out infinite; pointer-events: none;
        }
        @keyframes orb-breathe { 0%,100%{transform:scale(1);opacity:0.7} 50%{transform:scale(1.12);opacity:1} }

        /* Orbital rings */
        .hv-ring { position: absolute; inset: -40px; border-radius: 50%; border: 1.5px dashed rgba(10,255,157,0.22); animation: ring-spin 12s linear infinite; }
        .hv-ring--2 { inset: -70px; border-color: rgba(123,47,255,0.18); animation-duration: 18s; animation-direction: reverse; }
        .hv-ring--3 { inset: -100px; border-color: rgba(255,60,172,0.13); animation-duration: 24s; }
        @keyframes ring-spin { to { transform: rotate(360deg); } }

        /* Orbiting dots */
        .hv-ring-dot { position: absolute; border-radius: 50%; top: -4px; left: 50%; margin-left: -4px; width: 8px; height: 8px; }
        .hv-ring-dot--1 { background: #0AFF9D; box-shadow: 0 0 10px #0AFF9D, 0 0 20px rgba(10,255,157,0.5); }
        .hv-ring-dot--2 { width: 6px; height: 6px; top: -3px; margin-left: -3px; background: #7B2FFF; box-shadow: 0 0 10px #7B2FFF, 0 0 20px rgba(123,47,255,0.5); }
        .hv-ring-dot--3 { width: 5px; height: 5px; top: -2.5px; margin-left: -2.5px; background: #FF3CAC; box-shadow: 0 0 8px #FF3CAC, 0 0 16px rgba(255,60,172,0.4); }

        /* ── Earth Globe ── */
        .earth { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; box-shadow: 0 0 60px rgba(20,80,200,0.55), 0 0 120px rgba(30,90,200,0.15), inset 0 0 50px rgba(0,0,10,0.65); border: 1px solid rgba(80,150,240,0.28); }
        .earth-clip { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; }
        .earth-surface { position: absolute; top: 0; left: 0; width: 1256px; height: 100%; animation: earth-spin 22s linear infinite; }
        @keyframes earth-spin { from { transform: translateX(0); } to { transform: translateX(-628px); } }
        .earth-cloud-clip { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; pointer-events: none; }
        .earth-clouds { position: absolute; top: 0; left: 0; width: 1256px; height: 100%; animation: earth-spin 17s linear infinite; filter: blur(1.5px); }
        .earth-ice { position: absolute; left: 0; right: 0; pointer-events: none; }
        .earth-ice--n { top: 0; height: 22%; background: radial-gradient(ellipse at 50% 0%, rgba(200,235,255,0.88) 0%, rgba(200,235,255,0.3) 55%, transparent 70%); }
        .earth-ice--s { bottom: 0; height: 20%; background: radial-gradient(ellipse at 50% 100%, rgba(200,235,255,0.82) 0%, rgba(200,235,255,0.25) 55%, transparent 70%); }
        .earth-shadow { position: absolute; inset: 0; background: linear-gradient(108deg, transparent 28%, rgba(0,3,20,0.18) 44%, rgba(0,5,25,0.62) 60%, rgba(0,2,15,0.88) 78%); pointer-events: none; }
        .earth-shine { position: absolute; top: 5%; left: 10%; width: 42%; height: 36%; border-radius: 50%; background: radial-gradient(ellipse at 38% 32%, rgba(255,255,255,0.32) 0%, rgba(200,235,255,0.14) 32%, transparent 65%); filter: blur(4px); pointer-events: none; }
        .earth-atmo { position: absolute; inset: -6px; border-radius: 50%; box-shadow: 0 0 22px 8px rgba(40,120,255,0.52), 0 0 50px 18px rgba(20,80,220,0.18), inset 0 0 20px rgba(60,140,255,0.14); pointer-events: none; }

        /* Pulse rings */
        .hv-pulse { position: absolute; inset: -20px; border-radius: 50%; border: 1px solid rgba(30,100,200,0.35); animation: pulse-expand 3.5s ease-out infinite; }
        .hv-pulse--2 { inset: -40px; border-color: rgba(123,47,255,0.2); animation-delay: 1.75s; }
        @keyframes pulse-expand { 0%{transform:scale(0.85);opacity:1} 100%{transform:scale(1.35);opacity:0} }

        /* ── Floating metric cards ── */
        .hv-card {
          position: absolute; z-index: 10;
          background: rgba(13,13,31,0.88);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 14px; padding: 14px 16px;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          box-shadow: 0 16px 48px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06);
          min-width: 128px; overflow: hidden;
        }
        /* Card positions around the orb center (orb is at ~50%, ~50%) */
        .hv-card--tl  { top:  6%; left:  3%; }
        .hv-card--tr  { top:  6%; right: 2%; }
        .hv-card--ml  { top: 42%; left:  0; }
        .hv-card--mr  { top: 40%; right: 1%; }
        .hv-card--bl  { bottom: 8%; left: 8%; }
        .hv-card__icon { font-size: 1.3rem; margin-bottom: 6px; }
        .hv-card__value {
          font-size: 1.4rem; font-weight: 800;
          font-family: var(--font-display); letter-spacing: -0.03em; line-height: 1;
        }
        .hv-card__label { font-size: 0.65rem; font-weight: 600; color: var(--color-text-primary); margin-top: 4px; }
        .hv-card__sub { font-size: 0.58rem; color: var(--color-text-secondary); margin-top: 2px; }
        .hv-card__glow { position: absolute; inset: 0; pointer-events: none; }

        /* ── SVG connection lines ── */
        .hv-lines {
          position: absolute; inset: 0; width: 100%; height: 100%;
          pointer-events: none; z-index: 5;
        }
        .hv-line {
          stroke-dashoffset: 0;
          animation: line-flow 3s linear infinite;
        }
        .hv-line--2 { animation-delay: -1s; }
        .hv-line--3 { animation-delay: -0.5s; }
        .hv-line--4 { animation-delay: -2s; }
        .hv-line--5 { animation-delay: -1.5s; }
        @keyframes line-flow { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -100; } }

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
          .hero__grid { grid-template-columns: minmax(0, 1fr); gap: 2rem; }
          .hero__right { height: 380px; overflow: hidden; }
        }
        @media (max-width: 768px) {
          .hero { padding-top: 80px; padding-bottom: 3rem; }
          .hero__right { display: none; }
          .hero__title { font-size: clamp(2rem, 8vw, 3.2rem); }
          .hero__ctas { flex-direction: column; align-items: stretch; }
          .hero__ctas .btn { justify-content: center; text-align: center; }
          .hero__stats { grid-template-columns: repeat(2, 1fr); gap: 0.5rem; }
          .hero-stat:nth-child(even) { border-right: none; }
          .hero__proof { flex-wrap: wrap; }
          .hero__badge { font-size: 0.68rem; white-space: normal; max-width: 100%; }
          .hero__ticker-live { display: none; }
        }
        @media (max-width: 480px) {
          .hero__title { font-size: clamp(1.85rem, 7.5vw, 2.6rem); }
          .hero__stats { grid-template-columns: repeat(2, 1fr); }
          .hero-stat { padding: 0.5rem; }
          .hero-stat__value { font-size: 1.6rem; }
          .hero__subtitle { font-size: 0.9rem; }
          .hero__typewriter { font-size: 0.95rem; }
          .hero__proof-text { font-size: 0.75rem; }
        }
        @media (max-width: 360px) {
          .hero__title { font-size: clamp(1.65rem, 7vw, 2.2rem); }
          .hero__ctas .btn { font-size: 0.875rem; padding: 0.75rem 1rem; }
          .hero__stats { gap: 0.25rem; }
        }
      `}</style>
    </section>
  );
}
