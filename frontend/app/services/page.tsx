import type { Metadata } from "next";
import Link from "next/link";
import { customSoftwarePath, technologiesPath } from "@/lib/technology-services";
import CtaBanner from "@/components/sections/CtaBanner";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

export const metadata: Metadata = {
  title: "Digital Marketing Services | SEO, PPC & AI",
  description: "Explore full-stack digital marketing services — SEO, Google Ads, social media, content, AI automation, and web design. For U.S. businesses and other markets, with remote delivery from Delhi.",
  alternates: { canonical: "https://techgeekstudio.com/services" },
  openGraph: {
    title: "Digital Marketing Services | TechGeekStudio",
    description: "SEO, PPC, Social Media, Web Design, AI Automation & AI Agents for U.S. businesses and other markets.",
    url: "https://techgeekstudio.com/services",
    images: [{ url: "https://techgeekstudio.com/og/home.png", width: 1200, height: 630, alt: "TechGeekStudio Services" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Digital Marketing Services | TechGeekStudio",
    description: "SEO, PPC, Social Media, Web Design, and AI Automation for U.S. businesses and other markets.",
    images: ["https://techgeekstudio.com/og/home.png"],
  },
};

const services = [
  {
    slug: "seo",
    color: "#2563EB",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
      </svg>
    ),
    title: "Search Engine Optimization",
    headline: "Build Search Visibility That Converts.",
    desc: "AI-assisted SEO strategies for keywords that actually convert. Technical cleanup, authority-building content, and internal linking that can compound over time.",
    results: ["Technical SEO cleanup", "Content gap roadmap", "Search intent mapping"],
  },
  {
    slug: "ppc",
    color: "#4338CA",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>
      </svg>
    ),
    title: "Pay-Per-Click Advertising",
    headline: "Make Your Ad Budget Work Harder.",
    desc: "Google Ads, Meta Ads, and programmatic advertising managed by certified experts. We don't just spend your budget — we engineer ROAS you can take to your board.",
    results: ["Budget waste audit", "Conversion tracking cleanup", "Creative testing plan"],
  },
  {
    slug: "social-media",
    color: "#7C3AED",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 2H7C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5z"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
      </svg>
    ),
    title: "Social Media Marketing",
    headline: "Turn Followers Into Revenue.",
    desc: "Organic + paid social strategy that builds community, drives engagement, and converts. From content creation to influencer partnerships and paid social amplification.",
    results: ["Content calendar systems", "Creative testing rhythm", "Community-led campaigns"],
  },
  {
    slug: "technical-seo",
    color: "#2563EB",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
      </svg>
    ),
    title: "Technical SEO",
    headline: "Make Every Good Page Crawlable.",
    desc: "Indexing and crawl fixes, Core Web Vitals, structured data and SEO-safe migrations. Technical audits from ₹12,000.",
    results: ["Search Console-led audits", "Fixes by template, not page", "Migrations without traffic loss"],
  },
  {
    slug: "ecommerce-seo",
    color: "#4338CA",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
      </svg>
    ),
    title: "Ecommerce SEO",
    headline: "Rank Categories and Products.",
    desc: "Category and product page SEO, filter and duplicate control, product schema and speed for Shopify, WooCommerce and custom stores.",
    results: ["Keyword-to-category mapping", "Faceted navigation handled", "Organic revenue tracked"],
  },
  {
    slug: "wordpress-development",
    color: "#2563EB",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><path d="M3.5 9h17M3.5 15h17M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>
      </svg>
    ),
    title: "WordPress Development",
    headline: "Fast WordPress Sites Your Team Can Edit.",
    desc: "Custom themes and blocks, WooCommerce, speed and security fixes, migrations and maintenance.",
    results: ["No page-builder bloat", "Tested updates and backups", "Hostinger partner hosting"],
  },
  {
    slug: "lead-generation",
    color: "#4338CA",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 4h18l-7 8v6l-4 2v-8z"/>
      </svg>
    ),
    title: "Lead Generation",
    headline: "More Enquiries, Traced to Their Source.",
    desc: "Search, ads and landing pages that bring buyers in, plus qualification, fast follow-up and reporting that shows which channel produced each lead.",
    results: ["Channel-level lead tracking", "Two-step qualifying forms", "Speed-to-lead follow-up"],
  },
  {
    slug: "web-design",
    color: "#2563EB",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>
      </svg>
    ),
    title: "Website Design",
    headline: "Websites That Convert, Not Just Impress.",
    desc: "Conversion-optimized websites and landing pages built for speed, SEO, and user experience. Every design decision is backed by data and tested for results.",
    results: ["Conversion-first sections", "Core Web Vitals focus", "SEO-ready structure"],
  },
  {
    slug: "web-development",
    color: "#2563EB",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
      </svg>
    ),
    title: "Website Development",
    headline: "Websites and Web Apps Built to Grow.",
    desc: "Next.js, WordPress and Laravel builds, web applications, payment and CRM integrations, and migrations that keep your rankings.",
    results: ["Right platform for your team", "Integrations that remove manual work", "You own the code and hosting"],
  },
  {
    slug: "conversion-rate-optimization",
    color: "#4338CA",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
      </svg>
    ),
    title: "Conversion Rate Optimisation",
    headline: "More Enquiries From Your Traffic.",
    desc: "Research with analytics and recordings, then landing page, form and speed improvements measured against real enquiries.",
    results: ["Tracking you can trust", "Biggest leaks fixed first", "Tests where traffic allows"],
  },
  {
    slug: "marketing-automation",
    color: "#7C3AED",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>
      </svg>
    ),
    title: "Marketing Automation",
    headline: "Every Lead Followed Up, Automatically.",
    desc: "Leads routed into your CRM, scored and followed up by email and WhatsApp, with sales alerts and nurture sequences.",
    results: ["Replies in minutes", "Lead scoring and routing", "Consent and approval guardrails"],
  },
  {
    slug: "content-marketing",
    color: "#4338CA",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
    title: "Content Marketing",
    headline: "Content That Ranks. Content That Sells.",
    desc: "AI-assisted, human-perfected content strategy. Long-form blogs, video scripts, whitepapers, case studies — all designed to drive organic traffic and nurture leads.",
    results: ["Topic cluster planning", "Human-edited AI drafts", "Internal linking briefs"],
  },
  {
    slug: "graphic-design",
    color: "#7C3AED",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>
      </svg>
    ),
    title: "Graphic Design",
    headline: "Design That Speaks Before You Do.",
    desc: "Logos, brand identities, social media graphics, ad creatives, and motion graphics — crafted to make your brand unforgettable and stop the scroll on every platform.",
    results: ["Brand-first creative", "Ad and social formats", "Reusable design systems"],
  },
  {
    slug: "white-label",
    color: "#4338CA",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.59 13.41 13.42 20.6a2 2 0 0 1-2.83 0l-7.18-7.18a2 2 0 0 1-.58-1.41V4a2 2 0 0 1 2-2h8a2 2 0 0 1 1.41.59l6.35 6.35a2 2 0 0 1 0 2.83z"/><circle cx="7.5" cy="6.5" r="1.5"/>
      </svg>
    ),
    title: "White Label SEO & PPC",
    headline: "Delivery Capacity, Under Your Brand.",
    desc: "For agencies and studios that need SEO, Google Ads, content or builds delivered behind their own brand. NDA first, your reports, your client relationship.",
    results: ["Reports in your branding", "No contact with your clients", "Quoted per account"],
  },
  {
    slug: "shopify",
    color: "#2563EB",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>
      </svg>
    ),
    title: "Shopify Development",
    headline: "Shopify Stores That Sell While You Sleep.",
    desc: "Custom themes, app integrations, Shopify Plus, migrations & SEO optimization — blazing-fast stores engineered for conversion and revenue growth.",
    results: ["Conversion-focused PDPs", "Payments and logistics setup", "Speed and SEO foundations"],
  },
  {
    slug: "app-development",
    color: "#4338CA",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>
      </svg>
    ),
    title: "Mobile App Development",
    headline: "Mobile Apps Users Actually Love.",
    desc: "iOS, Android, React Native, and Flutter apps — from startup MVPs to enterprise-grade applications — delivered with exceptional UX and scalable architecture.",
    results: ["MVP scope planning", "Scalable architecture", "UX-led delivery"],
  },
  {
    slug: "ui-ux",
    color: "#7C3AED",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
      </svg>
    ),
    title: "UI / UX Design",
    headline: "Interfaces People Actually Want to Use.",
    desc: "User research, wireframing, prototyping, usability testing, and pixel-perfect UI design. We build design systems developers love and users never want to leave.",
    results: ["UX audit and flows", "Design systems", "Conversion-focused prototypes"],
  },
  {
    slug: "crm",
    color: "#2563EB",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
    title: "CRM Development",
    headline: "CRM Systems That Close More Deals.",
    desc: "Custom CRM development, Salesforce, HubSpot, Zoho customization, and sales automation — built to match your unique sales process and scale your revenue.",
    results: ["Lead pipeline design", "WhatsApp and email flows", "Sales dashboard setup"],
  },
  {
    slug: "cms-development",
    color: "#4338CA",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
      </svg>
    ),
    title: "CMS Development",
    headline: "Content Systems That Scale With You.",
    desc: "WordPress, headless CMS (Sanity, Contentful, Strapi), and custom CMS — giving your team full content control without ever needing a developer for everyday updates.",
    results: ["Editor-friendly content models", "SEO fields built in", "Migration and redirects"],
  },
];

