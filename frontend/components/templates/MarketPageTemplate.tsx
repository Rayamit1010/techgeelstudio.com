import Link from "next/link";
import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import CalculatorPromo from "@/components/tools/CalculatorPromo";
import CtaBanner from "@/components/sections/CtaBanner";
import type { MarketData } from "@/lib/markets";

const SITE = "https://techgeekstudio.com";

export function marketMetadata(m: MarketData): Metadata {
  const url = `${SITE}/${m.slug}`;
  const og = `${SITE}/og/${m.ogImage}.png`;
  return {
    title: m.metaTitle,
    description: m.metaDescription,
    keywords: m.keywords,
    alternates: {
      canonical: url,
      languages: {
        "en-GB": "https://techgeekstudio.com/uk/",
        "en-AU": "https://techgeekstudio.com/australia/",
        "en-AE": "https://techgeekstudio.com/uae/",
        "x-default": "https://techgeekstudio.com/",
      },
    },
    openGraph: {
      type: "website",
      title: `${m.metaTitle} | TechGeekStudio`,
      description: m.metaDescription,
      url,
      locale: m.locale.replace("-", "_"),
      images: [{ url: og, width: 1200, height: 630, alt: m.metaTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${m.metaTitle} | TechGeekStudio`,
      description: m.metaDescription,
      images: [og],
    },
  };
}

/**
 * Country page for a market we serve remotely (/uk/, /australia/).
 * Server component — CSS only, no event handlers.
 */
export default function MarketPageTemplate({ market: m }: { market: MarketData }) {
  const url = `${SITE}/${m.slug}`;
  const faqs = [...m.concerns, ...m.faqs];

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: `Digital marketing services for businesses in ${m.country}`,
    serviceType: "Digital Marketing",
    description: m.metaDescription,
    areaServed: { "@type": "Country", name: m.country },
    provider: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "TechGeekStudio", url: SITE },
    url,
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: m.country, url },
      ]} />

      <main className="mk">
        <section className="mk-hero">
          <div className="container">
            <span className="section-label">{m.country}</span>
            <h1>{m.heroHeadline}</h1>
            <p className="mk-sub">{m.heroSubline}</p>
            <div className="mk-cta-row">
              <Link href={`/contact/?service=SEO`} className="btn btn-primary">Talk to us about your market</Link>
              <Link href="/free-website-audit/" className="btn btn-outline">Check your site first</Link>
            </div>
            <ul className="mk-facts">
              {m.plainFacts.map((f) => <li key={f}>{f}</li>)}
            </ul>
          </div>
        </section>

        <section className="mk-section">
          <div className="container">
            <span className="section-label">What we do</span>
            <h2>Services for {m.name}</h2>
            <div className="mk-grid">
              {m.services.map((s) => (
                <div key={s.name} className="mk-card">
                  <span className="mk-icon" aria-hidden="true">{s.icon}</span>
                  <h3>{s.name}</h3>
                  <p>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mk-section mk-section--alt">
          <div className="container">
            <span className="section-label">Why work with us</span>
            <h2>What you get, and what you give up</h2>
            <div className="mk-grid mk-grid--2">
              {m.whyUs.map((w) => (
                <div key={w.title} className="mk-card">
                  <h3>{w.title}</h3>
                  <p>{w.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mk-section">
          <div className="container mk-hours-wrap">
            <div>
              <span className="section-label">Time zones</span>
              <h2>{m.hours.title}</h2>
              <ul className="mk-hours">
                {m.hours.lines.map((l) => <li key={l}>{l}</li>)}
              </ul>
            </div>
            <div className="mk-steps">
              <span className="section-label">How we start</span>
              {m.howWeWork.map((s) => (
                <div key={s.step} className="mk-step">
                  <span className="mk-step__n">{s.step}</span>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mk-section mk-section--alt">
          <div className="container mk-narrow">
            <span className="section-label">Fair questions</span>
            <h2>The things buyers abroad actually ask</h2>
            {m.concerns.map((c) => (
              <details key={c.question} className="mk-q">
                <summary>{c.question}</summary>
                <p>{c.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <CalculatorPromo service="seo" heading="Work out the numbers first" />

        <section className="mk-section">
          <div className="container mk-narrow">
            <span className="section-label">FAQs</span>
            <h2>Working with us from {m.name}</h2>
            {m.faqs.map((f) => (
              <details key={f.question} className="mk-q">
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
            <div className="mk-links">
              {m.relatedLinks.map((l) => (
                <Link key={l.href} href={l.href} className="mk-link">{l.label} →</Link>
              ))}
            </div>
          </div>
        </section>

        <CtaBanner />
      </main>

      <style>{`
        .mk-hero { padding: clamp(90px, 11vw, 124px) 0 clamp(32px, 5vw, 48px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); border-bottom: 1px solid var(--color-border); }
        .mk-hero h1 { font-size: clamp(1.9rem, 4.2vw, 2.9rem); line-height: 1.15; margin: 0.75rem 0 1rem; max-width: 20ch; text-wrap: balance; letter-spacing: -0.02em; }
        .mk-sub { font-size: 1.1rem; line-height: 1.7; color: var(--color-text-secondary); max-width: 62ch; margin: 0 0 1.75rem; }
        .mk-cta-row { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 2rem; }
        .mk-facts { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.6rem; max-width: 72ch; }
        .mk-facts li { position: relative; padding-left: 1.5rem; color: var(--color-text-secondary); line-height: 1.7; }
        .mk-facts li::before { content: "✓"; position: absolute; left: 0; color: #2563EB; font-weight: 700; }
        .mk-section { padding: clamp(48px, 7vw, 80px) 0; }
        .mk-section--alt { background: var(--color-bg-card); border-top: 1px solid var(--color-border); border-bottom: 1px solid var(--color-border); }
        .mk-section h2 { font-size: clamp(1.5rem, 3vw, 2.1rem); font-weight: 800; margin: 0.75rem 0 1.75rem; text-wrap: balance; }
        .mk-narrow { max-width: 780px; }
        .mk-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 1rem; }
        .mk-grid--2 { grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); }
        .mk-card { background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 16px; padding: 1.35rem 1.45rem; }
        .mk-section--alt .mk-card { background: var(--color-bg-card); }
        .mk-icon { font-size: 1.6rem; display: block; margin-bottom: 0.5rem; }
        .mk-card h3 { font-size: 1.05rem; margin: 0 0 0.5rem; }
        .mk-card p { color: var(--color-text-secondary); line-height: 1.7; margin: 0; font-size: 0.95rem; }
        .mk-hours-wrap { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(2rem, 4vw, 3rem); align-items: start; }
        @media (max-width: 880px) { .mk-hours-wrap { grid-template-columns: 1fr; } }
        .mk-hours { margin: 0; padding-left: 1.2rem; color: var(--color-text-secondary); line-height: 1.8; }
        .mk-hours li { margin-bottom: 0.5rem; }
        .mk-steps { display: grid; gap: 1rem; }
        .mk-step { display: grid; grid-template-columns: 2.5rem 1fr; gap: 1rem; align-items: start; }
        .mk-step__n { font-weight: 800; color: #2563EB; font-variant-numeric: tabular-nums; }
        .mk-step h3 { font-size: 1rem; margin: 0 0 0.25rem; }
        .mk-step p { margin: 0; color: var(--color-text-secondary); line-height: 1.65; font-size: 0.92rem; }
        .mk-q { border: 1px solid var(--color-border); border-radius: 12px; background: var(--color-bg); padding: 1rem 1.15rem; margin-bottom: 0.65rem; }
        .mk-section--alt .mk-q { background: var(--color-bg-card); }
        .mk-q summary { cursor: pointer; font-weight: 600; color: var(--color-text-primary); line-height: 1.5; }
        .mk-q p { color: var(--color-text-secondary); line-height: 1.75; margin: 0.7rem 0 0; }
        .mk-links { display: grid; gap: 0.6rem; margin-top: 2rem; }
        .mk-link { color: #2563EB; font-weight: 600; text-decoration: none; }
        .mk-link:hover, .mk-link:focus-visible { text-decoration: underline; }
      `}</style>
    </>
  );
}
