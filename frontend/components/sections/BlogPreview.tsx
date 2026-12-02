"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { contentText } from "@/lib/content-text";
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
}

const categoryColors: Record<string, string> = {
  SEO: "#2563EB",
  PPC: "#4338CA",
  "Social Media": "#7C3AED",
  "Web Design": "#2563EB",
  "Content Marketing": "#4338CA",
};

const fallbackPosts: BlogPost[] = [
  { id: 1, slug: "ai-seo-strategy-2025", title: "AI-Powered SEO Strategy for 2025: The Complete Playbook", excerpt: "How we use machine learning to identify ranking opportunities before competitors even know they exist — and how you can too.", featured_image: null, category: { name: "SEO", slug: "seo" }, reading_time: 8, published_at: "2025-01-15", author_name: "TechGeek Team" },
  { id: 2, slug: "google-ads-roas-guide", title: "How to Hit 10x ROAS on Google Ads (Without Burning Budget)", excerpt: "The exact bidding framework, audience segmentation strategy, and creative rotation schedule we use to achieve double-digit ROAS.", featured_image: null, category: { name: "PPC", slug: "ppc" }, reading_time: 11, published_at: "2025-01-08", author_name: "TechGeek Team" },
  { id: 3, slug: "content-marketing-2025", title: "Content Marketing in the AI Age: What Actually Works Now", excerpt: "Mass-produced AI content is dead. Here's the human-first content strategy that's driving real organic growth in 2025.", featured_image: null, category: { name: "Content Marketing", slug: "content-marketing" }, reading_time: 9, published_at: "2024-12-28", author_name: "TechGeek Team" },
];

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "Recent";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-US", { timeZone: "Asia/Kolkata", year: "numeric", month: "short", day: "numeric" });
}

interface BlogPreviewProps {
  initialPosts?: BlogPost[];
}