const aiServices = [
  {
    slug: "ai-automation",
    color: "#2563EB",
    badge: "NEW",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a10 10 0 1 0 10 10"/><path d="M22 12 12 2"/><circle cx="12" cy="12" r="3"/><path d="m8 16 1.5-1.5"/><path d="m14.5 9.5 1.5-1.5"/><path d="M16 8h2v2"/>
      </svg>
    ),
    title: "AI Workflow Automation",
    headline: "Automate Everything. Scale Without Limits.",
    desc: "Replace manual work with intelligent AI workflows. We automate lead nurturing, data processing, invoice handling, email sequences, and any repetitive process — saving 40+ hours/week.",
    results: ["Workflow discovery", "Lead follow-up automation", "Human review checkpoints"],
  },
  {
    slug: "ai-agents",
    color: "#4338CA",
    badge: "NEW",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
      </svg>
    ),
    title: "AI Agent Development",
    headline: "Build AI That Works For You 24/7.",
    desc: "Custom AI agents for customer support, sales outreach, research, and any multi-step task. LLM-powered agents that think, decide, and act — without human intervention.",
    results: ["Support and sales agents", "Knowledge-base grounding", "Escalation to humans"],
  },
  {
    slug: "ai-marketing",
    color: "#7C3AED",
    badge: "NEW",
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 20h.01M7 20v-4"/><path d="M12 20v-8"/><path d="M17 20V8"/><path d="M22 4v16"/><path d="M2 14c1.5-2 3-4 6-4s4.5 2 6 2 4.5-4 6-4"/>
      </svg>
    ),
    title: "AI-Powered Marketing",
    headline: "Marketing That Thinks & Learns.",
    desc: "Predictive audience targeting, AI ad creative optimization, dynamic email personalization, and churn prevention — marketing that gets smarter with every campaign.",
    results: ["AI-assisted research", "Ad and email variants", "Campaign insight summaries"],
  },
];

