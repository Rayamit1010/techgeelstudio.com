"use client";
import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import CtaBanner from "@/components/sections/CtaBanner";

/* ── Types ── */
interface PortfolioItem {
  id: number;
  slug: string;
  title: string;
  short_description: string;
  category: string;
  featured_image: string | null;
  results_summary: string | null;
  tags: string[] | null;
}

/* Map a raw API portfolio item (service_type slug, challenge, thumbnail…) onto
   the shape the cards render. Shared by the server-fetched initial data and the
   client-side refresh fallback. */
const SERVICE_TYPE_MAP: Record<string, string> = {
  seo: "SEO", ppc: "PPC", "social-media": "Social Media", "web-design": "Web Design",
  "content-marketing": "Content Marketing", "graphic-design": "Web Design", shopify: "Shopify",
  "app-development": "App Development", crm: "AI & Automation", "cms-development": "Web Design",
  "ui-ux": "Web Design", "ai-agents": "AI & Automation", "ai-automation": "AI & Automation", "ai-marketing": "SEO",
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeItem(raw: any): PortfolioItem {
  const serviceType = raw.service_type || raw.category || "";
  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.title,
    short_description: raw.short_description || raw.challenge?.slice(0, 130) || "",
    category: SERVICE_TYPE_MAP[serviceType] || raw.category || "SEO",
    featured_image: raw.featured_image || raw.thumbnail || raw.hero_image || null,
    results_summary: raw.results_summary || null,
    tags: raw.tags || [],
  };
}

interface WebsiteShowcase {
  id: number;
  name: string;
  url: string;
  description: string;
  category: string;
  tags: string[];
  color: string;
  technology: string;
  businessCategory: string;
}

/* ── Category config ── */
const CATEGORY_CONFIG: Record<string, { color: string; icon: string }> = {
  "SEO":               { color: "#2563EB", icon: "🔍" },
  "PPC":               { color: "#4338CA", icon: "📣" },
  "Social Media":      { color: "#7C3AED", icon: "📱" },
  "Web Design":        { color: "#2563EB", icon: "🌐" },
  "Content Marketing": { color: "#4338CA", icon: "✍️" },
  "App Development":   { color: "#7C3AED", icon: "📲" },
  "Shopify":           { color: "#2563EB", icon: "🛍️" },
  "AI & Automation":   { color: "#4338CA", icon: "🤖" },
};

/* ── Fallback case studies ── */
const FALLBACK_CASES: PortfolioItem[] = [
  { id: 1, slug: "healthcare-seo", title: "Healthcare SEO: Technical Cleanup", short_description: "SEO overhaul focused on crawlability, content depth, and qualified search demand.", category: "SEO", featured_image: null, results_summary: "Technical audit · Content roadmap · Local visibility", tags: ["Healthcare", "SEO", "Content"] },
  { id: 2, slug: "ecommerce-ppc", title: "E-Commerce PPC: Budget Waste Audit", short_description: "Rebuilt campaign structure, search terms, and conversion tracking for clearer optimization.", category: "PPC", featured_image: null, results_summary: "Tracking cleanup · Search term control · Creative testing", tags: ["E-Commerce", "Google Ads"] },
  { id: 3, slug: "d2c-social", title: "D2C Social: Content System", short_description: "Content pillars, creator-style assets, and paid social testing for a sharper brand engine.", category: "Social Media", featured_image: null, results_summary: "Content pillars · Creative testing · Community playbook", tags: ["D2C", "Instagram"] },
  { id: 4, slug: "legal-seo", title: "Law Firm SEO: Local Lead Flow", short_description: "Local SEO and landing-page improvements designed to drive qualified enquiries.", category: "SEO", featured_image: null, results_summary: "Local SEO · Landing pages · Lead flow", tags: ["Legal", "Local SEO"] },
  { id: 5, slug: "saas-content", title: "SaaS Content: Topic Cluster Plan", short_description: "Content strategy built around topical authority and demo-intent queries.", category: "Content Marketing", featured_image: null, results_summary: "Topic clusters · Content briefs · Internal links", tags: ["SaaS", "Content"] },
  { id: 6, slug: "restaurant-web", title: "Restaurant Website: Conversion Redesign", short_description: "Rebuilt website and landing pages to improve reservation clarity and mobile usability.", category: "Web Design", featured_image: null, results_summary: "Mobile UX · Booking CTA · Speed focus", tags: ["F&B", "CRO"] },
];

/* ── Tech badge config ── */
const TECH_CONFIG: Record<string, { color: string; icon: string }> = {
  "WordPress":    { color: "#21759B", icon: "WP" },
  "Shopify":      { color: "#96BF48", icon: "SH" },
  "Laravel":      { color: "#FF2D20", icon: "LV" },
  "React":        { color: "#61DAFB", icon: "RE" },
  "Next.js":      { color: "#0F172A", icon: "NX" },
  "Custom Code":  { color: "#2563EB", icon: "</>" },
  "Wix":          { color: "#FAAD4D", icon: "WX" },
  "Webflow":      { color: "#4353FF", icon: "WF" },
  "PHP":          { color: "#777BB4", icon: "PHP" },
  "HTML/CSS":     { color: "#E34C26", icon: "H5" },
};

