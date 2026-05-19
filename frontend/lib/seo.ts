import type { Metadata } from "next";

const SITE_URL  = process.env.NEXT_PUBLIC_SITE_URL || "https://techgeekstudio.com";
const SITE_NAME = "TechGeekStudio";
const DEFAULT_OG_IMAGE = "/og-image.jpg";

export interface SeoOptions {
  title: string;
  description: string;
  /** Relative or absolute URL. Defaults to SITE_URL. */
  canonical?: string;
  /** OG image path (relative = auto-prefixed with SITE_URL). */
  ogImage?: string;
  /** OG image alt text. */
  ogImageAlt?: string;
  keywords?: string[];
  /** "article" for blog posts, "website" for everything else. */
  type?: "website" | "article";
  /** ISO date string — used for article:published_time. */
  publishedTime?: string;
  /** ISO date string — used for article:modified_time. */
  modifiedTime?: string;
  /** Author name — used for article:author. */
  author?: string;
  noIndex?: boolean;
}

/**
 * Generates a fully-populated Next.js Metadata object.
 *
 * Usage (in any page.tsx):
 *
 *   export const metadata = buildMeta({
 *     title: "SEO Services India",
 *     description: "...",
 *     canonical: "/services/seo",
 *     keywords: ["seo", "rank"],
 *   });
 */
export function buildMeta(opts: SeoOptions): Metadata {
  const {
    title,
    description,
    canonical,
    ogImage = DEFAULT_OG_IMAGE,
    ogImageAlt,
    keywords = [],
    type = "website",
    publishedTime,
    modifiedTime,
    author,
    noIndex = false,
  } = opts;

  const fullTitle       = `${title} | ${SITE_NAME}`;
  const canonicalUrl    = canonical
    ? canonical.startsWith("http") ? canonical : `${SITE_URL}${canonical}`
    : SITE_URL;
  const fullOgImage     = ogImage.startsWith("http") ? ogImage : `${SITE_URL}${ogImage}`;

  return {
    title: fullTitle,
    description,
    keywords,
    authors: author ? [{ name: author }] : [{ name: SITE_NAME }],
    creator: SITE_NAME,

    alternates: {
      canonical: canonicalUrl,
    },

    openGraph: {
      type,
      locale: "en_IN",
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      images: [
        {
          url: fullOgImage,
          width: 1200,
          height: 630,
          alt: ogImageAlt || title,
        },
      ],
      ...(type === "article" && {
        publishedTime,
        modifiedTime,
        authors: author ? [author] : undefined,
      }),
    },

    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      creator: "@techgeekstudio",
      images: [fullOgImage],
    },

    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
  };
}

// ── Service page helper ───────────────────────────────────────────────────────

export interface ServiceMeta {
  slug: string;
  name: string;
  description: string;
  keywords?: string[];
}

export function buildServiceMeta(service: ServiceMeta): Metadata {
  return buildMeta({
    title: `${service.name} Services in India`,
    description: service.description,
    canonical: `/services/${service.slug}`,
    keywords: [
      service.name.toLowerCase(),
      `${service.name.toLowerCase()} india`,
      `best ${service.name.toLowerCase()} agency`,
      `${service.name.toLowerCase()} company mumbai`,
      ...(service.keywords || []),
    ],
  });
}

// ── Blog post helper ──────────────────────────────────────────────────────────

export interface BlogMeta {
  title: string;
  excerpt: string;
  slug: string;
  featuredImage?: string;
  publishedAt?: string;
  updatedAt?: string;
  author?: string;
  category?: string;
}

export function buildBlogMeta(post: BlogMeta): Metadata {
  const keywords = post.category
    ? [post.category.toLowerCase(), "digital marketing", "techgeekstudio blog"]
    : ["digital marketing", "seo tips", "techgeekstudio blog"];

  return buildMeta({
    title: post.title,
    description: post.excerpt,
    canonical: `/blog/${post.slug}`,
    ogImage: post.featuredImage || DEFAULT_OG_IMAGE,
    type: "article",
    keywords,
    author: post.author || SITE_NAME,
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt || post.publishedAt,
  });
}

// ── Location page helper ──────────────────────────────────────────────────────

export function buildLocationMeta(city: string, cityName: string): Metadata {
  return buildMeta({
    title: `Digital Marketing Agency in ${cityName}`,
    description: `TechGeekStudio offers SEO, PPC, web design, and AI automation services in ${cityName}. Trusted by 150+ brands. Get a free consultation today.`,
    canonical: `/locations/${city}`,
    keywords: [
      `digital marketing agency ${cityName}`,
      `seo company ${cityName}`,
      `ppc services ${cityName}`,
      `web design ${cityName}`,
    ],
  });
}

// ── JSON-LD builder helpers ───────────────────────────────────────────────────

export function serviceSchema(service: {
  name: string;
  description: string;
  url: string;
  price?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.description,
    url: `${SITE_URL}${service.url}`,
    provider: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
    },
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    ...(service.price && {
      offers: {
        "@type": "Offer",
        price: service.price,
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
      },
    }),
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}

export function faqSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}
