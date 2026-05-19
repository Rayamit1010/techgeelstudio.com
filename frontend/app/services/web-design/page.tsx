import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Web Design & Development India | Next.js & WordPress", // template adds brand
  description: "High-converting websites built on Next.js and WordPress. Core Web Vitals-optimized, mobile-first, SEO-ready. From landing pages to full e-commerce builds.",
  alternates: { canonical: "https://techgeekstudio.com/services/web-design" },
  openGraph: {
    title: "Web Design & Development India | Next.js & WordPress | TechGeekStudio",
    description: "High-converting websites built on Next.js and WordPress. Core Web Vitals-optimized, mobile-first, SEO-ready. From landing pages to full e-commerce builds.",
    url: "https://techgeekstudio.com/services/web-design",
    images: [{ url: "https://techgeekstudio.com/og/web-design.png", width: 1200, height: 630, alt: "TechGeekStudio Web Design" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Web Design & Development India | Next.js & WordPress | TechGeekStudio",
    description: "High-converting websites built on Next.js and WordPress. Core Web Vitals-optimized, mobile-first, SEO-ready.",
    images: ["https://techgeekstudio.com/og/web-design.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Web Design & Development Services",
  description: "Conversion-focused websites and landing pages built on Next.js and WordPress. Fast, SEO-optimised, mobile-first with 95+ Core Web Vitals.",
  url: "https://techgeekstudio.com/services/web-design",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: "25000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "Web Design & Development", item: "https://techgeekstudio.com/services/web-design" },
  ],
};

export default function WebDesignServicePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        color="#0AFF9D"
        badge="Web Design & Development"
        title="Websites That Convert."
        titleHighlight="Not Just Impress."
        subtitle="Every pixel has a purpose. We design and build high-performance websites that look stunning and systematically turn visitors into customers."
        heroStats={[
          { value: "+180%", label: "Avg. Conversion Rate Lift" },
          { value: "95+", label: "Core Web Vitals Score" },
          { value: "48hrs", label: "Landing Page Delivery" },
        ]}
        services={[
          { title: "Website Design & Development", desc: "Custom, mobile-first websites built on Next.js or WordPress with a focus on speed, UX, and conversion rate optimization." },
          { title: "Landing Page Design", desc: "High-converting landing pages for PPC campaigns, product launches, and lead generation. A/B tested from day one." },
          { title: "E-Commerce Development", desc: "Shopify, WooCommerce, and custom e-commerce builds optimized for product discovery and checkout conversion." },
          { title: "UI/UX Design", desc: "User research, wireframing, prototyping, and design systems that make complex products simple and delightful to use." },
          { title: "Core Web Vitals Optimization", desc: "Page speed optimization, LCP/CLS/FID improvements, image optimization, and caching strategies for 95+ scores." },
          { title: "Conversion Rate Optimization", desc: "Heatmaps, session recordings, A/B testing, and UX improvements to squeeze more conversions from existing traffic." },
          { title: "Website Maintenance", desc: "Monthly maintenance packages covering security updates, backups, content updates, and performance monitoring." },
          { title: "Website SEO Integration", desc: "Technical SEO is baked into every build — schema markup, sitemap, robots.txt, canonical tags, and more." },
        ]}
        process={[
          { step: "01", title: "Discovery", desc: "Business goals, user personas, competitor analysis, and technical requirements gathering." },
          { step: "02", title: "Wireframe & Design", desc: "Lo-fi wireframes → hi-fi Figma mockups → client approval before a single line of code." },
          { step: "03", title: "Development", desc: "Fast, clean code. Mobile-first responsive build with CMS integration." },
          { step: "04", title: "QA & Optimization", desc: "Cross-browser testing, Core Web Vitals optimization, and performance fine-tuning." },
          { step: "05", title: "Launch & Support", desc: "Smooth launch with DNS management, post-launch monitoring, and ongoing support." },
        ]}
        faq={[]}
      />
      <FAQSection pageSlug="services/web-design" title="Web Design & Development FAQs" subtitle="Answers about our web development process, technologies, timelines, and pricing." />
    </>
  );
}
