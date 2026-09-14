import Link from "next/link";

interface City {
  name: string;
  country: string;
  flag: string;
  slug?: string;
}

const regions: { label: string; icon: string; cities: City[] }[] = [
  {
    label: "India",
    icon: "🇮🇳",
    cities: [
      { name: "Mumbai", country: "Maharashtra", flag: "🏙️" },
      { name: "Delhi NCR", country: "Delhi", flag: "🏛️" },
      { name: "Bengaluru", country: "Karnataka", flag: "💻" },
      { name: "Hyderabad", country: "Telangana", flag: "🌐" },
      { name: "Chennai", country: "Tamil Nadu", flag: "🌊" },
      { name: "Pune", country: "Maharashtra", flag: "🎓" },
      { name: "Kolkata", country: "West Bengal", flag: "📚" },
      { name: "Ahmedabad", country: "Gujarat", flag: "🏭" },
      { name: "Jaipur", country: "Rajasthan", flag: "🏰" },
      { name: "Surat", country: "Gujarat", flag: "💎" },
      { name: "Chandigarh", country: "Punjab", flag: "🌿" },
      { name: "Lucknow", country: "UP", flag: "🕌" },
    ],
  },
  {
    label: "Middle East",
    icon: "🌍",
    cities: [
      { name: "Dubai", country: "UAE", flag: "🇦🇪" },
      { name: "Abu Dhabi", country: "UAE", flag: "🇦🇪" },
      { name: "Riyadh", country: "Saudi Arabia", flag: "🇸🇦" },
      { name: "Doha", country: "Qatar", flag: "🇶🇦" },
      { name: "Kuwait City", country: "Kuwait", flag: "🇰🇼" },
    ],
  },
  {
    label: "USA & Canada",
    icon: "🌎",
    cities: [
      { name: "New York", country: "USA", flag: "🗽" },
      { name: "San Francisco", country: "USA", flag: "🌉" },
      { name: "Los Angeles", country: "USA", flag: "🎬" },
      { name: "Chicago", country: "USA", flag: "🏙️" },
      { name: "Houston", country: "USA", flag: "🤠" },
      { name: "Toronto", country: "Canada", flag: "🇨🇦" },
    ],
  },
  {
    label: "Europe",
    icon: "🌍",
    cities: [
      { name: "London", country: "UK", flag: "🇬🇧" },
      { name: "Manchester", country: "UK", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
      { name: "Amsterdam", country: "Netherlands", flag: "🇳🇱" },
      { name: "Berlin", country: "Germany", flag: "🇩🇪" },
      { name: "Paris", country: "France", flag: "🇫🇷" },
      { name: "Zurich", country: "Switzerland", flag: "🇨🇭" },
    ],
  },
  {
    label: "Asia Pacific",
    icon: "🌏",
    cities: [
      { name: "Singapore", country: "Singapore", flag: "🇸🇬" },
      { name: "Sydney", country: "Australia", flag: "🇦🇺" },
      { name: "Melbourne", country: "Australia", flag: "🇦🇺" },
      { name: "Auckland", country: "New Zealand", flag: "🇳🇿" },
      { name: "Kuala Lumpur", country: "Malaysia", flag: "🇲🇾" },
      { name: "Bangkok", country: "Thailand", flag: "🇹🇭" },
    ],
  },
];

// JSON-LD LocalBusiness schema for SEO
const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  // Same entity as the layout's organisation node; this adds the areas served.
  "@id": "https://techgeekstudio.com/#organization",
  name: "TechGeekStudio",
  description: "AI-powered digital marketing agency offering SEO, PPC, Social Media, and Web Design services across India and globally.",
  url: "https://techgeekstudio.com",
  telephone: "+91-93542-23369",
  email: "hello@techgeekstudio.com",
  address: {
    "@type": "PostalAddress",
    addressCountry: "IN",
  },
  areaServed: [
    { "@type": "Country", name: "India" },
    { "@type": "Country", name: "United Arab Emirates" },
    { "@type": "Country", name: "United Kingdom" },
    { "@type": "Country", name: "United States" },
    { "@type": "Country", name: "Australia" },
    { "@type": "Country", name: "Singapore" },
    { "@type": "Country", name: "Canada" },
    { "@type": "City", name: "Mumbai" },
    { "@type": "City", name: "Delhi" },
    { "@type": "City", name: "Bengaluru" },
    { "@type": "City", name: "Hyderabad" },
    { "@type": "City", name: "Dubai" },
    { "@type": "City", name: "London" },
    { "@type": "City", name: "New York" },
    { "@type": "City", name: "Singapore" },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Digital Marketing Services",
    itemListElement: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "SEO Services" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "PPC Advertising" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Social Media Marketing" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Web Design & Development" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Content Marketing" } },
    ],
  },
};

