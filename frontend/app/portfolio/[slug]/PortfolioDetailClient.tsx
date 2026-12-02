"use client";
import { contentText } from "@/lib/content-text";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { projectContactHref } from "@/lib/work-proof";

/* Shape of /api/portfolio/{slug} → { item: {...} } */
export interface PortfolioItem {
  id: number;
  slug: string;
  title: string;
  client_name: string | null;
  industry: string | null;
  service_type: string | null;
  duration: string | null;
  results_metrics: { label: string; value: string }[] | string | null;
  thumbnail: string | null;
  hero_image: string | null;
  challenge: string | null;
  strategy: string | null;
  execution: string | null;
  results_detail: string | null;
  testimonial: { text: string; author?: string; name?: string; role?: string; position?: string } | string | null;
  /** True when this case study is an illustrative scenario, not a real client
   *  engagement. It MUST be labelled on screen — see the notice below. */
  is_illustrative?: boolean;
  tags: string[] | null;
  seo_title?: string | null;
  seo_description?: string | null;
  created_at: string;
  updated_at?: string;
}

const SERVICE_TYPE_MAP: Record<string, { name: string; color: string }> = {
  "seo":               { name: "SEO", color: "#2563EB" },
  "ppc":               { name: "PPC", color: "#4338CA" },
  "social-media":      { name: "Social Media", color: "#7C3AED" },
  "web-design":        { name: "Web Design", color: "#2563EB" },
  "content-marketing": { name: "Content Marketing", color: "#4338CA" },
  "shopify":           { name: "Shopify", color: "#2563EB" },
  "app-development":   { name: "App Development", color: "#7C3AED" },
  "ai-automation":     { name: "AI & Automation", color: "#4338CA" },
  "ai-agents":         { name: "AI & Automation", color: "#4338CA" },
  "local-seo":         { name: "Local SEO", color: "#2563EB" },
};

function parseMetrics(raw: PortfolioItem["results_metrics"]): { label: string; value: string }[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function parseTestimonial(raw: PortfolioItem["testimonial"]): { text: string; author: string } | null {
  if (!raw) return null;
  let obj: { text?: string; author?: string; name?: string } | null;
  if (typeof raw === "string") {
    try { obj = JSON.parse(raw); } catch { return { text: raw, author: "" }; }
  } else {
    obj = raw;
  }
  if (!obj?.text) return null;
  return { text: obj.text, author: obj.author || obj.name || "" };
}

/* Plain-text fields use \n for paragraph breaks */
function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n+/).map((p, i) => p.trim() && <p key={i}>{contentText(p)}</p>)}
    </>
  );
}

interface Props {
  slug: string;
  /* Server-fetched at build time so the full case study renders in the static
     HTML (crawlable + visible before JS). */
  initialItem?: PortfolioItem | null;
}

