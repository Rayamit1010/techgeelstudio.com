import type { Metadata } from "next";
import PortfolioDetailClient from "./PortfolioDetailClient";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

// Required for static export
export const dynamicParams = false;

const SERVICE_TYPE_MAP: Record<string, string> = {
  seo: "SEO",
  ppc: "PPC",
  "social-media": "Social Media",
  "web-design": "Web Design",
  "content-marketing": "Content Marketing",
  shopify: "Shopify",
  "app-development": "App Development",
  "ai-agents": "AI & Automation",
  "ai-automation": "AI & Automation",
  "ai-marketing": "AI Marketing",
  crm: "CRM",
  "cms-development": "CMS Development",
  "ui-ux": "UI/UX Design",
  "graphic-design": "Graphic Design",
};

export async function generateStaticParams() {
  try {
    const res = await fetch(`${BACKEND}/api/portfolio?per_page=200`);
    if (!res.ok) return [{ slug: "_placeholder" }];
    const data = await res.json();
    const items = data?.data || data?.items || [];
    if (!items.length) return [{ slug: "_placeholder" }];
    return items.map((p: { slug: string }) => ({ slug: p.slug }));
  } catch {
    return [{ slug: "_placeholder" }];
  }
}

async function fetchItem(slug: string) {
  try {
    const res = await fetch(`${BACKEND}/api/portfolio/${slug}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data?.data || data;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await fetchItem(slug);
  if (!item) {
    return {
      title: "Case Study | TechGeekStudio",
      description: "Real results delivered by TechGeekStudio.",
    };
  }

  const category =
    SERVICE_TYPE_MAP[item.service_type] || item.category || "Digital Marketing";
  const title = `${item.title} | ${category} Case Study | TechGeekStudio`;
  const desc =
    item.short_description ||
    (item.challenge ? item.challenge.slice(0, 155) : "") ||
    `See how TechGeekStudio delivered measurable results for ${item.title}.`;
  const image =
    item.thumbnail || item.featured_image || "https://techgeekstudio.com/og-image.jpg";

  return {
    title,
    description: desc,
    alternates: {
      canonical: `https://techgeekstudio.com/portfolio/${slug}/`,
    },
    openGraph: {
      title,
      description: desc,
      type: "article",
      url: `https://techgeekstudio.com/portfolio/${slug}/`,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [image],
    },
  };
}

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await fetchItem(slug);

  const category = item
    ? SERVICE_TYPE_MAP[item.service_type] || item.category || "Digital Marketing"
    : "Digital Marketing";

  const schema = item
    ? {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: item.title,
        description:
          item.short_description ||
          (item.challenge ? item.challenge.slice(0, 155) : "") ||
          "",
        author: {
          "@type": "Organization",
          name: "TechGeekStudio",
          url: "https://techgeekstudio.com",
        },
        publisher: {
          "@type": "Organization",
          name: "TechGeekStudio",
          url: "https://techgeekstudio.com",
          logo: {
            "@type": "ImageObject",
            url: "https://techgeekstudio.com/logo.png",
          },
        },
        url: `https://techgeekstudio.com/portfolio/${slug}/`,
        ...(item.thumbnail || item.featured_image
          ? { image: item.thumbnail || item.featured_image }
          : {}),
        about: {
          "@type": "Service",
          name: `${category} Services`,
          provider: {
            "@type": "Organization",
            name: "TechGeekStudio",
          },
        },
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: "https://techgeekstudio.com/",
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Portfolio",
              item: "https://techgeekstudio.com/portfolio/",
            },
            {
              "@type": "ListItem",
              position: 3,
              name: item.title,
              item: `https://techgeekstudio.com/portfolio/${slug}/`,
            },
          ],
        },
      }
    : null;

  return (
    <>
      {/* JSON-LD schema — present in static HTML for crawlers */}
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      )}
      {/* Server-rendered H1 visible to crawlers in static HTML */}
      {item && (
        <h1 className="sr-only">
          {item.title} — {category} Case Study | TechGeekStudio
        </h1>
      )}
      <PortfolioDetailClient slug={slug} />
    </>
  );
}
