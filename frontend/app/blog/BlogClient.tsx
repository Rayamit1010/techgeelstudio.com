"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  featured_image: string | null;
  category: { name: string; slug: string } | null;
  reading_time: number;
  published_at: string;
  author_name?: string;
  tags?: string[];
}

const categoryColors: Record<string, string> = {
  SEO: "#0AFF9D",
  PPC: "#7B2FFF",
  "Social Media": "#FF3CAC",
  "Web Design": "#0AFF9D",
  "Content Marketing": "#7B2FFF",
};

const fallbackPosts: BlogPost[] = [
  { id: 1, slug: "ai-seo-strategy-2025", title: "AI-Powered SEO Strategy for 2025: The Complete Playbook", excerpt: "How we use machine learning to identify ranking opportunities before competitors even know they exist.", featured_image: null, category: { name: "SEO", slug: "seo" }, reading_time: 8, published_at: "2025-01-15", tags: ["AI", "SEO", "Strategy"] },
  { id: 2, slug: "google-ads-roas-guide", title: "How to Hit 10x ROAS on Google Ads (Without Burning Budget)", excerpt: "The exact bidding framework and audience segmentation strategy we use to achieve double-digit ROAS.", featured_image: null, category: { name: "PPC", slug: "ppc" }, reading_time: 11, published_at: "2025-01-08", tags: ["Google Ads", "ROAS", "PPC"] },
  { id: 3, slug: "content-marketing-2025", title: "Content Marketing in the AI Age: What Actually Works Now", excerpt: "Mass-produced AI content is dead. Here's the human-first content strategy driving real organic growth.", featured_image: null, category: { name: "Content Marketing", slug: "content-marketing" }, reading_time: 9, published_at: "2024-12-28", tags: ["Content", "AI", "SEO"] },
  { id: 4, slug: "meta-ads-creative-strategy", title: "The Meta Ads Creative Framework That Cut Our CPA by 60%", excerpt: "Systematic creative testing methodology that reliably finds winning ad creatives and scales them profitably.", featured_image: null, category: { name: "PPC", slug: "ppc" }, reading_time: 7, published_at: "2024-12-15", tags: ["Meta Ads", "Creative", "CPA"] },
  { id: 5, slug: "local-seo-guide", title: "Local SEO in 2025: The Complete Guide for Service Businesses", excerpt: "Everything you need to dominate Google Maps and local search results in your city.", featured_image: null, category: { name: "SEO", slug: "seo" }, reading_time: 12, published_at: "2024-12-01", tags: ["Local SEO", "Google Maps", "GMB"] },
  { id: 6, slug: "instagram-reels-growth", title: "How We Grew a Brand's Instagram from 2K to 180K Using Reels", excerpt: "The exact Reels strategy, posting schedule, and hook formulas that drove explosive organic growth.", featured_image: null, category: { name: "Social Media", slug: "social-media" }, reading_time: 6, published_at: "2024-11-20", tags: ["Instagram", "Reels", "Growth"] },
];

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

interface BlogClientProps {
  initialPosts?: BlogPost[] | null;
  initialCategory?: string; // pre-select category (used by /blog/category/[slug])
}

const PAGE_SIZE = 9; // posts per "Load More" batch