export default function PortfolioDetailClient({ slug, initialItem = null }: Props) {
  const [item, setItem] = useState<PortfolioItem | null>(initialItem);
  const [loading, setLoading] = useState(!initialItem);

  // Refresh live on mount (initialItem is from build time). Keep server data
  // if the live fetch fails rather than blanking the page.
  useEffect(() => {
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    fetch(`${BACKEND}/api/portfolio/${slug}`)
      .then((r) => r.json())
      .then((data) => {
        const fresh = data?.item || data?.data;
        if (fresh?.title) setItem(fresh);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading && !item) {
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

  const svc = SERVICE_TYPE_MAP[item.service_type || ""] || { name: item.service_type || "Digital Marketing", color: "#2563EB" };
  const color = svc.color;
  const canPresentAsClient = item.is_illustrative === false;
  const metrics = canPresentAsClient ? parseMetrics(item.results_metrics) : [];
  const testimonial = canPresentAsClient ? parseTestimonial(item.testimonial) : null;
  const image = item.hero_image || item.thumbnail;

  const sections: { heading: string; body: string | null }[] = [
    { heading: "The Challenge", body: item.challenge },
    { heading: "Our Strategy", body: item.strategy },
    { heading: "Execution", body: item.execution },
    { heading: "The Results", body: canPresentAsClient ? item.results_detail : null },
  ];

  return (
    <>
      <section className="section-padding" style={{ background: "var(--color-bg-dark)" }}>
        <div className="container" style={{ maxWidth: 900 }}>
          <div style={{ marginBottom: "1rem" }}>
            <Link href="/portfolio" style={{ color: "var(--color-text-muted)", fontSize: "0.875rem", textDecoration: "none" }}>
              ← Back to Portfolio
            </Link>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap" }}>
            <span className="pf-detail-cat" style={{ color, background: `${color}18` }}>{svc.name}</span>
            {(item.tags || []).map((t) => <span key={t} className="pf-detail-tag">{t}</span>)}
          </div>
          <h1 style={{ fontSize: "clamp(1.75rem,3.5vw,2.75rem)", fontWeight: 800, lineHeight: 1.2 }}>{item.title}</h1>

          {!canPresentAsClient && (
            <aside className="pf-illustrative" role="note">
              <strong>Methodology example.</strong> This page describes a sample approach and is not presented as proof of client results.
            </aside>
          )}

          {/* Client / industry / duration meta */}
          <div className="pf-detail-meta">
            {canPresentAsClient && item.client_name && <div><span className="pf-detail-meta__label">Client</span><span>{item.client_name}</span></div>}
            {item.industry && <div><span className="pf-detail-meta__label">Industry</span><span>{item.industry}</span></div>}
            {item.duration && <div><span className="pf-detail-meta__label">Timeline</span><span>{item.duration}</span></div>}
          </div>

          {/* Headline result metrics */}
          {metrics.length > 0 && (
            <div className="pf-detail-metrics">
              {metrics.map((m) => (
                <div key={m.label} className="pf-detail-metric" style={{ borderColor: `${color}30`, background: `${color}08` }}>
                  <div className="pf-detail-metric__value" style={{ color }}>{m.value}</div>
                  <div className="pf-detail-metric__label">{m.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section-padding" style={{ background: "var(--color-bg)" }}>
        <div className="container" style={{ maxWidth: 900 }}>
          {image && (
            <div className="pf-detail-img">
              <Image src={image} alt={item.title} width={900} height={500} priority sizes="(max-width: 900px) 100vw, 900px" style={{ objectFit: "cover", width: "100%", height: "auto", borderRadius: "var(--radius-xl)" }} unoptimized />
            </div>
          )}

          <div className="pf-detail-content">
            {sections.map(({ heading, body }) => body && (
              <div key={heading}>
                <h2>{heading}</h2>
                <Paragraphs text={body} />
              </div>
            ))}
          </div>

          {testimonial && (
            <blockquote className="pf-detail-quote" style={{ borderColor: `${color}40` }}>
              <p>&ldquo;{testimonial.text}&rdquo;</p>
              {testimonial.author && (
                <footer>
                  — {testimonial.author}
                </footer>
              )}
            </blockquote>
          )}
        </div>
      </section>

      <section className="section-padding">
        <div className="container" style={{ maxWidth: 900 }}>
          <h2 style={{ marginBottom: "1rem" }}>Planning similar work?</h2>
          <Link href={projectContactHref(slug)} className="btn btn-primary">Discuss your project →</Link>
        </div>
      </section>

      <style>{`
        /* Illustrative-case notice. Deliberately prominent: a disclaimer a
           reader can skim past is not a disclaimer. */
        .pf-illustrative { margin: 0 0 1.75rem; padding: 1rem 1.15rem; border-radius: 12px;
          background: #FEF3C7; border: 1px solid #FCD34D; color: #713F12;
          font-size: 0.94rem; line-height: 1.6; }
        .pf-illustrative strong { color: #713F12; }
        .pf-illustrative a { color: #92400E; text-decoration: underline; font-weight: 600; }
        .pf-quote-tag { display: inline-block; margin-left: 0.55rem; padding: 0.12rem 0.5rem;
          border-radius: 999px; background: #FEF3C7; border: 1px solid #FCD34D;
          color: #713F12; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.01em;
          text-transform: none; }

        .pf-detail-cat { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; padding: 0.3rem 0.75rem; border-radius: 100px; }
        .pf-detail-tag { font-size: 0.75rem; color: var(--color-text-muted); background: var(--color-bg-card); border: 1px solid var(--color-border); padding: 0.2rem 0.6rem; border-radius: 100px; }
        .pf-detail-meta { display: flex; gap: 2.5rem; flex-wrap: wrap; margin-top: 1.5rem; }
        .pf-detail-meta > div { display: flex; flex-direction: column; gap: 0.2rem; }
        .pf-detail-meta__label { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--color-text-muted); }
        .pf-detail-meta > div > span:last-child { font-weight: 600; color: var(--color-text-primary); }
        .pf-detail-metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem; margin-top: 2rem; }
        .pf-detail-metric { padding: 1.25rem 1.5rem; border: 1px solid; border-radius: var(--radius-lg); }
        .pf-detail-metric__value { font-size: 1.5rem; font-weight: 800; }
        .pf-detail-metric__label { font-size: 0.8rem; color: var(--color-text-secondary); margin-top: 0.25rem; }
        .pf-detail-img { border-radius: var(--radius-xl); overflow: hidden; margin-bottom: 3rem; }
        .pf-detail-img img { width: 100%; height: auto; }
        .pf-detail-content { line-height: 1.9; color: var(--color-text-secondary); }
        .pf-detail-content h2 { font-size: 1.5rem; font-weight: 700; color: var(--color-text-primary); margin: 2.5rem 0 1rem; }
        .pf-detail-content h2:first-child { margin-top: 0; }
        .pf-detail-content p { margin-bottom: 1.25rem; }
        .pf-detail-quote { margin: 3rem 0 0; padding: 1.75rem 2rem; border-left: 3px solid; background: var(--color-bg-card); border-radius: var(--radius-lg); }
        .pf-detail-quote p { font-size: 1.05rem; line-height: 1.8; color: var(--color-text-primary); font-style: italic; margin-bottom: 0.75rem; }
        .pf-detail-quote footer { font-size: 0.85rem; color: var(--color-text-muted); }
      `}</style>
    </>
  );
}
