"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import CtaBanner from "@/components/sections/CtaBanner";

interface PortfolioItem {
  id: number;
  slug: string;
  title: string;
  short_description: string;
  full_description: string | null;
  category: string;
  featured_image: string | null;
  results_summary: string | null;
  tags: string[] | null;
  client_name: string | null;
  project_url: string | null;
  created_at: string;
}

const categoryColors: Record<string, string> = {
  SEO: "#0AFF9D",
  PPC: "#7B2FFF",
  "Social Media": "#FF3CAC",
  "Web Design": "#0AFF9D",
  "Content Marketing": "#7B2FFF",
};

export default function PortfolioDetailClient({ slug }: { slug: string }) {
  const [item, setItem] = useState<PortfolioItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    fetch(`${BACKEND}/api/portfolio/${slug}`)
      .then((r) => r.json())
      .then((raw) => {
        const data = raw?.data || raw;
        if (!data) { setItem(null); return; }
        // Normalise field names — DB uses service_type/thumbnail/challenge/results_metrics
        const SERVICE_TYPE_MAP: Record<string, string> = {
          seo: "SEO", ppc: "PPC", "social-media": "Social Media",
          "web-design": "Web Design", "content-marketing": "Content Marketing",
          shopify: "Shopify", "app-development": "App Development",
          "ai-agents": "AI & Automation", "ai-automation": "AI & Automation",
          "ai-marketing": "AI Marketing", crm: "CRM",
          "cms-development": "CMS Development", "ui-ux": "UI/UX Design",
        };
        setItem({
          ...data,
          category: SERVICE_TYPE_MAP[data.service_type] || data.category || "Digital Marketing",
          featured_image: data.featured_image || data.thumbnail || null,
          short_description: data.short_description || data.challenge?.slice(0, 160) || "",
          results_summary: data.results_summary || data.results_metrics || null,
        });
      })
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="container" style={{ padding: "8rem 0", textAlign: "center" }}>
        <div className="skeleton-line" style={{ width: "60%", height: 40, margin: "0 auto 1rem", borderRadius: 8 }} />
        <div className="skeleton-line" style={{ width: "40%", height: 20, margin: "0 auto", borderRadius: 8 }} />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="container" style={{ padding: "8rem 0", textAlign: "center" }}>
        <h2>Case Study Not Found</h2>
        <p style={{ color: "var(--color-text-secondary)", margin: "1rem 0 2rem" }}>This case study may have been moved or removed.</p>
        <Link href="/portfolio" className="btn btn-primary">Browse All Case Studies</Link>
      </div>
    );
  }

  const color = categoryColors[item.category] || "#0AFF9D";

  return (
    <>
      <motion.section
        className="section-padding"
        style={{ background: "var(--color-bg-dark)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="container" style={{ maxWidth: 900 }}>
          <div style={{ marginBottom: "1rem" }}>
            <Link href="/portfolio" style={{ color: "var(--color-text-muted)", fontSize: "0.875rem", textDecoration: "none" }}>
              ← Back to Portfolio
            </Link>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap" }}>
            <span className="pf-detail-cat" style={{ color, background: `${color}18` }}>{item.category}</span>
            {(item.tags || []).map((t) => <span key={t} className="pf-detail-tag">{t}</span>)}
          </div>
          <h1 style={{ fontSize: "clamp(1.75rem,3.5vw,2.75rem)", fontWeight: 800, lineHeight: 1.2 }}>{item.title}</h1>
          <p style={{ fontSize: "1.1rem", color: "var(--color-text-secondary)", marginTop: "1rem", lineHeight: 1.7, maxWidth: 700 }}>{item.short_description}</p>

          {item.results_summary && (
            <div className="pf-detail-results" style={{ borderColor: `${color}30`, background: `${color}08`, marginTop: "2rem" }}>
              <div className="pf-detail-results__label">Results Achieved</div>
              <div className="pf-detail-results__value">{item.results_summary}</div>
            </div>
          )}
        </div>
      </motion.section>

      <section className="section-padding" style={{ background: "var(--color-bg)" }}>
        <div className="container" style={{ maxWidth: 900 }}>
          {item.featured_image && (
            <div className="pf-detail-img">
              <img src={item.featured_image} alt={item.title} loading="lazy" decoding="async" />
            </div>
          )}
          {item.full_description ? (
            <div className="pf-detail-content" dangerouslySetInnerHTML={{ __html: item.full_description }} />
          ) : (
            <div className="pf-detail-content">
              <h2>About This Project</h2>
              <p>{item.short_description}</p>
              {item.client_name && <p><strong>Client:</strong> {item.client_name}</p>}
              {item.project_url && (
                <p><strong>Live Project:</strong> <a href={item.project_url} target="_blank" rel="noopener noreferrer" style={{ color }}>{item.project_url}</a></p>
              )}
            </div>
          )}
        </div>
      </section>

      <CtaBanner />

      <style>{`
        .pf-detail-cat { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; padding: 0.3rem 0.75rem; border-radius: 100px; }
        .pf-detail-tag { font-size: 0.75rem; color: var(--color-text-muted); background: var(--color-bg-card); border: 1px solid var(--color-border); padding: 0.2rem 0.6rem; border-radius: 100px; }
        .pf-detail-results { padding: 1.5rem 2rem; border: 1px solid; border-radius: var(--radius-lg); }
        .pf-detail-results__label { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--color-text-muted); margin-bottom: 0.4rem; }
        .pf-detail-results__value { font-size: 1.1rem; font-weight: 700; color: var(--color-text-primary); }
        .pf-detail-img { border-radius: var(--radius-xl); overflow: hidden; margin-bottom: 3rem; }
        .pf-detail-img img { width: 100%; height: auto; }
        .pf-detail-content { line-height: 1.9; color: var(--color-text-secondary); }
        .pf-detail-content h2 { font-size: 1.5rem; font-weight: 700; color: var(--color-text-primary); margin: 2.5rem 0 1rem; }
        .pf-detail-content h3 { font-size: 1.2rem; font-weight: 700; color: var(--color-text-primary); margin: 2rem 0 0.75rem; }
        .pf-detail-content p { margin-bottom: 1.25rem; }
        .pf-detail-content a { color: var(--color-mint); }
        .pf-detail-content ul, .pf-detail-content ol { padding-left: 1.5rem; margin-bottom: 1.25rem; }
        .pf-detail-content li { margin-bottom: 0.5rem; }
      `}</style>
    </>
  );
}
