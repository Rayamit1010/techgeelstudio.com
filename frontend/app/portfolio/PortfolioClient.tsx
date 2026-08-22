"use client";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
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

interface WebsiteShowcase {
  id: number;
  name: string;
  url: string;
  description: string;
  category: string;
  tags: string[];
  color: string;
}

/* ── Category config ── */
const CATEGORY_CONFIG: Record<string, { color: string; icon: string }> = {
  "SEO":               { color: "#0AFF9D", icon: "🔍" },
  "PPC":               { color: "#7B2FFF", icon: "📣" },
  "Social Media":      { color: "#FF3CAC", icon: "📱" },
  "Web Design":        { color: "#0AFF9D", icon: "🌐" },
  "Content Marketing": { color: "#7B2FFF", icon: "✍️" },
  "App Development":   { color: "#FF3CAC", icon: "📲" },
  "Shopify":           { color: "#0AFF9D", icon: "🛍️" },
  "AI & Automation":   { color: "#7B2FFF", icon: "🤖" },
};

/* ── Map API service_type slug → display category ── */
const SERVICE_TYPE_MAP: Record<string, string> = {
  "seo":               "SEO",
  "ppc":               "PPC",
  "social-media":      "Social Media",
  "web-design":        "Web Design",
  "content-marketing": "Content Marketing",
  "graphic-design":    "Web Design",
  "shopify":           "Shopify",
  "app-development":   "App Development",
  "crm":               "AI & Automation",
  "cms-development":   "Web Design",
  "ui-ux":             "Web Design",
  "ai-agents":         "AI & Automation",
  "ai-automation":     "AI & Automation",
  "ai-marketing":      "SEO",
};

/* ── Format results_metrics array → short summary string ── */
function formatMetrics(metrics: Array<{ label: string; value: string }> | null | string): string {
  if (!metrics) return "";
  if (typeof metrics === "string") return metrics;
  return metrics.slice(0, 3).map((m) => `${m.value} ${m.label}`).join(" · ");
}

/* ── Normalize raw API item to PortfolioItem interface ── */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeItem(raw: any): PortfolioItem {
  const serviceType = raw.service_type || raw.category || "";
  return {
    id:                raw.id,
    slug:              raw.slug,
    title:             raw.title,
    short_description: raw.short_description || raw.challenge?.slice(0, 130) || "",
    category:          SERVICE_TYPE_MAP[serviceType] || raw.category || "SEO",
    featured_image:    raw.featured_image || raw.thumbnail || raw.hero_image || null,
    results_summary:   raw.results_summary || formatMetrics(raw.results_metrics),
    tags:              raw.tags || [],
  };
}

/* ── Fallback case studies ── */
const FALLBACK_CASES: PortfolioItem[] = [
  { id: 1, slug: "healthcare-seo", title: "Healthcare Brand: #1 Rankings in 90 Days", short_description: "Complete SEO overhaul — page 5 to dominating SERPs nationwide.", category: "SEO", featured_image: null, results_summary: "+340% traffic · 127 #1 rankings · ₹2.1Cr revenue", tags: ["Healthcare", "SEO", "Content"] },
  { id: 2, slug: "ecommerce-ppc", title: "E-Commerce: 12.4x ROAS on Google Shopping", short_description: "Rebuilt Google Shopping campaigns from scratch for industry-leading returns.", category: "PPC", featured_image: null, results_summary: "12.4x ROAS · -61% CPA · ₹1.8Cr/mo revenue", tags: ["E-Commerce", "Google Ads"] },
  { id: 3, slug: "d2c-social", title: "D2C Beauty: 2K → 380K Followers", short_description: "Full social strategy that turned a micro-brand into a market leader.", category: "Social Media", featured_image: null, results_summary: "190x follower growth · 8.7% engagement", tags: ["D2C", "Instagram"] },
  { id: 4, slug: "legal-seo", title: "Law Firm: 280% More Inquiries via SEO", short_description: "Dominated hyper-competitive legal keywords to drive qualified leads.", category: "SEO", featured_image: null, results_summary: "+280% case inquiries · 200+ page-1 keywords", tags: ["Legal", "Local SEO"] },
  { id: 5, slug: "saas-content", title: "SaaS: 4.2x Content ROI in 6 Months", short_description: "Content strategy that built topical authority and drove demo sign-ups.", category: "Content Marketing", featured_image: null, results_summary: "4.2x content ROI · +180% organic", tags: ["SaaS", "Content"] },
  { id: 6, slug: "restaurant-web", title: "Restaurant Chain: +180% Conversion Rate", short_description: "Rebuilt website and landing pages to dramatically lift online reservations.", category: "Web Design", featured_image: null, results_summary: "+180% conversions · 95 Core Web Vitals", tags: ["F&B", "CRO"] },
];

