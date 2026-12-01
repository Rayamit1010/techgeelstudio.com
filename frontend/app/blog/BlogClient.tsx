"use client";
import { contentText } from "@/lib/content-text";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useGSAPWithRef, gsap } from "@/hooks/useGSAP";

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

interface BlogClientProps {
  initialPosts?: BlogPost[];
}

const categoryColors: Record<string, string> = {
  SEO: "#2563EB",
  PPC: "#4338CA",
  "Social Media": "#7C3AED",
  "Web Design": "#2563EB",
  "Content Marketing": "#4338CA",
};

const fallbackPosts: BlogPost[] = [
  { id: 1, slug: "ai-seo-strategy-2025", title: "AI-Powered SEO Strategy for 2025: The Complete Playbook", excerpt: "How we use machine learning to identify ranking opportunities before competitors even know they exist.", featured_image: null, category: { name: "SEO", slug: "seo" }, reading_time: 8, published_at: "2025-01-15", tags: ["AI", "SEO", "Strategy"] },
  { id: 2, slug: "google-ads-roas-guide", title: "How to Improve Google Ads ROAS Without Burning Budget", excerpt: "A practical bidding, tracking, and audience segmentation framework for reducing waste in paid campaigns.", featured_image: null, category: { name: "PPC", slug: "ppc" }, reading_time: 11, published_at: "2025-01-08", tags: ["Google Ads", "ROAS", "PPC"] },
  { id: 3, slug: "content-marketing-2025", title: "Content Marketing in the AI Age: What Actually Works Now", excerpt: "Mass-produced AI content is dead. Here's the human-first content strategy driving real organic growth.", featured_image: null, category: { name: "Content Marketing", slug: "content-marketing" }, reading_time: 9, published_at: "2024-12-28", tags: ["Content", "AI", "SEO"] },
  { id: 4, slug: "meta-ads-creative-strategy", title: "A Meta Ads Creative Testing Framework for Lower CPA", excerpt: "Systematic creative testing methodology for identifying stronger ad angles and reducing wasted spend.", featured_image: null, category: { name: "PPC", slug: "ppc" }, reading_time: 7, published_at: "2024-12-15", tags: ["Meta Ads", "Creative", "CPA"] },
  { id: 5, slug: "local-seo-guide", title: "Local SEO in 2025: The Complete Guide for Service Businesses", excerpt: "Everything you need to improve Google Maps visibility and local search performance in your city.", featured_image: null, category: { name: "SEO", slug: "seo" }, reading_time: 12, published_at: "2024-12-01", tags: ["Local SEO", "Google Maps", "GMB"] },
  { id: 6, slug: "instagram-reels-growth", title: "How to Build a Reels System for Consistent Instagram Growth", excerpt: "A practical Reels strategy, posting schedule, and hook framework for better organic content learning.", featured_image: null, category: { name: "Social Media", slug: "social-media" }, reading_time: 6, published_at: "2024-11-20", tags: ["Instagram", "Reels", "Growth"] },
];

function formatDate(d: string | null | undefined): string {
  if (!d) return "Recent";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "Recent";
  return date.toLocaleDateString("en-US", { timeZone: "Asia/Kolkata", year: "numeric", month: "long", day: "numeric" });
}

