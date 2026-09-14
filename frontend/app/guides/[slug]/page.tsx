import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import CtaBanner from "@/components/sections/CtaBanner";
import { getGuide, getAllGuideSlugs, GUIDES, GUIDES_SITE } from "@/lib/guides-data";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllGuideSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const g = getGuide(slug);
  if (!g) return { title: "Guide Not Found" };
  const url = `${GUIDES_SITE}/guides/${g.slug}`;
  return {
    title: g.title, // brand added by the root "%s | TechGeekStudio" template
    description: g.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: `${g.title} | TechGeekStudio`,
      description: g.excerpt,
      url,
      images: [{ url: `${GUIDES_SITE}/og/blog.png`, width: 1200, height: 630, alt: g.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${g.title} | TechGeekStudio`,
      description: g.excerpt,
      images: [`${GUIDES_SITE}/og/blog.png`],
    },
  };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const g = getGuide(slug);
  if (!g) notFound();

  const url = `${GUIDES_SITE}/guides/${g.slug}`;
  const relatedGuides = g.relatedGuides
    .map((s) => GUIDES.find((x) => x.slug === s))
    .filter((x): x is NonNullable<typeof x> => !!x);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: g.title,
    description: g.excerpt,
    datePublished: g.updated,
    dateModified: g.updated,
    author: { "@type": "Organization", name: "TechGeekStudio", url: GUIDES_SITE },
    publisher: {
      "@type": "Organization",
      name: "TechGeekStudio",
      url: GUIDES_SITE,
      logo: { "@type": "ImageObject", url: `${GUIDES_SITE}/og/home.png` },
    },
    mainEntityOfPage: url,
    articleSection: g.category,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: GUIDES_SITE },
      { "@type": "ListItem", position: 2, name: "Guides", item: `${GUIDES_SITE}/guides` },
      { "@type": "ListItem", position: 3, name: g.title, item: url },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: g.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <main className="gd-wrap">
        <nav className="gd-crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span>/</span>
          <Link href="/guides">Guides</Link><span>/</span>
          <span className="gd-crumb-current">{g.category}</span>
        </nav>

        <header className="gd-head">
          <span className="gd-badge">{g.category} Guide</span>
          <h1>{g.title}</h1>
          <p className="gd-excerpt">{g.excerpt}</p>
          <p className="gd-meta">{g.readingTime} min read · Updated {new Date(g.updated).toLocaleDateString("en-US", { timeZone: "Asia/Kolkata", year: "numeric", month: "long", day: "numeric" })}</p>
        </header>

        <div className="gd-layout">
          {/* Table of contents */}
          <aside className="gd-toc">
            <p className="gd-toc-title">On this page</p>
            <ul>
              {g.sections.map((s) => (
                <li key={s.id}><a href={`#${s.id}`}>{s.heading}</a></li>
              ))}
              <li><a href="#faq">FAQs</a></li>
            </ul>
          </aside>

          {/* Article body */}
          <article className="gd-article">
            <p className="gd-intro">{g.intro}</p>

            {g.sections.map((s) => (
              <section key={s.id} id={s.id} className="gd-section">
                <h2>{s.heading}</h2>
                {s.body.map((p, i) => <p key={i}>{p}</p>)}
                {s.list && (
                  <ul className="gd-list">
                    {s.list.map((li, i) => <li key={i}>{li}</li>)}
                  </ul>
                )}
              </section>
            ))}

            {/* FAQ */}
            <section id="faq" className="gd-section">
              <h2>Frequently asked questions</h2>
              <div className="gd-faq">
                {g.faqs.map((f) => (
                  <details key={f.question} className="gd-faq-item">
                    <summary>{f.question}</summary>
                    <p>{f.answer}</p>
                  </details>
                ))}
              </div>
            </section>

            {/* Related services / tools */}
            <section className="gd-related">
              <h2>Put this into action</h2>
              <p>Ready to act on this? These can help:</p>
              <div className="gd-related-links">
                {g.related.map((r) => (
                  <Link key={r.href} href={r.href} className="gd-related-link">{r.label} →</Link>
                ))}
              </div>
            </section>
          </article>
        </div>

        {/* Related guides */}
        {relatedGuides.length > 0 && (
          <section className="gd-more">
            <h2>Keep reading</h2>
            <div className="gd-more-grid">
              {relatedGuides.map((rg) => (
                <Link key={rg.slug} href={`/guides/${rg.slug}`} className="gd-more-card">
                  <span className="gd-more-cat">{rg.category}</span>
                  <span className="gd-more-title">{rg.title}</span>
                  <span className="gd-more-read">{rg.readingTime} min read →</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <CtaBanner />
      </main>

      <style>{`
        .gd-wrap { color: var(--color-text-primary); }
        .gd-crumbs { max-width: 1080px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; font-size: 0.8rem; color: var(--color-text-muted); padding: 1.25rem 1.25rem 0; }
        .gd-crumbs a { color: var(--color-text-secondary); text-decoration: none; }
        .gd-crumbs a:hover { color: #2563EB; }
        .gd-crumb-current { color: var(--color-text-primary); }
        .gd-head { max-width: 1080px; margin: 0 auto; padding: 1.5rem 1.25rem 1rem; }
        .gd-badge { display: inline-block; background: rgba(67,56,202,0.12); color: #4338CA; border: 1px solid rgba(67,56,202,0.3); border-radius: 100px; padding: 0.3rem 0.9rem; font-size: 0.75rem; font-weight: 700; margin-bottom: 1rem; }
        .gd-head h1 { font-size: clamp(1.9rem, 4.5vw, 2.8rem); line-height: 1.15; margin: 0 0 1rem; }
        .gd-excerpt { font-size: clamp(1rem, 2vw, 1.2rem); color: var(--color-text-secondary); line-height: 1.6; max-width: 720px; margin: 0 0 0.75rem; }
        .gd-meta { font-size: 0.82rem; color: var(--color-text-muted); margin: 0; }
        .gd-layout { max-width: 1080px; margin: 0 auto; padding: 1.5rem 1.25rem; display: grid; grid-template-columns: 240px 1fr; gap: 2.5rem; align-items: start; }
        @media (max-width: 860px) { .gd-layout { grid-template-columns: 1fr; gap: 1rem; } .gd-toc { position: static !important; } }
        .gd-toc { position: sticky; top: 90px; }
        .gd-toc-title { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--color-text-muted); font-weight: 700; margin: 0 0 0.75rem; }
        .gd-toc ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.5rem; border-left: 2px solid var(--color-border, rgba(15, 23, 42, 0.1)); }
        .gd-toc a { display: block; padding-left: 0.9rem; color: var(--color-text-secondary); text-decoration: none; font-size: 0.85rem; line-height: 1.4; }
        .gd-toc a:hover { color: #2563EB; }
        .gd-article { max-width: 720px; }
        .gd-intro { font-size: 1.1rem; line-height: 1.8; color: var(--color-text-secondary); margin: 0 0 2rem; }
        .gd-section { margin-bottom: 2rem; scroll-margin-top: 90px; }
        .gd-section h2 { font-size: clamp(1.3rem, 3vw, 1.7rem); margin: 0 0 1rem; }
        .gd-section p { font-size: 0.98rem; line-height: 1.8; color: var(--color-text-secondary); margin: 0 0 1rem; }
        .gd-list { margin: 0 0 1rem; padding-left: 1.25rem; display: grid; gap: 0.5rem; }
        .gd-list li { font-size: 0.95rem; line-height: 1.6; color: var(--color-text-secondary); }
        .gd-faq { display: grid; gap: 0.75rem; }
        .gd-faq-item { background: var(--color-bg-card, rgba(15, 23, 42, 0.03)); border: 1px solid var(--color-border, rgba(15, 23, 42, 0.08)); border-radius: 12px; padding: 0.4rem 1.1rem; }
        .gd-faq-item summary { cursor: pointer; font-weight: 600; padding: 0.7rem 0; font-size: 0.95rem; list-style: none; }
        .gd-faq-item summary::-webkit-details-marker { display: none; }
        .gd-faq-item summary::after { content: "+"; float: right; color: #2563EB; font-weight: 800; }
        .gd-faq-item[open] summary::after { content: "−"; }
        .gd-faq-item p { font-size: 0.9rem; line-height: 1.7; color: var(--color-text-secondary); margin: 0 0 0.8rem; }
        .gd-related { margin-top: 2.5rem; background: linear-gradient(135deg, rgba(67,56,202,0.1), rgba(37,99,235,0.06)); border: 1px solid rgba(67,56,202,0.25); border-radius: 16px; padding: 1.5rem; }
        .gd-related h2 { font-size: 1.2rem; margin: 0 0 0.5rem; }
        .gd-related p { font-size: 0.9rem; color: var(--color-text-secondary); margin: 0 0 1rem; }
        .gd-related-links { display: flex; flex-wrap: wrap; gap: 0.6rem; }
        .gd-related-link { background: rgba(15, 23, 42, 0.05); border: 1px solid var(--color-border, rgba(15, 23, 42, 0.12)); border-radius: 8px; padding: 0.6rem 1rem; font-size: 0.85rem; font-weight: 600; color: var(--color-text-primary); text-decoration: none; }
        .gd-related-link:hover { border-color: #2563EB; color: #2563EB; }
        .gd-more { max-width: 1080px; margin: 3rem auto 0; padding: 0 1.25rem; }
        .gd-more h2 { font-size: 1.4rem; margin: 0 0 1.25rem; }
        .gd-more-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; }
        .gd-more-card { display: flex; flex-direction: column; gap: 0.5rem; background: var(--color-bg-card, rgba(15, 23, 42, 0.03)); border: 1px solid var(--color-border, rgba(15, 23, 42, 0.08)); border-radius: 14px; padding: 1.25rem; text-decoration: none; transition: border-color 0.2s, transform 0.2s; }
        .gd-more-card:hover { border-color: #2563EB; transform: translateY(-3px); }
        .gd-more-cat { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.06em; color: #4338CA; font-weight: 700; }
        .gd-more-title { font-size: 1rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.4; }
        .gd-more-read { font-size: 0.8rem; color: #2563EB; font-weight: 600; }
      `}</style>
    </>
  );
}
