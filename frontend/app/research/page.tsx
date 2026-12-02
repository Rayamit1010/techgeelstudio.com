import type { Metadata } from "next";
import Link from "next/link";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import data from "@/lib/research/website-seo-basics-2026.json";

const SITE = "https://techgeekstudio.com";

export const metadata: Metadata = {
  title: "Research: Original Data on SEO and Websites in India",
  description: "Original studies from TechGeekStudio, built from the same checks as our free audit tools, with the method and data published for each.",
  alternates: { canonical: `${SITE}/research` },
  openGraph: {
    type: "website",
    title: "Research — TechGeekStudio",
    description: "Original studies on SEO and websites in India, with the method and data published.",
    url: `${SITE}/research`,
    images: [{ url: `${SITE}/og/research-website-seo-basics.png`, width: 1200, height: 630, alt: "TechGeekStudio Research" }],
  },
};

const STUDIES = [
  {
    href: "/research/website-seo-basics-india-2026/",
    title: "SEO Basics on India's Most-Visited Business Websites (2026 Study)",
    summary: `On-page checks on the homepages of the ${data.study.sample.toLocaleString("en-IN")} most-visited commercial .in domains. Only ${data.all_basics}% passed all five basics.`,
    date: new Date(`${data.study.run_end}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
  },
];

export default function ResearchIndex() {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Research", url: `${SITE}/research` },
      ]} />
      <main>
        <section className="rsi-hero">
          <div className="container" style={{ maxWidth: 820 }}>
            <span className="section-label">Research</span>
            <h1>Original research</h1>
            <p>
              Studies we run with the same checks as our free audit tools. Each one explains how the sample was chosen,
              what was measured and where it falls short, and publishes the aggregate data.
            </p>
          </div>
        </section>
        <section className="container rsi-list" style={{ maxWidth: 820 }}>
          {STUDIES.map((st) => (
            <Link key={st.href} href={st.href} className="rsi-card">
              <span className="rsi-date">{st.date}</span>
              <span className="rsi-title">{st.title}</span>
              <span className="rsi-sum">{st.summary}</span>
              <span className="rsi-go">Read the study →</span>
            </Link>
          ))}
        </section>
      </main>
      <style>{`
        .rsi-hero { padding: clamp(90px, 11vw, 124px) 0 clamp(24px, 4vw, 40px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); }
        .rsi-hero h1 { font-size: clamp(2rem, 4.2vw, 2.9rem); margin: 0.75rem 0 1rem; }
        .rsi-hero p { color: var(--color-text-secondary); line-height: 1.7; max-width: 64ch; margin: 0; font-size: 1.05rem; }
        .rsi-list { padding-top: clamp(32px, 5vw, 48px); padding-bottom: clamp(56px, 8vw, 96px); display: grid; gap: 1rem; }
        .rsi-card { display: flex; flex-direction: column; gap: 0.4rem; padding: 1.4rem 1.5rem; border: 1px solid var(--color-border); border-radius: 16px; background: var(--color-bg-card); text-decoration: none; color: var(--color-text-primary); }
        .rsi-card:hover, .rsi-card:focus-visible { border-color: #2563EB; }
        .rsi-date { font-size: 0.8rem; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.06em; }
        .rsi-title { font-size: 1.2rem; font-weight: 700; line-height: 1.35; }
        .rsi-sum { color: var(--color-text-secondary); line-height: 1.6; }
        .rsi-go { color: #2563EB; font-weight: 600; font-size: 0.9rem; }
      `}</style>
    </>
  );
}