/* ── Demo website showcase (replace URLs with real client sites) ── */
const DEMO_WEBSITES: WebsiteShowcase[] = [
  { id: 1, name: "Vercel",         url: "https://vercel.com",      description: "Cloud platform for frontend developers — blazing fast deploys.", category: "Web Design",     tags: ["SaaS", "Tech"],          color: "#0AFF9D" },
  { id: 2, name: "Tailwind CSS",   url: "https://tailwindcss.com", description: "Utility-first CSS framework — rapid UI development.", category: "Web Design",     tags: ["Design", "Open Source"],  color: "#0AFF9D" },
  { id: 3, name: "Next.js",        url: "https://nextjs.org",      description: "The React framework for production — server-side rendering made easy.", category: "App Development", tags: ["React", "Framework"],    color: "#FF3CAC" },
  { id: 4, name: "Shopify",        url: "https://shopify.com",     description: "World's leading e-commerce platform — millions of merchants.", category: "Shopify",         tags: ["E-Commerce", "SaaS"],     color: "#0AFF9D" },
  { id: 5, name: "Moz",            url: "https://moz.com",         description: "Leading SEO software trusted by marketers worldwide.", category: "SEO",              tags: ["SEO Tools", "Marketing"],  color: "#0AFF9D" },
  { id: 6, name: "Semrush",        url: "https://semrush.com",     description: "All-in-one digital marketing toolkit for SEO, PPC, content & social.", category: "SEO",              tags: ["SEO", "Analytics"],       color: "#0AFF9D" },
  { id: 7, name: "HubSpot",        url: "https://hubspot.com",     description: "CRM, marketing, sales, and service software under one roof.", category: "AI & Automation",  tags: ["CRM", "Marketing"],       color: "#7B2FFF" },
  { id: 8, name: "Buffer",         url: "https://buffer.com",      description: "Simple, powerful social media scheduling and analytics.", category: "Social Media",    tags: ["Social", "Analytics"],    color: "#FF3CAC" },
];

const CASE_FILTERS  = ["All", "SEO", "PPC", "Social Media", "Web Design", "Content Marketing", "Shopify", "AI & Automation"];
const SITE_FILTERS  = ["All", ...Object.keys(CATEGORY_CONFIG)];

interface PortfolioClientProps {
  initialCases?: PortfolioItem[] | null;
}

