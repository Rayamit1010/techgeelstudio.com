"use client";
import { correctedArticleAnchorLinks, correctedArticleContent } from "@/lib/editorial-corrections";
import { contentText, summaryPoints, hasArticleFaq, tocLabel } from "@/lib/content-text";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { marked } from "marked";
import DOMPurify from "isomorphic-dompurify";
import CtaBanner from "@/components/sections/CtaBanner";
import CalculatorPromo from "@/components/tools/CalculatorPromo";
import { SERVICE_CTAS } from "@/lib/cta";
import { serviceSlugForPost } from "@/lib/topics";
import { useReadingProgress } from "@/hooks/useScrollAnimation";

// Convert markdown to HTML on the client (mirrors server-side mdToHtml in page.tsx).
// When the SPA fallback page fetches blog content directly from the API, the content
// arrives as markdown — so we convert it here to keep the rendered output identical
// to pre-built blog pages.
function clientMdToHtml(content: string): string {
  if (!content) return "";
  if (content.trim().startsWith("<")) {
    return content.replace(/<h1(\s[^>]*)?>/gi, "<h2$1>").replace(/<\/h1>/gi, "</h2>");
  }
  const html = marked.parse(content, { async: false }) as string;
  return html.replace(/<h1(\s[^>]*)?>/gi, "<h2$1>").replace(/<\/h1>/gi, "</h2>");
}

// ─── Types ────────────────────────────────────────────────────────────────────
/** Exported so the server component (page.tsx) types its fetch against the
 *  same shape instead of falling back to `any`. */
export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  featured_image: string | null;
  category: { name: string; slug: string } | null;
  reading_time: number;
  published_at: string;
  /** API returns author as a nested object {id, name} */
  author: { id: number; name: string } | null;
  /** Legacy flat field — may be absent; prefer author.name */
  author_name?: string | null;
  tags: string[] | null;
  /** API column name is seo_title */
  seo_title: string | null;
  meta_title?: string | null; // kept for compat but seo_title is canonical
  /** API column name is seo_description */
  seo_description: string | null;
  meta_description?: string | null; // kept for compat but seo_description is canonical
  faq?: { question: string; answer: string }[] | null;
  schema_markup?: {
    faq?: {
      mainEntity?: {
        name?: string;
        acceptedAnswer?: { text?: string };
      }[];
    };
  } | null;
  tools?: { name: string; description: string; url: string }[] | null;
  tldr?: string[] | null;
  word_count?: number;
  /** Set when a near-duplicate has been consolidated onto a pillar article;
   *  page.tsx honours it instead of self-canonicalising. */
  canonical_url?: string | null;
  target_keyword?: string | null;
  updated_at?: string | null;
}

interface TocItem { id: string; text: string; level: number; }

