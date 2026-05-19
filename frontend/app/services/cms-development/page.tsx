import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "CMS Development India | Headless & Custom CMS", // template adds brand
  description: "Custom and headless CMS development on Sanity, Contentful, WordPress, and Strapi. Scalable, editor-friendly content infrastructure for growing teams.",
  keywords: ["CMS development India", "WordPress development agency", "headless CMS development", "Contentful development", "custom CMS India"],
  alternates: { canonical: "https://techgeekstudio.com/services/cms-development" },
  openGraph: {
    title: "CMS Development India | Headless & Custom CMS | TechGeekStudio",
    description: "Custom and headless CMS on Sanity, Contentful, WordPress, and Strapi. Scalable, editor-friendly content infrastructure for growing teams.",
    url: "https://techgeekstudio.com/services/cms-development",
    images: [{ url: "https://techgeekstudio.com/og/cms-development.png", width: 1200, height: 630, alt: "TechGeekStudio CMS Development" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CMS Development India | Headless & Custom CMS | TechGeekStudio",
    description: "Custom and headless CMS on Sanity, Contentful, WordPress, and Strapi. Scalable content infrastructure.",
    images: ["https://techgeekstudio.com/og/cms-development.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "CMS Development Services",
  description: "WordPress, headless CMS (Sanity, Contentful), and custom CMS development for scalable content operations. Includes migration and ongoing support.",
  url: "https://techgeekstudio.com/services/cms-development",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: "20000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "CMS Development", item: "https://techgeekstudio.com/services/cms-development" },
  ],
};

const data = {
  hideSchemas: true,
  color: "#0AFF9D",
  badge: "CMS Development",
  title: "Content Systems That",
  titleHighlight: "Scale With You.",
  subtitle:
    "From WordPress powerhouses to cutting-edge headless CMS architectures — we build content management systems that give your team full control without needing a developer for every update.",
  heroStats: [
    { value: "60+", label: "CMS Projects Delivered" },
    { value: "99.9%", label: "Uptime Guaranteed" },
    { value: "5x", label: "Content Publishing Speed" },
  ],
  services: [
    {
      title: "WordPress Development",
      desc: "Custom WordPress themes, plugin development, WooCommerce integration, and performance optimization for WordPress-powered businesses.",
    },
    {
      title: "Headless CMS Development",
      desc: "Decouple your content from your frontend with Sanity, Contentful, or Strapi as the backend, paired with Next.js or Astro for blazing-fast delivery.",
    },
    {
      title: "Sanity.io Development",
      desc: "Custom Sanity CMS schemas, GROQ query optimization, real-time previews, and seamless integration with any frontend framework.",
    },
    {
      title: "Contentful Development",
      desc: "Contentful space setup, content modeling, multi-locale support, and integration with e-commerce, marketing, and delivery platforms.",
    },
    {
      title: "Custom CMS Development",
      desc: "Fully bespoke CMS built on Laravel, Django, or Node.js — designed exactly for your content workflow, roles, and publishing needs.",
    },
    {
      title: "CMS Migration",
      desc: "Migrate from any CMS (Drupal, Joomla, Squarespace, Wix) to a modern platform — with content, SEO equity, and redirects fully preserved.",
    },
    {
      title: "Multisite & Multilingual CMS",
      desc: "Manage multiple websites or multilingual content from a single CMS instance — perfect for enterprise brands with global presence.",
    },
    {
      title: "CMS Security & Maintenance",
      desc: "Regular CMS updates, security hardening, malware scanning, backup management, and performance monitoring for worry-free operation.",
    },
  ],
  process: [
    { step: "01", title: "Content Audit & Architecture", desc: "Audit existing content, define content types, workflows, and user roles." },
    { step: "02", title: "CMS Selection & Design", desc: "Recommend and justify the right CMS platform, then design content models and editor UX." },
    { step: "03", title: "Development & Integration", desc: "Build the CMS, connect integrations, and import all existing content with zero data loss." },
    { step: "04", title: "Training & Ongoing Support", desc: "Team training, video documentation, and ongoing maintenance so your team stays empowered." },
  ],
  faq: [],
};

export default function CmsDevelopmentPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate {...data} />
      <FAQSection
        pageSlug="services/cms-development"
        title="CMS Development FAQs"
        subtitle="Questions about our CMS development services, platform choices, migration, and content management."
      />
    </>
  );
}