/* ── Component ── */
export default function PortfolioClient({ initialCases }: PortfolioClientProps) {
  // Use server-fetched cases immediately — no empty-grid flash
  const [cases, setCases]       = useState<PortfolioItem[]>(initialCases || FALLBACK_CASES);
  const [caseFilter, setCaseFilter] = useState("All");
  const [siteFilter, setSiteFilter] = useState("All");
  const [tab, setTab]           = useState<"cases" | "websites">("cases");
  const [preview, setPreview]   = useState<WebsiteShowcase | null>(null);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeError, setIframeError]   = useState(false);
  const [websites] = useState<WebsiteShowcase[]>(DEMO_WEBSITES);

  useEffect(() => {
    // Skip client-side fetch if server already provided data
    if (initialCases && initialCases.length > 0) return;
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    fetch(`${BACKEND}/api/portfolio`)
      .then((r) => r.json())
      .then((data) => {
        const list = data?.data || data;
        if (Array.isArray(list) && list.length) {
          setCases(list.map(normalizeItem));
        } else {
          setCases(FALLBACK_CASES);
        }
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
  const filteredSites   = siteFilter === "All" ? websites : websites.filter((s) => s.category === siteFilter);

  const getCategoryColor = (cat: string) => CATEGORY_CONFIG[cat]?.color || "#0AFF9D";
  const getCategoryIcon  = (cat: string) => CATEGORY_CONFIG[cat]?.icon  || "🌐";

  return (
    <>
      {/* ── Hero ── */}
      <section className="pf-hero section-padding">
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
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
          </motion.div>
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
              <AnimatePresence>
                {filteredCases.map((item, i) => {
                  const color = getCategoryColor(item.category);
                  const icon  = getCategoryIcon(item.category);
                  const catSafe = item.category || "?";
                  return (
                    <motion.div key={item.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.06 }}>
                      <Link href={`/portfolio/${item.slug}/`} className="case-card" style={{ display: "block", textDecoration: "none" }}>
                        <div className="case-card__img" style={{ background: `linear-gradient(135deg, ${color}20, var(--color-bg-card))` }}>
                          {item.featured_image
                            ? <img src={item.featured_image} alt={item.title} loading="lazy" />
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
                            View Case Study →
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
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
            {/* Category filter pills */}
            <div className="pf-filters">
              {SITE_FILTERS.filter(f => f === "All" || websites.some(w => w.category === f)).map((f) => (
                <button key={f} className={`filter-btn ${f === siteFilter ? "active" : ""}`} onClick={() => setSiteFilter(f)}>
                  {f !== "All" && <span>{getCategoryIcon(f)} </span>}
                  {f}
                </button>
              ))}
            </div>

            {/* Category grouping display */}
            <div className="site-grid">
              {filteredSites.map((site, i) => {
                const color = getCategoryColor(site.category);
                const icon  = getCategoryIcon(site.category);
                return (
                  <motion.div key={site.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className="site-card">
                    {/* Browser mockup header */}
                    <div className="site-card__browser-bar">
                      <div className="site-card__dots">
                        <span style={{ background: "#FF5F57" }} />
                        <span style={{ background: "#FEBC2E" }} />
                        <span style={{ background: "#28C840" }} />
                      </div>
                      <div className="site-card__url-bar">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
                        {site.url.replace("https://", "")}
                      </div>
                    </div>

                    {/* Preview thumbnail — gradient placeholder */}
                    <div className="site-card__preview" style={{ background: `linear-gradient(135deg, ${color}12, #0D0D2B, ${color}08)` }}>
                      <div className="site-card__preview-icon" style={{ color }}>{icon}</div>
                      <div className="site-card__preview-name">{site.name}</div>
                    </div>

                    {/* Info */}
                    <div className="site-card__body">
                      <div className="site-card__top">
                        <div>
                          <span className="site-cat-badge" style={{ color, background: `${color}15`, borderColor: `${color}30` }}>
                            {icon} {site.category}
                          </span>
                        </div>
                        <h3 className="site-card__name">{site.name}</h3>
                        <p className="site-card__desc">{site.description}</p>
                        <div className="site-card__tags">
                          {site.tags.map((t) => <span key={t} className="pf-tag">{t}</span>)}
                        </div>
                      </div>

                      <div className="site-card__actions">
                        <button className="btn-preview" onClick={() => openPreview(site)}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                          Preview
                        </button>
                        <a href={site.url} target="_blank" rel="noopener noreferrer" className="btn-goto" style={{ borderColor: `${color}40`, color }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                          Go to Website
                        </a>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
              {filteredSites.length === 0 && (
                <div className="pf-empty">No websites in this category yet.</div>
              )}
            </div>
          </div>
        </section>
      )}

      <CtaBanner />

      {/* ── Website Preview Modal ── */}
      <AnimatePresence>
        {preview && (
          <motion.div className="preview-modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closePreview}>
            <motion.div className="preview-modal__panel" initial={{ scale: 0.92, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 30 }} onClick={(e) => e.stopPropagation()}>

              {/* Modal header — browser chrome */}
              <div className="preview-modal__chrome">
                <div className="site-card__dots">
                  <span style={{ background: "#FF5F57" }} onClick={closePreview} title="Close" />
                  <span style={{ background: "#FEBC2E" }} />
                  <span style={{ background: "#28C840" }} />
                </div>
                <div className="preview-modal__url">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0AFF9D" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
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
                    <span>Some websites restrict embedding. Click "Go to Website" to view fully.</span>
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        /* ── Hero ── */
        .pf-hero { background: var(--color-bg-dark); }
        .pf-hero__title { font-size: clamp(2rem,4vw,3.25rem); font-weight:800; margin:1rem 0; }
        .pf-hero__sub { color:var(--color-text-secondary); font-size:1.05rem; max-width:620px; line-height:1.7; margin-bottom:2rem; }

        /* ── Tabs ── */
        .pf-tabs { display:flex; gap:0.5rem; flex-wrap:wrap; }
        .pf-tab { padding:0.6rem 1.4rem; border-radius:100px; border:1px solid var(--color-border); background:transparent; color:var(--color-text-secondary); cursor:pointer; font-size:0.9rem; font-weight:500; transition:all 0.2s; font-family:inherit; }
        .pf-tab--active { background:var(--color-mint); color:#000; border-color:var(--color-mint); font-weight:700; }
        .pf-tab:not(.pf-tab--active):hover { color:#F0F0FF; border-color:rgba(255,255,255,0.2); }

        /* ── Filters ── */
        .pf-filters { display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:2.5rem; }
        .filter-btn { padding:0.45rem 1.1rem; border-radius:100px; border:1px solid var(--color-border); background:transparent; color:var(--color-text-secondary); cursor:pointer; font-size:0.825rem; transition:all 0.2s; font-family:inherit; }
        .filter-btn.active { background:var(--color-mint); color:#000; border-color:var(--color-mint); font-weight:700; }
        .filter-btn:hover:not(.active) { color:#F0F0FF; border-color:rgba(255,255,255,0.2); }

        /* ── Case studies grid ── */
        .case-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:1.5rem; }
        .case-card { background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-lg); overflow:hidden; transition:all 0.3s; cursor:pointer; }
        .case-card:hover { border-color:var(--color-border-glow); transform:translateY(-5px); box-shadow:0 20px 50px rgba(0,0,0,0.3); }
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

        /* ── Website showcase grid ── */
        .site-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:1.25rem; }
        .site-card { background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-lg); overflow:hidden; transition:all 0.3s; display:flex; flex-direction:column; }
        .site-card:hover { border-color:rgba(10,255,157,0.25); transform:translateY(-4px); box-shadow:0 16px 40px rgba(0,0,0,0.25); }

        /* Browser bar */
        .site-card__browser-bar { display:flex; align-items:center; gap:8px; padding:8px 12px; background:rgba(255,255,255,0.03); border-bottom:1px solid var(--color-border); }
        .site-card__dots { display:flex; gap:5px; flex-shrink:0; }
        .site-card__dots span { width:9px; height:9px; border-radius:50%; display:block; cursor:pointer; }
        .site-card__url-bar { flex:1; display:flex; align-items:center; gap:5px; background:rgba(255,255,255,0.04); border-radius:5px; padding:3px 8px; font-size:0.62rem; color:#5A5A7A; font-family:var(--font-mono); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }

        /* Preview area */
        .site-card__preview { height:120px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; position:relative; }
        .site-card__preview-icon { font-size:2rem; filter:drop-shadow(0 0 12px currentColor); }
        .site-card__preview-name { font-size:0.8rem; font-weight:700; color:rgba(255,255,255,0.5); }

        /* Card body */
        .site-card__body { padding:1rem; display:flex; flex-direction:column; gap:0.75rem; flex:1; }
        .site-card__top { display:flex; flex-direction:column; gap:0.5rem; flex:1; }
        .site-cat-badge { display:inline-flex; align-items:center; gap:4px; font-size:0.62rem; font-weight:700; text-transform:uppercase; padding:0.18rem 0.5rem; border-radius:100px; border:1px solid; letter-spacing:0.05em; }
        .site-card__name { font-size:0.9rem; font-weight:700; color:var(--color-text-primary); }
        .site-card__desc { font-size:0.75rem; color:var(--color-text-secondary); line-height:1.55; flex:1; }
        .site-card__tags { display:flex; gap:0.3rem; flex-wrap:wrap; }

        /* Site actions */
        .site-card__actions { display:flex; gap:0.5rem; margin-top:auto; }
        .btn-preview { flex:1; display:flex; align-items:center; justify-content:center; gap:6px; padding:0.45rem 0.75rem; background:rgba(255,255,255,0.05); border:1px solid var(--color-border); border-radius:var(--radius-md); color:var(--color-text-secondary); font-size:0.75rem; font-weight:600; cursor:pointer; font-family:inherit; transition:all 0.2s; }
        .btn-preview:hover { background:rgba(10,255,157,0.08); border-color:rgba(10,255,157,0.3); color:#0AFF9D; }
        .btn-goto { flex:1; display:flex; align-items:center; justify-content:center; gap:6px; padding:0.45rem 0.75rem; background:transparent; border:1px solid; border-radius:var(--radius-md); font-size:0.75rem; font-weight:600; cursor:pointer; text-decoration:none; transition:all 0.2s; white-space:nowrap; }
        .btn-goto:hover { opacity:0.8; transform:translateY(-1px); }

        /* ── Preview modal ── */
        .preview-modal { position:fixed; inset:0; background:rgba(0,0,0,0.85); backdrop-filter:blur(8px); z-index:2000; display:flex; align-items:center; justify-content:center; padding:1rem; }
        .preview-modal__panel { width:100%; max-width:1100px; max-height:92vh; background:#0D0D1F; border:1px solid rgba(123,47,255,0.3); border-radius:var(--radius-xl); display:flex; flex-direction:column; overflow:hidden; box-shadow:0 40px 120px rgba(0,0,0,0.7); }
        .preview-modal__chrome { display:flex; align-items:center; gap:1rem; padding:10px 16px; background:rgba(255,255,255,0.03); border-bottom:1px solid var(--color-border); flex-shrink:0; }
        .preview-modal__url { flex:1; display:flex; align-items:center; gap:6px; background:rgba(255,255,255,0.04); border-radius:6px; padding:5px 10px; font-size:0.72rem; color:#8B8BAE; font-family:var(--font-mono); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .preview-modal__actions { display:flex; align-items:center; gap:0.75rem; flex-shrink:0; }
        .preview-modal__goto { display:flex; align-items:center; gap:5px; font-size:0.78rem; font-weight:600; text-decoration:none; transition:opacity 0.2s; }
        .preview-modal__goto:hover { opacity:0.8; }
        .preview-modal__close { background:rgba(255,255,255,0.06); border:1px solid var(--color-border); border-radius:6px; width:28px; height:28px; cursor:pointer; color:var(--color-text-muted); font-size:0.875rem; display:flex; align-items:center; justify-content:center; transition:all 0.2s; }
        .preview-modal__close:hover { color:#F0F0FF; border-color:rgba(255,255,255,0.2); }
        .preview-modal__body { flex:1; position:relative; min-height:0; background:#050510; }
        .preview-modal__loading,.preview-modal__blocked { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:0.75rem; z-index:2; background:#050510; text-align:center; padding:2rem; }
        .preview-modal__loading p { font-size:0.9rem; font-weight:600; }
        .preview-modal__loading span { font-size:0.75rem; color:var(--color-text-muted); max-width:360px; }
        .preview-modal__blocked h3 { font-size:1.1rem; font-weight:700; }
        .preview-modal__blocked p { font-size:0.85rem; color:var(--color-text-secondary); max-width:360px; }
        .preview-spinner { width:36px; height:36px; border:3px solid rgba(10,255,157,0.15); border-top-color:#0AFF9D; border-radius:50%; animation:spin 0.9s linear infinite; }
        @keyframes spin { to { transform:rotate(360deg); } }
        .preview-iframe { width:100%; height:100%; border:none; display:block; opacity:0; transition:opacity 0.3s; min-height:500px; }
        .preview-iframe--loaded { opacity:1; }
        .preview-modal__footer { display:flex; align-items:center; justify-content:space-between; padding:10px 16px; border-top:1px solid var(--color-border); flex-shrink:0; gap:1rem; }
        .preview-modal__site-name { font-size:0.875rem; font-weight:700; margin-left:0.75rem; }

        /* ── Empty state ── */
        .pf-empty { grid-column:1/-1; text-align:center; padding:4rem; color:var(--color-text-secondary); font-size:0.9rem; }

        /* ── Responsive ── */
        @media(max-width:1100px) { .site-grid { grid-template-columns:repeat(3,1fr); } }
        @media(max-width:900px) {
          .case-grid { grid-template-columns:repeat(2,1fr); }
          .site-grid { grid-template-columns:repeat(2,1fr); }
        }
        @media(max-width:600px) {
          .case-grid { grid-template-columns:1fr; }
          .site-grid { grid-template-columns:1fr; }
          .pf-hero__title { font-size:clamp(1.75rem,7vw,2.4rem); }
          .pf-tabs { gap:0.4rem; }
          .pf-tab { font-size:0.8rem; padding:0.5rem 1rem; }
          .preview-modal { padding:0.5rem; }
          .preview-modal__panel { max-height:96vh; border-radius:var(--radius-lg); }
          .preview-iframe { min-height:360px; }
          .preview-modal__footer { flex-direction:column; gap:0.5rem; }
        }
      `}</style>
    </>
  );
}
