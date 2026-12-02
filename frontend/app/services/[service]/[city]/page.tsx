import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import CtaBanner from "@/components/sections/CtaBanner";
import {
  getProgPage,
  getAllProgParams,
  isIndexedPair,
  getProgService,
  PROG_SERVICES,
  progFaqs,
  PROG_SITE,
} from "@/lib/programmatic-data";
import { getCityData, getAllCitySlugs } from "@/lib/location-data";

interface Props {
  params: Promise<{ service: string; city: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllProgParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { service, city } = await params;
  const page = getProgPage(service, city);
  if (!page) return { title: "Page Not Found" };
  const { service: s, city: c } = page;
  const url = `${PROG_SITE}/services/${s.slug}/${c.slug}`;
  const indexed = isIndexedPair(s.slug, c.slug);

  // Title brand is added by the root layout's "%s | TechGeekStudio" template.
  return {
    title: `${s.label} in ${c.name}`,
    description: `${s.tagline} Looking for ${s.keyword} in ${c.name}? TechGeekStudio helps ${c.name} businesses grow. ${s.priceFrom ? `From ${s.priceFrom} — book` : "Book"} a free consultation.`,
    keywords: [
      `${s.keyword} ${c.name}`,
      `${s.name} company ${c.name}`,
      `${s.name} agency ${c.name}`,
      `best ${s.keyword} in ${c.name}`,
      `${s.name} services ${c.name} ${c.country}`,
    ],
    alternates: { canonical: url },
    ...(indexed ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      type: "website",
      title: `${s.label} in ${c.name} | TechGeekStudio`,
      description: `${s.tagline} For businesses in ${c.name}.`,
      url,
      images: [{ url: `${PROG_SITE}/og/${s.slug}.png`, width: 1200, height: 630, alt: `${s.label} in ${c.name}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${s.label} in ${c.name} | TechGeekStudio`,
      description: `${s.tagline} For businesses in ${c.name}.`,
      images: [`${PROG_SITE}/og/${s.slug}.png`],
    },
  };
}

export default async function ServiceCityPage({ params }: Props) {
  const { service, city } = await params;
  const page = getProgPage(service, city);
  if (!page) notFound();
  const { service: s, city: c } = page;

  const url = `${PROG_SITE}/services/${s.slug}/${c.slug}`;
  // Blend the templated service×city FAQs with the city's hand-written ones
  // (real unique content per city). Rotate which city FAQs each service shows
  // so a city's 8 service pages don't all repeat the same three.
  const cityFaqs = c.faqs || [];
  const faqOffset = Math.max(0, PROG_SERVICES.findIndex((x) => x.slug === s.slug));
  const pickedCityFaqs = cityFaqs.length
    ? Array.from(
        { length: Math.min(3, cityFaqs.length) },
        (_, i) => cityFaqs[(faqOffset + i) % cityFaqs.length],
      )
    : [];
  const faqs = [...progFaqs(s, c), ...pickedCityFaqs];
  const priceNum = s.priceFrom?.replace(/\s*\(.*\)$/, "").replace(/[^\d]/g, "") ?? "";

  // ── Internal link mesh ────────────────────────────────────────────────────
  const otherServices = PROG_SERVICES.filter((x) => x.slug !== s.slug);
  const otherCities = getAllCitySlugs()
    .filter((slug) => slug !== c.slug && isIndexedPair(s.slug, slug))
    .map((slug) => getCityData(slug))
    .filter((x): x is NonNullable<typeof x> => !!x)
    .slice(0, 8);

  // ── Structured data ───────────────────────────────────────────────────────
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: `${s.label} in ${c.name}`,
    serviceType: s.fullName,
    description: s.tagline,
    provider: {
      "@type": "Organization",
      name: "TechGeekStudio",
      url: PROG_SITE,
      telephone: "+91-93542-23369",
      email: "hello@techgeekstudio.com",
    },
    areaServed: [
      { "@type": "City", name: c.name },
      { "@type": "Country", name: c.country },
    ],
    ...(priceNum && {
      offers: {
        "@type": "Offer",
        price: priceNum,
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
      },
    }),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: PROG_SITE },
      { "@type": "ListItem", position: 2, name: "Services", item: `${PROG_SITE}/services` },
      { "@type": "ListItem", position: 3, name: s.label, item: `${PROG_SITE}/services/${s.slug}` },
      { "@type": "ListItem", position: 4, name: c.name, item: url },
    ],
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <main className="pg-wrap">
        {/* Breadcrumb */}
        <nav className="pg-crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span>/</span>
          <Link href="/services">Services</Link><span>/</span>
          <Link href={`/services/${s.slug}`}>{s.name}</Link><span>/</span>
          <span className="pg-crumb-current">{c.name}</span>
        </nav>

        {/* Hero */}
        <header className="pg-hero">
          <span className="pg-badge">{s.emoji} {s.name} · {c.name}</span>
          <h1>{s.label} in <span className="pg-grad">{c.name}</span></h1>
          <p className="pg-sub">{s.tagline}</p>
          <div className="pg-cta-row">
            <Link href="/contact" className="pg-btn pg-btn-primary">Get a free consultation →</Link>
            <Link href="/pricing" className="pg-btn pg-btn-outline">See pricing</Link>
          </div>
          <p className="pg-price">{s.priceFrom ? <>From <strong>{s.priceFrom}</strong></> : "Custom quote"} · Tailored to your goals · No long lock-ins</p>
        </header>

        {/* Local intro */}
        <section className="pg-section">
          <p className="pg-lead">{s.intro}</p>
          <p className="pg-body">
            {`In ${c.name}, the opportunity is real. `}{c.marketInsight}
          </p>
        </section>

        {/* Deliverables */}
        <section className="pg-section">
          <h2>{`What our ${s.label} in ${c.name} include`}</h2>
          <div className="pg-grid">
            {s.deliverables.map((d) => (
              <div key={d.title} className="pg-card">
                <h3>{d.title}</h3>
                <p>{d.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Process */}
        <section className="pg-section">
          <h2>{`Our ${s.name} process`}</h2>
          <div className="pg-steps">
            {s.process.map((p, i) => (
              <div key={p.title} className="pg-step">
                <div className="pg-step-num">{i + 1}</div>
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Why us, localised */}
        <section className="pg-section">
          <h2>{`Why ${c.name} businesses choose TechGeekStudio`}</h2>
          <p className="pg-body">{c.whyUs}</p>
          <ul className="pg-why">
            {s.why.map((w) => <li key={w}>{w}</li>)}
          </ul>

          {c.localChallenges && c.localChallenges.length > 0 && (
            <div className="pg-grid pg-grid-2" style={{ marginTop: "1.5rem" }}>
              {c.localChallenges.slice(0, 3).map((ch) => (
                <div key={ch.title} className="pg-card">
                  <h3>{ch.title}</h3>
                  <p>{ch.description}</p>
                </div>
              ))}
            </div>
          )}

          {c.commercialHubs && c.commercialHubs.length > 0 && (
            <p className="pg-body" style={{ marginTop: "1.25rem" }}>
              {`We work with businesses across ${c.name} — including `}{c.commercialHubs.slice(0, 6).join(", ")}
              {` — and the ${(c.industries || []).slice(0, 4).join(", ")} sectors.`}
            </p>
          )}
        </section>

        {/* Stats */}
        {c.stats && c.stats.length > 0 && (
          <section className="pg-section">
            <div className="pg-stats">
              {c.stats.slice(0, 4).map((st) => (
                <div key={st.label} className="pg-stat">
                  <div className="pg-stat-v">{st.value}</div>
                  <div className="pg-stat-l">{st.label}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* FAQ */}
        <section className="pg-section">
          <h2>{`${s.name} in ${c.name} — FAQs`}</h2>
          <div className="pg-faq">
            {faqs.map((f) => (
              <details key={f.question} className="pg-faq-item">
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Internal links */}
        <section className="pg-section pg-links">
          <div>
            <h3>{`Other services in ${c.name}`}</h3>
            <ul>
              {otherServices.map((os) => (
                <li key={os.slug}>
                  {isIndexedPair(os.slug, c.slug)
                    ? <Link href={`/services/${os.slug}/${c.slug}`}>{`${os.label} in ${c.name}`}</Link>
                    : <Link href={`/services/${os.slug}`}>{os.label}</Link>}
                </li>
              ))}
              <li><Link href={`/locations/${c.slug}`}>{`Digital marketing in ${c.name}`}</Link></li>
            </ul>
          </div>
          <div>
            <h3>{`${s.label} in other cities`}</h3>
            <ul>
              {otherCities.map((oc) => (
                <li key={oc.slug}><Link href={`/services/${s.slug}/${oc.slug}`}>{`${s.label} in ${oc.name}`}</Link></li>
              ))}
              <li><Link href={`/services/${s.slug}`}>{`All ${s.name} services →`}</Link></li>
            </ul>
          </div>
        </section>

        <CtaBanner />
      </main>

      <style>{`
        .pg-wrap { max-width: 1100px; margin: 0 auto; padding: 1.5rem 1.25rem 0; color: var(--color-text-primary); }
        .pg-crumbs { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; font-size: 0.8rem; color: var(--color-text-muted); padding: 1rem 0; }
        .pg-crumbs a { color: var(--color-text-secondary); text-decoration: none; }
        .pg-crumbs a:hover { color: var(--color-mint, #2563EB); }
        .pg-crumb-current { color: var(--color-text-primary); }
        .pg-hero { padding: 1.5rem 0 2.5rem; }
        .pg-badge { display: inline-block; background: rgba(37,99,235,0.1); color: #2563EB; border: 1px solid rgba(37,99,235,0.25); border-radius: 100px; padding: 0.3rem 0.9rem; font-size: 0.78rem; font-weight: 700; margin-bottom: 1rem; }
        .pg-hero h1 { font-size: clamp(1.9rem, 5vw, 3rem); line-height: 1.1; margin: 0 0 1rem; }
        .pg-grad { background: linear-gradient(135deg, #4338CA, #2563EB); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
        .pg-sub { font-size: clamp(1rem, 2vw, 1.2rem); color: var(--color-text-secondary); max-width: 680px; line-height: 1.6; margin: 0 0 1.5rem; }
        .pg-cta-row { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1rem; }
        .pg-btn { display: inline-block; padding: 0.8rem 1.6rem; border-radius: 10px; font-weight: 700; font-size: 0.92rem; text-decoration: none; }
        .pg-btn-primary { background: linear-gradient(135deg, #4338CA, #2563EB); color: #fff; }
        .pg-btn-outline { border: 1px solid var(--color-border, rgba(15, 23, 42, 0.15)); color: var(--color-text-primary); }
        .pg-price { font-size: 0.82rem; color: var(--color-text-muted); margin: 0; }
        .pg-price strong { color: #2563EB; }
        .pg-section { padding: 2rem 0; border-top: 1px solid var(--color-border, rgba(15, 23, 42, 0.08)); }
        .pg-section h2 { font-size: clamp(1.4rem, 3vw, 2rem); margin: 0 0 1.25rem; }
        .pg-lead { font-size: 1.05rem; line-height: 1.7; color: var(--color-text-secondary); margin: 0 0 1rem; }
        .pg-body { font-size: 0.95rem; line-height: 1.8; color: var(--color-text-secondary); margin: 0 0 0.5rem; }
        .pg-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; }
        .pg-grid-2 { grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); }
        .pg-card { background: var(--color-bg-card, rgba(15, 23, 42, 0.03)); border: 1px solid var(--color-border, rgba(15, 23, 42, 0.08)); border-radius: 14px; padding: 1.25rem; }
        .pg-card h3 { font-size: 1rem; margin: 0 0 0.5rem; color: var(--color-text-primary); }
        .pg-card p { font-size: 0.86rem; line-height: 1.6; color: var(--color-text-secondary); margin: 0; }
        .pg-steps { display: grid; gap: 1rem; }
        .pg-step { display: flex; gap: 1rem; align-items: flex-start; }
        .pg-step-num { flex-shrink: 0; width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, #4338CA, #2563EB); color: #fff; font-weight: 800; display: flex; align-items: center; justify-content: center; }
        .pg-step h3 { font-size: 1rem; margin: 0 0 0.25rem; }
        .pg-step p { font-size: 0.88rem; color: var(--color-text-secondary); line-height: 1.6; margin: 0; }
        .pg-why { list-style: none; padding: 0; margin: 1rem 0 0; display: grid; gap: 0.6rem; }
        .pg-why li { position: relative; padding-left: 1.6rem; font-size: 0.92rem; color: var(--color-text-secondary); line-height: 1.5; }
        .pg-why li::before { content: "✓"; position: absolute; left: 0; color: #2563EB; font-weight: 800; }
        .pg-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 1rem; }
        .pg-stat { background: var(--color-bg-card, rgba(15, 23, 42, 0.03)); border: 1px solid var(--color-border, rgba(15, 23, 42, 0.08)); border-radius: 14px; padding: 1.25rem; text-align: center; }
        .pg-stat-v { font-size: 1.6rem; font-weight: 800; color: #2563EB; }
        .pg-stat-l { font-size: 0.78rem; color: var(--color-text-secondary); margin-top: 0.25rem; }
        .pg-faq { display: grid; gap: 0.75rem; }
        .pg-faq-item { background: var(--color-bg-card, rgba(15, 23, 42, 0.03)); border: 1px solid var(--color-border, rgba(15, 23, 42, 0.08)); border-radius: 12px; padding: 0.5rem 1.1rem; }
        .pg-faq-item summary { cursor: pointer; font-weight: 600; padding: 0.7rem 0; font-size: 0.95rem; list-style: none; }
        .pg-faq-item summary::-webkit-details-marker { display: none; }
        .pg-faq-item summary::after { content: "+"; float: right; color: #2563EB; font-weight: 800; }
        .pg-faq-item[open] summary::after { content: "−"; }
        .pg-faq-item p { font-size: 0.9rem; line-height: 1.7; color: var(--color-text-secondary); margin: 0 0 0.8rem; }
        .pg-links { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 2rem; }
        .pg-links h3 { font-size: 1rem; margin: 0 0 0.75rem; }
        .pg-links ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.5rem; }
        .pg-links a { color: var(--color-text-secondary); text-decoration: none; font-size: 0.88rem; }
        .pg-links a:hover { color: #2563EB; }
      `}</style>
    </>
  );
}
