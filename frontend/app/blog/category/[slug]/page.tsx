import type { Metadata } from "next";
import Link from "next/link";
import BlogClient from "../../BlogClient";

export const dynamicParams = false;

const CATEGORIES = [
  { slug: "seo",              name: "SEO",              color: "#0AFF9D", desc: "Search engine optimisation strategies, algorithm updates, and ranking tactics that actually work." },
  { slug: "ppc",              name: "PPC & Paid Ads",   color: "#7B2FFF", desc: "Google Ads, Meta Ads, and performance marketing guides to maximise ROAS." },
  { slug: "social-media",     name: "Social Media",     color: "#FF3CAC", desc: "Instagram, LinkedIn and YouTube growth playbooks for Indian brands." },
  { slug: "content-marketing",name: "Content Marketing",color: "#7B2FFF", desc: "Content strategy, copywriting, and editorial frameworks that drive organic traffic." },
  { slug: "web-design",       name: "Web Design",       color: "#0AFF9D", desc: "UI/UX best practices, CRO tactics, and web performance guides." },
  { slug: "ai-marketing",     name: "AI Marketing",     color: "#FF3CAC", desc: "AI automation, ChatGPT for marketing, and machine-learning SEO techniques." },
];

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

async function fetchCategoryPosts(slug: string) {
  try {
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "https://api.techgeekstudio.com";
    const res = await fetch(
      `${BACKEND}/api/blogs?status=published&category=${slug}&limit=24`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const list = data?.data || data;
    return Array.isArray(list) && list.length > 0 ? list : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = CATEGORIES.find((c) => c.slug === slug);
  if (!cat) return { title: "Blog | TechGeekStudio" };
  const title = `${cat.name} Articles | TechGeekStudio Blog`;
  const description = cat.desc;
  return {
    title,
    description,
    openGraph: {
      title, description,
      images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630 }],
    },
    alternates: { canonical: `https://techgeekstudio.com/blog/category/${slug}/` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = CATEGORIES.find((c) => c.slug === slug);
  if (!cat) return <div style={{ padding: "8rem 2rem", textAlign: "center" }}>Category not found.</div>;

  const posts = await fetchCategoryPosts(slug);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home",  item: "https://techgeekstudio.com/" },
      { "@type": "ListItem", position: 2, name: "Blog",  item: "https://techgeekstudio.com/blog/" },
      { "@type": "ListItem", position: 3, name: cat.name, item: `https://techgeekstudio.com/blog/category/${slug}/` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* Category hero strip */}
      <section className="cat-hero">
        <div className="container">
          <div className="cat-hero__breadcrumb">
            <Link href="/blog">Blog</Link>
            <span> / </span>
            <span style={{ color: cat.color }}>{cat.name}</span>
          </div>
          <div className="cat-hero__pill" style={{ background: `${cat.color}15`, color: cat.color }}>
            {cat.name}
          </div>
          <h1 className="cat-hero__title">
            {cat.name} <span style={{ color: cat.color }}>Articles</span>
          </h1>
          <p className="cat-hero__desc">{cat.desc}</p>

          {/* Other category pills */}
          <div className="cat-hero__others">
            {CATEGORIES.filter((c) => c.slug !== slug).map((c) => (
              <Link key={c.slug} href={`/blog/category/${c.slug}`} className="cat-pill">
                {c.name}
              </Link>
            ))}
          </div>
        </div>

        <style>{`
          .cat-hero {
            padding: 7rem 0 3rem;
            background: var(--color-bg-dark);
            border-bottom: 1px solid rgba(255,255,255,0.06);
          }
          .cat-hero__breadcrumb {
            font-size: 0.78rem;
            color: var(--color-text-secondary);
            margin-bottom: 1.25rem;
          }
          .cat-hero__breadcrumb a {
            color: var(--color-text-secondary);
            text-decoration: none;
            transition: color 0.2s;
          }
          .cat-hero__breadcrumb a:hover { color: var(--color-text-primary); }
          .cat-hero__pill {
            display: inline-flex; align-items: center;
            font-size: 0.72rem; font-weight: 700;
            padding: 4px 12px; border-radius: 20px;
            margin-bottom: 1rem;
            text-transform: uppercase; letter-spacing: 0.06em;
          }
          .cat-hero__title {
            font-size: clamp(2rem, 5vw, 3.5rem);
            margin-bottom: 0.75rem;
          }
          .cat-hero__desc {
            font-size: 1rem; color: var(--color-text-secondary);
            max-width: 560px; line-height: 1.7; margin-bottom: 2rem;
          }
          .cat-hero__others { display: flex; flex-wrap: wrap; gap: 8px; }
          .cat-pill {
            font-size: 0.78rem; font-weight: 600;
            padding: 5px 14px; border-radius: 20px;
            background: rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.08);
            color: var(--color-text-secondary);
            text-decoration: none;
            transition: background 0.2s, border-color 0.2s, color 0.2s;
          }
          .cat-pill:hover {
            background: rgba(255,255,255,0.09);
            border-color: rgba(255,255,255,0.16);
            color: var(--color-text-primary);
          }
        `}</style>
      </section>

      {/* Reuse BlogClient with pre-filtered posts */}
      <BlogClient initialPosts={posts} initialCategory={cat.name} />
    </>
  );
}