const BIZ_CATEGORIES = ["All", "Real Estate", "E-Commerce", "Technology", "Education", "Finance", "Automotive", "Hospitality", "Healthcare"];

/* ── Real client website showcase ── */
const DEMO_WEBSITES: WebsiteShowcase[] = [
  // ── Real Estate ──
  { id: 1,  name: "Ganga Developers",       url: "https://gangadevelopers.in",          description: "Premium real estate developer in Gurugram — luxury residential projects.", category: "Web Design",      tags: ["Real Estate", "Gurugram"],       color: "#2563EB", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 2,  name: "ROF Developers",         url: "https://rofdevelopers.in",            description: "Leading Gurgaon developer — affordable luxury homes and commercial spaces.", category: "Web Design",      tags: ["Real Estate", "Builder"],        color: "#2563EB", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 3,  name: "ROF Gurugram",           url: "https://rofgurugram.in",              description: "ROF Group Gurugram projects — modern living spaces and smart townships.", category: "SEO",              tags: ["Real Estate", "SEO"],            color: "#2563EB", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 4,  name: "Smartworld India",       url: "https://smartworldindia.com",         description: "Smartworld Developers — next-gen residential and commercial properties.", category: "Web Design",      tags: ["Real Estate", "Premium"],        color: "#2563EB", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 5,  name: "Smartworld Developers",  url: "https://smartworld-developers.in",    description: "Official Smartworld brand site — luxury projects across Gurgaon sectors.", category: "Web Design",      tags: ["Real Estate", "Builder"],        color: "#2563EB", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 6,  name: "M3M Antalya Hills",      url: "https://m3mantalyahills.in",          description: "M3M Antalya Hills Gurugram — Turkish-inspired luxury villas and apartments.", category: "Web Design",      tags: ["Real Estate", "Luxury"],         color: "#2563EB", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 7,  name: "M3M New Launch",         url: "https://m3mnewlaunch.co.in",          description: "M3M Group new project launches — latest residential and commercial offerings.", category: "SEO",              tags: ["Real Estate", "Launch"],         color: "#2563EB", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 8,  name: "M3M The Line",           url: "https://m3m-theline.in",              description: "M3M The Line Sector 72 — iconic commercial hub in the heart of Gurgaon.", category: "Web Design",      tags: ["Real Estate", "Commercial"],     color: "#2563EB", technology: "HTML/CSS",    businessCategory: "Real Estate" },

  // ── E-Commerce (Shopify) ──
  { id: 9,  name: "Opulent Echoes",         url: "https://opulentechoes.com",           description: "Luxury lifestyle e-commerce — curated fashion, accessories and home decor.", category: "Shopify",         tags: ["Fashion", "Lifestyle"],          color: "#2563EB", technology: "Shopify",     businessCategory: "E-Commerce" },
  { id: 10, name: "Monk & Mei",              url: "https://monkandmei.com",              description: "Women's luxury ethnic wear — 48-hour worldwide delivery, wedding & occasion wear.", category: "Shopify",         tags: ["Fashion", "Luxury"],             color: "#4338CA", technology: "Shopify",     businessCategory: "E-Commerce" },
  { id: 11, name: "Fine Silver Jewels",     url: "https://finesilverjewels.com",        description: "925 certified silver jewellery boutique — bridal, festive & everyday pieces from Jaipur.", category: "Shopify",         tags: ["Jewelry", "Silver"],             color: "#2563EB", technology: "Shopify",     businessCategory: "E-Commerce" },
  { id: 12, name: "Label Iris",             url: "https://labeliris.com",               description: "Made-to-order luxury prêt wear — contemporary co-ords, dresses & pant suits for women.", category: "Shopify",         tags: ["Fashion", "Designer"],           color: "#7C3AED", technology: "Shopify",     businessCategory: "E-Commerce" },

  // ── Automotive ──
  { id: 13, name: "AutoNexus",              url: "https://autonexus.in",                description: "Premium car detailing, PPF & ceramic coating studio in Gurgaon — serving luxury cars.", category: "Web Design",      tags: ["Automotive", "Detailing"],       color: "#2563EB", technology: "WordPress",   businessCategory: "Automotive" },
  { id: 14, name: "Detailing Bull",         url: "https://detailingbull.com",           description: "Professional car detailing services — ceramic coating, PPF and interior care.", category: "Web Design",      tags: ["Automotive", "Services"],        color: "#2563EB", technology: "WordPress",   businessCategory: "Automotive" },

  // ── Hospitality ──
  { id: 22, name: "Let's Blujam",           url: "https://letsblujam.com",              description: "Curated luxury holiday villa rentals in Goa — private pools, Airbnb-listed, ₹5K–15K/night.", category: "Web Design",      tags: ["Hospitality", "Goa", "Villas"],  color: "#7C3AED", technology: "WordPress",   businessCategory: "Hospitality" },

  // ── Healthcare ──
  { id: 23, name: "Montrose Pet Clinic",    url: "https://montrosepetclinic.com",       description: "Full-service veterinary clinic in Beaumont, Alberta — built with Next.js for seamless bookings.", category: "Web Design",      tags: ["Healthcare", "Canada", "Vets"],  color: "#4338CA", technology: "Next.js",     businessCategory: "Healthcare" },

  // ── Technology ──
  { id: 15, name: "ShiftKey Labs",          url: "https://shiftkeylabs.ca",             description: "Canadian tech innovation lab — software development and digital solutions.", category: "Web Design",      tags: ["IT Services", "Canada"],         color: "#2563EB", technology: "WordPress",   businessCategory: "Technology" },
  { id: 16, name: "SkillzRevo",             url: "https://skillzrevo.com",              description: "Ed-tech platform revolutionizing skill development with interactive learning.", category: "App Development", tags: ["Ed-Tech", "Platform"],           color: "#7C3AED", technology: "React",       businessCategory: "Education" },

  // ── Education ──
  { id: 17, name: "Verma Driving School",   url: "https://vermadrivingschool.com.au",   description: "Australian driving school — professional driving lessons and license preparation.", category: "Web Design",      tags: ["Driving", "Australia"],          color: "#2563EB", technology: "WordPress",   businessCategory: "Education" },
  { id: 18, name: "Craze Neurons",          url: "https://crazeneurons.com",            description: "Creative education platform — engaging learning experiences for curious minds.", category: "Web Design",      tags: ["Education", "Creative"],         color: "#2563EB", technology: "WordPress",   businessCategory: "Education" },

  // ── Finance ──
  { id: 19, name: "Fin-Trench",             url: "https://fin-trench.com",              description: "Financial services and consulting — smart investment strategies and planning.", category: "Web Design",      tags: ["Finance", "Consulting"],         color: "#2563EB", technology: "WordPress",   businessCategory: "Finance" },
  { id: 20, name: "LedgerPrime",            url: "https://ledgerprime.in",              description: "Professional accounting and bookkeeping services for businesses.", category: "Web Design",      tags: ["Accounting", "Bookkeeping"],     color: "#2563EB", technology: "HTML/CSS",    businessCategory: "Finance" },
  { id: 21, name: "Dollars Accounting",     url: "https://dollarsaccounting.com",       description: "Expert accounting solutions — tax filing, auditing and financial management.", category: "Web Design",      tags: ["Accounting", "Tax"],             color: "#2563EB", technology: "HTML/CSS",    businessCategory: "Finance" },
];