export default function BlogClient({ initialPosts, initialCategory }: BlogClientProps) {
  // Use server-fetched posts immediately — no empty-grid flash
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts || fallbackPosts);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState(initialCategory || "All");
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [nlEmail, setNlEmail] = useState("");
  const [nlStatus, setNlStatus] = useState<"idle" | "sending" | "success">("idle");

  useEffect(() => {
    // If server already gave us posts, skip the client fetch entirely
    if (initialPosts && initialPosts.length > 0) return;
    // Fallback: client-side fetch if build-time fetch failed
    setLoading(true);
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    fetch(`${BACKEND}/api/blogs?status=published&limit=20`)
      .then((r) => r.json())
      .then((data) => {
        const list = data?.data || data;
        setPosts(Array.isArray(list) && list.length ? list : fallbackPosts);
      })
      .catch(() => setPosts(fallbackPosts))
      .finally(() => setLoading(false));
  }, [initialPosts]);

  const categories = ["All", ...Array.from(new Set(posts.map((p) => p.category?.name || "General").filter(Boolean)))];

  const filtered = posts.filter((p) => {
    const matchCat = activeCategory === "All" || p.category?.name === activeCategory;
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.excerpt.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nlEmail) return;
    setNlStatus("sending");
    try {
      const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
      await fetch(`${BACKEND}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "blog_newsletter", email: nlEmail, name: "Newsletter Subscriber" }),
      });
    } catch { /* silent — still show success */ }
    setNlStatus("success");
  };

  // Paginate: first item is always featured, rest are paginated
  const visiblePosts = filtered.slice(0, visibleCount);
  const [featured, ...rest] = visiblePosts;
  const hasMore = filtered.length > visibleCount;

  return (
    <>
      <section className="section-padding" style={{ background: "var(--color-bg-dark)" }}>
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="section-label">Blog</span>
            <h1 style={{ fontSize: "clamp(2rem,4vw,3rem)", fontWeight: 800, margin: "1rem 0" }}>
              Insights That <span className="gradient-text-mint">Drive Growth</span>
            </h1>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "1.1rem", maxWidth: 600, lineHeight: 1.7 }}>
              Deep dives, case studies, and tactical guides from practitioners managing millions in campaigns.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding" style={{ background: "var(--color-bg)" }}>
        <div className="container">
          {/* Filters + Search */}
          <div className="blog-controls" role="toolbar" aria-label="Blog filters">
            <div className="blog-cats" role="group" aria-label="Filter by category">
              {categories.map((c) => (
                <button key={c} className={`filter-btn ${c === activeCategory ? "active" : ""}`} aria-pressed={c === activeCategory} onClick={() => { setActiveCategory(c); setVisibleCount(PAGE_SIZE); }}>{c}</button>
              ))}
            </div>
            <div className="blog-search" role="search">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input aria-label="Search articles" placeholder="Search articles..." value={search} onChange={(e) => { setSearch(e.target.value); setVisibleCount(PAGE_SIZE); }} />
            </div>
          </div>

          {loading ? (
            <div className="blog-grid" style={{ marginTop: "3rem" }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="blog-card-skeleton">
                  <div className="skeleton-img" />
                  <div className="skeleton-body">
                    <div className="skeleton-line short" />
                    <div className="skeleton-line" />
                    <div className="skeleton-line medium" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Featured post */}
              {featured && (
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={{ marginTop: "3rem" }}>
                  <Link href={`/blog/${featured.slug}`} className="blog-featured">
                    <div className="blog-featured__img" style={{ background: `linear-gradient(135deg, ${categoryColors[featured.category?.name || ""] || "#0AFF9D"}20, var(--color-bg-card))` }}>
                      {featured.featured_image
                        ? <img src={featured.featured_image} alt={featured.title} loading="lazy" />
                        : <div className="blog-featured__placeholder">Featured</div>
                      }
                    </div>
                    <div className="blog-featured__body">
                      <span className="blog-featured__badge">Featured Article</span>
                      <div className="blog-card__meta" style={{ marginTop: "0.75rem" }}>
                        <span className="blog-cat" style={{ color: categoryColors[featured.category?.name || ""] || "#0AFF9D", background: `${categoryColors[featured.category?.name || ""] || "#0AFF9D"}18` }}>{featured.category?.name || "General"}</span>
                        <span className="blog-read">{featured.reading_time} min read</span>
                      </div>
                      <h2 className="blog-featured__title">{featured.title}</h2>
                      <p className="blog-featured__excerpt">{featured.excerpt}</p>
                      <div className="blog-card__footer" style={{ borderTop: "1px solid var(--color-border)", paddingTop: "1rem" }}>
                        <span className="blog-date">{formatDate(featured.published_at)}</span>
                        <span className="blog-cta" style={{ color: categoryColors[featured.category?.name || ""] || "#0AFF9D" }}>Read Article →</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              )}

              {/* Newsletter capture — shown between featured and grid */}
              {!loading && filtered.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="blog-newsletter"
                  style={{ marginTop: "2.5rem" }}
                >
                  <div className="blog-nl__icon">✉️</div>
                  <div className="blog-nl__copy">
                    <h3 className="blog-nl__title">Get insights before they publish</h3>
                    <p className="blog-nl__sub">Weekly tactics on SEO, PPC & growth — straight to your inbox. No spam, unsubscribe anytime.</p>
                  </div>
                  {nlStatus === "success" ? (
                    <div className="blog-nl__success">🎉 You&apos;re in! Check your inbox.</div>
                  ) : (
                    <form className="blog-nl__form" onSubmit={handleNewsletter}>
                      <input
                        type="email"
                        className="blog-nl__input"
                        placeholder="your@email.com"
                        value={nlEmail}
                        onChange={(e) => setNlEmail(e.target.value)}
                        required
                      />
                      <button type="submit" className="blog-nl__btn" disabled={nlStatus === "sending"}>
                        {nlStatus === "sending" ? "..." : "Subscribe →"}
                      </button>
                    </form>
                  )}
                </motion.div>
              )}

              {/* Rest */}
              {rest.length > 0 && (
                <div className="blog-grid" style={{ marginTop: "3rem" }}>
                  {rest.map((post, i) => {
                    const color = categoryColors[post.category?.name || ""] || "#0AFF9D";
                    return (
                      <motion.div key={post.id} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07, duration: 0.45 }}>
                        <Link href={`/blog/${post.slug}`} className="blog-card">
                          <div className="blog-card__img" style={{ background: `linear-gradient(135deg, ${color}20, var(--color-bg-card))` }}>
                            {post.featured_image ? <img src={post.featured_image} alt={post.title} loading="lazy" /> : <div className="blog-card__img-placeholder" style={{ color }}>{post.category?.name?.[0] || "B"}</div>}
                          </div>
                          <div className="blog-card__body">
                            <div className="blog-card__meta">
                              <span className="blog-cat" style={{ color, background: `${color}18` }}>{post.category?.name || "General"}</span>
                              <span className="blog-read">{post.reading_time} min</span>
                            </div>
                            <h3 className="blog-card__title">{post.title}</h3>
                            <p className="blog-card__excerpt">{post.excerpt}</p>
                            <div className="blog-card__footer">
                              <span className="blog-date">{formatDate(post.published_at)}</span>
                              <span className="blog-cta" style={{ color }}>Read →</span>
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {/* Load More */}
              {hasMore && (
                <div style={{ textAlign: "center", marginTop: "3rem" }}>
                  <button
                    className="btn-load-more"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    Load More Articles ({filtered.length - visibleCount} remaining)
                  </button>
                </div>
              )}

              {filtered.length === 0 && (
                <div style={{ textAlign: "center", padding: "5rem 0", color: "var(--color-text-secondary)" }}>
                  <div style={{ fontSize: "3rem" }}>🔍</div>
                  <p style={{ marginTop: "1rem" }}>No articles found matching your search.</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <style>{`
        .blog-controls { display: flex; justify-content: space-between; align-items: center; gap: 1.5rem; flex-wrap: wrap; }
        .blog-cats { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .blog-search { display: flex; align-items: center; gap: 0.5rem; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 0.5rem 1rem; }
        .blog-search svg { color: var(--color-text-muted); flex-shrink: 0; }
        .blog-search input { background: transparent; border: none; outline: none; color: var(--color-text-primary); font-size: 0.875rem; width: 200px; }
        .blog-featured { display: grid; grid-template-columns: 1fr 1fr; border-radius: var(--radius-xl); overflow: hidden; border: 1px solid var(--color-border); background: var(--color-bg-card); text-decoration: none; transition: border-color 0.3s, box-shadow 0.3s; }
        .blog-featured:hover { border-color: var(--color-border-glow); box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
        .blog-featured__img { min-height: 300px; overflow: hidden; position: relative; display: flex; align-items: center; justify-content: center; }
        .blog-featured__img img { width: 100%; height: 100%; object-fit: cover; }
        .blog-featured__placeholder { font-size: 1.5rem; font-weight: 700; color: var(--color-text-muted); opacity: 0.3; }
        .blog-featured__body { padding: 2.5rem; display: flex; flex-direction: column; justify-content: center; gap: 1rem; }
        .blog-featured__badge { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--color-mint); background: rgba(10,255,157,0.1); padding: 0.2rem 0.75rem; border-radius: 100px; align-self: flex-start; }
        .blog-featured__title { font-size: 1.4rem; font-weight: 800; color: var(--color-text-primary); line-height: 1.3; flex: 1; }
        .blog-featured__excerpt { font-size: 0.9rem; color: var(--color-text-secondary); line-height: 1.7; }
        .blog-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
        .blog-card { display: flex; flex-direction: column; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; text-decoration: none; transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s; }
        .blog-card:hover { border-color: var(--color-border-glow); transform: translateY(-6px); box-shadow: 0 20px 60px rgba(0,0,0,0.25); }
        .blog-card__img { height: 180px; overflow: hidden; display: flex; align-items: center; justify-content: center; }
        .blog-card__img img { width: 100%; height: 100%; object-fit: cover; }
        .blog-card__img-placeholder { font-size: 2.5rem; font-weight: 800; opacity: 0.25; }
        .blog-card__body { padding: 1.25rem; display: flex; flex-direction: column; gap: 0.6rem; flex: 1; }
        .blog-card__meta { display: flex; align-items: center; gap: 0.6rem; }
        .blog-cat { font-size: 0.65rem; font-weight: 700; text-transform: uppercase; padding: 0.2rem 0.5rem; border-radius: 100px; }
        .blog-read { font-size: 0.7rem; color: var(--color-text-muted); }
        .blog-card__title { font-size: 0.9rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.4; flex: 1; }
        .blog-card__excerpt { font-size: 0.78rem; color: var(--color-text-secondary); line-height: 1.6; }
        .blog-card__footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--color-border); padding-top: 0.75rem; }
        .blog-date { font-size: 0.7rem; color: var(--color-text-muted); }
        .blog-cta { font-size: 0.75rem; font-weight: 600; }
        .blog-card-skeleton { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; }
        .skeleton-img { height: 180px; animation: shimmer 1.5s infinite; background: var(--color-bg); }
        .skeleton-body { padding: 1.25rem; display: flex; flex-direction: column; gap: 0.75rem; }
        .skeleton-line { height: 12px; background: var(--color-bg); border-radius: 6px; animation: shimmer 1.5s infinite; }
        .skeleton-line.short { width: 40%; }
        .skeleton-line.medium { width: 70%; }
        @keyframes shimmer { 0%,100%{ opacity:0.4 } 50%{ opacity:0.8 } }
        .blog-newsletter { display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap; background: linear-gradient(135deg, rgba(10,255,157,0.06), rgba(123,47,255,0.06)); border: 1px solid rgba(10,255,157,0.2); border-radius: var(--radius-xl); padding: 1.5rem 2rem; }
        .blog-nl__icon { font-size: 2rem; flex-shrink: 0; }
        .blog-nl__copy { flex: 1; min-width: 200px; }
        .blog-nl__title { font-size: 1rem; font-weight: 700; color: var(--color-text-primary); margin-bottom: 0.25rem; }
        .blog-nl__sub { font-size: 0.8rem; color: var(--color-text-secondary); line-height: 1.5; }
        .blog-nl__form { display: flex; gap: 0.5rem; flex-shrink: 0; }
        .blog-nl__input { padding: 0.6rem 1rem; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-md); color: var(--color-text-primary); font-size: 0.875rem; outline: none; width: 220px; transition: border-color 0.2s; }
        .blog-nl__input:focus { border-color: var(--color-mint); }
        .blog-nl__btn { padding: 0.6rem 1.25rem; background: var(--color-mint); color: #000; font-weight: 700; font-size: 0.8rem; border: none; border-radius: var(--radius-md); cursor: pointer; white-space: nowrap; transition: opacity 0.2s; }
        .blog-nl__btn:hover { opacity: 0.85; }
        .blog-nl__btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .blog-nl__success { font-size: 0.875rem; font-weight: 600; color: var(--color-mint); padding: 0.6rem 1rem; background: rgba(10,255,157,0.1); border-radius: var(--radius-md); flex-shrink: 0; }
        @media(max-width: 700px) { .blog-newsletter { flex-direction: column; align-items: flex-start; gap: 1rem; } .blog-nl__form { width: 100%; } .blog-nl__input { flex: 1; width: auto; } }
        .btn-load-more { padding: 0.85rem 2.5rem; background: transparent; border: 1px solid var(--color-border-glow); border-radius: var(--radius-md); color: var(--color-mint); font-size: 0.875rem; font-weight: 600; cursor: pointer; transition: background 0.25s, transform 0.2s; }
        .btn-load-more:hover { background: rgba(10,255,157,0.08); transform: translateY(-2px); }
        @media(max-width: 900px) { .blog-featured { grid-template-columns: 1fr; } .blog-grid { grid-template-columns: 1fr 1fr; } }
        @media(max-width: 600px) { .blog-grid { grid-template-columns: 1fr; } .blog-controls { flex-direction: column; align-items: flex-start; } }
      `}</style>
    </>
  );
}
