"use client";
import Link from "next/link";

const industries = [
  {
    slug: "property-management", icon: "▤", title: "Property Management",
    subtitle: "Win more property-owner inquiries", color: "#20523e",
    desc: "SEO, Google Ads and property management website design for U.S. companies looking for landlord and owner leads.",
    services: ["Owner Lead Generation", "Local SEO", "Google Ads", "Website Design"],
  },
  {
    slug: "property-maintenance", icon: "◇", title: "Property Maintenance",
    subtitle: "Get service calls and requests for bids", color: "#20523e",
    desc: "Marketing for U.S. maintenance contractors, handyman companies and rental turnover teams that want work in their actual service areas.",
    services: ["Local SEO", "Google Ads", "Estimate Requests", "CRM Follow-Up"],
  },
  {
    slug: "real-estate",
    icon: "🏢",
    title: "Real Estate",
    subtitle: "More Qualified Leads, Lower CPL",
    color: "#2563EB",
    desc: "From property portals to luxury developer sites — AI-powered SEO, PPC, and CRM automation that fills your pipeline with serious buyers.",
    services: ["Local SEO & GMB", "Google & Meta Ads", "Custom CRM", "Lead Scoring AI", "Landing Pages"],
  },
  {
    slug: "ecommerce",
    icon: "🛒",
    title: "E-Commerce & D2C",
    subtitle: "Scale Revenue Without Scaling Headcount",
    color: "#4338CA",
    desc: "Shopify development, performance marketing, and AI automation that turns browsers into buyers and buyers into loyal customers.",
    services: ["Shopify Development", "Performance SEO", "Meta & Google Ads", "WhatsApp Automation", "Email Flows"],
  },
  {
    slug: "local-businesses",
    icon: "📍",
    title: "Local Businesses",
    subtitle: "More Calls, Bookings and Walk-ins",
    color: "#2563EB",
    desc: "Clinics, salons, restaurants, coaching centres and home services: Google Business Profile, reviews, local ads and tracked enquiries.",
    services: ["Google Business Profile", "Review Growth", "Local Search Ads", "Website & Landing Pages", "WhatsApp Follow-Up"],
  },
  {
    slug: "healthcare",
    icon: "🏥",
    title: "Healthcare & Clinics",
    subtitle: "More Patients, Zero Cold Calls",
    color: "#7C3AED",
    desc: "Local SEO, GMB optimization, and automated patient nurture flows that put your clinic at the top of search and keep appointment books full.",
    services: ["Local SEO", "GMB Optimization", "Review Management", "Booking Automation", "Healthcare Content"],
  },
  {
    slug: "saas",
    icon: "⚙️",
    title: "SaaS & Tech",
    subtitle: "Lower CAC. Higher LTV. Faster Growth.",
    color: "#2563EB",
    desc: "Full-funnel marketing automation, SEO, and AI-powered retention systems built specifically for SaaS businesses fighting for market share.",
    services: ["SaaS SEO", "Product-Led Growth", "Marketing Automation", "AI Retention Engine", "Analytics"],
  },
  {
    slug: "education",
    icon: "🎓",
    title: "Education & EdTech",
    subtitle: "More Enrollments, Lower Acquisition Cost",
    color: "#4338CA",
    desc: "Lead generation, content marketing, and conversion optimization for coaching institutes, online courses, and EdTech platforms.",
    services: ["Search Ads", "Landing Page Optimization", "SEO", "Email Nurture", "WhatsApp Automation"],
  },
  {
    slug: "automotive",
    icon: "🚗",
    title: "Automotive & Services",
    subtitle: "Premium Clients, Predictable Revenue",
    color: "#7C3AED",
    desc: "Google Ads, local SEO, and conversion optimization for car dealerships, detailing studios, service centers, and auto accessories brands.",
    services: ["Google Ads", "Local SEO", "Landing Pages", "Review Management", "CRM Integration"],
  },
  {
    slug: "hospitality",
    icon: "🏨",
    title: "Hospitality & Travel",
    subtitle: "More Direct Bookings, Less OTA Commission",
    color: "#2563EB",
    desc: "SEO, paid campaigns, and email automation that fill rooms and villas with direct bookings — cutting OTA dependency.",
    services: ["Travel SEO", "Google Ads", "Meta Campaigns", "Direct Booking Optimization", "Email Automation"],
  },
  {
    slug: "manufacturing",
    icon: "🏭",
    title: "Manufacturing & B2B",
    subtitle: "Generate B2B Leads at Scale",
    color: "#4338CA",
    desc: "Content marketing, LinkedIn advertising, and SEO strategies that put your manufacturing capabilities in front of the right procurement teams.",
    services: ["B2B SEO", "LinkedIn Ads", "Content Strategy", "Lead Generation", "Website Development"],
  },
];

