import ProjectEvidence from "@/components/solutions/ProjectEvidence";
import { technologyWork } from "@/lib/solution-work";
import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import { serviceProofContent } from "@/lib/proof-data";

export const metadata: Metadata = {
  title: "Shopify Development & Migration Services India", // template adds brand
  description: "Shopify store design, custom theme development, app integrations, and Shopify SEO. We build D2C stores built to rank and convert from day one.",
  keywords: ["Shopify development India", "Shopify agency India", "custom Shopify store", "Shopify Plus development", "Shopify SEO"],
  alternates: { canonical: "https://techgeekstudio.com/services/shopify" },
  openGraph: {
    title: "Shopify Development & Migration Services India | TechGeekStudio",
    description: "Shopify store design, custom theme development, app integrations, and Shopify SEO. D2C stores built to rank and convert.",
    url: "https://techgeekstudio.com/services/shopify",
    images: [{ url: "https://techgeekstudio.com/og/shopify.png", width: 1200, height: 630, alt: "TechGeekStudio Shopify" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shopify Development & Migration Services India | TechGeekStudio",
    description: "Shopify store design, custom theme development, app integrations, and Shopify SEO. D2C stores built to rank and convert.",
    images: ["https://techgeekstudio.com/og/shopify.png"],
  },
};

const data = {
  hideSchemas: true,
  color: "#2563EB",
  badge: "Shopify Development",
  title: "Shopify Stores That",
  titleHighlight: "Sell While You Sleep.",
  subtitle:
    "Beautifully designed, blazing-fast Shopify stores engineered for conversions. From theme customization to custom app integrations — we build Shopify experiences that customers love and algorithms reward.",
  heroStats: [
    { value: "Themes", label: "Custom Builds" },
    { value: "Checkout", label: "Conversion Fixes" },
    { value: "Speed", label: "Core Web Vitals Work" },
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
  longForm: [
    {
      heading: "Shopify Stores Built to Sell, Not Just Exist",
      body: [
        "A Shopify store is not finished when it looks good — it is finished when it converts. Plenty of stores are visually polished yet leak revenue at every step, from slow product pages to a clumsy checkout. We build Shopify stores as conversion machines: fast, trustworthy, and engineered so that more of the traffic you already have turns into orders, and more of those buyers come back.",
        "That means every decision — theme, layout, product storytelling, checkout flow, and post-purchase experience — is made with revenue and lifetime value in mind. The result is a store that does not just represent your brand online but actively grows it. And because we obsess over the metrics that matter — conversion rate, average order value, and repeat purchase rate — every change we ship is judged by its impact on revenue, not just how it looks in a design review.",
      ],
    },
    {
      heading: "Conversion-First Storefront Design",
      body: [
        "Most stores lose the majority of their potential revenue between a product view and a completed purchase. We design to close that gap: clear product imagery and descriptions, prominent and persuasive calls to action, trust signals near the buy button, and a streamlined path to checkout that removes every unnecessary step. Small frictions compound into lost sales, and we hunt them down systematically.",
        "We apply conversion-rate-optimization principles throughout — social proof, urgency where appropriate, transparent shipping and returns, and a checkout designed to reassure rather than distract — so your store earns the maximum from every visitor.",
      ],
    },
    {
      heading: "Speed and Mobile Performance at Scale",
      body: [
        "Speed is revenue in e-commerce. Every extra second of load time measurably reduces conversions, and most Shopify traffic is on mobile. We optimize themes for fast loading and strong Core Web Vitals — compressing and lazy-loading images, trimming unnecessary apps and scripts, and keeping the storefront lean even as your catalog grows.",
        "A fast, smooth mobile experience is often the single biggest lever on an e-commerce store's revenue, because it is exactly where most shoppers are and exactly where slow, clunky stores lose them.",
      ],
    },
    {
      heading: "Custom Theme Development and Liquid",
      body: [
        "Off-the-shelf themes get you started, but a store that stands out and converts well usually needs custom work. Our developers build and customize Shopify themes in Liquid, creating the exact storefront, product templates, and features your brand needs rather than forcing your business into a generic template. From custom product configurators to bespoke landing pages, we extend Shopify to fit you.",
        "Custom development is done cleanly and maintainably, so your store stays fast and easy to update rather than becoming a tangle of conflicting apps and patches over time.",
      ],
    },
    {
      heading: "Apps, Integrations, and Automation",
      body: [
        "A modern store is a connected system. We integrate Shopify with the tools that run your business — inventory and order management, email and SMS platforms, reviews, loyalty programs, analytics, and your CRM or ERP. Where off-the-shelf apps fall short, we build custom integrations through Shopify's APIs.",
        "We also automate the repetitive work: order routing, inventory syncing, abandoned-cart recovery, and post-purchase flows. Automation reduces manual effort and error while recovering revenue that would otherwise slip away.",
      ],
    },
    {
      heading: "Payments, Shipping, and Indian Market Fit",
      body: [
        "Selling in India has specific requirements, and we build for them. We integrate the payment methods Indian shoppers expect — UPI, net banking, cards, wallets, and EMI — through Razorpay, Shopify Payments, and other gateways, alongside international options for cross-border sellers. We configure shipping, taxes, and GST-compliant invoicing correctly so operations run smoothly from day one.",
        "Getting these fundamentals right removes friction at the most critical moment — checkout — and keeps your back office clean as order volume grows.",
      ],
    },
    {
      heading: "Shopify SEO Built In",
      body: [
        "An e-commerce store with thousands of pages is an SEO opportunity most brands waste. We build Shopify SEO in from the start: optimized collection and product pages, product schema for rich results, clean URL structures, controlled faceted navigation to avoid crawl bloat, and fast rendering at scale. The aim is to capture high-intent shoppers from organic search, not just paid ads.",
        "Because organic traffic compounds and does not carry a per-click cost, strong Shopify SEO steadily lowers your blended cost of acquisition and reduces dependence on rising ad prices.",
      ],
    },
    {
      heading: "Migrations and Replatforming",
      body: [
        "Moving to Shopify from WooCommerce, Magento, or a custom platform is a high-stakes project that can either unlock growth or wipe out hard-won SEO. We handle migrations carefully — preserving URLs and redirects, transferring products, customers, and order history accurately, and protecting your search rankings throughout. You get the benefits of Shopify without the traffic collapse a careless migration causes.",
        "We benchmark before the move and monitor closely after launch, so any issue is caught and resolved before it costs you customers.",
      ],
    },
    {
      heading: "Launch, CRO, and Ongoing Growth",
      body: [
        "Launch is the starting line. After go-live we offer ongoing conversion-rate optimization and growth support — testing product pages, refining the checkout, improving site speed, and building the lifecycle flows that lift repeat purchase rate and customer lifetime value. E-commerce rewards continuous improvement, and a store that keeps getting better keeps compounding revenue.",
        "Whether you need a one-time build or a long-term growth partner, we make sure your Shopify store stays fast, current, and increasingly effective at turning visitors into loyal customers.",
      ],
    },
    {
      heading: "Shopify Plus and High-Volume Scaling",
      body: [
        "As stores grow, their needs change. High-volume and enterprise brands often need Shopify Plus for its higher API limits, advanced checkout customization, automation through Shopify Flow, wholesale and B2B capabilities, and the ability to run multiple storefronts from one platform. We help established brands evaluate whether Plus is worth it and, when it is, build on it to support serious scale without sacrificing speed or reliability.",
        "We also architect stores to scale gracefully from day one — keeping the theme lean, the app stack disciplined, and the data structured — so a store that starts small does not become slow and unmanageable as catalog size and order volume climb. Building for where you are headed, not just where you are today, saves expensive rework later.",
      ],
    },
  ],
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
      <ProjectEvidence embedded work={technologyWork("shopify")} subject="Shopify" />
      <FAQSection
        pageSlug="services/shopify"
        title="Shopify Development FAQs"
        subtitle="Answers to the most common questions about our Shopify development services, timelines, and pricing."
      />
    </>
  );
}