export default function BlogPreview({ initialPosts = [] }: BlogPreviewProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [posts, setPosts] = useState<BlogPost[]>(() => initialPosts.slice(0, 3));
  // Non-loading when the server already provided posts → real post links render
  // in the static HTML (crawlable) instead of empty skeletons.
  const [loading, setLoading] = useState(initialPosts.length === 0);

  // Always fetch live from API on mount — initialPosts is from build time and
  // won't include posts published after the last deploy.
  useEffect(() => {
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    fetch(`${BACKEND}/api/blogs?limit=3&status=published&fields=card`)
      .then((r) => r.json())
      .then((data) => {
        const list = data?.data || data?.blogs || data;
        if (Array.isArray(list) && list.length > 0) {
          setPosts(list.slice(0, 3));
        } else if (initialPosts.length > 0) {
          setPosts(initialPosts.slice(0, 3));
        } else {
          setPosts(fallbackPosts);
        }
      })
      .catch(() => setPosts(initialPosts.length > 0 ? initialPosts.slice(0, 3) : fallbackPosts))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const displayPosts = loading ? [] : posts;

  useGSAPWithRef(
    () => {
      gsap.from(".blog-header", {
        opacity: 0, y: 30, duration: 0.6, ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current!,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      });
      // Only animate once the real cards are in the DOM (skip during the
      // loading/skeleton state to avoid a "GSAP target not found" warning).
      const cards = sectionRef.current?.querySelectorAll(".blog-card");
      if (cards && cards.length) {
        gsap.from(cards, {
          opacity: 0, y: 50, duration: 0.55, ease: "power3.out",
          stagger: { amount: 0.35 },
          scrollTrigger: {
            trigger: sectionRef.current!,
            start: "top 72%",
            toggleActions: "play none none none",
          },
        });
      }
    },
    sectionRef,
    [loading] // re-run when posts load
  );

  return (
    <section
      className="section-padding"
      ref={sectionRef}
      style={{ background: "var(--color-bg-dark)" }}
    >
      <div className="container">
        <div className="blog-header">
          <div>
            <span className="section-label">From the Blog</span>
            <h2>Insights That <span className="gradient-text-violet">Drive Rankings</span></h2>
            <p style={{ color: "var(--color-text-secondary)", marginTop: "0.75rem" }}>
              Strategy, tactics, and case studies from the trenches.
            </p>
          </div>
          <Link href="/blog" className="btn btn-outline">View All Posts →</Link>
        </div>

        <div className="blog-grid">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="blog-card-skeleton">
                  <div className="skeleton-img" />
                  <div className="skeleton-body">
                    <div className="skeleton-line short" />
                    <div className="skeleton-line" />
                    <div className="skeleton-line medium" />
                    <div className="skeleton-line short" />
                  </div>
                </div>
              ))
            : displayPosts.map((post) => {
                const catName = post.category?.name || "Digital Marketing";
                const catColor = categoryColors[catName] || "#2563EB";
                return (
                  <div key={post.id}>
                    <Link href={`/blog/${post.slug}`} className="blog-card">
                      <div className="blog-card__img" style={{ background: `linear-gradient(135deg, ${catColor}20, var(--color-bg-card))` }}>
                        {post.featured_image
                          ? <Image src={post.featured_image} alt={post.title} width={400} height={225} sizes="(max-width: 768px) 100vw, 33vw" style={{ objectFit: "cover", width: "100%", height: "100%" }} unoptimized />
                          : (
                            <div className="blog-card__img-placeholder" style={{ color: catColor }}>
                              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                                <polyline points="14 2 14 8 20 8"/>
                              </svg>
                            </div>
                          )
                        }
                      </div>
                      <div className="blog-card__body">
                        <div className="blog-card__meta">
                          <span className="blog-cat" style={{ color: catColor, background: `${catColor}18` }}>{catName}</span>
                          <span className="blog-read">{post.reading_time} min read</span>
                        </div>
                        <h3 className="blog-card__title">{post.title}</h3>
                        <p className="blog-card__excerpt">{contentText(post.excerpt)}</p>
                        <div className="blog-card__footer">
                          <span className="blog-date">{formatDate(post.published_at)}</span>
                          <span className="blog-cta" style={{ color: catColor }}>Read More →</span>
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
        </div>
      </div>

      <style>{`
        .blog-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 3rem; gap: 2rem; flex-wrap: wrap; }
        .blog-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
        .blog-card { display: flex; flex-direction: column; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; text-decoration: none; transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s; }
        .blog-card:hover { border-color: var(--color-border-glow); transform: translateY(-6px); box-shadow: 0 6px 16px rgba(15,23,42,0.06), 0 18px 44px rgba(15,23,42,0.10); }
        .blog-card__img { height: 200px; overflow: hidden; position: relative; }
        .blog-card__img img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s; }
        .blog-card:hover .blog-card__img img { transform: scale(1.05); }
        .blog-card__img-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; opacity: 0.4; }
        .blog-card__body { display: flex; flex-direction: column; gap: 0.75rem; padding: 1.5rem; flex: 1; }
        .blog-card__meta { display: flex; align-items: center; gap: 0.75rem; }
        .blog-cat { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; padding: 0.2rem 0.6rem; border-radius: 100px; }
        .blog-read { font-size: 0.75rem; color: var(--color-text-muted); }
        .blog-card__title { font-size: 1rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.4; flex: 1; }
        .blog-card__excerpt { font-size: 0.8rem; color: var(--color-text-secondary); line-height: 1.6; }
        .blog-card__footer { display: flex; justify-content: space-between; align-items: center; padding-top: 0.75rem; border-top: 1px solid var(--color-border); }
        .blog-date { font-size: 0.75rem; color: var(--color-text-muted); }
        .blog-cta { font-size: 0.8rem; font-weight: 600; }
        .blog-card-skeleton { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; }
        .skeleton-img { height: 200px; background: var(--color-bg); animation: shimmer 1.5s infinite; }
        .skeleton-body { padding: 1.5rem; display: flex; flex-direction: column; gap: 0.75rem; }
        .skeleton-line { height: 12px; background: var(--color-bg); border-radius: 6px; animation: shimmer 1.5s infinite; }
        .skeleton-line.short { width: 40%; }
        .skeleton-line.medium { width: 70%; }
        @keyframes shimmer { 0%,100%{ opacity:0.4 } 50%{ opacity:0.8 } }
        @media(max-width: 900px) { .blog-grid { grid-template-columns: 1fr; } }
        @media(max-width: 600px) { .blog-header { flex-direction: column; align-items: flex-start; } }
      `}</style>
    </section>
  );
}
