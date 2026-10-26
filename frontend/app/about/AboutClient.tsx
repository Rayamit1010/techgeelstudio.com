"use client";
import { useRef } from "react";
import Link from "next/link";
import { useGSAPWithRef, gsap } from "@/hooks/useGSAP";
import CtaBanner from "@/components/sections/CtaBanner";

const stats = [
  { value: "SEO", label: "Search Systems", color: "#2563EB" },
  { value: "PPC", label: "Paid Growth", color: "#4338CA" },
  { value: "CRO", label: "Conversion Focus", color: "#7C3AED" },
  { value: "AI", label: "Workflow Support", color: "#2563EB" },
];

const values = [
  { icon: "🎯", title: "Results First", desc: "Every decision is driven by data and measured by ROI." },
  { icon: "🤖", title: "AI-Augmented", desc: "We use AI as a force multiplier for human creativity." },
  { icon: "🔍", title: "Radical Transparency", desc: "You'll always know what we're doing and how it's performing." },
  { icon: "🚀", title: "Speed Without Compromise", desc: "Clear milestones and an onboarding schedule agreed around your scope and access." },
  { icon: "🤝", title: "Partnership Mindset", desc: "We win when you win." },
  { icon: "📈", title: "Compound Growth", desc: "We build systems that get stronger over time." },
];

const team = [
  { name: "Strategy & SEO", role: "Search visibility", avatar: "SEO", color: "#2563EB", bio: "Technical cleanup, content and local SEO, planned around the searches your buyers actually make." },
  { name: "Paid media", role: "Google & Meta ads", avatar: "ADS", color: "#4338CA", bio: "Campaigns built on clean conversion tracking, judged on lead quality rather than clicks." },
  { name: "Web & automation", role: "Sites, CRM & AI workflows", avatar: "WEB", color: "#7C3AED", bio: "Fast websites, landing pages and the automations that follow up on every enquiry." },
];

export default function AboutClient() {
  const heroRef = useRef<HTMLDivElement>(null);
  const valuesRef = useRef<HTMLDivElement>(null);
  const teamRef = useRef<HTMLDivElement>(null);

  useGSAPWithRef(() => {
    gsap.from(".about-stat", { opacity: 0, y: 20, duration: 0.5, ease: "power3.out", stagger: 0.1, delay: 0.3, scrollTrigger: { trigger: heroRef.current!, start: "top 80%", toggleActions: "play none none none" } });
  }, heroRef, []);

  useGSAPWithRef(() => {
    gsap.from(".value-card", { opacity: 0, y: 40, duration: 0.5, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: valuesRef.current!, start: "top 75%", toggleActions: "play none none none" } });
  }, valuesRef, []);

  useGSAPWithRef(() => {
    gsap.from(".team-card", { opacity: 0, y: 40, duration: 0.5, ease: "power3.out", stagger: 0.1, scrollTrigger: { trigger: teamRef.current!, start: "top 75%", toggleActions: "play none none none" } });
  }, teamRef, []);

  return (
    <>
      <section className="section-padding" style={{ background: "var(--color-bg-dark)" }} ref={heroRef}>
        <div className="container">
          <span className="section-label">About TechGeekStudio</span>
          <h1 style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)", fontWeight: 800, lineHeight: 1.1, margin: "1rem 0 1.5rem" }}>We Build <span className="gradient-text-mint">Growth Engines.</span></h1>
          <p style={{ fontSize: "1.2rem", color: "var(--color-text-secondary)", lineHeight: 1.8, marginBottom: "3rem", maxWidth: 700 }}>Founded in 2020, TechGeekStudio started with one mission: prove that small and mid-size businesses deserve the same AI-powered marketing sophistication as enterprise brands.</p>
          <p style={{ fontSize: "1rem", color: "var(--color-text-secondary)", marginTop: "-2rem", marginBottom: "3rem" }}>Led by <strong style={{ color: "var(--color-text-primary)" }}>Amit Ray</strong>, Founder &amp; CEO.</p>
          <div style={{ display: "flex", gap: "2.5rem", flexWrap: "wrap" }}>
            {stats.map((s) => (
              <div key={s.label} className="about-stat">
                <div style={{ color: s.color, fontFamily: "var(--font-display)", fontSize: "2.5rem", fontWeight: 800, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", marginTop: "0.25rem" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding" style={{ background: "var(--color-bg)" }}>
        <div className="container">
          <h2 style={{ fontSize: "2rem", fontWeight: 800, margin: "0 0 1rem" }}>Our <span className="gradient-text-violet">Mission</span></h2>
          <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.8, maxWidth: 700 }}>With AI-assisted workflows, we make senior-level SEO, ads, content, and conversion thinking more accessible to growing teams.</p>
        </div>
      </section>

      <section className="section-padding" style={{ background: "var(--color-bg-dark)" }} ref={valuesRef}>
        <div className="container">
          <h2 style={{ fontSize: "2rem", fontWeight: 800, margin: "0 0 2rem", textAlign: "center" }}>Our <span className="gradient-text-pink">Values</span></h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.5rem" }}>
            {values.map((v) => (
              <div key={v.title} className="value-card" style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "2rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <div style={{ fontSize: "2rem" }}>{v.icon}</div>
                <h4 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--color-text-primary)" }}>{v.title}</h4>
                <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", lineHeight: 1.6 }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding" style={{ background: "var(--color-bg)" }} ref={teamRef}>
        <div className="container">
          <h2 style={{ fontSize: "2rem", fontWeight: 800, margin: "0 0 2rem", textAlign: "center" }}>What we <span className="gradient-text-mint">cover</span></h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.5rem" }}>
            {team.map((member) => (
              <div key={member.name} className="team-card" style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "2rem", display: "flex", gap: "1.25rem", alignItems: "flex-start" }}>
                <div style={{ width: "64px", height: "64px", minWidth: "64px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "1rem", background: `${member.color}20`, color: member.color }}>{member.avatar}</div>
                <div>
                  <h4 style={{ fontWeight: 700, color: "var(--color-text-primary)", marginBottom: "0.2rem" }}>{member.name}</h4>
                  <div style={{ fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.5rem", color: member.color }}>{member.role}</div>
                  <p style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", lineHeight: 1.6 }}>{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
