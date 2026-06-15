import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getIndustryData, getAllIndustrySlugs } from "@/lib/industry-data";
import FAQSection from "@/components/sections/FAQSection";
import CtaBanner from "@/components/sections/CtaBanner";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllIndustrySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = getIndustryData(slug);
  if (!data) return { title: "Industry Not Found" };

  const url = `https://techgeekstudio.com/industries/${data.slug}`;
  return {
    title: `Digital Marketing for ${data.name} | TechGeekStudio`,
    description: data.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      title: data.metaTitle,
      description: data.metaDescription,
      url,
      images: [{ url: "https://techgeekstudio.com/og/home.png", width: 1200, height: 630, alt: `Digital Marketing for ${data.name}` }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: data.metaTitle,
      description: data.metaDescription,
      images: ["https://techgeekstudio.com/og/home.png"],
    },
  };
}

export default async function IndustryPage({ params }: Props) {
  const { slug } = await params;
  const data = getIndustryData(slug);
  if (!data) notFound();

  const accent = data.color;
  const url = `https://techgeekstudio.com/industries/${data.slug}`;

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Digital Marketing for ${data.name}`,
    description: data.metaDescription,
    serviceType: `${data.name} Digital Marketing`,
    areaServed: { "@type": "Country", name: "India" },
    provider: {
      "@type": "Organization",
      "@id": "https://techgeekstudio.com/#organization",
      name: "TechGeekStudio",
      url: "https://techgeekstudio.com",
    },
    url,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
      { "@type": "ListItem", position: 2, name: "Industries", item: "https://techgeekstudio.com/industries" },
      { "@type": "ListItem", position: 3, name: data.name, item: url },
    ],
  };

  return (
    <>
      {/* Service + BreadcrumbList JSON-LD. FAQPage schema is emitted by <FAQSection> below — not duplicated here. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* ─── HERO ─────────────────────────────────────────────────────────── */}
      <section style={{ background: "var(--color-bg-dark)", padding: "clamp(80px,12vw,140px) 0 clamp(60px,8vw,100px)", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)", width: "60vw", height: "40vw", background: `radial-gradient(ellipse, ${accent}0F 0%, transparent 70%)`, pointerEvents: "none" }} />

        <div className="container" style={{ position: "relative", zIndex: 1 }}>
          <nav style={{ marginBottom: "2rem" }} aria-label="Breadcrumb">
            <ol style={{ display: "flex", gap: "0.5rem", alignItems: "center", listStyle: "none", fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>
              <li><Link href="/" style={{ color: "var(--color-text-secondary)", textDecoration: "none" }}>Home</Link></li>
              <li style={{ opacity: 0.4 }}>›</li>
              <li><Link href="/industries" style={{ color: "var(--color-text-secondary)", textDecoration: "none" }}>Industries</Link></li>
              <li style={{ opacity: 0.4 }}>›</li>
              <li style={{ color: accent }}>{data.name}</li>
            </ol>
          </nav>

          <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "4px 14px", borderRadius: "100px", border: `1px solid ${accent}40`, background: `${accent}10`, color: accent, fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "1.5rem" }}>
            <span style={{ fontSize: "1rem" }}>{data.icon}</span> {data.badge}
          </span>

          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 800, lineHeight: 1.12, marginBottom: "1.25rem", maxWidth: 820 }}>
            {data.heroHeadline.split(data.name).map((part, i, arr) => (
              i < arr.length - 1
                ? <span key={i}>{part}<span style={{ color: accent }}>{data.name}</span></span>
                : <span key={i}>{part}</span>
            ))}
          </h1>

          <p style={{ fontSize: "1.15rem", color: "var(--color-text-secondary)", lineHeight: 1.7, maxWidth: 680, marginBottom: "2.5rem" }}>
            {data.heroSubline}
          </p>

          <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", marginBottom: "2.5rem" }}>
            {data.stats.map((stat) => (
              <div key={stat.label}>
                <div style={{ fontSize: "1.75rem", fontWeight: 800, color: accent, lineHeight: 1 }}>{stat.value}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", marginTop: "0.25rem" }}>{stat.label}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <Link href="/contact" className="btn btn-primary">Get Free {data.name} Consultation →</Link>
            <Link href="/free-audit" className="btn btn-ghost">Get a Free Audit</Link>
          </div>
        </div>
      </section>

      {/* ─── INTRO ─────────────────────────────────────────────────────────── */}
      <section style={{ background: "var(--color-bg-card)", padding: "clamp(40px,6vw,64px) 0", borderTop: "1px solid var(--color-border)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container">
          <p style={{ fontSize: "1.1rem", color: "var(--color-text-secondary)", lineHeight: 1.8, maxWidth: 860, margin: 0 }}>
            {data.intro}
          </p>
        </div>
      </section>

      {/* ─── CHALLENGES + APPROACH ─────────────────────────────────────────── */}
      <section style={{ background: "var(--color-bg-dark)", padding: "clamp(60px,8vw,100px) 0" }}>
        <div className="container">
          <span className="section-label">The {data.name} Growth Problem</span>
          <h2 style={{ fontSize: "clamp(1.75rem,3.5vw,2.5rem)", fontWeight: 800, margin: "1rem 0 2.5rem", maxWidth: 760 }}>
            What holds <span style={{ color: accent }}>{data.name}</span> brands back — and how we fix it
          </h2>

          <div className="ind-detail-grid" style={{ marginBottom: "2.5rem" }}>
            {data.challenges.map((c) => (
              <div key={c.title} className="ind-detail-card" style={{ borderColor: "var(--color-border)" }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-text-muted)", marginBottom: "0.75rem" }}>Common Challenge</div>
                <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.6rem" }}>{c.title}</h3>
                <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.7, margin: 0, fontSize: "0.9rem" }}>{c.description}</p>
              </div>
            ))}
          </div>

          <div className="ind-detail-grid">
            {data.approach.map((a) => (
              <div key={a.title} className="ind-detail-card" style={{ borderColor: `${accent}20`, background: `${accent}06` }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: accent, marginBottom: "0.75rem" }}>How We Help</div>
                <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.6rem" }}>{a.title}</h3>
                <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.7, margin: 0, fontSize: "0.9rem" }}>{a.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SERVICES ──────────────────────────────────────────────────────── */}
      <section style={{ background: "var(--color-bg-card)", padding: "clamp(60px,8vw,100px) 0", borderTop: "1px solid var(--color-border)" }}>
        <div className="container">
          <span className="section-label">Services for {data.name}</span>
          <h2 style={{ fontSize: "clamp(1.75rem,3.5vw,2.5rem)", fontWeight: 800, margin: "1rem 0 3rem", maxWidth: 640 }}>
            What we do for <span style={{ color: accent }}>{data.name}</span> businesses
          </h2>

          <div className="ind-svc-grid" style={{ "--ind-accent": accent } as React.CSSProperties}>
            {data.services.map((svc) => (
              <div key={svc.name} className="ind-svc-card" style={{ border: `1px solid ${accent}15` }}>
                <div style={{ fontSize: "1.75rem", marginBottom: "1rem" }}>{svc.icon}</div>
                <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.6rem", color: "var(--color-text-primary)" }}>{svc.name}</h3>
                <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", lineHeight: 1.6, margin: 0 }}>{svc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── MARKET INSIGHT ────────────────────────────────────────────────── */}
      <section style={{ background: "var(--color-bg-dark)", padding: "clamp(40px,6vw,60px) 0" }}>
        <div className="container">
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "1.5rem", alignItems: "center", maxWidth: 920, padding: "1.75rem", borderRadius: "var(--radius-xl)", border: `1px solid ${accent}20`, background: `linear-gradient(135deg, ${accent}08, rgba(123,47,255,0.04))` }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: `${accent}15`, border: `1px solid ${accent}30`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", flexShrink: 0 }}>📊</div>
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: accent, marginBottom: "0.5rem" }}>{data.name} Market Insight</div>
              <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.7, margin: 0 }}>{data.marketInsight}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── RESULTS + TESTIMONIAL ─────────────────────────────────────────── */}
      <section style={{ background: "var(--color-bg-card)", padding: "clamp(60px,8vw,100px) 0", borderTop: "1px solid var(--color-border)" }}>
        <div className="container">
          <div className="ind-proof-grid">
            <div>
              <span className="section-label">Proven Results</span>
              <h2 style={{ fontSize: "clamp(1.5rem,3vw,2.25rem)", fontWeight: 800, margin: "1rem 0 1.5rem" }}>
                Outcomes for {data.name} clients
              </h2>
              <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.8, marginBottom: "2rem", fontSize: "1.05rem" }}>{data.results}</p>
              <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
                {data.stats.map((stat) => (
                  <div key={stat.label}>
                    <div style={{ fontSize: "1.6rem", fontWeight: 800, color: accent, lineHeight: 1 }}>{stat.value}</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--color-text-secondary)", marginTop: "0.25rem" }}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: `linear-gradient(135deg, ${accent}08, rgba(123,47,255,0.05))`, border: `1px solid ${accent}20`, borderRadius: "var(--radius-xl)", padding: "2.5rem" }}>
              <div style={{ fontSize: "3rem", color: accent, lineHeight: 1, marginBottom: "1rem", opacity: 0.6 }}>&ldquo;</div>
              <p style={{ fontSize: "1.05rem", lineHeight: 1.7, color: "var(--color-text-primary)", fontStyle: "italic", marginBottom: "1.5rem" }}>{data.testimonial.quote}</p>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: `${accent}20`, border: `2px solid ${accent}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem", flexShrink: 0 }}>
                  {data.testimonial.author.charAt(0)}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--color-text-primary)" }}>{data.testimonial.author}</div>
                  <div style={{ fontSize: "0.8rem", color: accent }}>{data.testimonial.company}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── RELATED SERVICES ──────────────────────────────────────────────── */}
      <section style={{ background: "var(--color-bg-dark)", padding: "clamp(48px,7vw,72px) 0" }}>
        <div className="container">
          <span className="section-label">Explore the Services</span>
          <h2 style={{ fontSize: "clamp(1.5rem,3vw,2.1rem)", fontWeight: 800, margin: "1rem 0 1.5rem", maxWidth: 620 }}>
            The capabilities behind our {data.name} work
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem" }}>
            {data.relatedServices.map((item) => (
              <Link key={item.href} href={item.href} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", padding: "1rem 1.25rem", borderRadius: "var(--radius-lg)", border: `1px solid ${accent}22`, background: `${accent}08`, textDecoration: "none", color: "var(--color-text-primary)" }}>
                <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>{item.label}</span>
                <span style={{ color: accent }}>→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQ (FAQSection emits FAQPage schema) ─────────────────────────── */}
      <FAQSection
        faqs={data.faqs}
        title={`Digital Marketing for ${data.name} — FAQs`}
        subtitle={`Common questions about how we help ${data.name} businesses grow.`}
        pageSlug={`industries/${data.slug}`}
      />

      <CtaBanner />

      <style>{`
        .ind-detail-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; }
        .ind-detail-card { padding: 1.5rem; border-radius: var(--radius-lg); border: 1px solid var(--color-border); background: var(--color-bg-card); }
        .ind-svc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.5rem; }
        .ind-svc-card { padding: 1.75rem; border-radius: var(--radius-lg); background: var(--color-bg-dark); transition: border-color 0.25s, transform 0.25s, box-shadow 0.25s; }
        .ind-svc-card:hover { border-color: var(--ind-accent) !important; transform: translateY(-3px); box-shadow: 0 12px 32px rgba(0,0,0,0.2); }
        .ind-proof-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: center; }
        @media (max-width: 768px) {
          .ind-detail-grid { grid-template-columns: 1fr; }
          .ind-svc-grid { grid-template-columns: 1fr; }
          .ind-proof-grid { grid-template-columns: 1fr; gap: 2rem; }
        }
      `}</style>
    </>
  );
}
