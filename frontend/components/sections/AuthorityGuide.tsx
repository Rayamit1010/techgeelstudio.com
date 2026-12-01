import Link from "next/link";

export interface AuthorityGuideProps {
  title: string;
  description: string;
  eyebrow: string;
  slug: string;
  sections: { heading: string; body: string }[];
}

export default function AuthorityGuide({ title, description, eyebrow, slug, sections }: AuthorityGuideProps) {
  const url = `https://techgeekstudio.com/guides/ai-search-visibility/${slug}/`;
  const schema = {
    "@context": "https://schema.org", "@type": "Article", headline: title, description,
    datePublished: "2026-10-26", dateModified: "2026-10-26",
    author: { "@type": "Organization", name: "TechGeekStudio", url: "https://techgeekstudio.com/about/" },
    publisher: { "@type": "Organization", name: "TechGeekStudio", url: "https://techgeekstudio.com" },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <main className="container" style={{ maxWidth: 840, padding: "7rem 1.25rem 4rem" }}>
        <nav aria-label="Breadcrumb" style={{ fontSize: ".8rem", color: "var(--color-text-muted)", marginBottom: "2rem" }}>
          <Link href="/">Home</Link> / <Link href="/guides/">Guides</Link> / AI search visibility
        </nav>
        <span className="section-label">{eyebrow}</span>
        <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.4rem)", lineHeight: 1.1, margin: ".75rem 0 1rem" }}>{title}</h1>
        <p style={{ color: "var(--color-text-secondary)", fontSize: "1.1rem", lineHeight: 1.7, maxWidth: 680 }}>{description}</p>
        <p style={{ color: "var(--color-text-muted)", fontSize: ".8rem", marginTop: "1rem" }}>Published 26 October 2026 · Practical guide, not a promise of rankings or inclusion.</p>
        <div style={{ display: "grid", gap: "2rem", marginTop: "3rem" }}>
          {sections.map((section) => <section key={section.heading}><h2 style={{ fontSize: "1.5rem", marginBottom: ".65rem" }}>{section.heading}</h2><p style={{ color: "var(--color-text-secondary)", lineHeight: 1.8 }}>{section.body}</p></section>)}
        </div>
        <aside className="card" style={{ marginTop: "3rem", padding: "1.5rem" }}>
          <h2 style={{ fontSize: "1.2rem" }}>Want this checked on your site?</h2>
          <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.6 }}>Our AI search visibility audit maps what is observable today, what evidence is missing, and which fixes are worth testing first.</p>
          <Link href="/services/ai-search-visibility/" className="btn btn-primary">Explore the audit →</Link>
        </aside>
      </main>
    </>
  );
}
