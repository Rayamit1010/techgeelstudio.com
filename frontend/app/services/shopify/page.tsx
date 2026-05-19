import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import { serviceProofContent } from "@/lib/proof-data";

export const metadata: Metadata = {
  title: "Shopify Development & SEO Services India", // template adds brand
  description: "Shopify store design, custom theme development, app integrations, and Shopify SEO. We build D2C stores built to rank and convert from day one.",
  keywords: ["Shopify development India", "Shopify agency India", "custom Shopify store", "Shopify Plus development", "Shopify SEO"],
  alternates: { canonical: "https://techgeekstudio.com/services/shopify" },
  openGraph: {
    title: "Shopify Development & SEO Services India | TechGeekStudio",
    description: "Shopify store design, custom theme development, app integrations, and Shopify SEO. D2C stores built to rank and convert.",
    url: "https://techgeekstudio.com/services/shopify",
    images: [{ url: "https://techgeekstudio.com/og/shopify.png", width: 1200, height: 630, alt: "TechGeekStudio Shopify" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shopify Development & SEO Services India | TechGeekStudio",
    description: "Shopify store design, custom theme development, app integrations, and Shopify SEO. D2C stores built to rank and convert.",
    images: ["https://techgeekstudio.com/og/shopify.png"],
  },
};

const data = {
  hideSchemas: true,
  color: "#0AFF9D",
  badge: "Shopify Development",
  title: "Shopify Stores That",
  titleHighlight: "Sell While You Sleep.",
  subtitle:
    "Beautifully designed, blazing-fast Shopify stores engineered for conversions. From theme customization to custom app integrations — we build Shopify experiences that customers love and algorithms reward.",
  heroStats: [
    { value: "80+", label: "Shopify Stores Built" },
    { value: "4.2x", label: "Avg. Conversion Lift" },
    { value: "95+", label: "PageSpeed Score" },
  ],
  services: [
    {
      title: "Custom Shopify Theme Development",
      desc: "Pixel-perfect, mobile-first Shopify themes coded from scratch or customized from existing themes — built for speed, conversion, and your brand identity.",
    },
    {
      title: "Shopify Store Setup & Configuration",
      desc: "Complete store setup from scratch: product uploads, payment gateways, shipping zones, tax settings, domain connection, and analytics integration.",
    },
    {
      title: "Shopify App Integration",
      desc: "Seamless integration of essential Shopify apps — Klaviyo, Yotpo, ReCharge, Gorgias, ShipBob, and custom API integrations for any workflow.",
    },
    {
      title: "Shopify SEO Optimization",
      desc: "Technical SEO built into your Shopify store: structured data, optimized URL structure, image compression, and canonical tags for better organic rankings.",
    },
    {
      title: "Shopify Plus Development",
      desc: "Enterprise-grade Shopify Plus solutions with custom checkout extensions, Scripts, Flow automations, and B2B functionality for high-volume merchants.",
    },
    {
      title: "WooCommerce to Shopify Migration",
      desc: "Seamless migration from WooCommerce, Magento, BigCommerce, or custom platforms to Shopify — products, orders, customers, and SEO equity preserved.",
    },
    {
      title: "Speed & Performance Optimization",
      desc: "Audit and optimize your Shopify store for Core Web Vitals — lazy loading, code splitting, image optimization, and liquid template efficiency.",
    },
    {
      title: "Headless Shopify / Hydrogen",
      desc: "Future-proof headless commerce solutions using Shopify Hydrogen and Remix for brands that need maximum performance and custom frontend experiences.",
    },
  ],
  process: [
    { step: "01", title: "Store Audit & Planning", desc: "Review your current store (or goals), identify opportunities, and plan the architecture." },
    { step: "02", title: "Design & Prototype", desc: "Figma mockups of every page reviewed and approved before a single line of code is written." },
    { step: "03", title: "Development & Testing", desc: "Liquid coding, app integration, and rigorous QA testing across devices and browsers." },
    { step: "04", title: "Launch & Optimize", desc: "Go-live support, post-launch monitoring, and ongoing CRO improvements to keep growing." },
  ],
  faq: [],
  slug: "shopify",
  ...serviceProofContent.shopify,
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Shopify Development Agency India",
  description: "Expert Shopify development services — theme customization, app integration, Shopify Plus, speed optimization & Shopify SEO. Build your dream online store.",
  url: "https://techgeekstudio.com/services/shopify",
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
    { "@type": "ListItem", position: 3, name: "Shopify Development", item: "https://techgeekstudio.com/services/shopify" },
  ],
};

export default function ShopifyPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate {...data} />
      <FAQSection
        pageSlug="services/shopify"
        title="Shopify Development FAQs"
        subtitle="Answers to the most common questions about our Shopify development services, timelines, and pricing."
      />
    </>
  );
}