export default function ServiceAreasSection() {
  return (
    <section className="areas-section section" id="service-areas" aria-labelledby="areas-heading">
      {/* LocalBusiness Schema for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />

      <div className="container">
        <div className="section-label">Global Reach</div>
        <h2 className="section-title" id="areas-heading">
          Serving Clients <span className="gradient-text">Worldwide</span>
        </h2>
        <p className="section-subtitle">
          India-first digital marketing support for teams that need practical SEO, PPC, social, and website growth systems. We work remotely with Indian and international clients across key markets.
        </p>

        {/* Stats bar */}
        <div className="areas-stats">
          {[
            { value: "India", label: "Primary Market" },
            { value: "Remote", label: "Delivery Model" },
            { value: "Global", label: "Client Support" },
            { value: "B2B + D2C", label: "Best Fit" },
          ].map((s) => (
            <div key={s.label} className="areas-stat">
              <div className="areas-stat__value">{s.value}</div>
              <div className="areas-stat__label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Region grids */}
        <div className="areas-regions">
          {regions.map((region) => (
            <div key={region.label} className="areas-region">
              <div className="areas-region__header">
                <span className="areas-region__icon">{region.icon}</span>
                <span className="areas-region__label">{region.label}</span>
              </div>
              <div className="areas-cities">
                {region.cities.map((city) => (
                  <div key={city.name} className="city-chip">
                    <span className="city-flag">{city.flag}</span>
                    <div>
                      <div className="city-name">{city.name}</div>
                      <div className="city-country">{city.country}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* SEO text block with city+service keywords for Google */}
        <div className="areas-seo-text">
          <p>
            <strong>Digital Marketing Agency in India:</strong> We provide SEO, PPC, Social Media Marketing, and Web Design services in{" "}
            <Link href="/contact">Mumbai</Link>,{" "}
            <Link href="/contact">Delhi</Link>,{" "}
            <Link href="/contact">Bengaluru</Link>,{" "}
            <Link href="/contact">Hyderabad</Link>,{" "}
            <Link href="/contact">Chennai</Link>,{" "}
            <Link href="/contact">Pune</Link>,{" "}
            <Link href="/contact">Ahmedabad</Link>,{" "}
            <Link href="/contact">Kolkata</Link>, Jaipur, Surat, Chandigarh, and Lucknow.
            We also serve clients in{" "}
            <Link href="/contact">Dubai</Link>,{" "}
            <Link href="/contact">London</Link>,{" "}
            <Link href="/contact">New York</Link>, and{" "}
            <Link href="/contact">Singapore</Link>.
          </p>
        </div>

        <div className="areas-cta">
          <p className="areas-cta__text">Don&apos;t see your city? We work remotely worldwide.</p>
          <Link href="/contact" className="btn btn-primary">Get a Free Consultation →</Link>
        </div>
      </div>

      <style>{`
        .areas-section {
          padding: var(--section-padding) 0;
          background: linear-gradient(180deg, var(--color-bg-dark) 0%, rgba(67,56,202,0.04) 50%, var(--color-bg-dark) 100%);
          position: relative;
          overflow: hidden;
        }
        .areas-section::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 800px;
          height: 800px;
          background: radial-gradient(circle, rgba(37,99,235,0.04) 0%, transparent 60%);
          pointer-events: none;
        }
        .areas-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1px;
          background: var(--color-border);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          overflow: hidden;
          margin: 2.5rem 0 3rem;
        }
        .areas-stat {
          padding: 1.5rem;
          background: var(--color-bg-card);
          text-align: center;
        }
        .areas-stat__value {
          font-size: clamp(1.5rem, 3vw, 2rem);
          font-weight: 800;
          font-family: var(--font-display);
          background: var(--gradient-text);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.25rem;
        }
        .areas-stat__label {
          font-size: 0.8rem;
          color: var(--color-text-muted);
          font-weight: 500;
        }
        .areas-regions {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
          margin-bottom: 2rem;
        }
        .areas-region {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          padding: 1.5rem;
          transition: border-color 0.2s, transform 0.2s;
        }
        .areas-region:hover {
          border-color: rgba(37,99,235,0.3);
          transform: translateY(-2px);
        }
        .areas-region__header {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          margin-bottom: 1.25rem;
          padding-bottom: 0.875rem;
          border-bottom: 1px solid var(--color-border);
        }
        .areas-region__icon { font-size: 1.25rem; }
        .areas-region__label {
          font-size: 0.9rem;
          font-weight: 700;
          color: var(--color-text-primary);
          letter-spacing: -0.01em;
        }
        .areas-cities {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .city-chip {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          padding: 0.4rem 0.625rem;
          border-radius: var(--radius-md);
          transition: background 0.15s;
          cursor: default;
        }
        .city-chip:hover { background: rgba(37,99,235,0.05); }
        .city-flag { font-size: 1rem; flex-shrink: 0; }
        .city-name {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--color-text-primary);
          line-height: 1.2;
        }
        .city-country {
          font-size: 0.7rem;
          color: var(--color-text-muted);
          line-height: 1.2;
        }
        .areas-seo-text {
          padding: 1.25rem 1.5rem;
          background: rgba(37,99,235,0.03);
          border: 1px solid rgba(37,99,235,0.12);
          border-radius: var(--radius-lg);
          margin-bottom: 2rem;
          font-size: 0.8rem;
          color: var(--color-text-muted);
          line-height: 1.7;
        }
        .areas-seo-text strong { color: var(--color-text-secondary); }
        .areas-seo-text a {
          color: var(--color-mint);
          text-decoration: none;
          font-weight: 500;
        }
        .areas-seo-text a:hover { text-decoration: underline; }
        .areas-cta {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          flex-wrap: wrap;
        }
        .areas-cta__text {
          font-size: 1rem;
          color: var(--color-text-secondary);
          margin: 0;
        }
        /* ── Responsive ── */
        @media (max-width: 1100px) {
          .areas-regions { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 768px) {
          .areas-stats { grid-template-columns: repeat(2, 1fr); }
          .areas-regions { grid-template-columns: 1fr; }
          .areas-cta { flex-direction: column; align-items: flex-start; gap: 1rem; }
        }
        @media (max-width: 480px) {
          .areas-stats { grid-template-columns: repeat(2, 1fr); }
          .areas-stat { padding: 1rem; }
        }
      `}</style>
    </section>
  );
}