const CASE_FILTERS  = ["All", "SEO", "PPC", "Social Media", "Web Design", "Content Marketing"];
const SITE_FILTERS  = ["All", ...Object.keys(CATEGORY_CONFIG)];

/* ── Component ── */
interface PortfolioClientProps {
  initialCases?: PortfolioItem[] | null;
}

export default function PortfolioClient({ initialCases }: PortfolioClientProps) {
  // Seed from server-fetched cases so the case studies render in the static
  // HTML (crawlable) instead of an empty grid that fills in only after a
  // client-side fetch.
  const [cases, setCases]       = useState<PortfolioItem[]>(initialCases && initialCases.length ? initialCases : FALLBACK_CASES);
  const [caseFilter, setCaseFilter] = useState("All");
  const [siteFilter, setSiteFilter] = useState("All");
  const [bizFilter, setBizFilter]   = useState("All");
  const [activeDevice, setActiveDevice] = useState<Record<number, "laptop" | "mobile">>({});
  const [tab, setTab]           = useState<"cases" | "websites">("cases");
  const [preview, setPreview]   = useState<WebsiteShowcase | null>(null);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeError, setIframeError]   = useState(false);
  const websites = DEMO_WEBSITES;

  // Skip the client fetch when the server already provided cases (avoids an
  // empty-grid flash / overwriting good SSR data). Runs only as a fallback when
  // the build-time fetch came back empty.
  useEffect(() => {
    if (initialCases && initialCases.length > 0) return;
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    fetch(`${BACKEND}/api/portfolio`)
      .then((r) => r.json())
      .then((data) => {
        const list = data?.data || data;
        setCases(Array.isArray(list) && list.length ? list.map(normalizeItem) : FALLBACK_CASES);
      })
      .catch(() => setCases(FALLBACK_CASES));
  }, [initialCases]);

  const openPreview = useCallback((site: WebsiteShowcase) => {
    setPreview(site);
    setIframeLoaded(false);
    setIframeError(false);
    document.body.style.overflow = "hidden";
  }, []);

  const closePreview = useCallback(() => {
    setPreview(null);
    document.body.style.overflow = "";
  }, []);

  const filteredCases   = caseFilter === "All" ? cases : cases.filter((c) => c.category === caseFilter);
  const filteredSites   = websites.filter((s) => {
    if (siteFilter !== "All" && s.category !== siteFilter) return false;
    if (bizFilter !== "All" && s.businessCategory !== bizFilter) return false;
    return true;
  });

  const getDevice = (id: number) => activeDevice[id] || "laptop";

  const getCategoryColor = (cat: string) => CATEGORY_CONFIG[cat]?.color || "#2563EB";
  const getCategoryIcon  = (cat: string) => CATEGORY_CONFIG[cat]?.icon  || "🌐";

  return (
    <>
      {/* ── Hero ── */}
      <section className="pf-hero section-padding">
        <div className="container">
          <div>
            <span className="section-label">Portfolio</span>
            <h1 className="pf-hero__title">
              Results That <span className="gradient-text-mint">Speak for Themselves</span>
            </h1>
            <p className="pf-hero__sub">
              Real clients, real campaigns, real results — and a curated showcase of websites we&apos;ve built and inspired.
            </p>

            {/* Tab switcher */}
            <div className="pf-tabs" role="tablist">
              <button role="tab" aria-selected={tab === "cases"} className={`pf-tab ${tab === "cases" ? "pf-tab--active" : ""}`} onClick={() => setTab("cases")}>
                📊 Case Studies
              </button>
              <button role="tab" aria-selected={tab === "websites"} className={`pf-tab ${tab === "websites" ? "pf-tab--active" : ""}`} onClick={() => setTab("websites")}>
                🌐 Website Showcase
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Case Studies Tab ── */}
      {tab === "cases" && (
        <section className="section-padding" style={{ background: "var(--color-bg)" }}>
          <div className="container">
            {/* Filters */}
            <div className="pf-filters">
              {CASE_FILTERS.map((f) => (
                <button key={f} className={`filter-btn ${f === caseFilter ? "active" : ""}`} onClick={() => setCaseFilter(f)}>
                  {f}
                </button>
              ))}
            </div>

            {/* Grid */}
            <div className="case-grid">
              <>
                {filteredCases.map((item) => {
                  const color = getCategoryColor(item.category);
                  const icon  = getCategoryIcon(item.category);
                  const catSafe = item.category || "?";
                  return (
                    <Link key={item.id} href={`/portfolio/${item.slug}/`} className="case-card" style={{ display: "block", textDecoration: "none", color: "inherit" }}>
                        <div className="case-card__img" style={{ background: `linear-gradient(135deg, ${color}20, var(--color-bg-card))` }}>
                          {item.featured_image
                            ? <Image src={item.featured_image} alt={item.title} width={400} height={300} sizes="(max-width: 768px) 100vw, 33vw" style={{ objectFit: "cover", width: "100%", height: "100%" }} unoptimized />
                            : <div className="case-card__icon" style={{ color }}>{icon}</div>
                          }
                          <span className="case-card__cat-badge" style={{ color, background: `${color}18`, borderColor: `${color}30` }}>
                            {catSafe}
                          </span>
                        </div>
                        <div className="case-card__body">
                          <div className="case-card__tags">
                            {(item.tags || []).slice(0, 3).map((t) => (
                              <span key={t} className="pf-tag">{t}</span>
                            ))}
                          </div>
                          <h3 className="case-card__title">{item.title}</h3>
                          <p className="case-card__desc">{item.short_description}</p>
                          {item.results_summary && (
                            <div className="case-card__results" style={{ borderColor: `${color}30`, background: `${color}08` }}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                              <span>{item.results_summary}</span>
                            </div>
                          )}
                          <div className="case-card__cta" style={{ color }}>
                            View Case Study
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          </div>
                        </div>
                    </Link>
                  );
                })}
              </>
              {filteredCases.length === 0 && (
                <div className="pf-empty">No case studies in this category yet.</div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── Website Showcase Tab ── */}
      {tab === "websites" && (
        <section className="section-padding" style={{ background: "var(--color-bg)" }}>
          <div className="container">
            {/* Filter rows */}
            <div className="ws-filter-rows">
              <div className="ws-filter-row">
                <span className="ws-filter-label">Service</span>
                <div className="pf-filters" style={{ marginBottom: 0 }}>
                  {SITE_FILTERS.filter(f => f === "All" || websites.some(w => w.category === f)).map((f) => (
                    <button key={f} className={`filter-btn ${f === siteFilter ? "active" : ""}`} onClick={() => setSiteFilter(f)}>
                      {f !== "All" && <span>{getCategoryIcon(f)} </span>}{f}
                    </button>
                  ))}
                </div>
              </div>
              <div className="ws-filter-row">
                <span className="ws-filter-label">Industry</span>
                <div className="pf-filters" style={{ marginBottom: 0 }}>
                  {BIZ_CATEGORIES.filter(f => f === "All" || websites.some(w => w.businessCategory === f)).map((f) => (
                    <button key={f} className={`filter-btn ${f === bizFilter ? "active" : ""}`} onClick={() => setBizFilter(f)}>{f}</button>
                  ))}
                </div>
              </div>
            </div>

            {/* Showcase grid */}
            <div className="ws-grid">
              <>
                {filteredSites.map((site) => {
                  const color = getCategoryColor(site.category);
                  const techConf = TECH_CONFIG[site.technology] || { color: "#888", icon: "?" };
                  const device = getDevice(site.id);
                  return (
                    <div key={site.id} className="ws-card">

                      {/* ── Device Preview Area ── */}
                      <div className="ws-card__device-area">
                        {/* Device switcher */}
                        <div className="ws-device-switcher">
                          {(["laptop", "mobile"] as const).map((d) => (
                            <button key={d} className={`ws-device-btn ${device === d ? "ws-device-btn--active" : ""}`} onClick={() => setActiveDevice((p) => ({ ...p, [site.id]: d }))} title={d}>
                              {d === "laptop" && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg>}
                              {d === "mobile" && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12" y2="18"/></svg>}
                            </button>
                          ))}
                        </div>

                        {/* Laptop frame */}
                        {device === "laptop" && (
                          <div className="ws-laptop">
                            <div className="ws-laptop__screen">
                              <div className="ws-laptop__bar">
                                <div className="ws-laptop__dots"><span /><span /><span /></div>
                                <div className="ws-laptop__url">{site.url.replace("https://", "")}</div>
                              </div>
                              <div className="ws-laptop__viewport">
                                <iframe src={site.url} title={site.name} loading="lazy" sandbox="allow-scripts allow-same-origin" />
                              </div>
                            </div>
                            <div className="ws-laptop__base" />
                          </div>
                        )}

                        {/* Mobile frame */}
                        {device === "mobile" && (
                          <div className="ws-mobile">
                            <div className="ws-mobile__notch" />
                            <div className="ws-mobile__screen">
                              <div className="ws-mobile__viewport">
                                <iframe src={site.url} title={site.name} loading="lazy" sandbox="allow-scripts allow-same-origin" />
                              </div>
                            </div>
                            <div className="ws-mobile__bar" />
                          </div>
                        )}
                      </div>

                      {/* ── Card Info ── */}
                      <div className="ws-card__info">
                        <div className="ws-card__badges">
                          <span className="ws-tech-badge" style={{ background: `${techConf.color}18`, color: techConf.color, borderColor: `${techConf.color}35` }}>
                            <span className="ws-tech-icon">{techConf.icon}</span> {site.technology}
                          </span>
                          <span className="ws-biz-badge">{site.businessCategory}</span>
                          <span className="site-cat-badge" style={{ color, background: `${color}15`, borderColor: `${color}30` }}>
                            {getCategoryIcon(site.category)} {site.category}
                          </span>
                        </div>

                        <h3 className="ws-card__name">{site.name}</h3>
                        <p className="ws-card__desc">{site.description}</p>

                        <div className="ws-card__tags">
                          {site.tags.map((t) => <span key={t} className="pf-tag">{t}</span>)}
                        </div>

                        <div className="ws-card__actions">
                          <button className="ws-btn-detail" onClick={() => openPreview(site)}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                            View Details
                          </button>
                          <a href={site.url} target="_blank" rel="noopener noreferrer" className="ws-btn-visit" style={{ borderColor: `${color}40`, color }}>
                            Visit Site
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </>
              {filteredSites.length === 0 && (
                <div className="pf-empty">No websites match your filters.</div>
              )}
            </div>
          </div>
        </section>
      )}

      <CtaBanner />

      {/* ── Website Preview Modal ── */}
      <>
        {preview && (
          <div className="preview-modal" onClick={closePreview}>
            <div className="preview-modal__panel" onClick={(e) => e.stopPropagation()}>

              {/* Modal header — browser chrome */}
              <div className="preview-modal__chrome">
                <div className="site-card__dots">
                  <span style={{ background: "#FF5F57" }} onClick={closePreview} title="Close" />
                  <span style={{ background: "#FEBC2E" }} />
                  <span style={{ background: "#28C840" }} />
                </div>
                <div className="preview-modal__url">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  {preview.url}
                </div>
                <div className="preview-modal__actions">
                  <a href={preview.url} target="_blank" rel="noopener noreferrer" className="preview-modal__goto" style={{ color: getCategoryColor(preview.category) }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                    Go to Website
                  </a>
                  <button className="preview-modal__close" onClick={closePreview}>✕</button>
                </div>
              </div>

              {/* Iframe content */}
              <div className="preview-modal__body">
                {!iframeLoaded && !iframeError && (
                    <div className="preview-modal__loading">
                      <div className="preview-spinner" />
                      <p>Loading {preview.name}…</p>
                      <span>Some websites restrict embedding. Click &quot;Go to Website&quot; to view fully.</span>
                    </div>
                )}
                {iframeError && (
                  <div className="preview-modal__blocked">
                    <div style={{ fontSize: "3rem" }}>🔒</div>
                    <h3>{preview.name} restricts embedding</h3>
                    <p>This website has security settings that prevent previewing in an iframe.</p>
                    <a href={preview.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ marginTop: "1.25rem" }}>
                      Open {preview.name} →
                    </a>
                  </div>
                )}
                <iframe
                  src={preview.url}
                  title={preview.name}
                  className={`preview-iframe ${iframeLoaded && !iframeError ? "preview-iframe--loaded" : ""}`}
                  onLoad={() => setIframeLoaded(true)}
                  onError={() => setIframeError(true)}
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                />
              </div>

              {/* Modal footer */}
              <div className="preview-modal__footer">
                <div>
                  <span className="site-cat-badge" style={{ color: getCategoryColor(preview.category), background: `${getCategoryColor(preview.category)}15`, borderColor: `${getCategoryColor(preview.category)}30` }}>
                    {getCategoryIcon(preview.category)} {preview.category}
                  </span>
                  <span className="preview-modal__site-name">{preview.name}</span>
                </div>
                <a href={preview.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ fontSize: "0.85rem", padding: "0.5rem 1.25rem" }}>
                  Go to Website ↗
                </a>
              </div>
            </div>
          </div>
        )}
      </>

      <style>{`
        /* ── Hero ── */
        .pf-hero { background: var(--color-bg-dark); }
        .pf-hero__title { font-size: clamp(2rem,4vw,3.25rem); font-weight:800; margin:1rem 0; }
        .pf-hero__sub { color:var(--color-text-secondary); font-size:1.05rem; max-width:620px; line-height:1.7; margin-bottom:2rem; }

        /* ── Tabs ── */
        .pf-tabs { display:flex; gap:0.5rem; flex-wrap:wrap; }
        .pf-tab { padding:0.6rem 1.4rem; border-radius:100px; border:1px solid var(--color-border); background:transparent; color:var(--color-text-secondary); cursor:pointer; font-size:0.9rem; font-weight:500; transition:all 0.2s; font-family:inherit; }
        .pf-tab--active { background:var(--color-mint); color:#000; border-color:var(--color-mint); font-weight:700; }
        .pf-tab:not(.pf-tab--active):hover { color:#0F172A; border-color:rgba(15, 23, 42, 0.2); }

        /* ── Filters ── */
        .pf-filters { display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:2.5rem; }
        .filter-btn { padding:0.45rem 1.1rem; border-radius:100px; border:1px solid var(--color-border); background:transparent; color:var(--color-text-secondary); cursor:pointer; font-size:0.825rem; transition:all 0.2s; font-family:inherit; }
        .filter-btn.active { background:var(--color-mint); color:#000; border-color:var(--color-mint); font-weight:700; }
        .filter-btn:hover:not(.active) { color:#0F172A; border-color:rgba(15, 23, 42, 0.2); }

        /* ── Case studies grid ── */
        .case-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:1.5rem; }
        .case-card { background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-lg); overflow:hidden; transition:all 0.3s; cursor:pointer; }
        .case-card:hover { border-color:var(--color-border-glow); transform:translateY(-5px); box-shadow:0 6px 16px rgba(15,23,42,0.06), 0 18px 44px rgba(15,23,42,0.10); }
        .case-card__img { height:180px; position:relative; display:flex; align-items:center; justify-content:center; overflow:hidden; }
        .case-card__img img { width:100%; height:100%; object-fit:cover; }
        .case-card__icon { font-size:2.5rem; opacity:0.4; }
        .case-card__cat-badge { position:absolute; top:12px; left:12px; font-size:0.65rem; font-weight:700; text-transform:uppercase; padding:0.2rem 0.6rem; border-radius:100px; border:1px solid; }
        .case-card__body { padding:1.25rem; display:flex; flex-direction:column; gap:0.625rem; }
        .case-card__tags { display:flex; gap:0.35rem; flex-wrap:wrap; }
        .case-card__title { font-size:0.95rem; font-weight:700; color:var(--color-text-primary); line-height:1.4; }
        .case-card__desc { font-size:0.78rem; color:var(--color-text-secondary); line-height:1.6; }
        .case-card__results { display:flex; align-items:flex-start; gap:0.4rem; padding:0.6rem 0.75rem; border:1px solid; border-radius:var(--radius-md); font-size:0.72rem; color:var(--color-text-secondary); }
        .case-card__cta { display:flex; align-items:center; gap:6px; font-size:0.78rem; font-weight:600; margin-top:auto; }
        .pf-tag { font-size:0.65rem; color:var(--color-text-muted); background:var(--color-bg); padding:0.15rem 0.45rem; border-radius:100px; border:1px solid var(--color-border); }

        /* ── Website Showcase ── */
        .ws-filter-rows { display:flex; flex-direction:column; gap:0.75rem; margin-bottom:2.5rem; }
        .ws-filter-row { display:flex; align-items:center; gap:0.75rem; flex-wrap:wrap; }
        .ws-filter-label { font-size:0.65rem; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; color:var(--color-text-muted); min-width:60px; }

        .ws-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:1.75rem; }
        .ws-card { background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-xl); overflow:hidden; transition:all 0.4s cubic-bezier(0.25,0.46,0.45,0.94); display:flex; flex-direction:column; }
        .ws-card:hover { border-color:rgba(37,99,235,0.3); transform:translateY(-6px); box-shadow:0 8px 20px rgba(15,23,42,0.07), 0 22px 52px rgba(15,23,42,0.12),0 0 30px rgba(37,99,235,0.05); }

        /* Device area */
        .ws-card__device-area { position:relative; padding:2rem 2rem 0.5rem; display:flex; align-items:center; justify-content:center; background:linear-gradient(180deg,rgba(37,99,235,0.03) 0%,transparent 60%); min-height:260px; }

        /* Device switcher */
        .ws-device-switcher { position:absolute; top:0.75rem; right:0.75rem; display:flex; gap:2px; background:rgba(0,0,0,0.3); border-radius:8px; padding:3px; z-index:5; backdrop-filter:blur(8px); }
        .ws-device-btn { background:transparent; border:none; cursor:pointer; color:var(--color-text-muted); padding:5px 8px; border-radius:6px; transition:all 0.2s; display:flex; align-items:center; }
        .ws-device-btn--active { background:rgba(37,99,235,0.15); color:#2563EB; }
        .ws-device-btn:hover:not(.ws-device-btn--active) { color:var(--color-text-primary); }

        /* ── Laptop Mockup ── */
        .ws-laptop { width:100%; max-width:420px; }
        .ws-laptop__screen { border:2px solid #333; border-bottom:none; border-radius:10px 10px 0 0; overflow:hidden; background:#111; }
        .ws-laptop__bar { display:flex; align-items:center; gap:8px; padding:6px 10px; background:#F1F5F9; border-bottom:1px solid #2a2a2a; }
        .ws-laptop__dots { display:flex; gap:4px; }
        .ws-laptop__dots span { width:7px; height:7px; border-radius:50%; background:#333; }
        .ws-laptop__dots span:nth-child(1) { background:#FF5F57; }
        .ws-laptop__dots span:nth-child(2) { background:#FEBC2E; }
        .ws-laptop__dots span:nth-child(3) { background:#28C840; }
        .ws-laptop__url { flex:1; font-size:0.55rem; color:#666; font-family:var(--font-mono); background:#111; padding:2px 8px; border-radius:4px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .ws-laptop__viewport { position:relative; width:100%; height:200px; overflow:hidden; }
        .ws-laptop__viewport iframe { position:absolute; top:0; left:0; width:1280px; height:900px; transform:scale(0.328); transform-origin:0 0; border:none; pointer-events:none; animation:wsScroll 12s ease-in-out infinite alternate; }
        .ws-laptop__base { height:14px; background:linear-gradient(180deg,#2a2a2a,#F1F5F9); border-radius:0 0 4px 4px; border:2px solid #333; border-top:1px solid #444; position:relative; }
        .ws-laptop__base::before { content:""; position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); width:60px; height:4px; background:#444; border-radius:4px; }

        /* ── Mobile Mockup ── */
        .ws-mobile { width:120px; }
        .ws-mobile__notch { width:50px; height:5px; background:#222; border-radius:0 0 8px 8px; margin:0 auto; position:relative; z-index:2; }
        .ws-mobile__screen { border:3px solid #333; border-radius:18px; overflow:hidden; background:#111; }
        .ws-mobile__viewport { position:relative; width:100%; height:210px; overflow:hidden; }
        .ws-mobile__viewport iframe { position:absolute; top:0; left:0; width:375px; height:812px; transform:scale(0.305); transform-origin:0 0; border:none; pointer-events:none; animation:wsScroll 10s ease-in-out infinite alternate; }
        .ws-mobile__bar { width:40px; height:4px; background:#444; border-radius:4px; margin:6px auto; }

        /* Scroll animation for iframes */
        @keyframes wsScroll { 0% { transform-origin:0 0; } 30% { transform-origin:0 0; } 100% { transform-origin:0 100%; } }

        /* ── Card Info ── */
        .ws-card__info { padding:1.25rem 1.5rem 1.5rem; display:flex; flex-direction:column; gap:0.625rem; flex:1; }
        .ws-card__badges { display:flex; gap:0.4rem; flex-wrap:wrap; align-items:center; }
        .ws-tech-badge { display:inline-flex; align-items:center; gap:4px; font-size:0.62rem; font-weight:700; padding:0.2rem 0.6rem; border-radius:100px; border:1px solid; letter-spacing:0.03em; }
        .ws-tech-icon { font-family:var(--font-mono); font-size:0.6rem; font-weight:800; }
        .ws-biz-badge { font-size:0.62rem; font-weight:600; color:var(--color-text-muted); background:var(--color-bg); padding:0.2rem 0.6rem; border-radius:100px; border:1px solid var(--color-border); }
        .site-cat-badge { display:inline-flex; align-items:center; gap:4px; font-size:0.62rem; font-weight:700; text-transform:uppercase; padding:0.18rem 0.5rem; border-radius:100px; border:1px solid; letter-spacing:0.05em; }
        .ws-card__name { font-size:1.1rem; font-weight:800; color:var(--color-text-primary); }
        .ws-card__desc { font-size:0.82rem; color:var(--color-text-secondary); line-height:1.6; }
        .ws-card__tags { display:flex; gap:0.3rem; flex-wrap:wrap; }

        /* Actions */
        .ws-card__actions { display:flex; gap:0.6rem; margin-top:auto; padding-top:0.75rem; }
        .ws-btn-detail { flex:1; display:flex; align-items:center; justify-content:center; gap:6px; padding:0.55rem 1rem; background:rgba(37,99,235,0.08); border:1px solid rgba(37,99,235,0.25); border-radius:var(--radius-md); color:#2563EB; font-size:0.8rem; font-weight:600; cursor:pointer; font-family:inherit; transition:all 0.2s; }
        .ws-btn-detail:hover { background:rgba(37,99,235,0.15); border-color:rgba(37,99,235,0.4); transform:translateY(-1px); }
        .ws-btn-visit { flex:1; display:flex; align-items:center; justify-content:center; gap:6px; padding:0.55rem 1rem; background:transparent; border:1px solid; border-radius:var(--radius-md); font-size:0.8rem; font-weight:600; cursor:pointer; text-decoration:none; transition:all 0.2s; white-space:nowrap; }
        .ws-btn-visit:hover { opacity:0.8; transform:translateY(-1px); }

        /* ── Preview modal ── */
        .preview-modal { position:fixed; inset:0; background:rgba(0,0,0,0.85); backdrop-filter:blur(8px); z-index:2000; display:flex; align-items:center; justify-content:center; padding:1rem; }
        .preview-modal__panel { width:100%; max-width:1100px; max-height:92vh; background:#FFFFFF; border:1px solid rgba(67,56,202,0.3); border-radius:var(--radius-xl); display:flex; flex-direction:column; overflow:hidden; box-shadow:0 12px 24px rgba(15,23,42,0.08), 0 40px 96px rgba(15,23,42,0.20); }
        .preview-modal__chrome { display:flex; align-items:center; gap:1rem; padding:10px 16px; background:rgba(15, 23, 42, 0.03); border-bottom:1px solid var(--color-border); flex-shrink:0; }
        .preview-modal__url { flex:1; display:flex; align-items:center; gap:6px; background:rgba(15,23,42,0.03); border-radius:6px; padding:5px 10px; font-size:0.72rem; color:#475569; font-family:var(--font-mono); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .preview-modal__actions { display:flex; align-items:center; gap:0.75rem; flex-shrink:0; }
        .preview-modal__goto { display:flex; align-items:center; gap:5px; font-size:0.78rem; font-weight:600; text-decoration:none; transition:opacity 0.2s; }
        .preview-modal__goto:hover { opacity:0.8; }
        .preview-modal__close { background:rgba(15, 23, 42, 0.06); border:1px solid var(--color-border); border-radius:6px; width:28px; height:28px; cursor:pointer; color:var(--color-text-muted); font-size:0.875rem; display:flex; align-items:center; justify-content:center; transition:all 0.2s; }
        .preview-modal__close:hover { color:#0F172A; border-color:rgba(15, 23, 42, 0.2); }
        .preview-modal__body { flex:1; position:relative; min-height:0; background:#F8F9FA; }
        .preview-modal__loading,.preview-modal__blocked { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:0.75rem; z-index:2; background:#F8F9FA; text-align:center; padding:2rem; }
        .preview-modal__loading p { font-size:0.9rem; font-weight:600; }
        .preview-modal__loading span { font-size:0.75rem; color:var(--color-text-muted); max-width:360px; }
        .preview-modal__blocked h3 { font-size:1.1rem; font-weight:700; }
        .preview-modal__blocked p { font-size:0.85rem; color:var(--color-text-secondary); max-width:360px; }
        .preview-spinner { width:36px; height:36px; border:3px solid rgba(37,99,235,0.15); border-top-color:#2563EB; border-radius:50%; animation:spin 0.9s linear infinite; }
        @keyframes spin { to { transform:rotate(360deg); } }
        .preview-iframe { width:100%; height:100%; border:none; display:block; opacity:0; transition:opacity 0.3s; min-height:500px; }
        .preview-iframe--loaded { opacity:1; }
        .preview-modal__footer { display:flex; align-items:center; justify-content:space-between; padding:10px 16px; border-top:1px solid var(--color-border); flex-shrink:0; gap:1rem; }
        .preview-modal__site-name { font-size:0.875rem; font-weight:700; margin-left:0.75rem; }

        /* ── Empty state ── */
        .pf-empty { grid-column:1/-1; text-align:center; padding:4rem; color:var(--color-text-secondary); font-size:0.9rem; }

        /* ── Responsive ── */
        @media(max-width:1100px) { .ws-grid { grid-template-columns:1fr; max-width:600px; } }
        @media(max-width:900px) {
          .case-grid { grid-template-columns:repeat(2,1fr); }
          .ws-grid { grid-template-columns:1fr; }
          .ws-card__device-area { min-height:220px; padding:1.5rem 1rem 0.5rem; }
        }
        @media(max-width:600px) {
          .case-grid { grid-template-columns:1fr; }
          .ws-grid { grid-template-columns:1fr; }
          .pf-hero__title { font-size:clamp(1.75rem,7vw,2.4rem); }
          .pf-tabs { gap:0.4rem; }
          .pf-tab { font-size:0.8rem; padding:0.5rem 1rem; }
          .ws-filter-row { flex-direction:column; align-items:flex-start; gap:0.4rem; }
          .ws-card__info { padding:1rem; }
          .ws-laptop__viewport { height:160px; }
          .preview-modal { padding:0.5rem; }
          .preview-modal__panel { max-height:96vh; border-radius:var(--radius-lg); }
          .preview-iframe { min-height:360px; }
          .preview-modal__footer { flex-direction:column; gap:0.5rem; }
        }
      `}</style>
    </>
  );
}
