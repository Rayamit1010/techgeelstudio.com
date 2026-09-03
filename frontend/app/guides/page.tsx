import type { Metadata } from "next";
import Link from "next/link";
import CtaBanner from "@/components/sections/CtaBanner";
import { GUIDES, GUIDE_CATEGORIES, GUIDES_SITE } from "@/lib/guides-data";
import { jsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Guides — Practical Marketing & SEO Playbooks",
  description:
    "Free, practical guides on SEO, Google Ads, content marketing and conversion optimisation — clear, no-jargon playbooks you can apply to grow your business.",
  keywords: "digital marketing guides, seo guide, google ads guide, content marketing strategy, conversion rate optimisation",
  alternates: { canonical: `${GUIDES_SITE}/guides` },
  openGraph: {
    type: "website",
    title: "Marketing & SEO Guides — TechGeekStudio",
    description: "Practical, no-jargon playbooks on SEO, PPC, content and conversion.",
    url: `${GUIDES_SITE}/guides`,
    images: [{ url: `${GUIDES_SITE}/og/blog.png`, width: 1200, height: 630, alt: "TechGeekStudio Guides" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Marketing & SEO Guides | TechGeekStudio",
    description: "Practical playbooks on SEO, PPC, content and conversion.",
    images: [`${GUIDES_SITE}/og/blog.png`],
  },
};

const itemListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "TechGeekStudio Marketing & SEO Guides",
  itemListElement: GUIDES.map((g, i) => ({
    "@type": "ListItem",
    position: i + 1,
    url: `${GUIDES_SITE}/guides/${g.slug}`,
    name: g.title,
  })),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: GUIDES_SITE },
    { "@type": "ListItem", position: 2, name: "Guides", item: `${GUIDES_SITE}/guides` },
  ],
};

export default function GuidesHubPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(itemListSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />

      <main className="gh-wrap">
        <header className="gh-hero">
          <span className="gh-badge">📚 Free Guides</span>
          <h1>Marketing &amp; SEO <span className="gh-grad">Guides</span></h1>
          <p>Practical, no-jargon playbooks on SEO, Google Ads, content and conversion — everything you need to grow, explained simply.</p>
        </header>

        {GUIDE_CATEGORIES.map((cat) => {
          const items = GUIDES.filter((g) => g.category === cat);
          if (items.length === 0) return null;
          return (
            <section key={cat} className="gh-cat">
              <h2>{cat}</h2>
              <div className="gh-grid">
                {items.map((g) => (
                  <Link key={g.slug} href={`/guides/${g.slug}`} className="gh-card">
                    <span className="gh-card-cat">{g.category}</span>
                    <span className="gh-card-title">{g.title}</span>
                    <span className="gh-card-excerpt">{g.excerpt}</span>
                    <span className="gh-card-read">{g.readingTime} min read →</span>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}

        <CtaBanner />
      </main>

      <style>{`
        .gh-wrap { color: var(--color-text-primary); }
        .gh-hero { max-width: 800px; margin: 0 auto; text-align: center; padding: clamp(48px, 8vw, 88px) 1.25rem 1.5rem; }
        .gh-badge { display: inline-block; background: rgba(67,56,202,0.12); color: #4338CA; border: 1px solid rgba(67,56,202,0.3); border-radius: 100px; padding: 0.3rem 0.9rem; font-size: 0.78rem; font-weight: 700; margin-bottom: 1rem; }
        .gh-hero h1 { font-size: clamp(2rem, 5vw, 3rem); margin: 0 0 0.75rem; }
        .gh-grad { background: linear-gradient(135deg, #4338CA, #2563EB); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
        .gh-hero p { font-size: clamp(1rem, 2vw, 1.15rem); color: var(--color-text-secondary); line-height: 1.6; margin: 0; }
        .gh-cat { max-width: 1080px; margin: 0 auto; padding: 1.5rem 1.25rem; }
        .gh-cat h2 { font-size: 1.4rem; margin: 0 0 1.25rem; }
        .gh-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; }
        .gh-card { display: flex; flex-direction: column; gap: 0.6rem; background: var(--color-bg-card, rgba(15, 23, 42, 0.03)); border: 1px solid var(--color-border, rgba(15, 23, 42, 0.08)); border-radius: 16px; padding: 1.5rem; text-decoration: none; transition: border-color 0.2s, transform 0.2s; }
        .gh-card:hover { border-color: #2563EB; transform: translateY(-4px); }
        .gh-card-cat { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.06em; color: #4338CA; font-weight: 700; }
        .gh-card-title { font-size: 1.1rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.35; }
        .gh-card-excerpt { font-size: 0.88rem; color: var(--color-text-secondary); line-height: 1.6; flex: 1; }
        .gh-card-read { font-size: 0.82rem; color: #2563EB; font-weight: 600; }
      `}</style>
    </>
  );
}
