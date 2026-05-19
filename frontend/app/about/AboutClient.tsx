"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import CtaBanner from "@/components/sections/CtaBanner";

const stats = [
  { value: "SEO", label: "Search Systems", color: "#0AFF9D" },
  { value: "PPC", label: "Paid Growth", color: "#7B2FFF" },
  { value: "CRO", label: "Conversion Focus", color: "#FF3CAC" },
  { value: "AI", label: "Workflow Support", color: "#0AFF9D" },
];

const values = [
  { icon: "🎯", title: "Results First", desc: "Every decision is driven by data and measured by ROI. Vanity metrics don't pay your bills — revenue does." },
  { icon: "🤖", title: "AI-Augmented", desc: "We use AI as a force multiplier for human creativity, not a replacement. The best of both worlds." },
  { icon: "🔍", title: "Radical Transparency", desc: "You'll always know what we're doing, why we're doing it, and how it's performing. No black boxes." },
  { icon: "🚀", title: "Speed Without Compromise", desc: "48-hour onboarding. Weekly deliverables. We move fast because in digital marketing, timing is everything." },
  { icon: "🤝", title: "Partnership Mindset", desc: "We win when you win. That's why we don't do long-term lock-ins — we earn your business every month." },
  { icon: "📈", title: "Compound Growth", desc: "We build systems that get stronger over time — SEO, brand authority, audience trust — all compound." },
];

const team = [
  { name: "Rahul Sharma", role: "Founder & CEO", avatar: "RS", color: "#0AFF9D", bio: "Growth strategist focused on practical SEO, paid acquisition, and conversion systems for Indian brands." },
  { name: "Priya Nair", role: "Head of SEO", avatar: "PN", color: "#7B2FFF", bio: "SEO strategist focused on technical cleanup, content architecture, internal links, and measurable search visibility." },
  { name: "Arjun Mehta", role: "Head of Paid Media", avatar: "AM", color: "#FF3CAC", bio: "Paid media specialist focused on cleaner tracking, budget control, creative testing, and lead quality." },
  { name: "Sneha Iyer", role: "Content Strategist", avatar: "SI", color: "#0AFF9D", bio: "Writes content that ranks AND converts. Background in journalism and digital growth hacking." },
  { name: "Dev Patel", role: "Head of Web Design", avatar: "DP", color: "#7B2FFF", bio: "Conversion-obsessed designer. Every pixel has a purpose — usually to get you more customers." },
  { name: "Ananya Roy", role: "Data & Analytics Lead", avatar: "AR", color: "#FF3CAC", bio: "Makes data tell stories. Builds dashboards that give clients total visibility into their growth." },
];

function Section({ children, bg = "var(--color-bg)" }: { children: React.ReactNode; bg?: string }) {
  return <section className="section-padding" style={{ background: bg }}>{children}</section>;
}

