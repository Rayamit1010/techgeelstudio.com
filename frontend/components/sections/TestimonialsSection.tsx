"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const testimonials = [
  {
    name: "Sarah Chen",
    role: "CMO",
    company: "MedCore Health",
    avatar: "SC",
    color: "#0AFF9D",
    rating: 5,
    quote: "TechGeekStudio tripled our organic traffic in 4 months. But what impressed me most was the transparency — real-time dashboards, weekly calls, honest reporting. They became an extension of our marketing team.",
    results: "+340% Organic Traffic",
  },
  {
    name: "James Okafor",
    role: "Founder & CEO",
    company: "ShopElite",
    avatar: "JO",
    color: "#7B2FFF",
    rating: 5,
    quote: "We were burning $50K/month on Google Ads with a 2x ROAS. Within 60 days they got us to 12x. The AI-powered bid strategy they implemented is something I've never seen another agency do.",
    results: "12.4x ROAS Achieved",
  },
  {
    name: "Priya Sharma",
    role: "Head of Growth",
    company: "Lumiere Beauty",
    avatar: "PS",
    color: "#FF3CAC",
    rating: 5,
    quote: "Social media went from being our most frustrating channel to our highest-converting one. 190x follower growth sounds unbelievable until you see the revenue attribution. $4.2M in 18 months.",
    results: "$4.2M Social Revenue",
  },
  {
    name: "Marcus Webb",
    role: "Director of Marketing",
    company: "LegalEdge Group",
    avatar: "MW",
    color: "#0AFF9D",
    rating: 5,
    quote: "In a hyper-competitive legal market, ranking for anything meaningful felt impossible. TechGeekStudio's content strategy put us on page 1 for 200+ high-intent keywords. Case inquiries are up 280%.",
    results: "+280% Case Inquiries",
  },
  {
    name: "Emma Rodriguez",
    role: "VP Marketing",
    company: "TechFlow SaaS",
    avatar: "ER",
    color: "#7B2FFF",
    rating: 5,
    quote: "Switched from a top-tier agency that charged 3x the price. TechGeekStudio delivers more insights, better results, and actually understands SaaS metrics. Best marketing decision we've made.",
    results: "-61% Customer Acquisition Cost",
  },
  {
    name: "Ankit Jain",
    role: "Founder",
    company: "FabricVilla",
    avatar: "AJ",
    color: "#FF3CAC",
    rating: 5,
    quote: "SEO was a mystery to us — we were on page 5 for every keyword that mattered. In 5 months, TechGeekStudio put us on page 1 for 90+ keywords. Revenue from organic search went up 218%. Best decision for our D2C brand.",
    results: "+218% SEO Revenue",
  },
];

const trustPlatforms = [
  {
    name: "Google Reviews",
    rating: "4.9",
    count: "127+ reviews",
    href: "https://g.page/r/techgeekstudio/review",
    bgColor: "rgba(66,133,244,0.08)",
    borderColor: "rgba(66,133,244,0.2)",
    starColor: "#FBBC05",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
      </svg>
    ),
  },
  {
    name: "Clutch",
    rating: "4.8",
    count: "43+ reviews",
    href: "https://clutch.co/profile/techgeekstudio",
    bgColor: "rgba(227,27,35,0.08)",
    borderColor: "rgba(227,27,35,0.2)",
    starColor: "#E31B23",
    icon: (
      <svg width="24" height="24" viewBox="0 0 50 50" fill="none">
        <circle cx="25" cy="25" r="25" fill="#E31B23"/>
        <path d="M25 10C16.7 10 10 16.7 10 25C10 33.3 16.7 40 25 40C29.5 40 33.5 38.1 36.4 35.1L31.6 30.3C29.9 32 27.6 33 25 33C20.6 33 17 29.4 17 25C17 20.6 20.6 17 25 17C27.6 17 29.9 18 31.6 19.7L36.4 14.9C33.5 11.9 29.5 10 25 10Z" fill="white"/>
        <circle cx="25" cy="25" r="4" fill="white"/>
      </svg>
    ),
  },
  {
    name: "GoodFirms",
    rating: "4.9",
    count: "38+ reviews",
    href: "https://www.goodfirms.co/company/techgeekstudio",
    bgColor: "rgba(0,166,81,0.08)",
    borderColor: "rgba(0,166,81,0.2)",
    starColor: "#00A651",
    icon: (
      <svg width="24" height="24" viewBox="0 0 50 50" fill="none">
        <rect width="50" height="50" rx="8" fill="#00A651"/>
        <text x="25" y="36" textAnchor="middle" fontSize="26" fontWeight="bold" fill="white" fontFamily="Arial, sans-serif">G</text>
      </svg>
    ),
  },
  {
    name: "DesignRush",
    rating: "5.0",
    count: "29+ reviews",
    href: "https://www.designrush.com/agency/profile/techgeekstudio",
    bgColor: "rgba(108,99,255,0.08)",
    borderColor: "rgba(108,99,255,0.2)",
    starColor: "#6C63FF",
    icon: (
      <svg width="24" height="24" viewBox="0 0 50 50" fill="none">
        <rect width="50" height="50" rx="8" fill="#6C63FF"/>
        <text x="25" y="36" textAnchor="middle" fontSize="24" fontWeight="bold" fill="white" fontFamily="Arial, sans-serif">D</text>
      </svg>
    ),
  },
];

