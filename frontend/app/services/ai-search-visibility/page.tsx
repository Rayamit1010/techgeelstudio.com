import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI Search Visibility Audit & AI SEO Services",
  description: "See where your business appears in AI-assisted search. Get page-level findings, buyer-query checks, and a prioritized SEO action plan.",
  alternates: { canonical: "https://techgeekstudio.com/services/ai-search-visibility" },
};

const guides = [
  ["How AI search chooses sources: an evidence-first checklist", "/guides/ai-search-visibility/how-ai-search-chooses-sources/"],
  ["Robots.txt, structured data, and AI crawler access", "/guides/ai-search-visibility/ai-crawler-access/"],
  ["How to measure brand visibility in AI answers", "/guides/ai-search-visibility/measuring-ai-visibility/"],
];

export default function AiSearchVisibilityPage() {
  return (
    <main>
      <section className="section-padding" style={{ background: "var(--color-bg-dark)" }}>
        <div className="container">
          <span className="section-label">AI SEO Services</span>
          <h1 style={{ maxWidth: 760 }}>AI Search Visibility Audit</h1>
          <p className="section-subtitle" style={{ maxWidth: 700 }}>When buyers ask AI search tools who to hire or which solution to choose, can they find accurate information about your business? We review your priority pages, test a sample of buyer questions, and show you what to improve first.</p>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginTop: "1.5rem" }}>
            <Link href="/contact/?service=SEO&goal=AI%20automation" className="btn btn-primary">Request an AI search audit →</Link>
            <Link href="/free-website-audit/" className="btn btn-outline">Run the free site check first</Link>
          </div>
        </div>
      </section>
      <section className="section-padding">
        <div className="container" style={{ maxWidth: 980 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "1rem" }}>
            {[
              ["01", "Entity clarity", "Can a buyer and a search system tell who you help, where you work, and what you actually do?"],
              ["02", "Evidence and sources", "Are important claims supported by pages, authorship, dates, references, and first-hand material?"],
              ["03", "Technical access", "Do canonical URLs, structured data, robots rules, and rendering make the important pages easy to interpret?"],
            ].map(([n, h, p]) => <div className="card" key={n} style={{ padding: "1.5rem" }}><span style={{ color: "#2563EB", fontWeight: 800 }}>{n}</span><h2 style={{ fontSize: "1.2rem", margin: ".6rem 0" }}>{h}</h2><p style={{ color: "var(--color-text-secondary)", lineHeight: 1.6 }}>{p}</p></div>)}
          </div>
          <div className="card" style={{ padding: "1.5rem", marginTop: "1.5rem" }}>
            <h2 style={{ fontSize: "1.35rem" }}>What you receive</h2>
            <ul style={{ color: "var(--color-text-secondary)", lineHeight: 1.8 }}>
              <li>Page-level observations with URLs and reproducible evidence.</li>
              <li>A prioritised fix list separated into content, technical, and measurement work.</li>
              <li>Three testable prompts or questions your buyers may ask, with source pages mapped to each.</li>
              <li>Clear uncertainty labels—no claim that a change guarantees inclusion or rankings.</li>
            </ul>
          </div>
          <div className="card" style={{ padding: "1.5rem", marginTop: "1.5rem" }}>
            <h2>What are AEO and GEO?</h2>
            <p>Answer engine optimization (AEO) focuses on making useful answers easier to find and understand. Generative engine optimization (GEO) focuses on how generative search systems represent and cite a business. We record dated observations from the search surfaces agreed in scope, including Google AI Overviews where relevant.</p>
            <p>Implement the findings with your own team or <Link href="/services/seo/">explore ongoing SEO services</Link> for technical improvements, content strategy, and monthly reviews.</p>
          </div>
          <h2 style={{ marginTop: "3rem" }}>Read the practical guides</h2>
          <div style={{ display: "grid", gap: ".75rem", marginTop: "1rem" }}>{guides.map(([label, href]) => <Link key={href} href={href} className="card" style={{ padding: "1rem 1.25rem", textDecoration: "none" }}>{label} →</Link>)}</div>
        </div>
      </section>
    </main>
  );
}
