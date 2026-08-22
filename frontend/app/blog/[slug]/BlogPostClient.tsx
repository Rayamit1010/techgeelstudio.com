"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import CtaBanner from "@/components/sections/CtaBanner";
import { useReadingProgress } from "@/hooks/useScrollAnimation";

interface BlogPost {
  id: number;
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  featured_image: string | null;
  category: { name: string; slug: string } | null;
  reading_time: number;
  published_at: string;
  author_name: string | null;
  tags: string[] | null;
  meta_title: string | null;
  meta_description: string | null;
}

const categoryColors: Record<string, string> = {
  SEO: "#0AFF9D", PPC: "#7B2FFF", "Social Media": "#FF3CAC",
  "Web Design": "#0AFF9D", "Content Marketing": "#7B2FFF",
};

// Social share helpers
function getSocialLinks(url: string, title: string) {
  const enc = encodeURIComponent;
  return {
    twitter: `https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(title + " — Check this out!")}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`,
    whatsapp: `https://api.whatsapp.com/send?text=${enc(title + " " + url)}`,
  };
}

// AI share helpers — opens AI with pre-filled "please summarise this blog"
function getAiLinks(url: string) {
  const prompt = encodeURIComponent(`Please summarise this blog: ${url}`);
  return {
    claude: `https://claude.ai/new?q=${prompt}`,
    chatgpt: `https://chatgpt.com/?q=${prompt}`,
    gemini: `https://gemini.google.com/app?q=${prompt}`,
    perplexity: `https://www.perplexity.ai/search?q=${prompt}`,
    grok: `https://x.com/i/grok?text=${prompt}`,
  };
}

function SharePanel({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const social = getSocialLinks(url, title);
  const ai = getAiLinks(url);

  const copyLink = () => {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="share-panel">
      <div className="share-section">
        <p className="share-label">Share this article</p>
        <div className="share-btns">
          <a href={social.twitter} target="_blank" rel="noopener noreferrer" className="share-btn share-btn--twitter" title="Share on X (Twitter)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.264 5.636L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            <span>X</span>
          </a>
          <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="share-btn share-btn--linkedin" title="Share on LinkedIn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
            <span>LinkedIn</span>
          </a>
          <a href={social.facebook} target="_blank" rel="noopener noreferrer" className="share-btn share-btn--facebook" title="Share on Facebook">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            <span>Facebook</span>
          </a>
          <a href={social.whatsapp} target="_blank" rel="noopener noreferrer" className="share-btn share-btn--whatsapp" title="Share on WhatsApp">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            <span>WhatsApp</span>
          </a>
          <button className="share-btn share-btn--copy" onClick={copyLink} title="Copy link">
            {copied ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
            )}
            <span>{copied ? "Copied!" : "Copy"}</span>
          </button>
        </div>
      </div>

      <div className="share-section share-section--ai">
        <p className="share-label">
          <span className="ai-share-icon">🤖</span> Summarise with AI
          <span className="ai-share-hint">Opens AI with blog link pre-filled</span>
        </p>
        <div className="ai-btns">
          <a href={ai.claude} target="_blank" rel="noopener noreferrer" className="ai-btn ai-btn--claude" title="Summarise with Claude">
            <span className="ai-logo">✦</span> Claude
          </a>
          <a href={ai.chatgpt} target="_blank" rel="noopener noreferrer" className="ai-btn ai-btn--chatgpt" title="Summarise with ChatGPT">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M22.282 9.821a5.985 5.985 0 00-.516-4.91 6.046 6.046 0 00-6.51-2.9A6.065 6.065 0 004.981 4.18a5.985 5.985 0 00-3.998 2.9 6.046 6.046 0 00.743 7.097 5.98 5.98 0 00.51 4.911 6.051 6.051 0 006.515 2.9A5.985 5.985 0 0013.26 24a6.056 6.056 0 005.772-4.206 5.99 5.99 0 003.997-2.9 6.056 6.056 0 00-.747-7.073zM13.26 22.43a4.476 4.476 0 01-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 00.392-.681v-6.737l2.02 1.168a.071.071 0 01.038.052v5.583a4.504 4.504 0 01-4.494 4.494zM3.6 18.304a4.47 4.47 0 01-.535-3.014l.142.085 4.783 2.759a.771.771 0 00.78 0l5.843-3.369v2.332a.08.08 0 01-.033.062L9.74 19.95a4.5 4.5 0 01-6.14-1.646zM2.34 7.896a4.485 4.485 0 012.366-1.973V11.6a.766.766 0 00.388.676l5.815 3.355-2.02 1.168a.076.076 0 01-.071 0l-4.83-2.786A4.504 4.504 0 012.34 7.872zm16.597 3.855l-5.843-3.371 2.02-1.168a.076.076 0 01.071 0l4.83 2.782a4.496 4.496 0 01-.676 8.105v-5.678a.79.79 0 00-.402-.67zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 00-.785 0L9.409 9.23V6.897a.066.066 0 01.028-.061l4.83-2.787a4.5 4.5 0 016.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 01-.038-.057V6.075a4.5 4.5 0 017.375-3.453l-.142.08-4.778 2.758a.795.795 0 00-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z"/></svg>
            ChatGPT
          </a>
          <a href={ai.gemini} target="_blank" rel="noopener noreferrer" className="ai-btn ai-btn--gemini" title="Summarise with Gemini">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zm0 2.182a9.818 9.818 0 110 19.636A9.818 9.818 0 0112 2.182zm0 2.727a7.09 7.09 0 100 14.182A7.09 7.09 0 0012 4.91z"/></svg>
            Gemini
          </a>
          <a href={ai.perplexity} target="_blank" rel="noopener noreferrer" className="ai-btn ai-btn--perplexity" title="Summarise with Perplexity">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M22.4 6h-8.8L12 0l-1.6 6H1.6L0 12l1.6 6H12l1.6 6 1.6-6h8.8L24 12zM12 14.4a2.4 2.4 0 110-4.8 2.4 2.4 0 010 4.8z"/></svg>
            Perplexity
          </a>
          <a href={ai.grok} target="_blank" rel="noopener noreferrer" className="ai-btn ai-btn--grok" title="Summarise with Grok">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.264 5.636L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            Grok
          </a>
        </div>
      </div>
    </div>
  );
}