export default function IndustriesClient() {
  return (
    <div>
      {/* Hero */}
      <section className="ind-hero">
        <div className="container">
          <span className="section-label">Industry Expertise</span>
          <h1>We Speak Your <span className="gradient-text-mint">Industry&apos;s Language</span></h1>
          <p className="ind-hero__sub">
            Generic marketing doesn&apos;t work. We build strategies that understand your sector&apos;s unique buyer journey, competition, and conversion dynamics.
          </p>
          <div className="ind-hero__stats">
            <div><span>{industries.length}</span><label>Core Sectors</label></div>
            <div><span>20+</span><label>Projects Delivered</label></div>
            <div><span>16</span><label>Cities Served</label></div>
          </div>
        </div>
      </section>

      {/* Industries Grid */}
      <section className="ind-grid-section">
        <div className="container">
          <div className="ind-grid">
            {industries.map((ind) => (
              <div key={ind.slug} className="ind-card">
                <div className="ind-card__header">
                  <span className="ind-icon">{ind.icon}</span>
                  <div>
                    <h2 className="ind-card__title">
                      <Link href={`/industries/${ind.slug}`}>{ind.title}</Link>
                    </h2>
                    <p className="ind-card__subtitle">{ind.subtitle}</p>
                  </div>
                </div>
                <p className="ind-card__desc">{ind.desc}</p>
                <div className="ind-services">
                  {ind.services.map(s => <span key={s} className="ind-service-tag">{s}</span>)}
                </div>
                <div className="ind-card__links">
                  <Link href={`/industries/${ind.slug}`} className="ind-cta-link">
                    See how we grow {ind.title} →
                  </Link>
                  <Link href="/free-audit" className="ind-audit-link">
                    Get a free {ind.title} audit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="ind-cta-section">
        <div className="container">
          <div className="ind-cta">
            <h2>Your Industry Isn&apos;t on the List? <span className="gradient-text-violet">We Still Work With You.</span></h2>
            <p>Our frameworks adapt to any sector. If your business has customers, we can help you get more of them.</p>
            <div className="ind-cta__btns">
              <Link href="/contact" className="btn btn-primary">Talk to a Specialist</Link>
              <Link href="/portfolio" className="btn btn-outline">See Our Work</Link>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .ind-hero { padding: clamp(80px, 10vw, 100px) 0 clamp(40px, 6vw, 60px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); text-align: center; }
        .ind-hero h1 { font-size: clamp(2rem, 4vw, 3.2rem); margin: 0.75rem 0 1.25rem; }
        .ind-hero__sub { font-size: 1.05rem; color: var(--color-text-secondary); max-width: 560px; margin: 0 auto 2.5rem; line-height: 1.7; }
        .ind-hero__stats { display: flex; justify-content: center; gap: clamp(1rem,4vw,2.5rem); flex-wrap: wrap; }
        .ind-hero__stats > div { text-align: center; }
        .ind-hero__stats span { display: block; font-size: clamp(1.8rem, 3vw, 2.4rem); font-weight: 700; color: #20523e; }
        .ind-hero__stats label { font-size: 0.8rem; color: var(--color-text-secondary); }
        .ind-grid-section { padding: clamp(56px, 8vw, 80px) 0; }
        .ind-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 305px), 1fr)); gap: 1.5rem; }
        @media (max-width: 720px) { .ind-grid { grid-template-columns: 1fr; } }
        .ind-card {
          background: rgba(15, 23, 42, 0.03); border: 1px solid rgba(15, 23, 42, 0.07);
          border-radius: 20px; padding: clamp(1rem,3vw,2rem);
          display: flex; flex-direction: column; gap: 1.25rem;
          transition: border-color 0.25s, transform 0.25s;
        }
        .ind-card:hover, .ind-card:focus-within { border-color: #789580; }
        .ind-card__header { display: flex; align-items: flex-start; gap: 1rem; }
        .ind-icon { font-size: 2rem; line-height: 1; flex-shrink: 0; }
        .ind-card__title { font-size: 1.2rem; font-weight: 700; margin: 0 0 2px; color: var(--color-text-primary); }
        .ind-card__subtitle { font-size: 0.82rem; font-weight: 600; margin: 0; }
        .ind-card__desc { font-size: 0.88rem; color: var(--color-text-secondary); line-height: 1.65; margin: 0; flex: 1; }
        .ind-services { display: flex; flex-wrap: wrap; gap: 6px; }
        .ind-service-tag { font-size: 0.72rem; background: rgba(32,82,62,0.08); border: 1px solid rgba(32,82,62,0.18); color: #20523e; border-radius: 20px; padding: 3px 10px; }
        .ind-card__title a { color: inherit; text-decoration: none; transition: color 0.2s; }
        .ind-card__title a:hover { color: #20523e; }
        .ind-card__links a { display: inline-flex; align-items: center; min-height: 44px; }
        .ind-card__links { display: flex; flex-direction: column; gap: 5px; border-top: 1px solid rgba(15, 23, 42, 0.05); padding-top: 1rem; }
        .ind-cta-link { font-size: 0.85rem; font-weight: 600; color: #20523e; text-decoration: none; }
        .ind-cta-link:hover { text-decoration: underline; }
        .ind-audit-link { font-size: 0.76rem; color: var(--color-text-secondary); text-decoration: none; }
        .ind-audit-link:hover { color: var(--color-text-primary); text-decoration: underline; }
        .ind-cta-section { padding: clamp(56px, 8vw, 80px) 0; }
        .ind-cta { text-align: center; max-width: 640px; margin: 0 auto; }
        .ind-cta h2 { font-size: clamp(1.6rem, 3vw, 2.4rem); margin-bottom: 1rem; }
        .ind-cta p { color: var(--color-text-secondary); font-size: 1rem; margin-bottom: 2rem; line-height: 1.6; }
        .ind-cta__btns { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }
      `}</style>
    </div>
  );
}
