"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

const QUESTIONS = [
  {
    id: "goal",
    question: "What's your #1 growth goal right now?",
    options: [
      { label: "More organic traffic & Google rankings",  value: "seo" },
      { label: "More leads from paid ads (Google / Meta)", value: "ppc" },
      { label: "Build brand awareness on social media",    value: "social" },
      { label: "Launch or redesign my website",           value: "web" },
    ],
  },
  {
    id: "budget",
    question: "What's your monthly marketing budget?",
    options: [
      { label: "Under ₹25,000 / month",      value: "starter" },
      { label: "₹25,000 – ₹75,000 / month",  value: "growth" },
      { label: "₹75,000 – ₹2L / month",      value: "scale" },
      { label: "₹2L+ / month",               value: "enterprise" },
    ],
  },
  {
    id: "timeline",
    question: "How soon do you need results?",
    options: [
      { label: "Within 30 days — urgent", value: "fast" },
      { label: "60–90 days is fine",       value: "medium" },
      { label: "6–12 months, building right", value: "long" },
    ],
  },
  {
    id: "stage",
    question: "Which best describes your business?",
    options: [
      { label: "Brand new — just launched",           value: "new" },
      { label: "1–3 years, growing steadily",         value: "growing" },
      { label: "Established, want to scale faster",   value: "scaling" },
      { label: "Enterprise / large team",              value: "enterprise" },
    ],
  },
  {
    id: "pain",
    question: "What's hurting you most right now?",
    options: [
      { label: "No visibility on Google at all",         value: "visibility" },
      { label: "High ad spend with poor returns",        value: "roas" },
      { label: "Low website conversions despite traffic", value: "cro" },
      { label: "No content / brand presence",            value: "content" },
    ],
  },
];

interface Recommendation {
  service: string;
  slug: string;
  color: string;
  headline: string;
  why: string;
  quickWins: string[];
}

function getRecommendation(answers: Record<string, string>): Recommendation {
  const { goal, budget, timeline, pain } = answers;

  // Priority: pain + goal → service
  if (pain === "roas" || goal === "ppc") {
    return {
      service: "PPC & Google Ads",
      slug: "/services/ppc",
      color: "#7B2FFF",
      headline: "You need immediate, measurable ROI from paid ads.",
      why: "Your answers show wasted ad spend is costing you growth. Our AI-driven PPC management cuts CPA by an average of 47% in the first 90 days.",
      quickWins: ["Google Ads audit within 48h", "Negative keyword cleanup", "Bid strategy optimisation", "New ad creative test"],
    };
  }
  if (pain === "visibility" || goal === "seo") {
    return {
      service: "AI SEO",
      slug: "/services/seo",
      color: "#0AFF9D",
      headline: "You need to own the first page of Google.",
      why: "Based on your stage and goal, organic search is your highest-ROI channel. Our AI SEO system has ranked 500+ brands #1 for their money keywords.",
      quickWins: ["Technical SEO audit", "Keyword opportunity map", "On-page fixes week 1", "Content calendar build"],
    };
  }
  if (goal === "social" || pain === "content") {
    const isFastBudget = timeline === "fast" || budget === "starter";
    return {
      service: isFastBudget ? "Social Media Marketing" : "Content Marketing",
      slug: isFastBudget ? "/services/social-media" : "/services/content-marketing",
      color: "#FF3CAC",
      headline: isFastBudget
        ? "Social media is your fastest path to brand awareness."
        : "A content strategy will compound returns for years.",
      why: "Your profile matches brands that see the best ROI from a consistent social + content engine. We've grown accounts from 2K to 180K followers.",
      quickWins: ["Profile audit & optimisation", "30-day content calendar", "Engagement strategy", "Hashtag research"],
    };
  }
  if (goal === "web" || pain === "cro") {
    return {
      service: "Web Design & CRO",
      slug: "/services/web-design",
      color: "#0AFF9D",
      headline: "Your website is leaking revenue every single day.",
      why: "A high-converting website is the foundation of every other channel. We build websites that convert 3–5× better than the industry average.",
      quickWins: ["CRO audit within 24h", "Above-fold redesign", "Speed optimisation", "Lead capture upgrade"],
    };
  }

  // Default
  return {
    service: "AI SEO",
    slug: "/services/seo",
    color: "#0AFF9D",
    headline: "AI-Powered SEO is your biggest opportunity.",
    why: "Based on your answers, organic search will deliver the best long-term ROI for your business. Let's build you an unfair advantage.",
    quickWins: ["Full SEO audit", "Keyword gap analysis", "Quick-win content plan", "Technical fixes"],
  };
}