export default function BlogPostClient({ slug, initialPost }: { slug: string; initialPost?: BlogPost | null }) {
  const [post, setPost] = useState<BlogPost | null>(initialPost ?? null);
  const [loading, setLoading] = useState(!initialPost);
  const [pageUrl, setPageUrl] = useState(`https://techgeekstudio.in/blog/${slug}`);
  const progress = useReadingProgress();

  useEffect(() => {
    setPageUrl(window.location.href);
  }, []);

  useEffect(() => {
    if (initialPost) return;
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    fetch(`${BACKEND}/api/blogs/${slug}`)
      .then((r) => r.json())
      .then((data) => setPost(data?.data || data))
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [slug, initialPost]);

  if (loading) {
    return (
      <div className="container blog-loading" style={{ padding: "6rem 0", maxWidth: 760 }}>
        <div className="skeleton-line" style={{ height: 48, borderRadius: 8, marginBottom: "1.5rem" }} />
        <div className="skeleton-line short" style={{ height: 20, width: "40%", borderRadius: 8, marginBottom: "3rem" }} />
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="skeleton-line" style={{ height: 16, borderRadius: 8, marginBottom: "0.75rem", width: `${60 + Math.random() * 40}%` }} />
        ))}
        <style>{`.skeleton-line { background: var(--color-bg-card); animation: shimmer 1.5s infinite; } @keyframes shimmer { 0%,100%{opacity:.4}50%{opacity:.8} }`}</style>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container" style={{ padding: "8rem 0", textAlign: "center" }}>
        <h2>Article Not Found</h2>
        <p style={{ color: "var(--color-text-secondary)", margin: "1rem 0 2rem" }}>This article may have been moved or removed.</p>
        <Link href="/blog" className="btn btn-primary">Browse All Articles</Link>
      </div>
    );
  }

  const color = categoryColors[post.category?.name || ""] || "#0AFF9D";

  return (
    <>
      {/* Reading progress bar */}
      <div style={{ position: "fixed", top: 0, left: 0, zIndex: 9999, height: 3, width: `${progress * 100}%`, background: color, transition: "width 0.1s linear" }} />

      <motion.article initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>

        {/* ── Hero ── */}
        <section className="blog-hero">
          {/* Featured image as hero banner */}
          {post.featured_image && (
            <div className="blog-hero-img">
              <img src={post.featured_image} alt={post.title} loading="eager" decoding="async" />
              <div className="blog-hero-img__overlay" />
            </div>
          )}

          <div className={`blog-hero-content container ${post.featured_image ? "blog-hero-content--over-img" : ""}`}>
            <div style={{ marginBottom: "1.25rem" }}>
              <Link href="/blog" className="back-link">← Back to Blog</Link>
            </div>

            <div className="blog-meta-row">
              <span className="blog-cat-pill" style={{ color, background: `${color}18`, borderColor: `${color}35` }}>
                {post.category?.name || "General"}
              </span>
              <span className="blog-meta-item">📖 {post.reading_time} min read</span>
              <span className="blog-meta-item">
                {new Date(post.published_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
              </span>
            </div>

            <h1 className="blog-hero-title">{post.title}</h1>
            <p className="blog-hero-excerpt">{post.excerpt}</p>

            {post.author_name && (
              <div className="blog-author-row">
                <div className="blog-author-avatar" style={{ background: `${color}20`, color }}>
                  {post.author_name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div className="blog-author-info">
                  <div className="blog-author-name">
                    {post.author_name}
                    <span className="blog-author-badge" style={{ background: `${color}18`, color }}>✓ Verified Expert</span>
                  </div>
                  <div className="blog-author-role">Digital Growth Strategist · TechGeekStudio</div>
                  <div className="blog-author-creds">8+ yrs · 500+ brands · SEO &amp; AI Marketing</div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── Main Layout ── */}
        <section className="blog-body-section">
          <div className="blog-body-layout container">

            {/* Article content */}
            <div className="blog-article">
              <div
                className="blog-post-content"
                dangerouslySetInnerHTML={{ __html: post.content || `<p>${post.excerpt}</p>` }}
              />

              {/* Inline CTA — visible mid-article, especially on mobile */}
              <div className="blog-inline-cta">
                <div className="blog-inline-cta__icon">🚀</div>
                <div className="blog-inline-cta__body">
                  <div className="blog-inline-cta__heading">Want results like this for your business?</div>
                  <div className="blog-inline-cta__sub">Get a free 30-minute strategy session. We&apos;ll audit your digital presence and map a 90-day growth plan — no obligation.</div>
                </div>
                <Link href="/get-seo-audit" className="btn btn-primary blog-inline-cta__btn">
                  Get Free Audit →
                </Link>
              </div>

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="blog-tags">
                  <span className="blog-tags__label">Tags:</span>
                  {post.tags.map((t) => (
                    <span key={t} className="blog-tag">{t}</span>
                  ))}
                </div>
              )}

              {/* Share panel — after content */}
              <SharePanel url={pageUrl} title={post.title} />
            </div>

            {/* Sidebar */}
            <aside className="blog-sidebar">
              <div className="sidebar-card card">
                <h4>🚀 Ready to Grow?</h4>
                <p>Book a free strategy session and get a custom growth roadmap for your business.</p>
                <Link href="/contact" className="btn btn-primary" style={{ width: "100%", textAlign: "center", marginTop: "1rem" }}>
                  Book Free Call →
                </Link>
              </div>

              {/* Sidebar share */}
              <div className="card sidebar-share-card">
                <h4>Share This</h4>
                <div className="sidebar-share-btns">
                  {[
                    { href: getSocialLinks(pageUrl, post.title).twitter, icon: "𝕏", label: "X", cls: "tw" },
                    { href: getSocialLinks(pageUrl, post.title).linkedin, icon: "in", label: "LinkedIn", cls: "li" },
                    { href: getSocialLinks(pageUrl, post.title).facebook, icon: "f", label: "Facebook", cls: "fb" },
                    { href: getSocialLinks(pageUrl, post.title).whatsapp, icon: "📱", label: "WhatsApp", cls: "wa" },
                  ].map((s) => (
                    <a key={s.cls} href={s.href} target="_blank" rel="noopener noreferrer" className={`sidebar-share-btn sidebar-share-btn--${s.cls}`}>
                      <span>{s.icon}</span>{s.label}
                    </a>
                  ))}
                </div>

                <div className="sidebar-ai-share">
                  <p className="sidebar-ai-label">🤖 Summarise with AI</p>
                  <div className="sidebar-ai-btns">
                    {[
                      { href: getAiLinks(pageUrl).claude, label: "Claude", cls: "claude" },
                      { href: getAiLinks(pageUrl).chatgpt, label: "ChatGPT", cls: "chatgpt" },
                      { href: getAiLinks(pageUrl).gemini, label: "Gemini", cls: "gemini" },
                      { href: getAiLinks(pageUrl).perplexity, label: "Perplexity", cls: "perplexity" },
                      { href: getAiLinks(pageUrl).grok, label: "Grok", cls: "grok" },
                    ].map((a) => (
                      <a key={a.cls} href={a.href} target="_blank" rel="noopener noreferrer" className={`sidebar-ai-btn sidebar-ai-btn--${a.cls}`}>
                        {a.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="card be-sidebar-card" style={{ padding: "1.5rem", marginTop: 0 }}>
                <h4>Our Services</h4>
                {[
                  { name: "SEO Services", href: "/services/seo", color: "#0AFF9D" },
                  { name: "PPC Advertising", href: "/services/ppc", color: "#7B2FFF" },
                  { name: "Social Media", href: "/services/social-media", color: "#FF3CAC" },
                  { name: "Web Design", href: "/services/web-design", color: "#0AFF9D" },
                  { name: "Content Marketing", href: "/services/content-marketing", color: "#7B2FFF" },
                ].map((s) => (
                  <Link key={s.name} href={s.href} className="sidebar-service-link">
                    <span style={{ color: s.color }}>→</span> {s.name}
                  </Link>
                ))}
              </div>
            </aside>
          </div>
        </section>
      </motion.article>

      <CtaBanner />

      <style>{`
        /* ── Hero ── */
        .blog-hero {
          position: relative;
          background: var(--color-bg-dark);
          overflow: hidden;
        }
        .blog-hero-img {
          position: relative;
          width: 100%;
          height: 420px;
          overflow: hidden;
        }
        .blog-hero-img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center top;
        }
        .blog-hero-img__overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to bottom, rgba(5,5,16,0.2) 0%, rgba(5,5,16,0.85) 100%);
        }
        .blog-hero-content {
          padding: 4rem 0 3rem;
          max-width: 860px;
        }
        .blog-hero-content--over-img {
          position: relative;
          margin-top: -180px;
          z-index: 2;
          padding-top: 2rem;
        }
        .back-link {
          color: var(--color-text-muted);
          font-size: 0.875rem;
          text-decoration: none;
          transition: color 0.2s;
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
        }
        .back-link:hover { color: var(--color-mint); }
        .blog-meta-row {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
          margin-bottom: 1.25rem;
        }
        .blog-cat-pill {
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          padding: 0.3rem 0.75rem;
          border-radius: 100px;
          border: 1px solid;
        }
        .blog-meta-item {
          font-size: 0.8rem;
          color: var(--color-text-muted);
        }
        .blog-hero-title {
          font-size: clamp(1.75rem, 3.5vw, 2.75rem);
          font-weight: 800;
          line-height: 1.2;
          margin-bottom: 1.25rem;
          color: var(--color-text-primary);
        }
        .blog-hero-excerpt {
          font-size: 1.1rem;
          color: var(--color-text-secondary);
          line-height: 1.7;
          max-width: 700px;
          margin-bottom: 1.5rem;
        }
        .blog-author-row {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .blog-author-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 700;
          flex-shrink: 0;
        }
        .blog-author-info { display: flex; flex-direction: column; gap: 2px; }
        .blog-author-name {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--color-text-primary);
          display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
        }
        .blog-author-badge {
          font-size: 0.62rem; font-weight: 700; letter-spacing: 0.03em;
          padding: 2px 7px; border-radius: 20px; white-space: nowrap;
        }
        .blog-author-role {
          font-size: 0.75rem;
          color: var(--color-text-muted);
        }
        .blog-author-creds {
          font-size: 0.68rem;
          color: var(--color-text-secondary);
          opacity: 0.7;
        }

        /* ── Body layout ── */
        .blog-body-section {
          background: var(--color-bg);
          padding: 4rem 0;
        }
        .blog-body-layout {
          display: grid;
          grid-template-columns: 1fr 300px;
          gap: 4rem;
          align-items: start;
          max-width: 1200px;
        }
        .blog-article {
          min-width: 0;
        }

        /* ── Content typography ── */
        .blog-post-content { line-height: 1.9; color: var(--color-text-secondary); font-size: 1rem; }
        .blog-post-content h2 { font-size: 1.5rem; font-weight: 700; color: var(--color-text-primary); margin: 2.5rem 0 1rem; }
        .blog-post-content h3 { font-size: 1.2rem; font-weight: 700; color: var(--color-text-primary); margin: 2rem 0 0.75rem; }
        .blog-post-content p { margin-bottom: 1.5rem; }
        .blog-post-content ul, .blog-post-content ol { padding-left: 1.5rem; margin-bottom: 1.5rem; }
        .blog-post-content li { margin-bottom: 0.6rem; }
        .blog-post-content a { color: var(--color-mint); text-decoration: underline; }
        .blog-post-content blockquote { border-left: 3px solid var(--color-mint); padding: 1rem 1.5rem; margin: 2rem 0; background: rgba(10,255,157,0.05); border-radius: 0 var(--radius-md) var(--radius-md) 0; font-style: italic; }
        .blog-post-content code { background: var(--color-bg-card); padding: 0.2em 0.4em; border-radius: 4px; font-family: var(--font-mono); font-size: 0.875em; }
        .blog-post-content pre { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1.5rem; overflow-x: auto; margin: 1.5rem 0; }
        .blog-post-content img { max-width: 100%; border-radius: var(--radius-md); margin: 1.5rem 0; }

        /* ── Inline CTA ── */
        .blog-inline-cta {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          padding: 1.5rem;
          background: linear-gradient(135deg, rgba(10,255,157,0.06), rgba(123,47,255,0.06));
          border: 1px solid rgba(10,255,157,0.25);
          border-radius: var(--radius-xl);
          margin: 2.5rem 0;
          flex-wrap: wrap;
        }
        .blog-inline-cta__icon { font-size: 2rem; flex-shrink: 0; }
        .blog-inline-cta__body { flex: 1; min-width: 200px; }
        .blog-inline-cta__heading { font-weight: 700; color: var(--color-text-primary); font-size: 1rem; margin-bottom: 0.35rem; }
        .blog-inline-cta__sub { font-size: 0.85rem; color: var(--color-text-secondary); line-height: 1.5; }
        .blog-inline-cta__btn { white-space: nowrap; flex-shrink: 0; font-size: 0.875rem; }
        @media(max-width: 600px) {
          .blog-inline-cta { flex-direction: column; align-items: flex-start; }
          .blog-inline-cta__btn { width: 100%; text-align: center; justify-content: center; }
        }

        /* ── Tags ── */
        .blog-tags {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
          margin: 2rem 0;
          padding: 1.5rem 0;
          border-top: 1px solid var(--color-border);
        }
        .blog-tags__label { font-size: 0.75rem; color: var(--color-text-muted); font-weight: 600; margin-right: 0.25rem; }
        .blog-tag { font-size: 0.75rem; color: var(--color-text-muted); background: var(--color-bg-card); border: 1px solid var(--color-border); padding: 0.25rem 0.6rem; border-radius: 100px; transition: border-color 0.2s, color 0.2s; }
        .blog-tag:hover { border-color: var(--color-mint); color: var(--color-mint); }

        /* ── Share Panel (after content) ── */
        .share-panel {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          padding: 1.75rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          margin-top: 1rem;
        }
        .share-section {}
        .share-section--ai {}
        .share-label {
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--color-text-secondary);
          margin: 0 0 0.875rem 0;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .ai-share-icon { font-size: 0.9rem; }
        .ai-share-hint { font-size: 0.7rem; font-weight: 400; color: var(--color-text-muted); margin-left: auto; }
        .share-btns {
          display: flex;
          gap: 0.625rem;
          flex-wrap: wrap;
        }
        .share-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.5rem 0.875rem;
          border-radius: var(--radius-md);
          font-size: 0.8rem;
          font-weight: 600;
          text-decoration: none;
          transition: opacity 0.2s, transform 0.2s;
          border: none;
          cursor: pointer;
        }
        .share-btn:hover { opacity: 0.85; transform: translateY(-1px); }
        .share-btn--twitter { background: #000; color: #fff; }
        .share-btn--linkedin { background: #0a66c2; color: #fff; }
        .share-btn--facebook { background: #1877f2; color: #fff; }
        .share-btn--whatsapp { background: #25d366; color: #fff; }
        .share-btn--copy { background: var(--color-bg); border: 1px solid var(--color-border); color: var(--color-text-secondary); }
        .share-btn--copy:hover { border-color: var(--color-mint); color: var(--color-mint); }

        /* ── AI buttons ── */
        .ai-btns {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .ai-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.45rem 0.875rem;
          border-radius: var(--radius-md);
          font-size: 0.78rem;
          font-weight: 600;
          text-decoration: none;
          border: 1px solid;
          transition: opacity 0.2s, transform 0.2s;
        }
        .ai-btn:hover { opacity: 0.85; transform: translateY(-1px); }
        .ai-logo { font-size: 1em; }
        .ai-btn--claude { background: rgba(196,153,87,0.12); border-color: rgba(196,153,87,0.35); color: #c49957; }
        .ai-btn--chatgpt { background: rgba(16,163,127,0.12); border-color: rgba(16,163,127,0.35); color: #10a37f; }
        .ai-btn--gemini { background: rgba(66,133,244,0.12); border-color: rgba(66,133,244,0.35); color: #4285f4; }
        .ai-btn--perplexity { background: rgba(32,178,170,0.12); border-color: rgba(32,178,170,0.35); color: #20b2aa; }
        .ai-btn--grok { background: rgba(255,255,255,0.07); border-color: rgba(255,255,255,0.18); color: var(--color-text-primary); }

        /* ── Sidebar ── */
        .blog-sidebar { position: sticky; top: 100px; display: flex; flex-direction: column; gap: 1.25rem; }
        .sidebar-card { padding: 1.5rem; }
        .sidebar-card h4, .sidebar-share-card h4 { font-weight: 700; margin-bottom: 0.75rem; font-size: 0.95rem; }
        .sidebar-card p { font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.6; }
        .sidebar-service-link { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0; border-bottom: 1px solid var(--color-border); font-size: 0.875rem; color: var(--color-text-secondary); text-decoration: none; transition: color 0.2s; }
        .sidebar-service-link:last-child { border-bottom: none; }
        .sidebar-service-link:hover { color: var(--color-text-primary); }

        /* Sidebar share */
        .sidebar-share-card { padding: 1.25rem; }
        .sidebar-share-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin-bottom: 1.25rem; }
        .sidebar-share-btn {
          display: flex; align-items: center; justify-content: center; gap: 0.4rem;
          padding: 0.5rem 0.5rem; border-radius: var(--radius-md);
          font-size: 0.75rem; font-weight: 600; text-decoration: none;
          transition: opacity 0.2s, transform 0.15s;
        }
        .sidebar-share-btn:hover { opacity: 0.85; transform: translateY(-1px); }
        .sidebar-share-btn--tw { background: #000; color: #fff; }
        .sidebar-share-btn--li { background: #0a66c2; color: #fff; }
        .sidebar-share-btn--fb { background: #1877f2; color: #fff; }
        .sidebar-share-btn--wa { background: #25d366; color: #fff; }
        .sidebar-ai-label { font-size: 0.75rem; font-weight: 700; color: var(--color-text-muted); margin-bottom: 0.5rem; }
        .sidebar-ai-btns { display: flex; flex-direction: column; gap: 0.375rem; }
        .sidebar-ai-btn {
          display: block; padding: 0.45rem 0.75rem;
          border-radius: var(--radius-md); font-size: 0.75rem; font-weight: 600;
          text-decoration: none; border: 1px solid; text-align: center;
          transition: opacity 0.2s, transform 0.15s;
        }
        .sidebar-ai-btn:hover { opacity: 0.85; transform: translateY(-1px); }
        .sidebar-ai-btn--claude { background: rgba(196,153,87,0.1); border-color: rgba(196,153,87,0.3); color: #c49957; }
        .sidebar-ai-btn--chatgpt { background: rgba(16,163,127,0.1); border-color: rgba(16,163,127,0.3); color: #10a37f; }
        .sidebar-ai-btn--gemini { background: rgba(66,133,244,0.1); border-color: rgba(66,133,244,0.3); color: #4285f4; }
        .sidebar-ai-btn--perplexity { background: rgba(32,178,170,0.1); border-color: rgba(32,178,170,0.3); color: #20b2aa; }
        .sidebar-ai-btn--grok { background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.15); color: var(--color-text-primary); }

        /* ── Responsive ── */
        @media(max-width: 1024px) {
          .blog-body-layout { grid-template-columns: 1fr; }
          .blog-sidebar { position: static; }
        }
        @media(max-width: 768px) {
          .blog-hero-img { height: 260px; }
          .blog-hero-content--over-img { margin-top: -120px; }
          .blog-body-section { padding: 2.5rem 0; }
          .share-panel { padding: 1.25rem; }
          .share-btns, .ai-btns { gap: 0.5rem; }
          .share-btn, .ai-btn { padding: 0.45rem 0.75rem; font-size: 0.75rem; }
        }
        @media(max-width: 480px) {
          .blog-hero-img { height: 200px; }
          .blog-hero-content--over-img { margin-top: -80px; }
          .blog-hero-title { font-size: 1.6rem; }
          .share-label { flex-wrap: wrap; }
          .ai-share-hint { display: none; }
        }
      `}</style>
    </>
  );
}
