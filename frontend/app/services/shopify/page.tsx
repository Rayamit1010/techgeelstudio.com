import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Shopify Development Agency India | Custom Shopify Stores | TechGeekStudio",
  description: "Expert Shopify development services — theme customization, app integration, Shopify Plus, speed optimization & Shopify SEO. Build your dream online store.",
  keywords: ["Shopify development India", "Shopify agency India", "custom Shopify store", "Shopify Plus development", "Shopify SEO"],
  openGraph: {
    title: "Shopify Development Agency India | Custom Shopify Stores | TechGeekStudio",
    description: "Expert Shopify development services — theme customization, app integration, Shopify Plus, speed optimization & Shopify SEO. Build your dream online store.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "Shopify Development Agency India | Custom Shopify Stores | TechGeekStudio" }],
  },
  alternates: { canonical: "https://techgeekstudio.com/services/shopify/" },
};

const data = {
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
};

export default function ShopifyPage() {

  const serviceSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "name": "Shopify Development",
      "description": "Custom Shopify store design, development, migration and optimisation for D2C and e-commerce brands.",
      "serviceType": "WebDesign",
      "provider": {
        "@type": "LocalBusiness",
        "name": "TechGeekStudio",
        "url": "https://techgeekstudio.com",
        "telephone": "+91-9354223369",
        "address": {
          "@type": "PostalAddress",
          "addressCountry": "IN",
          "addressRegion": "Delhi"
        }
      },
      "areaServed": {
        "@type": "Country",
        "name": "India"
      },
      "url": "https://techgeekstudio.com/services/shopify/",
      "offers": {
        "@type": "Offer",
        "priceCurrency": "INR",
        "availability": "https://schema.org/InStock"
      }
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://techgeekstudio.com/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Services",
          "item": "https://techgeekstudio.com/services/"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Shopify Development",
          "item": "https://techgeekstudio.com/services/shopify/"
        }
      ]
    }
  ]
};

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <ServiceDetailTemplate {...data} />
      <FAQSection
        pageSlug="services/shopify"
        title="Shopify Development FAQs"
        subtitle="Answers to the most common questions about our Shopify development services, timelines, and pricing."
      />
    </>
  );
}