export default function ServicesPage() {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Services", url: "https://techgeekstudio.com/services" },
      ]} />
      <section className="section-padding atlas-services-hero" style={{ background: "var(--color-bg-dark)" }}>
        <div className="container">
          <div style={{ maxWidth: 700 }}>
            <span className="section-label">Our Services</span>
            <h1 style={{ fontSize: "clamp(2rem,4vw,3rem)", fontWeight: 800, margin: "1rem 0" }}>
              Digital Marketing + AI Services. <span className="gradient-text-mint">All Under One Roof.</span>
            </h1>
            <p style={{ fontSize: "1.1rem", color: "var(--color-text-secondary)", lineHeight: 1.7 }}>
              From search visibility to AI-assisted workflows, we connect strategy, execution, and reporting around practical growth.
            </p>
          </div>
        </div>
      </section>

      {/* AI Services — Featured Section */}
      <section className="section-padding" style={{ background: "linear-gradient(135deg, rgba(67,56,202,0.08) 0%, rgba(37,99,235,0.04) 100%)", borderBottom: "1px solid rgba(67,56,202,0.15)" }}>
        <div className="container">
          <div style={{ textAlign: "center", marginBottom: "3rem" }}>
            <span className="section-label" style={{ color: "#4338CA" }}>🤖 New AI Services</span>
            <h2 style={{ fontSize: "clamp(1.5rem,3vw,2.25rem)", fontWeight: 800, margin: "0.75rem 0 0.5rem" }}>
              The Future Is <span className="gradient-text-violet">AI-Powered</span>
            </h2>
            <p style={{ color: "var(--color-text-secondary)", maxWidth: 560, margin: "0 auto" }}>
              We&apos;re not just a marketing agency — we build intelligent AI systems that automate work, accelerate growth, and create unfair competitive advantages.
            </p>
          </div>
          <div className="ai-services-grid">
            {aiServices.map((svc) => (
              <Link key={svc.slug} href={`/services/${svc.slug}`} className="ai-svc-card" style={{ borderColor: `${svc.color}30`, "--ai-color": svc.color } as React.CSSProperties}>
                <div className="ai-svc-card__header">
                  <div className="ai-svc-icon" style={{ background: `${svc.color}15`, color: svc.color }}>{svc.icon}</div>
                  <span className="ai-svc-badge" style={{ background: `${svc.color}20`, color: svc.color }}>{svc.badge}</span>
                </div>
                <h3 className="ai-svc-title">{svc.title}</h3>
                <p className="ai-svc-headline" style={{ color: svc.color }}>{svc.headline}</p>
                <p className="ai-svc-desc">{svc.desc}</p>
                <div className="ai-svc-results">
                  {svc.results.map((r) => (
                    <div key={r} className="ai-result-item">
                      <span style={{ color: svc.color }}>✓</span>
                      <span>{r}</span>
                    </div>
                  ))}
                </div>
                <div className="ai-svc-cta" style={{ color: svc.color }}>Explore Service →</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding" style={{ background: "var(--color-bg)" }}>
        <div className="container">
          <div style={{ marginBottom: "3rem" }}>
            <span className="section-label">Digital Marketing</span>
            <h2 style={{ fontSize: "clamp(1.5rem,3vw,2.25rem)", fontWeight: 800, margin: "0.75rem 0 0.5rem" }}>
              Full-Funnel <span className="gradient-text-mint">Marketing Services</span>
            </h2>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem" }}>
            <Link href={customSoftwarePath} className="btn btn-outline">Custom Dashboards, CRMs &amp; CMSs</Link>
            <Link href={technologiesPath} className="btn btn-outline">Explore Development Technologies</Link>
            <Link href="/services/ai-search-visibility/" className="btn btn-outline">AI Search Visibility Audit</Link>
            <Link href="/services/white-label/" className="btn btn-outline">White Label SEO &amp; PPC</Link>
            <Link href="/us/" className="btn btn-outline">Marketing for U.S. Businesses</Link>
          </div>
          <div className="services-full-list">
            {services.map((svc, i) => (
              <div key={svc.slug} className={`service-row ${i % 2 !== 0 ? "reverse" : ""}`}>
                <div className="service-row__icon-block" style={{ background: `${svc.color}10`, borderColor: `${svc.color}30` }}>
                  <div style={{ color: svc.color }}>{svc.icon}</div>
                </div>
                <div className="service-row__content">
                  <div className="service-row__tag" style={{ color: svc.color }}>Service 0{i + 1}</div>
                  <h2 className="service-row__title">{svc.title}</h2>
                  <h3 className="service-row__headline" style={{ color: svc.color }}>{svc.headline}</h3>
                  <p className="service-row__desc">{svc.desc}</p>
                  <div className="service-row__results">
                    {svc.results.map((r) => (
                      <div key={r} className="result-item">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={svc.color} strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                  <Link href={`/services/${svc.slug}`} className="btn btn-outline" style={{ marginTop: "1.5rem", display: "inline-flex" }}>
                    Learn More About {svc.title} →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding" aria-labelledby="specialist-services-title">
        <div className="container">
          <h2 id="specialist-services-title">Specialist setup and ongoing support</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <Link href="/services/conversion-tracking/" className="card block p-6"><h3>Conversion Tracking & GA4</h3><p>Measurement plans, event setup and validation.</p><span>Explore service →</span></Link>
            <Link href="/services/google-shopping/" className="card block p-6"><h3>Google Shopping & Performance Max</h3><p>Merchant Center, product feeds and paid store growth.</p><span>Explore service →</span></Link>
            <Link href="/services/website-maintenance/" className="card block p-6"><h3>Website Maintenance Plans</h3><p>Takeover reviews, updates and recovery procedures.</p><span>Explore service →</span></Link>
            <Link href="/services/ai-search-visibility/" className="card block p-6"><h3>AI Search Visibility</h3><p>AEO and GEO audits with dated evidence.</p><span>Explore service →</span></Link>
          </div>
        </div>
      </section>

      <CtaBanner />

      <style>{`
        /* AI Services Grid */
        .ai-services-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
        .ai-svc-card { background: var(--color-bg-card); border: 1px solid; border-radius: var(--radius-xl); padding: 2rem; text-decoration: none; display: flex; flex-direction: column; gap: 0.75rem; transition: transform 0.2s, box-shadow 0.2s; }
        .ai-svc-card:hover { transform: translateY(-4px); box-shadow: 0 16px 40px rgba(0,0,0,0.3), 0 0 20px var(--ai-color, rgba(37,99,235,0.1)); }
        .ai-svc-card__header { display: flex; align-items: flex-start; justify-content: space-between; }
        .ai-svc-icon { width: 60px; height: 60px; border-radius: var(--radius-lg); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .ai-svc-badge { font-size: 0.65rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; padding: 0.2rem 0.6rem; border-radius: 100px; }
        .ai-svc-title { font-size: 1.2rem; font-weight: 800; color: var(--color-text-primary); }
        .ai-svc-headline { font-size: 0.875rem; font-weight: 600; }
        .ai-svc-desc { font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.65; flex: 1; }
        .ai-svc-results { display: flex; flex-direction: column; gap: 0.35rem; }
        .ai-result-item { display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem; color: var(--color-text-secondary); }
        .ai-svc-cta { font-size: 0.85rem; font-weight: 600; margin-top: 0.5rem; }
        /* Main Services List */
        .services-full-list { display: flex; flex-direction: column; gap: 5rem; }
        .service-row { display: grid; grid-template-columns: 200px 1fr; gap: 4rem; align-items: center; }
        .service-row.reverse { grid-template-columns: 1fr 200px; }
        .service-row.reverse .service-row__icon-block { order: 2; }
        .service-row__icon-block { width: 200px; height: 200px; border-radius: var(--radius-xl); border: 1px solid; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .service-row__tag { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 0.75rem; }
        .service-row__title { font-size: 1.75rem; font-weight: 800; color: var(--color-text-primary); }
        .service-row__headline { font-size: 1.1rem; font-weight: 600; margin: 0.5rem 0 1rem; }
        .service-row__desc { color: var(--color-text-secondary); line-height: 1.7; max-width: 540px; }
        .service-row__results { display: flex; flex-direction: column; gap: 0.5rem; margin-top: 1.25rem; }
        .result-item { display: flex; align-items: center; gap: 0.5rem; font-size: 0.875rem; color: var(--color-text-secondary); }
        @media(max-width: 1100px) { .ai-services-grid { grid-template-columns: repeat(2, 1fr); } }
        @media(max-width: 900px) { .ai-services-grid { grid-template-columns: 1fr; } .service-row, .service-row.reverse { grid-template-columns: 1fr; } .service-row.reverse .service-row__icon-block { order: 0; } .service-row__icon-block { width: 100px; height: 100px; } }
      `}</style>
    </>
  );
}