export default function BlogClient({ initialPosts = [] }: BlogClientProps) {
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts);
  // Start non-loading when the server already provided posts, so the SSR/static
  // HTML renders real, crawlable post links (not skeletons). The client fetch
  // below still runs to refresh with the latest.
  const [loading, setLoading] = useState(initialPosts.length === 0);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const heroRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    fetch(`${BACKEND}/api/blogs?status=published&limit=200&fields=card`)
      .then((r) => r.json())
      .then((data) => {
        const list = data?.data || data;
        if (Array.isArray(list) && list.length > 0) {
          setPosts(list);
        } else if (initialPosts.length > 0) {
          setPosts(initialPosts);
        } else {
          setPosts(fallbackPosts);
        }
      })
      .catch(() => setPosts(initialPosts.length > 0 ? initialPosts : fallbackPosts))
      .finally(() => setLoading(false));
  }, [initialPosts]);

  useGSAPWithRef(
    () => {
      gsap.from(".blog-hero", {
        opacity: 0,
        y: 30,
        duration: 0.6,
        ease: "power3.out",
        scrollTrigger: { trigger: heroRef.current!, start: "top 80%", toggleActions: "play none none none" },
      });
    },
    heroRef,
    []
  );

  useGSAPWithRef(
    () => {
      gsap.from(".blog-card", {
        opacity: 0,
        y: 40,
        duration: 0.5,
        ease: "power3.out",
        stagger: { amount: 0.35 },
        scrollTrigger: { trigger: gridRef.current!, start: "top 75%", toggleActions: "play none none none" },
      });
    },
    gridRef,
    [loading]
  );

  const categories = ["All", ...Array.from(new Set(posts.map((p) => p.category?.name || "General").filter(Boolean)))];
  const filtered = posts.filter((p) => {
    const matchCat = activeCategory === "All" || p.category?.name === activeCategory;
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.excerpt.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const [featured, ...rest] = filtered;

  return (
    <>
      <section className="section-padding" style={{ background: "var(--color-bg-dark)" }} ref={heroRef}>
        <div className="container">
          <div className="blog-hero">
            <span className="section-label">Blog</span>
            <h1 style={{ fontSize: "clamp(2rem,4vw,3rem)", fontWeight: 800, margin: "1rem 0" }}>
              Insights That <span className="gradient-text-mint">Drive Growth</span>
            </h1>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "1.1rem", maxWidth: 600, lineHeight: 1.7 }}>
              Deep dives, case studies, and tactical guides from practitioners managing millions in campaigns.
            </p>
          </div>
        </div>
      </section>

      <section className="section-padding" style={{ background: "var(--color-bg)" }}>
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1.5rem", flexWrap: "wrap", marginBottom: "2.5rem" }}>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setActiveCategory(c)}
                  style={{
                    padding: "0.45rem 1.1rem",
                    borderRadius: "100px",
                    border: "1px solid var(--color-border)",
                    background: c === activeCategory ? "var(--color-mint)" : "transparent",
                    color: c === activeCategory ? "#000" : "var(--color-text-secondary)",
                    cursor: "pointer",
                    fontSize: "0.825rem",
                    transition: "all 0.2s",
                    fontFamily: "inherit",
                    fontWeight: c === activeCategory ? 700 : 500,
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "var(--color-bg-card)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-md)",
                padding: "0.5rem 1rem",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                placeholder="Search articles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "var(--color-text-primary)",
                  fontSize: "0.875rem",
                  width: "200px",
                }}
              />
            </div>
          </div>

          {loading ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: "1.5rem", marginTop: "3rem" }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
                  <div style={{ height: "200px", background: "var(--color-bg)", animation: "shimmer 1.5s infinite" }} />
                  <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <div style={{ height: "12px", background: "var(--color-bg)", borderRadius: "6px", animation: "shimmer 1.5s infinite", width: "40%" }} />
                    <div style={{ height: "12px", background: "var(--color-bg)", borderRadius: "6px", animation: "shimmer 1.5s infinite" }} />
                    <div style={{ height: "12px", background: "var(--color-bg)", borderRadius: "6px", animation: "shimmer 1.5s infinite", width: "70%" }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {featured && (
                <div style={{ marginTop: "3rem" }}>
                  <Link
                    href={`/blog/${featured.slug}`}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
                      borderRadius: "var(--radius-xl)",
                      overflow: "hidden",
                      border: "1px solid var(--color-border)",
                      background: "var(--color-bg-card)",
                      textDecoration: "none",
                      transition: "border-color 0.3s, box-shadow 0.3s",
                    }}
                  >
                    <div
                      style={{
                        minHeight: "300px",
                        overflow: "hidden",
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: `linear-gradient(135deg, ${categoryColors[featured.category?.name || ""] || "#2563EB"}20, var(--color-bg-card))`,
                      }}
                    >
                      {featured.featured_image ? (
                        <Image src={featured.featured_image} alt={featured.title} width={800} height={420} sizes="(max-width: 768px) 100vw, 50vw" style={{ objectFit: "cover", width: "100%", height: "100%" }} unoptimized />
                      ) : (
                        <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--color-text-muted)", opacity: 0.3 }}>Featured</div>
                      )}
                    </div>
                    <div style={{ padding: "2.5rem", display: "flex", flexDirection: "column", justifyContent: "center", gap: "1rem" }}>
                      <span
                        style={{
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.1em",
                          color: "var(--color-mint)",
                          background: "rgba(37,99,235,0.1)",
                          padding: "0.2rem 0.75rem",
                          borderRadius: "100px",
                          alignSelf: "flex-start",
                        }}
                      >
                        Featured Article
                      </span>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginTop: "0.75rem" }}>
                        <span
                          style={{
                            fontSize: "0.7rem",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            color: categoryColors[featured.category?.name || ""] || "#2563EB",
                            background: `${categoryColors[featured.category?.name || ""] || "#2563EB"}18`,
                            padding: "0.2rem 0.6rem",
                            borderRadius: "100px",
                          }}
                        >
                          {featured.category?.name || "General"}
                        </span>
                        <span style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>{featured.reading_time} min read</span>
                      </div>
                      <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--color-text-primary)", lineHeight: 1.3, flex: 1 }}>
                        {featured.title}
                      </h2>
                      <p style={{ fontSize: "0.9rem", color: "var(--color-text-secondary)", lineHeight: 1.7 }}>
                        {contentText(featured.excerpt)}
                      </p>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "1rem", borderTop: "1px solid var(--color-border)" }}>
                        <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>
                          {formatDate(featured.published_at)}
                        </span>
                        <span style={{ fontSize: "0.8rem", fontWeight: 600, color: categoryColors[featured.category?.name || ""] || "#2563EB" }}>
                          Read Article →
                        </span>
                      </div>
                    </div>
                  </Link>
                </div>
              )}

              {rest.length > 0 && (
                <div ref={gridRef} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: "1.5rem", marginTop: "3rem" }}>
                  {rest.map((post) => {
                    const color = categoryColors[post.category?.name || ""] || "#2563EB";
                    return (
                      <Link
                        key={post.id}
                        href={`/blog/${post.slug}`}
                        className="blog-card"
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          background: "var(--color-bg-card)",
                          border: "1px solid var(--color-border)",
                          borderRadius: "var(--radius-lg)",
                          overflow: "hidden",
                          textDecoration: "none",
                          transition: "border-color 0.3s, transform 0.3s, box-shadow 0.3s",
                        }}
                      >
                        <div
                          style={{
                            height: "180px",
                            overflow: "hidden",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            background: `linear-gradient(135deg, ${color}20, var(--color-bg-card))`,
                          }}
                        >
                          {post.featured_image ? (
                            <Image src={post.featured_image} alt={post.title} width={400} height={225} sizes="(max-width: 768px) 100vw, 33vw" style={{ objectFit: "cover", width: "100%", height: "100%" }} unoptimized />
                          ) : (
                            <div style={{ fontSize: "2.5rem", fontWeight: 800, opacity: 0.25, color }}>
                              {post.category?.name?.[0] || "B"}
                            </div>
                          )}
                        </div>
                        <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.6rem", flex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                            <span style={{ fontSize: "0.65rem", fontWeight: 700, textTransform: "uppercase", color, background: `${color}18`, padding: "0.2rem 0.5rem", borderRadius: "100px" }}>
                              {post.category?.name || "General"}
                            </span>
                            <span style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>{post.reading_time} min</span>
                          </div>
                          <h3 style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--color-text-primary)", lineHeight: 1.4, flex: 1 }}>
                            {post.title}
                          </h3>
                          <p style={{ fontSize: "0.78rem", color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
                            {contentText(post.excerpt)}
                          </p>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--color-border)", paddingTop: "0.75rem" }}>
                            <span style={{ fontSize: "0.7rem", color: "var(--color-text-muted)" }}>
                              {formatDate(post.published_at)}
                            </span>
                            <span style={{ fontSize: "0.75rem", fontWeight: 600, color }}>Read →</span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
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
        @keyframes shimmer { 0%,100%{ opacity:0.4 } 50%{ opacity:0.8 } }
      `}</style>
    </>
  );
}