export default function ServiceQuiz() {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Recommendation | null>(null);

  const totalSteps = QUESTIONS.length;
  const current = QUESTIONS[step];

  const handleAnswer = (value: string) => {
    const newAnswers = { ...answers, [current.id]: value };
    setAnswers(newAnswers);
    if (step + 1 < totalSteps) {
      setStep(step + 1);
    } else {
      setResult(getRecommendation(newAnswers));
    }
  };

  const restart = () => {
    setStep(0);
    setAnswers({});
    setResult(null);
    setStarted(false);
  };

  const progress = started ? ((step / totalSteps) * 100) : 0;

  return (
    <section className="quiz-section section-padding">
      <div className="container">
        <div className="quiz-outer">
          {/* Left panel — static */}
          <div className="quiz-left">
            <span className="section-label">Free Strategy Tool</span>
            <h2 className="quiz-left__title">
              Which service will <span className="gradient-text">grow your business</span> fastest?
            </h2>
            <p className="quiz-left__sub">
              5 quick questions. Get a personalised recommendation — no email required.
            </p>
            <ul className="quiz-left__bullets">
              {["Tailored to your budget & goals", "AI-matched service recommendation", "Instant — takes under 60 seconds", "Used by 500+ brands"].map((b) => (
                <li key={b}><span className="quiz-bullet-dot" />  {b}</li>
              ))}
            </ul>
          </div>

          {/* Right panel — interactive */}
          <div className="quiz-right">
            {!started && !result && (
              <motion.div
                className="quiz-start"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
              >
                <div className="quiz-start__icon">🎯</div>
                <h3>Find Your Perfect Service</h3>
                <p>Answer 5 short questions and we&apos;ll tell you exactly which service will move the needle fastest for your business.</p>
                <button className="quiz-btn-start btn btn-primary" onClick={() => setStarted(true)}>
                  Start the Quiz →
                </button>
              </motion.div>
            )}

            {started && !result && (
              <motion.div
                key={step}
                className="quiz-question-wrap"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {/* Progress bar */}
                <div className="quiz-progress-bar">
                  <div className="quiz-progress-fill" style={{ width: `${((step + 1) / totalSteps) * 100}%` }} />
                </div>
                <div className="quiz-step-count">{step + 1} of {totalSteps}</div>

                <h3 className="quiz-q">{current.question}</h3>

                <div className="quiz-options">
                  {current.options.map((opt) => (
                    <button
                      key={opt.value}
                      className="quiz-option"
                      onClick={() => handleAnswer(opt.value)}
                    >
                      {opt.label}
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="quiz-option__arrow">
                        <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  ))}
                </div>

                {step > 0 && (
                  <button className="quiz-back" onClick={() => setStep(step - 1)}>
                    ← Back
                  </button>
                )}
              </motion.div>
            )}

            {result && (
              <AnimatePresence>
                <motion.div
                  className="quiz-result"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45, ease: [0.22, 0.61, 0.36, 1] }}
                >
                  <div className="quiz-result__badge" style={{ background: `${result.color}18`, color: result.color }}>
                    ✓ Your recommendation is ready
                  </div>
                  <h3 className="quiz-result__service" style={{ color: result.color }}>
                    {result.service}
                  </h3>
                  <p className="quiz-result__headline">{result.headline}</p>
                  <p className="quiz-result__why">{result.why}</p>

                  <div className="quiz-result__wins">
                    <p className="quiz-result__wins-title">Quick wins we&apos;d start with:</p>
                    <ul>
                      {result.quickWins.map((w) => (
                        <li key={w} style={{ color: result.color }}>
                          <span className="quiz-win-check">✓</span>
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="quiz-result__actions">
                    <Link href={`/contact?service=${encodeURIComponent(result.service)}`} className="btn btn-primary">
                      Claim Free {result.service} Audit →
                    </Link>
                    <Link href={result.slug} className="btn btn-ghost">
                      Learn More
                    </Link>
                  </div>

                  <button className="quiz-restart" onClick={restart}>
                    ↩ Retake quiz
                  </button>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .quiz-section {
          background: var(--color-bg-dark);
          position: relative;
          overflow: hidden;
        }
        .quiz-section::before {
          content: "";
          position: absolute; inset: 0;
          background: radial-gradient(ellipse 60% 50% at 100% 50%, rgba(123,47,255,0.07) 0%, transparent 65%);
          pointer-events: none;
        }
        .quiz-outer {
          display: grid;
          grid-template-columns: 1fr 1.1fr;
          gap: 5rem;
          align-items: center;
        }
        .quiz-left__title { font-size: clamp(1.6rem, 3vw, 2.4rem); margin: 0.5rem 0 0.75rem; line-height: 1.2; }
        .quiz-left__sub { font-size: 0.95rem; color: var(--color-text-secondary); line-height: 1.7; margin-bottom: 1.5rem; }
        .quiz-left__bullets { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.6rem; }
        .quiz-left__bullets li { display: flex; align-items: center; gap: 10px; font-size: 0.88rem; color: var(--color-text-secondary); }
        .quiz-bullet-dot { width: 7px; height: 7px; border-radius: 50%; background: #0AFF9D; flex-shrink: 0; }

        .quiz-right {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 24px;
          padding: 2.5rem;
          min-height: 380px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .quiz-start { text-align: center; }
        .quiz-start__icon { font-size: 3rem; margin-bottom: 1rem; }
        .quiz-start h3 { font-size: 1.4rem; margin-bottom: 0.5rem; }
        .quiz-start p { font-size: 0.9rem; color: var(--color-text-secondary); line-height: 1.65; margin-bottom: 1.75rem; }
        .quiz-btn-start { margin: 0 auto; }

        .quiz-progress-bar {
          height: 4px; background: rgba(255,255,255,0.07); border-radius: 4px;
          margin-bottom: 0.5rem; overflow: hidden;
        }
        .quiz-progress-fill {
          height: 100%; background: linear-gradient(90deg, #7B2FFF, #0AFF9D);
          border-radius: 4px; transition: width 0.4s ease;
        }
        .quiz-step-count { font-size: 0.72rem; color: var(--color-text-secondary); margin-bottom: 1.25rem; }
        .quiz-q { font-size: 1.15rem; margin-bottom: 1.25rem; line-height: 1.4; }
        .quiz-options { display: flex; flex-direction: column; gap: 0.6rem; }
        .quiz-option {
          display: flex; align-items: center; justify-content: space-between;
          gap: 12px;
          padding: 0.85rem 1rem;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.09);
          border-radius: 12px;
          color: var(--color-text-secondary);
          font-size: 0.88rem; font-weight: 500;
          cursor: pointer; text-align: left;
          transition: background 0.2s, border-color 0.2s, color 0.2s, transform 0.15s;
          font-family: inherit;
        }
        .quiz-option:hover {
          background: rgba(123,47,255,0.1);
          border-color: rgba(123,47,255,0.35);
          color: var(--color-text-primary);
          transform: translateX(3px);
        }
        .quiz-option__arrow { flex-shrink: 0; opacity: 0; transition: opacity 0.2s; }
        .quiz-option:hover .quiz-option__arrow { opacity: 1; }
        .quiz-back {
          margin-top: 1rem;
          background: transparent; border: none;
          color: var(--color-text-secondary); font-size: 0.8rem;
          cursor: pointer; padding: 4px 0;
          transition: color 0.2s; font-family: inherit;
        }
        .quiz-back:hover { color: var(--color-text-primary); }

        .quiz-result__badge {
          display: inline-flex; align-items: center;
          font-size: 0.7rem; font-weight: 700;
          padding: 4px 12px; border-radius: 20px;
          margin-bottom: 0.75rem;
          letter-spacing: 0.04em; text-transform: uppercase;
        }
        .quiz-result__service { font-size: 1.6rem; margin-bottom: 0.5rem; line-height: 1.2; }
        .quiz-result__headline { font-size: 0.95rem; color: var(--color-text-primary); font-weight: 600; margin-bottom: 0.5rem; }
        .quiz-result__why { font-size: 0.85rem; color: var(--color-text-secondary); line-height: 1.65; margin-bottom: 1.25rem; }
        .quiz-result__wins { background: rgba(255,255,255,0.03); border-radius: 12px; padding: 1rem; margin-bottom: 1.5rem; }
        .quiz-result__wins-title { font-size: 0.75rem; font-weight: 700; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.65rem; }
        .quiz-result__wins ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.4rem; }
        .quiz-result__wins li { display: flex; align-items: center; gap: 8px; font-size: 0.82rem; color: var(--color-text-secondary); }
        .quiz-win-check { font-weight: 700; flex-shrink: 0; }
        .quiz-result__actions { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 1rem; }
        .quiz-restart {
          background: transparent; border: none;
          color: var(--color-text-secondary); font-size: 0.78rem;
          cursor: pointer; transition: color 0.2s; font-family: inherit;
        }
        .quiz-restart:hover { color: var(--color-text-primary); }

        @media (max-width: 900px) { .quiz-outer { grid-template-columns: 1fr; gap: 2.5rem; } }
        @media (max-width: 480px) { .quiz-right { padding: 1.5rem; } }
      `}</style>
    </section>
  );
}
