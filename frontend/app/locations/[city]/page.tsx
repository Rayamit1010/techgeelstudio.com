import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getCityData, getAllCitySlugs } from "@/lib/location-data";
import { PROG_SERVICES } from "@/lib/programmatic-data";
import FAQSection from "@/components/sections/FAQSection";
import CtaBanner from "@/components/sections/CtaBanner";
import { jsonLd } from "@/lib/seo";

interface Props {
  params: Promise<{ city: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllCitySlugs().map((city) => ({ city }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city } = await params;
  const data = getCityData(city);
  if (!data) return { title: "Location Not Found" };

  return {
    title: `Digital Marketing Agency in ${data.name}`,
    description: `${data.heroSubline} Trusted by businesses in ${data.name}. Get a free digital marketing consultation today.`,
    keywords: [
      `digital marketing agency ${data.name}`,
      `SEO company ${data.name}`,
      `PPC agency ${data.name}`,
      `social media marketing ${data.name}`,
      `web design ${data.name}`,
      `best digital marketing ${data.name} ${data.country}`,
    ],
    openGraph: {
      title: `Digital Marketing Agency in ${data.name} | TechGeekStudio`,
      description: data.heroSubline,
      url: `https://techgeekstudio.com/locations/${data.slug}`,
      images: [
        {
          url: "https://techgeekstudio.com/og/home.png",
          width: 1200,
          height: 630,
          alt: `Digital Marketing Agency in ${data.name}`,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `Digital Marketing Agency in ${data.name} | TechGeekStudio`,
      description: data.heroSubline,
      images: ["https://techgeekstudio.com/og/home.png"],
    },
    alternates: {
      canonical: `https://techgeekstudio.com/locations/${data.slug}`,
    },
  };
}

export default async function LocationPage({ params }: Props) {
  const { city } = await params;
  const data = getCityData(city);
  if (!data) notFound();

  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `https://techgeekstudio.com/locations/${data.slug}#professionalservice`,
    name: "TechGeekStudio",
    url: `https://techgeekstudio.com/locations/${data.slug}`,
    telephone: "+91-93542-23369",
    email: "hello@techgeekstudio.com",
    description: data.heroSubline,
    serviceType: `Digital Marketing Services in ${data.name}`,
    geo: {
      "@type": "GeoCoordinates",
      latitude: data.lat,
      longitude: data.lng,
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: data.name,
      addressCountry: data.countryCode,
    },
    areaServed: [
      { "@type": "City", name: data.name },
      { "@type": "Country", name: data.country },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Digital Marketing Services",
      itemListElement: data.services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.name },
      })),
    },
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Digital Marketing Services in ${data.name}`,
    description: data.heroSubline,
    serviceType: "Digital Marketing",
    areaServed: {
      "@type": "City",
      name: data.name,
    },
    provider: {
      "@type": "Organization",
      "@id": "https://techgeekstudio.com/#organization",
      name: "TechGeekStudio",
      url: "https://techgeekstudio.com",
    },
    url: `https://techgeekstudio.com/locations/${data.slug}`,
  };

  const regionColors: Record<string, string> = {
    india: "#2563EB",
    "middle-east": "#4338CA",
    "usa-canada": "#7C3AED",
    europe: "#2563EB",
    "asia-pacific": "#4338CA",
  };
  const accentColor = regionColors[data.region] || "#2563EB";

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
      { "@type": "ListItem", position: 2, name: "Locations", item: "https://techgeekstudio.com/locations" },
      { "@type": "ListItem", position: 3, name: data.name, item: `https://techgeekstudio.com/locations/${data.slug}` },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: (data.faqs ?? [
      { question: `How does TechGeekStudio help businesses in ${data.name}?`, answer: `We provide full-stack digital marketing services tailored to the ${data.name} market including SEO, PPC, social media, and web design.` },
      { question: `What digital marketing services do you offer in ${data.name}?`, answer: `We offer SEO, Google Ads & PPC, Social Media Marketing, Web Design & Development, Content Marketing, Graphic Design, and AI-powered marketing automation in ${data.name}.` },
      { question: `How much does digital marketing cost for ${data.name} businesses?`, answer: `Our pricing starts from ₹15,000/month for starter packages. Contact us for a custom quote tailored to your ${data.name} business.` },
    ]).map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(schema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }}
      />

      {/* ─── HERO ─────────────────────────────────────────────────────────────── */}
      <section
        style={{
          background: "var(--color-bg-dark)",
          padding: "clamp(80px,12vw,140px) 0 clamp(60px,8vw,100px)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Background glow */}
        <div style={{
          position: "absolute", top: "20%", left: "50%",
          transform: "translateX(-50%)",
          width: "60vw", height: "40vw",
          background: `radial-gradient(ellipse, ${accentColor}08 0%, transparent 70%)`,
          pointerEvents: "none",
        }} />

        <div className="container" style={{ position: "relative", zIndex: 1 }}>
          {/* Breadcrumb */}
          <nav style={{ marginBottom: "2rem" }} aria-label="Breadcrumb">
            <ol style={{ display: "flex", gap: "0.5rem", alignItems: "center", listStyle: "none", fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>
              <li><Link href="/" style={{ color: "var(--color-text-secondary)", textDecoration: "none" }}>Home</Link></li>
              <li style={{ opacity: 0.4 }}>›</li>
              <li><Link href="/locations" style={{ color: "var(--color-text-secondary)", textDecoration: "none" }}>Locations</Link></li>
              <li style={{ opacity: 0.4 }}>›</li>
              <li style={{ color: accentColor }}>{data.name}</li>
            </ol>
          </nav>

          {/* Region badge */}
          <span
            style={{
              display: "inline-block",
              padding: "4px 14px",
              borderRadius: "100px",
              border: `1px solid ${accentColor}40`,
              background: `${accentColor}10`,
              color: accentColor,
              fontSize: "0.75rem",
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              marginBottom: "1.5rem",
            }}
          >
            📍 {data.regionLabel} · {data.country}
          </span>

          <h1
            style={{
              fontSize: "clamp(2rem, 5vw, 3.5rem)",
              fontWeight: 800,
              lineHeight: 1.1,
              marginBottom: "1.25rem",
              maxWidth: 700,
            }}
          >
            {data.heroHeadline.split(data.name).map((part, i, arr) => (
              i < arr.length - 1 ? (
                <span key={i}>{part}<span style={{ color: accentColor }}>{data.name}</span></span>
              ) : <span key={i}>{part}</span>
            ))}
          </h1>

          <p
            style={{
              fontSize: "1.15rem",
              color: "var(--color-text-secondary)",
              lineHeight: 1.7,
              maxWidth: 640,
              marginBottom: "2.5rem",
            }}
          >
            {data.heroSubline}
          </p>

          {/* Stats */}
          <div
            style={{
              display: "flex",
              gap: "2rem",
              flexWrap: "wrap",
              marginBottom: "2.5rem",
            }}
          >
            {data.stats.map((stat) => (
              <div key={stat.label}>
                <div style={{ fontSize: "1.75rem", fontWeight: 800, color: accentColor, lineHeight: 1 }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", marginTop: "0.25rem" }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <Link href="/contact" className="btn btn-primary">
              Get Free {data.name} Consultation →
            </Link>
            <Link href="/pricing" className="btn btn-ghost">
              View Pricing
            </Link>
          </div>
        </div>
      </section>

      {((data.growthMoves && data.growthMoves.length > 0) || (data.localChallenges && data.localChallenges.length > 0) || (data.commercialHubs && data.commercialHubs.length > 0)) && (
        <section
          style={{
            background: "var(--color-bg-dark)",
            padding: "clamp(60px,8vw,100px) 0",
            borderTop: "1px solid var(--color-border)",
          }}
        >
          <div className="container">
            <span className="section-label">Local Growth Strategy</span>
            <h2 style={{ fontSize: "clamp(1.75rem,3.5vw,2.5rem)", fontWeight: 800, margin: "1rem 0 2.5rem", maxWidth: 760 }}>
              What it really takes to grow in <span style={{ color: accentColor }}>{data.name}</span>
            </h2>

            {data.growthMoves && data.growthMoves.length > 0 && (
              <div className="loc-ops-grid" style={{ marginBottom: data.localChallenges?.length ? "2rem" : "0" }}>
                {data.growthMoves.map((move) => (
                  <div key={move.title} className="loc-ops-card">
                    <div style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: accentColor, marginBottom: "0.75rem" }}>
                      Growth Move
                    </div>
                    <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.75rem" }}>{move.title}</h3>
                    <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.7, margin: 0 }}>{move.description}</p>
                  </div>
                ))}
              </div>
            )}

            {data.localChallenges && data.localChallenges.length > 0 && (
              <div className="loc-ops-grid">
                {data.localChallenges.map((challenge) => (
                  <div key={challenge.title} className="loc-ops-card" style={{ borderColor: `${accentColor}18` }}>
                    <div style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--color-text-muted)", marginBottom: "0.75rem" }}>
                      Common Challenge
                    </div>
                    <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.75rem" }}>{challenge.title}</h3>
                    <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.7, margin: 0 }}>{challenge.description}</p>
                  </div>
                ))}
              </div>
            )}

            {data.commercialHubs && data.commercialHubs.length > 0 && (
              <div style={{ marginTop: "2rem" }}>
                <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--color-text-primary)", marginBottom: "1rem" }}>
                  Commercial hubs and buyer pockets we map messaging around
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                  {data.commercialHubs.map((hub) => (
                    <span
                      key={hub}
                      style={{
                        padding: "8px 16px",
                        borderRadius: "999px",
                        border: `1px solid ${accentColor}25`,
                        background: `${accentColor}08`,
                        color: "var(--color-text-secondary)",
                        fontSize: "0.85rem",
                      }}
                    >
                      {hub}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ─── MARKET INSIGHT ──────────────────────────────────────────────────── */}
      <section
        style={{
          background: "var(--color-bg-card)",
          padding: "clamp(40px,6vw,60px) 0",
          borderTop: "1px solid var(--color-border)",
          borderBottom: "1px solid var(--color-border)",
        }}
      >
        <div className="container">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "auto 1fr",
              gap: "2rem",
              alignItems: "center",
              maxWidth: 900,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: `${accentColor}15`,
                border: `1px solid ${accentColor}30`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.5rem",
                flexShrink: 0,
              }}
            >
              📊
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: accentColor, marginBottom: "0.5rem" }}>
                {data.name} Market Insight
              </div>
              <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.7, margin: 0 }}>
                {data.marketInsight}
              </p>
            </div>
          </div>
        </div>
      </section>

      {data.relatedLinks && data.relatedLinks.length > 0 && (
        <section
          style={{
            background: "var(--color-bg-card)",
            padding: "clamp(48px,7vw,72px) 0",
            borderTop: "1px solid var(--color-border)",
            borderBottom: "1px solid var(--color-border)",
          }}
        >
          <div className="container">
            <span className="section-label">Next Best Step</span>
            <h2 style={{ fontSize: "clamp(1.5rem,3vw,2.1rem)", fontWeight: 800, margin: "1rem 0 1.5rem", maxWidth: 620 }}>
              Continue your {data.name} growth research
            </h2>
            <div style={{ display: "grid", gap: "1rem" }}>
              {data.relatedLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "1rem",
                    padding: "1rem 1.25rem",
                    borderRadius: "var(--radius-lg)",
                    border: `1px solid ${accentColor}22`,
                    background: `${accentColor}08`,
                    textDecoration: "none",
                    color: "var(--color-text-primary)",
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{item.label}</span>
                  <span style={{ color: accentColor }}>Open →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Specialised, city-specific service pages */}
      <section style={{ padding: "clamp(48px,7vw,72px) 0", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container">
          <span className="section-label">Services in {data.name}</span>
          <h2 style={{ fontSize: "clamp(1.5rem,3vw,2.1rem)", fontWeight: 800, margin: "1rem 0 1.5rem", maxWidth: 620 }}>
            Explore our services for {data.name} businesses
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem" }}>
            {PROG_SERVICES.map((svc) => (
              <Link
                key={svc.slug}
                href={`/services/${svc.slug}/${data.slug}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "1rem 1.25rem",
                  borderRadius: "var(--radius-lg)",
                  border: `1px solid ${accentColor}22`,
                  background: `${accentColor}08`,
                  textDecoration: "none",
                  color: "var(--color-text-primary)",
                }}
              >
                <span style={{ fontSize: "1.4rem" }}>{svc.emoji}</span>
                <span style={{ fontWeight: 600, fontSize: "0.92rem" }}>{svc.label} in {data.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SERVICES ──────────────────────────────────────────────────────────── */}
      <section
        style={{
          background: "var(--color-bg-dark)",
          padding: "clamp(60px,8vw,100px) 0",
        }}
      >
        <div className="container">
          <span className="section-label">Services in {data.name}</span>
          <h2 style={{ fontSize: "clamp(1.75rem,3.5vw,2.5rem)", fontWeight: 800, margin: "1rem 0 3rem", maxWidth: 600 }}>
            Digital Marketing Services We Offer in{" "}
            <span style={{ color: accentColor }}>{data.name}</span>
          </h2>

          <div
            className="loc-services-grid"
            style={{ "--loc-accent": accentColor } as React.CSSProperties}
          >
            {data.services.map((svc) => (
              <div
                key={svc.name}
                className="loc-svc-card"
                style={{ border: `1px solid ${accentColor}15` }}
              >
                <div style={{ fontSize: "1.75rem", marginBottom: "1rem" }}>{svc.icon}</div>
                <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.75rem", color: "var(--color-text-primary)" }}>
                  {svc.name}
                </h3>
                <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)", lineHeight: 1.6, margin: 0 }}>
                  {svc.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── WHY US ────────────────────────────────────────────────────────────── */}
      <section
        style={{
          background: "var(--color-bg-card)",
          padding: "clamp(60px,8vw,100px) 0",
          borderTop: "1px solid var(--color-border)",
        }}
      >
        <div className="container">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "4rem",
              alignItems: "center",
            }}
          >
            <div>
              <span className="section-label">Why TechGeekStudio for {data.name}</span>
              <h2 style={{ fontSize: "clamp(1.5rem,3vw,2.25rem)", fontWeight: 800, margin: "1rem 0 1.5rem" }}>
                The {data.name} Market Experts
              </h2>
              <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.8, marginBottom: "2rem", fontSize: "1.05rem" }}>
                {data.whyUs}
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {[
                  `Local market expertise in ${data.name}`,
                  `${data.language} audience targeting`,
                  `${data.timezone} timezone alignment`,
                  `${data.currency}-denominated reporting`,
                  "AI-powered strategy & automation",
                  "Dedicated account manager",
                ].map((point) => (
                  <div key={point} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={accentColor} strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span style={{ fontSize: "0.9rem", color: "var(--color-text-secondary)" }}>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonial */}
            <div
              style={{
                background: `linear-gradient(135deg, ${accentColor}08, rgba(67,56,202,0.05))`,
                border: `1px solid ${accentColor}20`,
                borderRadius: "var(--radius-xl)",
                padding: "2.5rem",
              }}
            >
              <div style={{ fontSize: "3rem", color: accentColor, lineHeight: 1, marginBottom: "1rem", opacity: 0.6 }}>&ldquo;</div>
              <p
                style={{
                  fontSize: "1.05rem",
                  lineHeight: 1.7,
                  color: "var(--color-text-primary)",
                  fontStyle: "italic",
                  marginBottom: "1.5rem",
                }}
              >
                {data.testimonial.quote}
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    background: `${accentColor}20`,
                    border: `2px solid ${accentColor}40`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.1rem",
                    flexShrink: 0,
                  }}
                >
                  {data.testimonial.author.charAt(0)}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--color-text-primary)" }}>
                    {data.testimonial.author}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: accentColor }}>
                    {data.testimonial.company}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <style>{`
          @media (max-width: 768px) {
            section > .container > div[style*="grid-template-columns: 1fr 1fr"] {
              grid-template-columns: 1fr !important;
              gap: 2rem !important;
            }
          }
        `}</style>
      </section>

      {/* ─── INDUSTRIES ────────────────────────────────────────────────────────── */}
      <section
        style={{
          background: "var(--color-bg-dark)",
          padding: "clamp(60px,8vw,100px) 0",
        }}
      >
        <div className="container">
          <span className="section-label">Industries We Serve in {data.name}</span>
          <h2 style={{ fontSize: "clamp(1.5rem,3vw,2.25rem)", fontWeight: 800, margin: "1rem 0 2.5rem" }}>
            Every Major Industry in <span style={{ color: accentColor }}>{data.name}</span>
          </h2>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.75rem",
            }}
          >
            {data.industries.map((industry) => (
              <span
                key={industry}
                style={{
                  padding: "8px 20px",
                  borderRadius: "100px",
                  border: `1px solid ${accentColor}25`,
                  background: `${accentColor}08`,
                  color: "var(--color-text-secondary)",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                }}
              >
                {industry}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FREE TOOLS & GUIDES (planning resources + internal links) ─────────── */}
      <section style={{ padding: "clamp(48px,7vw,72px) 0", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container">
          <span className="section-label">Free Resources</span>
          <h2 style={{ fontSize: "clamp(1.5rem,3vw,2.1rem)", fontWeight: 800, margin: "1rem 0 0.5rem", maxWidth: 640 }}>
            Plan your {data.name} growth with free tools
          </h2>
          <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.7, margin: "0 0 1.75rem", maxWidth: 620 }}>
            Practical calculators and guides to size the opportunity before you spend a rupee — no signup required.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "1rem" }}>
            {[
              { href: "/tools/seo-roi-calculator", label: "SEO ROI Calculator", note: "Estimate returns on organic search" },
              { href: "/tools/cost-per-lead-calculator", label: "Cost Per Lead Calculator", note: "Your CPL, CAC and ROAS" },
              { href: "/tools/ad-budget-calculator", label: "Ad Budget Calculator", note: "Split Google vs Meta spend" },
              { href: "/tools/ai-agent-savings-calculator", label: "AI Savings Calculator", note: "ROI of automating repetitive work" },
              { href: "/guides/how-much-does-seo-cost-in-india", label: "How Much Does SEO Cost?", note: "Honest 2026 India pricing guide" },
              { href: "/guides/seo-vs-ppc", label: "SEO vs PPC", note: "Which is right for your business" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: "flex", flexDirection: "column", gap: "0.35rem",
                  padding: "1.1rem 1.25rem", borderRadius: "var(--radius-lg)",
                  border: `1px solid ${accentColor}22`, background: `${accentColor}08`,
                  textDecoration: "none", color: "var(--color-text-primary)",
                }}
              >
                <span style={{ fontWeight: 700, fontSize: "0.95rem" }}>{item.label}</span>
                <span style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>{item.note}</span>
                <span style={{ fontSize: "0.8rem", color: accentColor, fontWeight: 600, marginTop: "0.1rem" }}>Open →</span>
              </Link>
            ))}
          </div>
          <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap", marginTop: "1.5rem" }}>
            <Link href="/tools" style={{ color: accentColor, fontWeight: 600, fontSize: "0.9rem", textDecoration: "none" }}>All free tools →</Link>
            <Link href="/guides" style={{ color: accentColor, fontWeight: 600, fontSize: "0.9rem", textDecoration: "none" }}>All guides →</Link>
          </div>
        </div>
      </section>

      {/* ─── FAQ ───────────────────────────────────────────────────────────────── */}
      <FAQSection
        faqs={data.faqs ?? [
          { question: `How does TechGeekStudio help businesses in ${data.name}?`, answer: `We provide full-stack digital marketing services tailored to the ${data.name} market — including SEO targeting ${data.name}-specific keywords, PPC campaigns optimized for ${data.currency} ad spend, social media strategies aligned with ${data.name}'s audience culture, and web design built for local conversion patterns. ${data.whyUs}` },
          { question: `Do you have clients in ${data.name}?`, answer: `Yes, we have worked with ${data.stats[0].value} ${data.name} clients across multiple industries including ${data.industries.slice(0, 3).join(", ")}. Our ${data.name} results include ${data.stats[1].value} campaign ROI and ${data.stats[2].value} traffic growth.` },
          { question: `What digital marketing services do you offer in ${data.name}?`, answer: `We offer all core digital marketing services in ${data.name}: SEO, Google Ads & PPC, Social Media Marketing (${data.services.slice(0, 2).map(s => s.name).join(", ")}), Web Design & Development, Content Marketing, Graphic Design, and AI-powered marketing automation.` },
          { question: `How much does digital marketing cost for ${data.name} businesses?`, answer: `Our pricing for ${data.name} businesses starts from ₹15,000/month (approx. ${data.currency === 'AED' ? 'AED 650' : data.currency === 'USD' ? '$180' : data.currency === 'GBP' ? '£140' : data.currency === 'EUR' ? '€165' : data.currency === 'AUD' ? 'AUD 270' : data.currency === 'SGD' ? 'SGD 240' : data.currency === 'CAD' ? 'CAD 225' : '₹15,000'}/month) for starter packages. Pricing depends on the services and scope required. Contact us for a custom quote tailored to your ${data.name} business.` },
          { question: `How soon can I see results in ${data.name}?`, answer: `Results timelines for ${data.name} businesses: PPC campaigns show leads within 48–72 hours of launch. Social media engagement grows within 30 days. SEO results are typically visible in 90–120 days. We share weekly progress reports so you always know exactly how your ${data.name} campaigns are performing.` },
        ]}
        title={`Digital Marketing ${data.name} — FAQs`}
        subtitle={`Common questions about our digital marketing services in ${data.name}, ${data.country}.`}
        pageSlug={`locations/${data.slug}`}
      />

      <CtaBanner />

      <style>{`
        .loc-services-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1.5rem;
        }
        .loc-svc-card {
          padding: 1.75rem;
          border-radius: var(--radius-lg);
          background: var(--color-bg-card);
          transition: border-color 0.25s, transform 0.25s, box-shadow 0.25s;
        }
        .loc-svc-card:hover {
          border-color: var(--loc-accent) !important;
          transform: translateY(-3px);
          box-shadow: 0 12px 32px rgba(0,0,0,0.2);
        }
        .loc-ops-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 1rem;
        }
        .loc-ops-card {
          padding: 1.5rem;
          border-radius: var(--radius-lg);
          border: 1px solid var(--color-border);
          background: var(--color-bg-card);
        }
        @media (max-width: 768px) {
          .loc-services-grid { grid-template-columns: 1fr; }
          .loc-ops-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  );
}
