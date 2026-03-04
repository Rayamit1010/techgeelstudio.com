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
];

function StarRating({ count }: { count: number }) {
  return (
    <div style={{ display: "flex", gap: "0.2rem" }}>
      {Array.from({ length: count }).map((_, i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="#FFB800" stroke="none">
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

        <motion.div
          className="testimonials-container"
          initial={{ opacity: 0, y: 40 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.2, duration: 0.6 }}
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
          </div>
        </motion.div>
      </div>

      <style>{`
        .section-center-header { text-align: center; margin-bottom: 4rem; }
        .section-subtitle { color: var(--color-text-secondary); max-width: 500px; margin: 1rem auto 0; }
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
        @media(max-width: 900px) {
          .testimonials-container { grid-template-columns: 1fr; }
          .testimonials-nav { flex-direction: row; overflow-x: auto; }
          .nav-item { min-width: 160px; }
          .nav-indicator { top: auto; left: 0; right: 0; bottom: 0; height: 3px; width: auto; border-radius: 2px 2px 0 0; }
        }
        @media(max-width: 600px) { .testimonial-main { padding: 1.5rem; } }
      `}</style>
    </section>
  );
}