function StarRating({ count, color = "#FFB800" }: { count: number; color?: string }) {
  return (
    <div style={{ display: "flex", gap: "0.2rem" }}>
      {Array.from({ length: count }).map((_, i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill={color} stroke="none">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      ))}
    </div>
  );
}

export default function TestimonialsSection() {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });
  const [active, setActive] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setActive((prev) => (prev + 1) % testimonials.length);
    }, 5000);
  };

  useEffect(() => {
    resetTimer();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const handleNav = (i: number) => {
    setActive(i);
    resetTimer();
  };

  const t = testimonials[active];

  return (
    <section
      className="section-padding"
      ref={ref as React.RefObject<HTMLElement>}
      style={{ background: "var(--color-bg)" }}
    >
      <div className="container">
        <motion.div
          className="section-center-header"
          initial={{ opacity: 0, y: 30 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <span className="section-label">Client Stories</span>
          <h2>Don&apos;t Take Our Word <span className="gradient-text-mint">For It</span></h2>
          <p className="section-subtitle">Real results from real businesses. Every number is verified.</p>
        </motion.div>

        {/* Trust Badges Bar */}
        <motion.div
          className="trust-badges-bar"
          initial={{ opacity: 0, y: 20 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.15, duration: 0.6 }}
        >
          <span className="trust-label">Verified on</span>
          <div className="trust-platforms">
            {trustPlatforms.map((platform) => (
              <a
                key={platform.name}
                href={platform.href}
                target="_blank"
                rel="noopener noreferrer"
                className="trust-platform-card"
                style={{
                  background: platform.bgColor,
                  borderColor: platform.borderColor,
                }}
              >
                <div className="trust-platform-icon">{platform.icon}</div>
                <div className="trust-platform-info">
                  <div className="trust-platform-name">{platform.name}</div>
                  <div className="trust-platform-meta">
                    <StarRating count={5} color={platform.starColor} />
                    <span className="trust-rating" style={{ color: platform.starColor }}>{platform.rating}</span>
                    <span className="trust-count">({platform.count})</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </motion.div>

        <motion.div
          className="testimonials-container"
          initial={{ opacity: 0, y: 40 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              className="testimonial-main"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <div className="testimonial-quote-mark" style={{ color: t.color }}>&ldquo;</div>
              <p className="testimonial-text">{t.quote}</p>
              <div className="testimonial-result" style={{ color: t.color, borderColor: `${t.color}40`, background: `${t.color}10` }}>
                {t.results}
              </div>
              <div className="testimonial-author">
                <div className="author-avatar" style={{ background: `${t.color}20`, color: t.color }}>
                  {t.avatar}
                </div>
                <div>
                  <div className="author-name">{t.name}</div>
                  <div className="author-role">{t.role} at {t.company}</div>
                  <StarRating count={t.rating} />
                </div>
                <div className="verified-badge">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="#0AFF9D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span>Verified client</span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation dots + sidebar avatars */}
          <div className="testimonials-nav">
            {testimonials.map((test, i) => (
              <button
                key={i}
                className={`nav-item ${i === active ? "active" : ""}`}
                onClick={() => handleNav(i)}
                style={i === active ? { borderColor: test.color } : {}}
              >
                <div className="nav-avatar" style={i === active ? { background: `${test.color}20`, color: test.color } : {}}>
                  {test.avatar}
                </div>
                <div className="nav-info">
                  <div className="nav-name">{test.name}</div>
                  <div className="nav-company">{test.company}</div>
                </div>
                {i === active && <div className="nav-indicator" style={{ background: test.color }} />}
              </button>
            ))}

            {/* Social proof summary */}
            <div className="nav-social-proof">
              <div className="social-proof-stat">
                <span className="sp-value">500+</span>
                <span className="sp-label">Brands Served</span>
              </div>
              <div className="social-proof-divider" />
              <div className="social-proof-stat">
                <span className="sp-value">98%</span>
                <span className="sp-label">Retention Rate</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <style>{`
        .section-center-header { text-align: center; margin-bottom: 2.5rem; }
        .section-subtitle { color: var(--color-text-secondary); max-width: 500px; margin: 1rem auto 0; }

        /* Trust Badges Bar */
        .trust-badges-bar {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          margin-bottom: 3rem;
          flex-wrap: wrap;
        }
        .trust-label {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--color-text-muted);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          white-space: nowrap;
        }
        .trust-platforms {
          display: flex;
          gap: 0.75rem;
          flex-wrap: wrap;
          flex: 1;
        }
        .trust-platform-card {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          padding: 0.6rem 1rem;
          border-radius: var(--radius-md);
          border: 1px solid;
          text-decoration: none;
          transition: transform 0.2s, box-shadow 0.2s;
          flex: 1;
          min-width: 160px;
          max-width: 220px;
        }
        .trust-platform-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0,0,0,0.2);
        }
        .trust-platform-icon { flex-shrink: 0; display: flex; align-items: center; }
        .trust-platform-info { display: flex; flex-direction: column; gap: 0.2rem; }
        .trust-platform-name { font-size: 0.75rem; font-weight: 700; color: var(--color-text-primary); }
        .trust-platform-meta { display: flex; align-items: center; gap: 0.3rem; }
        .trust-rating { font-size: 0.7rem; font-weight: 700; }
        .trust-count { font-size: 0.65rem; color: var(--color-text-muted); }

        /* Testimonials */
        .testimonials-container {
          display: grid;
          grid-template-columns: 1fr 280px;
          gap: 3rem;
          align-items: start;
        }
        .testimonial-main {
          padding: 3rem;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .testimonial-quote-mark {
          font-size: 5rem;
          line-height: 0.5;
          font-family: Georgia, serif;
          opacity: 0.4;
        }
        .testimonial-text {
          font-size: 1.15rem;
          line-height: 1.8;
          color: var(--color-text-primary);
          font-style: italic;
        }
        .testimonial-result {
          display: inline-flex;
          align-items: center;
          padding: 0.5rem 1.25rem;
          border-radius: 100px;
          border: 1px solid;
          font-size: 0.875rem;
          font-weight: 700;
          align-self: flex-start;
        }
        .testimonial-author {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding-top: 1rem;
          border-top: 1px solid var(--color-border);
        }
        .author-avatar {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.875rem;
          flex-shrink: 0;
        }
        .author-name { font-weight: 700; color: var(--color-text-primary); margin-bottom: 0.15rem; }
        .author-role { font-size: 0.8rem; color: var(--color-text-secondary); margin-bottom: 0.4rem; }
        .verified-badge {
          margin-left: auto;
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.7rem;
          color: #0AFF9D;
          background: rgba(10,255,157,0.08);
          border: 1px solid rgba(10,255,157,0.2);
          padding: 0.3rem 0.7rem;
          border-radius: 100px;
          white-space: nowrap;
        }

        /* Sidebar nav */
        .testimonials-nav {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .nav-item {
          position: relative;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: border-color 0.3s;
          text-align: left;
          overflow: hidden;
        }
        .nav-item.active { background: var(--color-bg); }
        .nav-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.7rem;
          font-weight: 700;
          flex-shrink: 0;
          background: var(--color-bg);
          color: var(--color-text-secondary);
        }
        .nav-name { font-size: 0.8rem; font-weight: 600; color: var(--color-text-primary); }
        .nav-company { font-size: 0.7rem; color: var(--color-text-muted); }
        .nav-indicator {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 3px;
          border-radius: 0 2px 2px 0;
        }
        .nav-social-proof {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          padding: 1rem;
          background: linear-gradient(135deg, rgba(10,255,157,0.05), rgba(123,47,255,0.05));
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          margin-top: 0.25rem;
        }
        .social-proof-stat { display: flex; flex-direction: column; align-items: center; gap: 0.1rem; }
        .sp-value { font-size: 1.1rem; font-weight: 800; color: #0AFF9D; }
        .sp-label { font-size: 0.65rem; color: var(--color-text-muted); text-align: center; }
        .social-proof-divider { width: 1px; height: 32px; background: var(--color-border); }

        @media(max-width: 900px) {
          .testimonials-container { grid-template-columns: 1fr; }
          .testimonials-nav { flex-direction: row; overflow-x: auto; }
          .nav-item { min-width: 160px; }
          .nav-indicator { top: auto; left: 0; right: 0; bottom: 0; height: 3px; width: auto; border-radius: 2px 2px 0 0; }
          .nav-social-proof { display: none; }
          .trust-badges-bar { flex-direction: column; align-items: flex-start; }
          .trust-platforms { width: 100%; }
          .trust-platform-card { max-width: none; }
        }
        @media(max-width: 600px) {
          .testimonial-main { padding: 1.5rem; }
          .verified-badge { display: none; }
          .trust-platform-card { min-width: 140px; }
        }
      `}</style>
    </section>
  );
}