interface RelatedPost {
  id: number; slug: string; title: string; excerpt: string;
  featured_image: string | null;
  category: { name: string; slug: string } | null;
  reading_time: number; published_at: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const categoryColors: Record<string, string> = {
  SEO: "#2563EB", PPC: "#4338CA", "Social Media": "#7C3AED",
  "Web Design": "#2563EB", "Content Marketing": "#4338CA",
};

const SKELETON_WIDTHS = ["72%", "84%", "66%", "91%", "77%", "69%", "88%", "74%"];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getSocialLinks(url: string, title: string) {
  const enc = encodeURIComponent;
  return {
    twitter: `https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(title + " — Check this out!")}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`,
    whatsapp: `https://api.whatsapp.com/send?text=${enc(title + " " + url)}`,
  };
}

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

// Inject IDs into H2/H3 headings and return TOC items
function processContent(html: string): { processed: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const seen: Record<string, number> = {};
  const processed = html.replace(/<(h[23])([^>]*)>([\s\S]*?)<\/h[23]>/gi, (_, tag, attrs, inner) => {
    const level = parseInt(tag[1]);
    const text = inner.replace(/<[^>]+>/g, "").trim();
    let id = text.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").slice(0, 64);
    if (!id) id = `section-${toc.length + 1}`;
    if (seen[id] !== undefined) { seen[id]++; id = `${id}-${seen[id]}`; } else { seen[id] = 0; }
    // Keep existing IDs for inbound anchors, but don’t show author-supplied anchor syntax.
    const title = inner.replace(/\s*\{#[a-z0-9-]+\}\s*$/i, "");
    toc.push({ id, text: title.replace(/<[^>]+>/g, "").trim(), level });
    return `<${tag}${attrs} id="${id}">${title}</${tag}>`;
  });
  return { processed, toc };
}

// Split content at ~45% mark for mid-content CTA injection
function splitAtMidpoint(html: string): [string, string] {
  const matches = Array.from(html.matchAll(/<\/(?:p|h[2-6]|ul|ol|blockquote)>/gi));
  if (matches.length < 6) return [html, ""];
  const cut = matches[Math.floor(matches.length * 0.45)];
  const idx = (cut.index ?? 0) + cut[0].length;
  return [html.slice(0, idx), html.slice(idx)];
}

// Extract TLDR bullet points
function extractTldr(excerpt: string, tldr: string[] | null | undefined, title: string): string[] {
  return summaryPoints(excerpt, tldr, title);
}

function extractFaqsFromSchema(schemaMarkup?: BlogPost["schema_markup"]): { question: string; answer: string }[] {
  const entities = schemaMarkup?.faq?.mainEntity;
  if (!Array.isArray(entities)) return [];

  return entities
    .map((item) => ({
      question: item?.name?.trim() || "",
      answer: item?.acceptedAnswer?.text?.trim() || "",
    }))
    .filter((item) => item.question && item.answer);
}

// Category-relevant default FAQs
function getDefaultFaqs(category?: string): { question: string; answer: string }[] {
  const cat = (category || "").toLowerCase();
  if (cat.includes("seo")) return [
    { question: "How long does SEO take to show results?", answer: "SEO typically takes 3–6 months to show significant results. Technical fixes can improve rankings within weeks, while content and link building take longer. Consistency and quality are the biggest factors." },
    { question: "What is the difference between on-page and off-page SEO?", answer: "On-page SEO covers optimizations made directly on your website — title tags, meta descriptions, content quality, and internal linking. Off-page SEO involves external factors like backlinks from other sites, brand mentions, and social signals." },
    { question: "How many keywords should I target per page?", answer: "Focus on one primary keyword and 3–5 closely related secondary keywords per page. Over-targeting unrelated keywords dilutes your relevance and hurts rankings." },
    { question: "Does social media affect SEO rankings?", answer: "Social media doesn't directly influence Google rankings, but it drives traffic, boosts brand visibility, and can earn valuable backlinks — all of which benefit SEO indirectly." },
  ];
  if (cat.includes("ppc")) return [
    { question: "What is PPC advertising?", answer: "PPC (Pay-Per-Click) is a digital ad model where you pay each time someone clicks your ad. Google Ads and Meta Ads are the most popular platforms. It delivers immediate traffic, unlike SEO which takes time to build." },
    { question: "How much should I budget for Google Ads?", answer: "A good starting budget is ₹30,000–₹50,000/month for small businesses. This provides enough data to optimise campaigns. Final budget depends on your industry's average CPC and target conversions." },
    { question: "What is a good CTR for Google Ads?", answer: "The average CTR for Google Search Ads is 2–5%. Above 5% is considered excellent. Display ads typically achieve 0.1–0.5% CTR." },
    { question: "How quickly does PPC show results?", answer: "PPC can drive traffic immediately after launch. However, it usually takes 2–4 weeks of data collection and optimisation to achieve consistent, profitable results." },
  ];
  if (cat.includes("social")) return [
    { question: "How often should I post on social media?", answer: "Instagram: 3–5x/week. Facebook: 1–2x/day. Twitter/X: 3–5x/day. LinkedIn: 3–5x/week. Consistency matters more than frequency — reliable posting builds stronger audiences over time." },
    { question: "Which social media platform is best for my business?", answer: "B2B companies thrive on LinkedIn. Visual brands excel on Instagram and TikTok. E-commerce benefits from Pinterest. B2C service businesses should prioritise Facebook and Instagram." },
    { question: "How do I grow my following organically?", answer: "Post consistently, engage with your audience in comments and DMs, use relevant hashtags, collaborate with creators in your niche, and run strategic giveaways to boost organic reach." },
    { question: "What is the best time to post on social media?", answer: "Tuesday–Thursday between 9am–3pm generally performs best. Always check your platform analytics to find when your specific audience is most active." },
  ];
  if (cat.includes("web")) return [
    { question: "How long does it take to build a website?", answer: "A basic website: 2–4 weeks. Custom business website: 4–8 weeks. Complex e-commerce or web app: 3–6 months. The timeline depends on design complexity, content readiness, and revision rounds." },
    { question: "What makes a website design good for SEO?", answer: "Fast load speed (under 3s), mobile responsiveness, clean URL structure, proper heading hierarchy (H1–H6), schema markup, and optimised images with descriptive alt text." },
    { question: "Should I use WordPress or a custom-built website?", answer: "WordPress suits blogs, content-heavy sites, and SMBs due to its flexible plugin ecosystem. Custom builds (React/Next.js) are better for performance-critical applications or complex functionality." },
    { question: "What are Core Web Vitals and why do they matter?", answer: "Core Web Vitals are Google's page experience signals: LCP (load speed), INP (interaction responsiveness), and CLS (layout stability). They directly impact search rankings and user experience." },
  ];
  return [
    { question: "What is digital marketing?", answer: "Digital marketing promotes products and services through digital channels — search engines, social media, email, and websites. It's measurable, targeted, and more cost-effective than traditional advertising." },
    { question: "How do I measure digital marketing ROI?", answer: "Track key metrics like website traffic, conversion rate, cost per lead, and customer lifetime value using Google Analytics and platform dashboards. Use UTM parameters to attribute revenue to specific campaigns." },
    { question: "How long before digital marketing shows results?", answer: "SEO takes 3–6 months. PPC delivers immediate traffic but needs 2–4 weeks to optimise. Social media takes 3–6 months to grow organically. A combined strategy delivers the best long-term ROI." },
    { question: "What is content marketing and why does it matter?", answer: "Content marketing creates and shares valuable content (blogs, videos, infographics) to attract and retain a defined audience. It builds brand authority, drives organic traffic, and generates leads at lower cost than paid ads." },
  ];
}

// ─── Table of Contents ────────────────────────────────────────────────────────
function TableOfContents({ toc }: { toc: TocItem[] }) {
  const [active, setActive] = useState("");
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    if (!toc.length) return;
    const observer = new IntersectionObserver(
      (entries) => { entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }); },
      { rootMargin: "-15% 0px -70% 0px", threshold: 0 }
    );
    toc.forEach(({ id }) => { const el = document.getElementById(id); if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, [toc]);

  if (!toc.length) return null;

  return (
    <div className="toc-card card">
      <button className="toc-toggle" onClick={() => setExpanded(e => !e)} aria-expanded={expanded}>
        <span className="toc-toggle-left">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><polyline points="3 6 4 7 6 5"/><polyline points="3 12 4 13 6 11"/><polyline points="3 18 4 19 6 17"/></svg>
          Table of Contents
        </span>
        <svg className={`toc-chevron${expanded ? " open" : ""}`} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      {expanded && (
        <nav aria-label="Table of contents">
          <ol className="toc-list">
            {toc.map((item, i) => (
              <li key={item.id} className={`toc-item toc-h${item.level}${active === item.id ? " toc-active" : ""}`}>
                <a
                  href={`#${item.id}`}
                  className="toc-link"
                  onClick={e => { e.preventDefault(); document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
                >
                  <span className="toc-num">{i + 1}.</span>
                  {tocLabel(item.text)}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </div>
  );
}

// ─── TLDR Box ─────────────────────────────────────────────────────────────────
function TldrBox({ points, color }: { points: string[]; color: string }) {
  if (!points.length) return null;
  return (
    <div className="tldr-box" style={{ borderLeftColor: color, background: `${color}08` }}>
      <div className="tldr-header" style={{ color }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
        TL;DR — Key Takeaways
      </div>
      <ul className="tldr-list">
        {points.map((point, i) => (
          <li key={i} className="tldr-item">
            <span className="tldr-bullet" style={{ background: color }} />
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Mid-Content CTA ──────────────────────────────────────────────────────────
function MidContentCta() {
  return (
    <div className="mid-cta">
      <div className="mid-cta-glow" />
      <span className="mid-cta-badge">Free Consultation</span>
      <h3 className="mid-cta-title">Need help with SEO or Digital Marketing?</h3>
      <p className="mid-cta-desc">
        Get a personalised growth roadmap for your business — no strings attached. Our experts analyse your current setup and deliver actionable recommendations.
      </p>
      <div className="mid-cta-actions">
        <Link href="/contact" className="btn btn-primary">Book Free Strategy Call →</Link>
        <Link href="/services/seo" className="mid-cta-link">View our services</Link>
      </div>
    </div>
  );
}

// ─── Tools / Resources Section ────────────────────────────────────────────────
function ToolsSection({ tools }: { tools: { name: string; description: string; url: string }[] }) {
  if (!tools.length) return null;
  return (
    <div className="tools-section">
      <h2 className="section-subheading">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>
        Tools & Resources Mentioned
      </h2>
      <div className="tools-grid">
        {tools.map((tool, i) => (
          <a key={i} href={tool.url} target="_blank" rel="noopener noreferrer" className="tool-card card">
            <div className="tool-icon">🔧</div>
            <div>
              <h4 className="tool-name">{tool.name}</h4>
              <p className="tool-desc">{tool.description}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

// ─── FAQ Section ──────────────────────────────────────────────────────────────
function FaqSection({ faqs }: { faqs: { question: string; answer: string }[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(f => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  });

  return (
    <section className="faq-section" aria-label="Frequently Asked Questions">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
      <h2 className="section-subheading">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        Frequently Asked Questions
      </h2>
      <div className="faq-list">
        {faqs.map((faq, i) => (
          <div key={i} className={`faq-item${openIdx === i ? " faq-open" : ""}`}>
            <button
              className="faq-q"
              onClick={() => setOpenIdx(openIdx === i ? null : i)}
              aria-expanded={openIdx === i}
              aria-controls={`article-faq-answer-${i}`}
            >
              <span>{faq.question}</span>
              <svg className="faq-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <div id={`article-faq-answer-${i}`} hidden={openIdx !== i}>
              <div className="faq-a">{contentText(faq.answer)}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─── Author Bio ───────────────────────────────────────────────────────────────
function AuthorBio({ name, color }: { name: string; color: string }) {
  const initials = name.split(" ").map(n => n[0] ?? "").join("").slice(0, 2).toUpperCase();
  return (
    <div className="author-bio card">
      <div className="author-bio-inner">
        <div className="author-bio-avatar" style={{ background: `${color}18`, color, border: `2px solid ${color}35` }}>
          {initials}
        </div>
        <div className="author-bio-content">
          <p className="author-bio-label">Written by</p>
          <h3 className="author-bio-name">{name}</h3>
          <p className="author-bio-role">Digital Marketing Specialist · TechGeekStudio</p>
          <p className="author-bio-desc">
            Passionate about helping businesses grow through data-driven SEO, high-converting web design, and measurable digital marketing strategies.
          </p>
          <Link href="/blog" className="author-bio-link" style={{ color }}>
            View all articles →
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── Related Posts ────────────────────────────────────────────────────────────
function RelatedPosts({ posts, color }: { posts: RelatedPost[]; color: string }) {
  if (!posts.length) return null;
  return (
    <section className="related-section">
      <div className="container">
        <h2 className="related-title">Continue Reading</h2>
        <div className="related-grid">
          {posts.map(post => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="related-card card">
              {post.featured_image && (
                <div className="related-card-img">
                  <Image src={post.featured_image} alt={post.title} width={400} height={220} unoptimized style={{ objectFit: "cover", width: "100%", height: "100%" }} />
                </div>
              )}
              <div className="related-card-body">
                {post.category && <span className="related-cat" style={{ color }}>{post.category.name}</span>}
                <h3 className="related-card-title">{post.title}</h3>
                <p className="related-card-excerpt">{contentText(post.excerpt).slice(0, 90)}…</p>
                <div className="related-card-meta">
                  <span>📖 {post.reading_time} min read</span>
                  <span>{new Date(post.published_at).toLocaleDateString("en-US", { timeZone: "Asia/Kolkata", month: "short", day: "numeric", year: "numeric" })}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Floating Share (desktop left rail) ──────────────────────────────────────
function FloatingShare({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const links = getSocialLinks(url, title);
  const copy = () => navigator.clipboard.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2200); });
  return (
    <div className="fl-share" aria-label="Share article">
      <span className="fl-share-label">Share</span>
      {([
        { href: links.twitter, cls: "tw", label: "X / Twitter", icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.264 5.636L18.244 2.25z"/></svg> },
        { href: links.linkedin, cls: "li", label: "LinkedIn", icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg> },
        { href: links.facebook, cls: "fb", label: "Facebook", icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg> },
        { href: links.whatsapp, cls: "wa", label: "WhatsApp", icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg> },
      ] as { href: string; cls: string; label: string; icon: React.ReactNode }[]).map(s => (
        <a key={s.cls} href={s.href} target="_blank" rel="noopener noreferrer" className={`fl-btn fl-btn--${s.cls}`} title={s.label}>{s.icon}</a>
      ))}
      <button className="fl-btn fl-btn--copy" onClick={copy} title="Copy link">
        {copied
          ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
        }
      </button>
    </div>
  );
}

// ─── Share Panel (bottom of article) ─────────────────────────────────────────
function SharePanel({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const social = getSocialLinks(url, title);
  const ai = getAiLinks(url);
  const copyLink = () => navigator.clipboard.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });

  return (
    <div className="share-panel">
      <div className="share-section">
        <p className="share-label">Share this article</p>
        <div className="share-btns">
          <a href={social.twitter} target="_blank" rel="noopener noreferrer" className="share-btn share-btn--twitter" title="Share on X">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.264 5.636L18.244 2.25z"/></svg>
            <span>X</span>
          </a>
          <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="share-btn share-btn--linkedin" title="Share on LinkedIn">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
            <span>LinkedIn</span>
          </a>
          <a href={social.facebook} target="_blank" rel="noopener noreferrer" className="share-btn share-btn--facebook" title="Share on Facebook">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            <span>Facebook</span>
          </a>
          <a href={social.whatsapp} target="_blank" rel="noopener noreferrer" className="share-btn share-btn--whatsapp" title="Share on WhatsApp">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            <span>WhatsApp</span>
          </a>
          <button className="share-btn share-btn--copy" onClick={copyLink} title="Copy link">
            {copied
              ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
            }
            <span>{copied ? "Copied!" : "Copy"}</span>
          </button>
        </div>
      </div>

      <div className="share-section">
        <p className="share-label">
          <span>🤖</span> Summarise with AI
          <span className="ai-hint">Opens AI with blog link pre-filled</span>
        </p>
        <div className="ai-btns">
          <a href={ai.claude} target="_blank" rel="noopener noreferrer" className="ai-btn ai-btn--claude">✦ Claude</a>
          <a href={ai.chatgpt} target="_blank" rel="noopener noreferrer" className="ai-btn ai-btn--chatgpt">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M22.282 9.821a5.985 5.985 0 00-.516-4.91 6.046 6.046 0 00-6.51-2.9A6.065 6.065 0 004.981 4.18a5.985 5.985 0 00-3.998 2.9 6.046 6.046 0 00.743 7.097 5.98 5.98 0 00.51 4.911 6.051 6.051 0 006.515 2.9A5.985 5.985 0 0013.26 24a6.056 6.056 0 005.772-4.206 5.99 5.99 0 003.997-2.9 6.056 6.056 0 00-.747-7.073z"/></svg>
            ChatGPT
          </a>
          <a href={ai.gemini} target="_blank" rel="noopener noreferrer" className="ai-btn ai-btn--gemini">◆ Gemini</a>
          <a href={ai.perplexity} target="_blank" rel="noopener noreferrer" className="ai-btn ai-btn--perplexity">⊕ Perplexity</a>
          <a href={ai.grok} target="_blank" rel="noopener noreferrer" className="ai-btn ai-btn--grok">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.264 5.636L18.244 2.25z"/></svg>
            Grok
          </a>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function BlogPostClient({ slug, initialPost }: { slug: string; initialPost?: BlogPost | null }) {
  // Derive the actual slug from URL pathname when in browser.
  // This handles the SPA fallback case: when /blog/some-new-slug/ is rewritten by
  // .htaccess to /blog/_placeholder/index.html, the static prop slug = "_placeholder"
  // but window.location.pathname still has the real slug. We use the real slug for
  // both API fetching and share/canonical URLs.
  const getRealSlug = (): string => {
    if (typeof window === "undefined") return slug;
    const path = window.location.pathname.replace(/^\/+blog\/+/, "").replace(/\/+$/, "");
    return path || slug;
  };

  const [realSlug, setRealSlug] = useState<string>(slug);
  const [post, setPost] = useState<BlogPost | null>(
    initialPost && (initialPost.id || initialPost.title) ? initialPost : null
  );
  const [loading, setLoading] = useState(
    !(initialPost && (initialPost.id || initialPost.title))
  );
  const [relatedPosts, setRelatedPosts] = useState<RelatedPost[]>([]);
  const [pageUrl, setPageUrl] = useState(() =>
    typeof window === "undefined"
      ? `https://techgeekstudio.com/blog/${slug}`
      : window.location.href
  );
  const progress = useReadingProgress();

  // Re-derive slug + page URL on the client (covers SPA fallback case)
  useEffect(() => {
    const rs = getRealSlug();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRealSlug(rs);
    if (typeof window !== "undefined") setPageUrl(window.location.href);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    // If we already have a valid initial post AND the slug matches the URL, skip fetch
    if (initialPost && (initialPost.id || initialPost.title) && (slug === realSlug)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }
    if (!realSlug || realSlug === "_placeholder") {
      setLoading(false);
      return;
    }
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    fetch(`${BACKEND}/api/blogs/${realSlug}`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        const p = data?.data || data;
        if (p && (p.id || p.title)) {
          // Content comes from API as markdown (or HTML) — convert to HTML for rendering.
          // This matches server-side mdToHtml() in page.tsx for pre-built blogs.
          setPost({ ...p, content: clientMdToHtml(correctedArticleContent(p.slug, p.content || "")) });
        } else {
          setPost(null);
        }
      })
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [realSlug, slug, initialPost]);

  // Update document title + meta when blog loads on the SPA fallback
  useEffect(() => {
    if (!post || typeof document === "undefined") return;
    const seoTitle = post.seo_title || post.meta_title;
    const seoDesc  = post.seo_description || post.meta_description;
    if (seoTitle || post.title) {
      const t = (seoTitle || post.title).replace(/\s*\|\s*TechGeekStudio(?:\s+Blog)?\s*$/i, "");
      document.title = `${t} | TechGeekStudio`;
    }
    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector) as HTMLMetaElement | null;
      if (el) el.content = content;
    };
    if (seoDesc || post.excerpt) {
      setMeta('meta[name="description"]', seoDesc || post.excerpt);
      setMeta('meta[property="og:description"]', seoDesc || post.excerpt);
      setMeta('meta[name="twitter:description"]', seoDesc || post.excerpt);
    }
    setMeta('meta[property="og:title"]', post.title);
    setMeta('meta[name="twitter:title"]', post.title);
    if (post.featured_image) {
      setMeta('meta[property="og:image"]', post.featured_image);
      setMeta('meta[name="twitter:image"]', post.featured_image);
    }
    setMeta('meta[property="og:url"]', `https://techgeekstudio.com/blog/${realSlug}/`);
    // Canonical link
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = `https://techgeekstudio.com/blog/${realSlug}/`;
    // Allow indexing now that we have real content
    const robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (robots) robots.content = "index, follow";
  }, [post, realSlug]);

  useEffect(() => {
    if (!post) return;
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    fetch(`${BACKEND}/api/blogs?per_page=6&status=published&fields=card`)
      .then(r => r.json())
      .then(data => {
        const all: RelatedPost[] = data?.data || data?.posts || [];
        setRelatedPosts(all.filter(p => p.id !== post.id && p.slug !== realSlug).slice(0, 3));
      })
      .catch(() => {});
  }, [post, realSlug]);

  if (loading) {
    return (
      <div className="container blog-loading" style={{ padding: "6rem 0", maxWidth: 760 }}>
        <div className="skeleton-line" style={{ height: 48, borderRadius: 8, marginBottom: "1.5rem" }} />
        <div className="skeleton-line" style={{ height: 20, width: "40%", borderRadius: 8, marginBottom: "3rem" }} />
        {SKELETON_WIDTHS.map((w, i) => (
          <div key={i} className="skeleton-line" style={{ height: 16, borderRadius: 8, marginBottom: "0.75rem", width: w }} />
        ))}
        <style>{`.skeleton-line{background:var(--color-bg-card);animation:shimmer 1.5s infinite}@keyframes shimmer{0%,100%{opacity:.4}50%{opacity:.8}}`}</style>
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

  const color = categoryColors[post.category?.name || ""] || "#2563EB";
  // Every post links to the service it is about and asks for that service's
  // next step; before, all posts showed the same generic "Book Free Call".
  const postServiceSlug = serviceSlugForPost(post.title, post.target_keyword);
  const postService = postServiceSlug ? SERVICE_CTAS[postServiceSlug] : null;
  const { processed, toc } = processContent(correctedArticleAnchorLinks(post.slug, post.content || `<p>${contentText(post.excerpt)}</p>`));
  const [part1, part2] = splitAtMidpoint(processed);
  const tldrPoints = extractTldr(post.excerpt, post.tldr, post.title);
  const schemaFaqs = extractFaqsFromSchema(post.schema_markup);
  const faqs =
    (post.faq && post.faq.length > 0)
      ? post.faq
      : (schemaFaqs.length > 0 ? schemaFaqs : getDefaultFaqs(post.category?.name));

  return (
    <>
      {/* Reading progress */}
      <div style={{ position: "fixed", top: 0, left: 0, zIndex: 9999, height: 3, width: `${progress * 100}%`, background: color, transition: "width 0.1s linear" }} />

      {/* Floating share rail */}
      <FloatingShare url={pageUrl} title={post.title} />

      <article>

        {/* ── Hero ── */}
        <section className="blog-hero">
          {post.featured_image && (
            <div className="blog-hero-img">
              <Image src={post.featured_image} alt={post.title} width={1200} height={630} priority sizes="100vw" style={{ objectFit: "cover", width: "100%", height: "100%" }} unoptimized />
              <div className="blog-hero-img__overlay" />
            </div>
          )}
          <div className={`blog-hero-content container${post.featured_image ? " blog-hero-content--over-img" : ""}`}>
            <div style={{ marginBottom: "1.25rem" }}>
              <Link href="/blog" className="back-link">← Back to Blog</Link>
            </div>
            <div className="blog-meta-row">
              <span className="blog-cat-pill" style={{ color, background: `${color}18`, borderColor: `${color}35` }}>
                {post.category?.name || "General"}
              </span>
              <span className="blog-meta-item">📖 {post.reading_time} min read</span>
              {post.word_count && <span className="blog-meta-item">📝 {post.word_count.toLocaleString("en-IN")} words</span>}
              <span className="blog-meta-item">
                {new Date(post.published_at).toLocaleDateString("en-US", { timeZone: "Asia/Kolkata", year: "numeric", month: "long", day: "numeric" })}
              </span>
            </div>
            <h1 className="blog-hero-title">{post.title}</h1>
            <p className="blog-hero-excerpt">{contentText(post.excerpt)}</p>
            {post.author?.name && (
              <div className="blog-author-row">
                <div className="blog-author-avatar" style={{ background: `${color}20`, color }}>
                  {post.author?.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <div className="blog-author-name">{post.author?.name}</div>
                  <div className="blog-author-role">TechGeekStudio Team</div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── Body ── */}
        <section className="blog-body-section">
          <div className="blog-body-layout container">

            {/* ── Article column ── */}
            <div className="blog-article">

              {/* TLDR */}
              <TldrBox points={tldrPoints} color={color} />

              {/* Content — Part 1 */}
              <div className="blog-post-content" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(part1) }} />

              {/* Mid-content CTA */}
              <MidContentCta />

              {/* Content — Part 2 */}
              {part2 && <div className="blog-post-content" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(part2) }} />}

              {/* Tools section (if post has tools data) */}
              {post.tools && post.tools.length > 0 && <ToolsSection tools={post.tools} />}

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="blog-tags">
                  <span className="blog-tags__label">Tags:</span>
                  {post.tags.map(t => <span key={t} className="blog-tag">{t}</span>)}
                </div>
              )}

              {/* FAQ */}
              {!hasArticleFaq(processed) && <FaqSection faqs={faqs} />}

              {/* Author Bio */}
              {post.author?.name && <AuthorBio name={post.author?.name} color={color} />}

              {/* Share panel */}
              <SharePanel url={pageUrl} title={post.title} />
            </div>

            {/* ── Sidebar ── */}
            <aside className="blog-sidebar">

              {/* TOC — always first */}
              <TableOfContents toc={toc} />

              {/* CTA card */}
              <div className="sidebar-card card">
                {postService && postServiceSlug ? (
                  <>
                    <h4>Need help with this?</h4>
                    <p>
                      This is the kind of work our <Link href={`/services/${postServiceSlug}/`}>{postService.h1}</Link> team does every week.
                    </p>
                    <Link href={postService.href} className="btn btn-primary" style={{ width: "100%", textAlign: "center", marginTop: "1rem" }}>
                      {postService.label} →
                    </Link>
                  </>
                ) : (
                  <>
                    <h4>🚀 Ready to Grow?</h4>
                    <p>Book a free strategy session and get a custom growth roadmap for your business.</p>
                    <Link href="/contact" className="btn btn-primary" style={{ width: "100%", textAlign: "center", marginTop: "1rem" }}>
                      Book Free Call →
                    </Link>
                  </>
                )}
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
                  ].map(s => (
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
                      { href: getAiLinks(pageUrl).grok, label: "Grok (xAI)", cls: "grok" },
                    ].map(a => (
                      <a key={a.cls} href={a.href} target="_blank" rel="noopener noreferrer" className={`sidebar-ai-btn sidebar-ai-btn--${a.cls}`}>
                        {a.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Services */}
              <div className="card be-sidebar-card" style={{ padding: "1.5rem", marginTop: 0 }}>
                <h4>Our Services</h4>
                {[
                  { name: "SEO Services", href: "/services/seo", color: "#2563EB" },
                  { name: "PPC Advertising", href: "/services/ppc", color: "#4338CA" },
                  { name: "Social Media", href: "/services/social-media", color: "#7C3AED" },
                  { name: "Web Design", href: "/services/web-design", color: "#2563EB" },
                  { name: "Content Marketing", href: "/services/content-marketing", color: "#4338CA" },
                ].map(s => (
                  <Link key={s.name} href={s.href} className="sidebar-service-link">
                    <span style={{ color: s.color }}>→</span> {s.name}
                  </Link>
                ))}
              </div>
            </aside>
          </div>
        </section>
      </article>

      {/* Related Posts */}
      <RelatedPosts posts={relatedPosts} color={color} />

      <CalculatorPromo service={postServiceSlug ?? undefined} heading="Plan it with a free calculator" />

      <CtaBanner serviceSlug={postServiceSlug} />

      <style>{`
        /* ── Hero ── */
        .blog-hero { position: relative; background: var(--color-bg-dark); overflow: hidden; }
        .blog-hero-img { position: relative; width: 100%; height: 420px; overflow: hidden; }
        .blog-hero-img img { width: 100%; height: 100%; object-fit: cover; object-position: center top; }
        .blog-hero-img__overlay { position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(248,249,250,.2) 0%, rgba(248,249,250,.87) 100%); }
        .blog-hero-content { padding: 4rem 0 3rem; max-width: 860px; }
        .blog-hero-content--over-img { position: relative; margin-top: -180px; z-index: 2; padding-top: 2rem; }
        .back-link { color: var(--color-text-muted); font-size: .875rem; text-decoration: none; transition: color .2s; display: inline-flex; align-items: center; gap: .3rem; }
        .back-link:hover { color: var(--color-mint); }
        .blog-meta-row { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.25rem; }
        .blog-cat-pill { font-size: .7rem; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; padding: .3rem .75rem; border-radius: 100px; border: 1px solid; }
        .blog-meta-item { font-size: .8rem; color: var(--color-text-muted); }
        .blog-hero-title { font-size: clamp(1.75rem, 3.5vw, 2.75rem); font-weight: 800; line-height: 1.2; margin-bottom: 1.25rem; color: var(--color-text-primary); }
        .blog-hero-excerpt { font-size: 1.1rem; color: var(--color-text-secondary); line-height: 1.7; max-width: 700px; margin-bottom: 1.5rem; }
        .blog-author-row { display: flex; align-items: center; gap: .75rem; }
        .blog-author-avatar { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: .75rem; font-weight: 700; flex-shrink: 0; }
        .blog-author-name { font-size: .875rem; font-weight: 600; color: var(--color-text-primary); }
        .blog-author-role { font-size: .75rem; color: var(--color-text-muted); }

        /* ── Body layout ── */
        .blog-body-section { background: var(--color-bg); padding: 4rem 0; }
        .blog-body-layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 4rem; align-items: start; max-width: 1200px; }
        .blog-article { min-width: 0; }

        /* ── Content typography ── */
        .blog-post-content { line-height: 1.8; color: var(--color-text-secondary); font-size: 1rem; overflow-wrap: anywhere; }
        .blog-post-content h2 { font-size: 1.5rem; font-weight: 700; color: var(--color-text-primary); margin: 2.5rem 0 1rem; padding-top: .25rem; }
        .blog-post-content h3 { font-size: 1.2rem; font-weight: 700; color: var(--color-text-primary); margin: 2rem 0 .75rem; }
        .blog-post-content p { margin-bottom: 1.5rem; }
        .blog-post-content ul, .blog-post-content ol { padding-left: 1.5rem; margin-bottom: 1.5rem; }
        .blog-post-content li { margin-bottom: .6rem; }
        .blog-post-content a { color: var(--color-mint); text-decoration: underline; }
        .blog-post-content blockquote { border-left: 3px solid var(--color-mint); padding: 1rem 1.5rem; margin: 2rem 0; background: rgba(37,99,235,.05); border-radius: 0 var(--radius-md) var(--radius-md) 0; font-style: italic; }
        .blog-post-content code { background: var(--color-bg-card); padding: .2em .4em; border-radius: 4px; font-family: var(--font-mono); font-size: .875em; }
        .blog-post-content pre { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1.5rem; overflow-x: auto; margin: 1.5rem 0; }
        .blog-post-content table { max-inline-size: 100%; overflow-wrap: anywhere; }
        .blog-post-content img { max-width: 100%; height: auto; border-radius: var(--radius-md); margin: 1.5rem 0; }
        .blog-post-content strong { color: var(--color-text-primary); font-weight: 700; }
        /* Visual content block helpers — use these class names in your editor HTML */
        .blog-post-content .tip-box { background: rgba(37,99,235,.06); border: 1px solid rgba(37,99,235,.25); border-radius: var(--radius-md); padding: 1rem 1.25rem; margin: 1.5rem 0; }
        .blog-post-content .tip-box::before { content: "💡 Tip:"; display: block; color: #2563EB; font-weight: 700; font-size: .8rem; margin-bottom: .5rem; }
        .blog-post-content .highlight-box { background: rgba(67,56,202,.07); border: 1px solid rgba(67,56,202,.25); border-radius: var(--radius-md); padding: 1rem 1.25rem; margin: 1.5rem 0; }
        .blog-post-content .highlight-box::before { content: "⭐ Key Insight:"; display: block; color: #4338CA; font-weight: 700; font-size: .8rem; margin-bottom: .5rem; }
        .blog-post-content .warn-box { background: rgba(124,58,237,.06); border: 1px solid rgba(124,58,237,.25); border-radius: var(--radius-md); padding: 1rem 1.25rem; margin: 1.5rem 0; }
        .blog-post-content .warn-box::before { content: "⚠️ Note:"; display: block; color: #7C3AED; font-weight: 700; font-size: .8rem; margin-bottom: .5rem; }
        .blog-post-content .example-box { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1rem 1.25rem; margin: 1.5rem 0; }
        .blog-post-content .example-box::before { content: "📌 Example:"; display: block; color: var(--color-text-muted); font-weight: 700; font-size: .8rem; margin-bottom: .5rem; }
        .blog-post-content .step-box { counter-increment: step; background: var(--color-bg-card); border-left: 3px solid var(--color-mint); border-radius: 0 var(--radius-md) var(--radius-md) 0; padding: 1rem 1.25rem; margin: 1rem 0; }

        /* ── TLDR Box ── */
        .tldr-box { border-left: 4px solid; border-radius: 0 var(--radius-lg) var(--radius-lg) 0; padding: 1.25rem 1.5rem; margin-bottom: 2.5rem; }
        .tldr-header { display: flex; align-items: center; gap: .5rem; font-size: .8rem; font-weight: 800; text-transform: uppercase; letter-spacing: .06em; margin-bottom: .875rem; }
        .tldr-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: .6rem; }
        .tldr-item { display: flex; align-items: flex-start; gap: .75rem; font-size: .925rem; color: var(--color-text-secondary); line-height: 1.6; }
        .tldr-bullet { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; margin-top: .45rem; }

        /* ── Mid-content CTA ── */
        .mid-cta { position: relative; background: linear-gradient(135deg, rgba(37,99,235,.07) 0%, rgba(67,56,202,.07) 100%); border: 1px solid rgba(37,99,235,.2); border-radius: var(--radius-xl); padding: 2rem 2.25rem; margin: 3rem 0; overflow: hidden; text-align: center; }
        .mid-cta-glow { position: absolute; width: 300px; height: 300px; background: radial-gradient(circle, rgba(37,99,235,.12) 0%, transparent 70%); top: -100px; right: -100px; pointer-events: none; }
        .mid-cta-badge { display: inline-block; font-size: .7rem; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: var(--color-mint); background: rgba(37,99,235,.12); border: 1px solid rgba(37,99,235,.25); border-radius: 100px; padding: .25rem .75rem; margin-bottom: .75rem; }
        .mid-cta-title { font-size: 1.35rem; font-weight: 800; color: var(--color-text-primary); margin-bottom: .75rem; }
        .mid-cta-desc { font-size: .925rem; color: var(--color-text-secondary); line-height: 1.7; max-width: 520px; margin: 0 auto 1.5rem; }
        .mid-cta-actions { display: flex; align-items: center; justify-content: center; gap: 1rem; flex-wrap: wrap; }
        .mid-cta-link { font-size: .875rem; color: var(--color-text-secondary); text-decoration: underline; transition: color .2s; }
        .mid-cta-link:hover { color: var(--color-mint); }

        /* ── Section subheadings ── */
        .section-subheading { display: flex; align-items: center; gap: .625rem; font-size: 1.3rem; font-weight: 700; color: var(--color-text-primary); margin: 3rem 0 1.25rem; }

        /* ── Tools section ── */
        .tools-section { margin: 2.5rem 0; }
        .tools-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr)); gap: 1rem; }
        .tool-card { display: flex; align-items: flex-start; gap: .875rem; padding: 1rem 1.25rem; text-decoration: none; transition: border-color .2s, transform .2s; }
        .tool-card:hover { border-color: var(--color-mint); transform: translateY(-2px); }
        .tool-icon { font-size: 1.25rem; flex-shrink: 0; }
        .tool-name { font-size: .9rem; font-weight: 700; color: var(--color-text-primary); margin-bottom: .25rem; }
        .tool-desc { font-size: .8rem; color: var(--color-text-muted); line-height: 1.5; }

        /* ── FAQ ── */
        .faq-section { margin: 3rem 0; }
        .faq-list { display: flex; flex-direction: column; gap: .5rem; }
        .faq-item { border: 1px solid var(--color-border); border-radius: var(--radius-md); overflow: hidden; transition: border-color .2s; }
        .faq-item.faq-open { border-color: rgba(37,99,235,.35); }
        .faq-q { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 1rem 1.25rem; background: transparent; border: none; cursor: pointer; color: var(--color-text-primary); font-size: .925rem; font-weight: 600; text-align: left; transition: background .2s; }
        .faq-q:hover { background: rgba(15, 23, 42, .03); }
        .faq-chevron { flex-shrink: 0; transition: transform .22s ease; }
        .faq-open .faq-chevron { transform: rotate(180deg); }
        .faq-a { padding: 0 1.25rem 1rem; font-size: .9rem; color: var(--color-text-secondary); line-height: 1.75; }

        /* ── Author Bio ── */
        .author-bio { padding: 1.5rem; margin: 2rem 0; }
        .author-bio-inner { display: flex; gap: 1.25rem; align-items: flex-start; }
        .author-bio-avatar { width: 64px; height: 64px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.25rem; font-weight: 700; flex-shrink: 0; }
        .author-bio-content { flex: 1; }
        .author-bio-label { font-size: .7rem; text-transform: uppercase; letter-spacing: .06em; color: var(--color-text-muted); font-weight: 600; margin-bottom: .2rem; }
        .author-bio-name { font-size: 1.1rem; font-weight: 700; color: var(--color-text-primary); margin-bottom: .2rem; }
        .author-bio-role { font-size: .8rem; color: var(--color-text-muted); margin-bottom: .625rem; }
        .author-bio-desc { font-size: .875rem; color: var(--color-text-secondary); line-height: 1.65; margin-bottom: .75rem; }
        .author-bio-link { font-size: .85rem; font-weight: 600; text-decoration: none; transition: opacity .2s; }
        .author-bio-link:hover { opacity: .75; }

        /* ── Tags ── */
        .blog-tags { display: flex; align-items: center; gap: .5rem; flex-wrap: wrap; margin: 2rem 0; padding: 1.5rem 0; border-top: 1px solid var(--color-border); }
        .blog-tags__label { font-size: .75rem; color: var(--color-text-muted); font-weight: 600; }
        .blog-tag { font-size: .75rem; color: var(--color-text-muted); background: var(--color-bg-card); border: 1px solid var(--color-border); padding: .25rem .6rem; border-radius: 100px; transition: border-color .2s, color .2s; }
        .blog-tag:hover { border-color: var(--color-mint); color: var(--color-mint); }

        /* ── Share Panel ── */
        .share-panel { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-xl); padding: 1.75rem; display: flex; flex-direction: column; gap: 1.5rem; margin-top: 1rem; }
        .share-label { font-size: .8rem; font-weight: 700; color: var(--color-text-secondary); margin: 0 0 .875rem 0; display: flex; align-items: center; gap: .5rem; }
        .ai-hint { font-size: .7rem; font-weight: 400; color: var(--color-text-muted); margin-left: auto; }
        .share-btns { display: flex; gap: .625rem; flex-wrap: wrap; }
        .share-btn { display: inline-flex; align-items: center; gap: .4rem; padding: .5rem .875rem; border-radius: var(--radius-md); font-size: .8rem; font-weight: 600; text-decoration: none; transition: opacity .2s, transform .2s; border: none; cursor: pointer; }
        .share-btn:hover { opacity: .82; transform: translateY(-1px); }
        .share-btn--twitter { background: #000; color: #fff; }
        .share-btn--linkedin { background: #0a66c2; color: #fff; }
        .share-btn--facebook { background: #1877f2; color: #fff; }
        .share-btn--whatsapp { background: #25d366; color: #fff; }
        .share-btn--copy { background: var(--color-bg); border: 1px solid var(--color-border); color: var(--color-text-secondary); }
        .share-btn--copy:hover { border-color: var(--color-mint); color: var(--color-mint); }
        .ai-btns { display: flex; gap: .5rem; flex-wrap: wrap; }
        .ai-btn { display: inline-flex; align-items: center; gap: .375rem; padding: .45rem .875rem; border-radius: var(--radius-md); font-size: .78rem; font-weight: 600; text-decoration: none; border: 1px solid; transition: opacity .2s, transform .2s; }
        .ai-btn:hover { opacity: .82; transform: translateY(-1px); }
        .ai-btn--claude { background: rgba(196,153,87,.12); border-color: rgba(196,153,87,.35); color: #c49957; }
        .ai-btn--chatgpt { background: rgba(16,163,127,.12); border-color: rgba(16,163,127,.35); color: #10a37f; }
        .ai-btn--gemini { background: rgba(66,133,244,.12); border-color: rgba(66,133,244,.35); color: #4285f4; }
        .ai-btn--perplexity { background: rgba(32,178,170,.12); border-color: rgba(32,178,170,.35); color: #20b2aa; }
        .ai-btn--grok { background: rgba(15, 23, 42, .07); border-color: rgba(15, 23, 42, .18); color: var(--color-text-primary); }

        /* ── TOC ── */
        .toc-card { padding: 0; overflow: hidden; }
        .toc-toggle { width: 100%; display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.25rem; background: transparent; border: none; cursor: pointer; color: var(--color-text-primary); font-size: .875rem; font-weight: 700; }
        .toc-toggle-left { display: flex; align-items: center; gap: .5rem; }
        .toc-chevron { transition: transform .22s ease; }
        .toc-chevron.open { transform: rotate(180deg); }
        .toc-list { list-style: none; padding: .25rem 0 .75rem; margin: 0; }
        .toc-item { padding: 0; }
        .toc-link { display: flex; align-items: flex-start; gap: .5rem; padding: .3rem 1.25rem; font-size: .8rem; color: var(--color-text-muted); text-decoration: none; transition: color .2s, background .2s; line-height: 1.45; border-left: 2px solid transparent; margin-left: 0; }
        .toc-link:hover { color: var(--color-text-primary); background: rgba(15, 23, 42, .03); }
        .toc-h3 .toc-link { padding-left: 2rem; font-size: .78rem; }
        .toc-active .toc-link { color: var(--color-mint); border-left-color: var(--color-mint); background: rgba(37,99,235,.04); }
        .toc-num { font-variant-numeric: tabular-nums; color: var(--color-text-muted); flex-shrink: 0; font-size: .7rem; margin-top: .1rem; }

        /* ── Sidebar ── */
        .blog-sidebar { position: sticky; top: 90px; display: flex; flex-direction: column; gap: 1.25rem; }
        .sidebar-card { padding: 1.5rem; }
        .sidebar-card h4, .sidebar-share-card h4 { font-weight: 700; margin-bottom: .75rem; font-size: .95rem; }
        .sidebar-card p { font-size: .875rem; color: var(--color-text-secondary); line-height: 1.6; }
        .sidebar-service-link { display: flex; align-items: center; gap: .5rem; padding: .5rem 0; border-bottom: 1px solid var(--color-border); font-size: .875rem; color: var(--color-text-secondary); text-decoration: none; transition: color .2s; }
        .sidebar-service-link:last-child { border-bottom: none; }
        .sidebar-service-link:hover { color: var(--color-text-primary); }
        .sidebar-share-card { padding: 1.25rem; }
        .sidebar-share-btns { display: grid; grid-template-columns: 1fr 1fr; gap: .5rem; margin-bottom: 1.25rem; }
        .sidebar-share-btn { display: flex; align-items: center; justify-content: center; gap: .4rem; padding: .5rem; border-radius: var(--radius-md); font-size: .75rem; font-weight: 600; text-decoration: none; transition: opacity .2s, transform .15s; }
        .sidebar-share-btn:hover { opacity: .82; transform: translateY(-1px); }
        .sidebar-share-btn--tw { background: #000; color: #fff; }
        .sidebar-share-btn--li { background: #0a66c2; color: #fff; }
        .sidebar-share-btn--fb { background: #1877f2; color: #fff; }
        .sidebar-share-btn--wa { background: #25d366; color: #fff; }
        .sidebar-ai-label { font-size: .75rem; font-weight: 700; color: var(--color-text-muted); margin-bottom: .5rem; }
        .sidebar-ai-btns { display: flex; flex-direction: column; gap: .375rem; }
        .sidebar-ai-btn { display: block; padding: .45rem .75rem; border-radius: var(--radius-md); font-size: .75rem; font-weight: 600; text-decoration: none; border: 1px solid; text-align: center; transition: opacity .2s, transform .15s; }
        .sidebar-ai-btn:hover { opacity: .82; transform: translateY(-1px); }
        .sidebar-ai-btn--claude { background: rgba(196,153,87,.1); border-color: rgba(196,153,87,.3); color: #c49957; }
        .sidebar-ai-btn--chatgpt { background: rgba(16,163,127,.1); border-color: rgba(16,163,127,.3); color: #10a37f; }
        .sidebar-ai-btn--gemini { background: rgba(66,133,244,.1); border-color: rgba(66,133,244,.3); color: #4285f4; }
        .sidebar-ai-btn--perplexity { background: rgba(32,178,170,.1); border-color: rgba(32,178,170,.3); color: #20b2aa; }
        .sidebar-ai-btn--grok { background: rgba(15, 23, 42, .06); border-color: rgba(15, 23, 42, .15); color: var(--color-text-primary); }

        /* ── Floating Share Rail ── */
        .fl-share { display: none; }
        @media(min-width: 1380px) {
          .fl-share { display: flex; flex-direction: column; align-items: center; gap: .5rem; position: fixed; left: 1.25rem; top: 50%; transform: translateY(-50%); z-index: 100; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 40px; padding: .875rem .625rem; }
        }
        .fl-share-label { font-size: .6rem; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: var(--color-text-muted); margin-bottom: .25rem; }
        .fl-btn { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 50%; transition: transform .2s, opacity .2s; text-decoration: none; color: #fff; border: none; cursor: pointer; }
        .fl-btn:hover { transform: scale(1.12); }
        .fl-btn--tw { background: #000; }
        .fl-btn--li { background: #0a66c2; }
        .fl-btn--fb { background: #1877f2; }
        .fl-btn--wa { background: #25d366; }
        .fl-btn--copy { background: var(--color-bg); border: 1px solid var(--color-border); color: var(--color-text-secondary); }
        .fl-btn--copy:hover { border-color: var(--color-mint); color: var(--color-mint); }

        /* ── Related Posts ── */
        .related-section { background: var(--color-bg-dark); padding: 5rem 0; }
        .related-title { font-size: 1.75rem; font-weight: 800; color: var(--color-text-primary); margin-bottom: 2rem; }
        .related-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
        .related-card { display: flex; flex-direction: column; text-decoration: none; overflow: hidden; transition: transform .25s, border-color .25s; }
        .related-card:hover { transform: translateY(-4px); border-color: var(--color-mint); }
        .related-card-img { height: 180px; overflow: hidden; flex-shrink: 0; }
        .related-card-body { padding: 1.25rem; flex: 1; }
        .related-cat { font-size: .7rem; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; }
        .related-card-title { font-size: 1rem; font-weight: 700; color: var(--color-text-primary); margin: .4rem 0 .5rem; line-height: 1.4; }
        .related-card-excerpt { font-size: .83rem; color: var(--color-text-muted); line-height: 1.6; margin-bottom: .875rem; }
        .related-card-meta { display: flex; gap: 1rem; font-size: .75rem; color: var(--color-text-muted); }

        /* ── Responsive ── */
        @media(max-width: 1024px) {
          .blog-body-layout { grid-template-columns: 1fr; }
          .blog-sidebar { position: static; }
          .related-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media(max-width: 768px) {
          .blog-hero-img { height: 260px; }
          .blog-hero-content--over-img { margin-top: -120px; }
          .blog-body-section { padding: 2.5rem 0; }
          .share-panel { padding: 1.25rem; }
          .share-btns, .ai-btns { gap: .5rem; }
          .share-btn, .ai-btn { padding: .45rem .75rem; font-size: .75rem; }
          .related-grid { grid-template-columns: 1fr; }
          .mid-cta { padding: 1.5rem; }
          .mid-cta-title { font-size: 1.15rem; }
          .author-bio-inner { flex-direction: column; }
        }
        @media(max-width: 480px) {
          .blog-hero-img { height: 200px; }
          .blog-hero-content--over-img { margin-top: -80px; }
          .blog-hero-title { font-size: 1.6rem; }
          .share-label { flex-wrap: wrap; }
          .ai-hint { display: none; }
          .mid-cta { text-align: left; }
          .mid-cta-actions { justify-content: flex-start; }
        }
      `}</style>
    </>
  );
}
