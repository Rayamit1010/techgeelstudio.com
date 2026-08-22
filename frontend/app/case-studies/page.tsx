import type { Metadata } from "next";
import Link from "next/link";
import { getAllCaseStudies } from "@/lib/case-study-data";

export const metadata: Metadata = {
  title: "Client Case Studies — Real Results | TechGeekStudio",
  description: "Deep-dive case studies from 500+ brands scaled across India. Real numbers, verified campaigns, zero fluff.",
  alternates: { canonical: "https://techgeekstudio.com/case-studies/" },
};

export default function CaseStudiesIndex() {
  const cases = getAllCaseStudies();
  return (
    <main className="cs-index-page">
      <div className="container">
        <div className="cs-index-head">
          <span className="section-label">Proof of Work</span>
          <h1 className="cs-index-title">
            Client <span style={{ color: "#0AFF9D" }}>Case Studies</span>
          </h1>
          <p className="cs-index-sub">
            Deep dives into real campaigns. Every number is from a verified client engagement — auditable on request.
          </p>
        </div>
        <div className="cs-index-grid">
          {cases.map((cs) => (
            <Link key={cs.slug} href={`/case-studies/${cs.slug}`} className="cs-index-card">
              <div className="cs-index-card__badges">
                <span className="cs-index-badge" style={{ background: `${cs.color}15`, color: cs.color }}>{cs.industry}</span>
                <span className="cs-index-badge cs-index-badge--svc">{cs.service}</span>
              </div>
              <h2 className="cs-index-card__headline" style={{ color: cs.color }}>{cs.heroHeadline}</h2>
              <p className="cs-index-card__sub">{cs.heroSub}</p>
              <span className="cs-index-card__cta" style={{ color: cs.color }}>Read case study →</span>
            </Link>
          ))}
        </div>
      </div>

      <style>{`
        .cs-index-page { padding: 6rem 0 5rem; background: var(--color-bg-dark); min-height: 100vh; }
        .cs-index-head { text-align: center; margin-bottom: 3.5rem; }
        .cs-index-title { font-size: clamp(2rem, 5vw, 3.5rem); margin: 0.5rem 0 0.75rem; }
        .cs-index-sub { color: var(--color-text-secondary); max-width: 560px; margin: 0 auto; font-size: 1rem; line-height: 1.7; }
        .cs-index-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.5rem; }
        .cs-index-card {
          display: flex; flex-direction: column; gap: 1rem;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px; padding: 2rem;
          text-decoration: none;
          transition: border-color 0.3s, transform 0.3s;
        }
        .cs-index-card:hover { border-color: rgba(255,255,255,0.18); transform: translateY(-4px); }
        .cs-index-card__badges { display: flex; gap: 8px; flex-wrap: wrap; }
        .cs-index-badge { font-size: 0.7rem; font-weight: 700; padding: 3px 10px; border-radius: 20px; text-transform: uppercase; letter-spacing: 0.05em; }
        .cs-index-badge--svc { background: rgba(255,255,255,0.05); color: var(--color-text-secondary); }
        .cs-index-card__headline { font-size: 1.5rem; font-weight: 800; letter-spacing: -0.03em; margin: 0; }
        .cs-index-card__sub { font-size: 0.88rem; color: var(--color-text-secondary); line-height: 1.65; flex: 1; margin: 0; }
        .cs-index-card__cta { font-size: 0.85rem; font-weight: 700; }
      `}</style>
    </main>
  );
}
