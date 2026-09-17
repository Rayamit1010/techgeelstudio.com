import type { Metadata } from "next";
import Link from "next/link";
import CtaBanner from "@/components/sections/CtaBanner";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

export const metadata: Metadata = {
  title: "Digital Marketing Agency Locations",
  description: "TechGeekStudio is a Delhi-based digital marketing agency serving Delhi, Noida, Gurugram, Mumbai, Bangalore and other Indian cities, plus remote clients abroad. Find the page for your city.",
  keywords: ["digital marketing agency locations", "digital marketing India", "digital marketing Delhi", "digital marketing Mumbai", "digital marketing Bangalore"],
  alternates: { canonical: "https://techgeekstudio.com/locations" },
  openGraph: {
    title: "Digital Marketing Agency Locations | TechGeekStudio",
    description: "Delhi-based, serving Delhi NCR in person and businesses across India and abroad remotely.",
    url: "https://techgeekstudio.com/locations",
    images: [{ url: "https://techgeekstudio.com/og/home.png", width: 1200, height: 630, alt: "TechGeekStudio Locations" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Digital Marketing Agency Locations | TechGeekStudio",
    description: "Delhi-based, serving Delhi NCR in person and businesses across India and abroad remotely.",
    images: ["https://techgeekstudio.com/og/home.png"],
  },
};

const locationGroups = [
  {
    region: "🇮🇳 India",
    color: "#2563EB",
    cities: [
      { slug: "mumbai", name: "Mumbai", desc: "India's financial capital" },
      { slug: "delhi", name: "Delhi", desc: "Our home base in East Delhi" },
      { slug: "bangalore", name: "Bangalore", desc: "India's Silicon Valley" },
      { slug: "hyderabad", name: "Hyderabad", desc: "IT & pharma powerhouse" },
      { slug: "chennai", name: "Chennai", desc: "Automotive & IT capital" },
      { slug: "pune", name: "Pune", desc: "Growing startup ecosystem" },
      { slug: "ahmedabad", name: "Ahmedabad", desc: "Gujarat's business capital" },
      { slug: "kolkata", name: "Kolkata", desc: "Eastern India's gateway" },
      { slug: "noida", name: "Noida", desc: "NCR's IT & startup hub" },
      { slug: "gurugram", name: "Gurugram", desc: "NCR's corporate & real estate hub" },
    ],
  },
];

export default function LocationsPage() {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Locations", url: "https://techgeekstudio.com/locations" },
      ]} />
      {/* Hero */}
      <section className="section-padding" style={{ background: "var(--color-bg-dark)" }}>
        <div className="container">
          <span className="section-label">Service Locations</span>
          <h1 style={{ fontSize: "clamp(2rem,4.5vw,3.25rem)", fontWeight: 800, margin: "1rem 0 1.25rem", maxWidth: 700 }}>
            AI-Powered Digital Marketing.{" "}
            <span className="gradient-text-mint">Everywhere You Need It.</span>
          </h1>
          <p style={{ fontSize: "1.1rem", color: "var(--color-text-secondary)", lineHeight: 1.7, maxWidth: 600, marginBottom: "2rem" }}>
            From Indian startups to international teams, we support SEO, PPC, content, and website growth remotely across key markets.
          </p>
          <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
            {[
              { value: "India", label: "Primary Market" },
              { value: "Remote", label: "Delivery Model" },
              { value: "SEO + PPC", label: "Core Channels" },
              { value: "AI", label: "Workflow Support" },
            ].map((stat) => (
              <div key={stat.label}>
                <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "#2563EB" }}>{stat.value}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Location Groups */}
      <section className="section-padding" style={{ background: "var(--color-bg)" }}>
        <div className="container">
          {locationGroups.map((group) => (
            <div key={group.region} style={{ marginBottom: "3.5rem" }}>
              <h2
                style={{
                  fontSize: "1.25rem",
                  fontWeight: 700,
                  color: group.color,
                  marginBottom: "1.5rem",
                  paddingBottom: "0.75rem",
                  borderBottom: `1px solid ${group.color}20`,
                }}
              >
                {group.region}
              </h2>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                  gap: "1rem",
                }}
              >
                {group.cities.map((city) => (
                  <Link
                    key={city.slug}
                    href={`/locations/${city.slug}`}
                    className="loc-city-link"
                    style={{ "--loc-color": group.color } as React.CSSProperties}
                  >
                    <div
                      className="loc-city-card"
                      style={{ border: `1px solid ${group.color}18` }}
                    >
                      <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--color-text-primary)", marginBottom: "0.5rem" }}>
                        {city.name}
                      </h3>
                      <p style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", margin: "0 0 1rem" }}>
                        {city.desc}
                      </p>
                      <span className="loc-city-cta" style={{ color: group.color }}>
                        View Services →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <CtaBanner />

      <style>{`
        .loc-city-link { text-decoration: none; display: block; }
        .loc-city-card {
          padding: 1.5rem;
          border-radius: var(--radius-md);
          background: var(--color-bg-card);
          transition: border-color 0.25s, transform 0.25s, box-shadow 0.25s;
          cursor: pointer;
        }
        .loc-city-link:hover .loc-city-card {
          border-color: var(--loc-color) !important;
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.2);
        }
        .loc-city-cta { font-size: 0.75rem; font-weight: 600; }
      `}</style>
    </>
  );
}