export default function AboutClient() {
  const { ref: heroSectionRef, isVisible: heroVisible } = useScrollAnimation({ threshold: 0.1 });
  const { ref: valuesSectionRef, isVisible: valuesVisible } = useScrollAnimation({ threshold: 0.1 });
  const { ref: teamSectionRef, isVisible: teamVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <>
      {/* Hero */}
      <Section bg="var(--color-bg-dark)">
        <div className="container">
          <motion.div
            ref={heroSectionRef as React.RefObject<HTMLDivElement>}
            className="about-hero"
            initial={{ opacity: 0, y: 40 }}
            animate={heroVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7 }}
          >
            <span className="section-label">About TechGeekStudio</span>
            <h1 className="about-title">
              We Build <span className="gradient-text-mint">Growth Engines.</span><br />
              Not Just Campaigns.
            </h1>
            <p className="about-lead">
              Founded in 2020, TechGeekStudio started with one mission: prove that small and mid-size businesses deserve the same AI-powered marketing sophistication as enterprise brands — at a fraction of the cost.
            </p>
            <div className="about-stats">
              {stats.map((s, i) => (
                <motion.div
                  key={s.label}
                  className="about-stat"
                  initial={{ opacity: 0, y: 20 }}
                  animate={heroVisible ? { opacity: 1, y: 0 } : {}}
                  transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
                >
                  <div className="about-stat__value" style={{ color: s.color }}>{s.value}</div>
                  <div className="about-stat__label">{s.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </Section>

      {/* Mission */}
      <Section bg="var(--color-bg)">
        <div className="container">
          <div className="mission-grid">
            <div>
              <span className="section-label">Our Mission</span>
              <h2>Democratize <span className="gradient-text-violet">Enterprise-Grade</span> Marketing</h2>
              <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.8, marginTop: "1.5rem" }}>
                For too long, sophisticated digital marketing — the kind powered by machine learning, real-time optimization, and proprietary data — was reserved for companies with million-dollar budgets.
              </p>
              <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.8, marginTop: "1rem" }}>
                We changed that. With AI-assisted workflows and a team of focused specialists, we make senior-level SEO, ads, content, and conversion thinking more accessible to growing teams.
              </p>
              <Link href="/contact" className="btn btn-primary" style={{ marginTop: "2rem", display: "inline-flex" }}>
                Work With Us →
              </Link>
            </div>
            <div className="mission-visual">
              <div className="mission-card" style={{ borderColor: "rgba(10,255,157,0.3)", background: "rgba(10,255,157,0.05)" }}>
                <div style={{ fontSize: "2.5rem" }}>🎯</div>
                <h4>Our Promise</h4>
                <p>A clear 90-day roadmap before any heavy execution, so priorities are visible and measurable from the start.</p>
              </div>
              <div className="mission-card" style={{ borderColor: "rgba(123,47,255,0.3)", background: "rgba(123,47,255,0.05)" }}>
                <div style={{ fontSize: "2.5rem" }}>🤖</div>
                <h4>Our Edge</h4>
                <p>AI-assisted research, reporting, and workflow automation refined by human strategy and creative judgment.</p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Values */}
      <Section bg="var(--color-bg-dark)">
        <div className="container">
          <motion.div
            ref={valuesSectionRef as React.RefObject<HTMLDivElement>}
            initial={{ opacity: 0, y: 30 }}
            animate={valuesVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <span className="section-label">What We Stand For</span>
            <h2>Our Core <span className="gradient-text-pink">Values</span></h2>
          </motion.div>
          <div className="values-grid" style={{ marginTop: "3rem" }}>
            {values.map((v, i) => (
              <motion.div
                key={v.title}
                className="value-card card"
                initial={{ opacity: 0, y: 40 }}
                animate={valuesVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.08, duration: 0.5 }}
              >
                <div className="value-icon">{v.icon}</div>
                <h4 className="value-title">{v.title}</h4>
                <p className="value-desc">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* Team */}
      <Section bg="var(--color-bg)">
        <div className="container">
          <motion.div
            ref={teamSectionRef as React.RefObject<HTMLDivElement>}
            className="section-center-header"
            initial={{ opacity: 0, y: 30 }}
            animate={teamVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <span className="section-label">The Team</span>
            <h2>Meet the <span className="gradient-text-mint">Growth Architects</span></h2>
            <p className="section-subtitle">Former agency leads, in-house marketers, and tech specialists united by one obsession: your growth.</p>
          </motion.div>
          <div className="team-grid" style={{ marginTop: "3rem" }}>
            {team.map((member, i) => (
              <motion.div
                key={member.name}
                className="team-card card"
                initial={{ opacity: 0, y: 40 }}
                animate={teamVisible ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              >
                <div className="team-avatar" style={{ background: `${member.color}20`, color: member.color }}>
                  {member.avatar}
                </div>
                <div className="team-info">
                  <h4 className="team-name">{member.name}</h4>
                  <div className="team-role" style={{ color: member.color }}>{member.role}</div>
                  <p className="team-bio">{member.bio}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      <CtaBanner />

      <style>{`
        .about-hero { max-width: 900px; }
        .about-title { font-size: clamp(2.5rem, 5vw, 4rem); font-weight: 800; line-height: 1.1; margin: 1rem 0 1.5rem; }
        .about-lead { font-size: 1.2rem; color: var(--color-text-secondary); line-height: 1.8; max-width: 700px; }
        .about-stats { display: flex; gap: 2.5rem; flex-wrap: wrap; margin-top: 3rem; }
        .about-stat__value { font-family: var(--font-display); font-size: 2.5rem; font-weight: 800; line-height: 1; }
        .about-stat__label { font-size: 0.8rem; color: var(--color-text-secondary); margin-top: 0.25rem; }
        .mission-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5rem; align-items: center; }
        .mission-visual { display: flex; flex-direction: column; gap: 1.5rem; }
        .mission-card { padding: 2rem; border: 1px solid; border-radius: var(--radius-lg); display: flex; flex-direction: column; gap: 0.75rem; }
        .mission-card h4 { font-size: 1.1rem; font-weight: 700; color: var(--color-text-primary); }
        .mission-card p { font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.6; }
        .values-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
        .value-card { display: flex; flex-direction: column; gap: 0.75rem; }
        .value-icon { font-size: 2rem; }
        .value-title { font-size: 1rem; font-weight: 700; color: var(--color-text-primary); }
        .value-desc { font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.6; }
        .section-center-header { text-align: center; }
        .section-subtitle { color: var(--color-text-secondary); max-width: 500px; margin: 1rem auto 0; }
        .team-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
        .team-card { display: flex; gap: 1.25rem; align-items: flex-start; }
        .team-avatar { width: 64px; height: 64px; min-width: 64px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1rem; }
        .team-name { font-weight: 700; color: var(--color-text-primary); margin-bottom: 0.2rem; }
        .team-role { font-size: 0.75rem; font-weight: 600; margin-bottom: 0.5rem; }
        .team-bio { font-size: 0.8rem; color: var(--color-text-secondary); line-height: 1.6; }
        @media(max-width: 900px) { .mission-grid { grid-template-columns: 1fr; gap: 3rem; } .values-grid { grid-template-columns: 1fr 1fr; } .team-grid { grid-template-columns: 1fr 1fr; } }
        @media(max-width: 600px) { .values-grid { grid-template-columns: 1fr; } .team-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
}
