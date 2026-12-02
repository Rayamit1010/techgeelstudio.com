import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import HostingerPartnerSection from "@/components/common/HostingerPartner";

export const metadata: Metadata = {
  title: "Website Design Services India | Conversion-Focused Web Design", // template adds brand
  description: "Website design services for businesses: conversion-focused, mobile-first websites and landing pages that turn visitors into enquiries. Landing pages from ₹15,000.",
  alternates: { canonical: "https://techgeekstudio.com/services/web-design" },
  openGraph: {
    title: "Website Design Services India | TechGeekStudio",
    description: "Conversion-focused, mobile-first websites and landing pages that turn visitors into enquiries.",
    url: "https://techgeekstudio.com/services/web-design",
    images: [{ url: "https://techgeekstudio.com/og/web-design.png", width: 1200, height: 630, alt: "TechGeekStudio Web Design" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Website Design Services India | TechGeekStudio",
    description: "Conversion-focused, mobile-first websites and landing pages. Landing pages from ₹15,000.",
    images: ["https://techgeekstudio.com/og/web-design.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Website Design Services",
  description: "Conversion-focused websites and landing pages built on Next.js and WordPress. Fast, SEO-optimised and mobile-first.",
  url: "https://techgeekstudio.com/services/web-design",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: "15000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "Website Design", item: "https://techgeekstudio.com/services/web-design" },
  ],
};

export default function WebDesignServicePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        color="#2563EB"
        badge="Website Design"
        title="Websites That Convert."
        titleHighlight="Not Just Impress."
        subtitle="Every pixel has a purpose. We design and build high-performance websites that look stunning and systematically turn visitors into customers."
        heroStats={[
          { value: "Conversion", label: "Focused Layouts" },
          { value: "Speed", label: "Core Web Vitals Work" },
          { value: "₹15,000", label: "Landing Pages From" },
        ]}
        services={[
          { title: "Website Design", desc: "Custom, mobile-first website designs focused on clarity, trust and conversion. Need custom features or a new platform? See our website development service." },
          { title: "Landing Page Design", desc: "High-converting landing pages for PPC campaigns, product launches, and lead generation. A/B tested from day one." },
          { title: "E-Commerce Development", desc: "Shopify, WooCommerce, and custom e-commerce builds optimized for product discovery and checkout conversion." },
          { title: "UI/UX Design", desc: "User research, wireframing, prototyping, and design systems that make complex products simple and delightful to use." },
          { title: "Core Web Vitals Optimization", desc: "Page speed optimization, LCP/CLS/FID improvements, image optimization, and caching strategies for fast, stable pages." },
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
        longForm={[
          {
            heading: "Your Website Is Your Hardest-Working Marketing Asset",
            body: [
              "Your website is the one channel you fully own — the place every ad, email, search result, and social post ultimately sends people. When it is fast, clear, and built to convert, it multiplies the return on everything else you do in marketing. When it is slow, confusing, or dated, it quietly undermines all of it, turning hard-won traffic into bounces.",
              "We build websites as growth assets, not digital brochures. Every decision — structure, copy, speed, layout, and calls to action — is made to move a visitor toward an enquiry or a sale. The result is a site that does not just look professional but measurably earns its keep.",
              "That mindset matters even more in competitive Indian markets, where buyers compare several options in minutes. A website that loads instantly, communicates value clearly, and makes the next step obvious wins business that a prettier-but-slower competitor loses. We bring the same discipline to every project regardless of size — a five-page brochure site and a large e-commerce platform are both engineered to earn attention, build trust, and convert, because the fundamentals of a high-performing website do not change with scale, only the complexity of executing them well.",
            ],
          },
          {
            heading: "Performance and Core Web Vitals by Default",
            body: [
              "Speed is not a nice-to-have; it is a ranking factor and a conversion factor. Google measures real-world loading, interactivity, and visual stability through Core Web Vitals, and every additional second of load time costs you conversions. We build sites that consistently score well on PageSpeed Insights through code splitting, image optimization in next-gen formats, lazy loading, CDN delivery, and minimal third-party bloat.",
              "Because performance is engineered in from the first line of code rather than patched on later, your site stays fast as it grows. That foundation makes your SEO work harder, your ad landing pages convert better, and your visitors far less likely to leave before the page even finishes loading.",
            ],
          },
          {
            heading: "Conversion-First Design, Not Just Pretty Pages",
            body: [
              "A beautiful website that does not convert is an expensive liability. We design around the actions you want visitors to take, using clear visual hierarchy, persuasive copy, strategically placed calls to action, trust signals, and friction-free forms. Layout, colour, and content all work together to guide the visitor toward becoming a lead or customer.",
              "We apply conversion-rate-optimization principles — reducing form fields, surfacing social proof near decision points, and making the primary action obvious on every screen. The goal is a site where a higher percentage of the traffic you already have turns into real business, which is almost always cheaper than buying more traffic.",
            ],
          },
          {
            heading: "Built on Modern, SEO-Friendly Technology",
            body: [
              "We build on a modern stack — Next.js and React for fast, SEO-friendly front-ends, Laravel for robust back-ends and APIs, and Shopify or WooCommerce for e-commerce — choosing the right tool for your needs rather than forcing every project into the same template. Semantic HTML, clean URL structures, schema markup, and server-side rendering are built in, so your site is primed to rank from launch day.",
              "Crucially, SEO is baked in from the start rather than bolted on later. Proper heading structure, fast rendering, image alt text, XML sitemaps, and a blog-ready CMS mean you are not paying twice — once to build the site and again to make it search-friendly.",
            ],
          },
          {
            heading: "Mobile-First for an India-First Audience",
            body: [
              "With the majority of Indian web traffic coming from mobile devices, mobile-first is our default, not an afterthought. We design and test on real devices across iOS and Android, ensuring touch targets, navigation, and forms work flawlessly on smaller screens and slower connections.",
              "A genuinely mobile-optimized experience — fast on 4G, easy to navigate with a thumb, and one tap away from calling or messaging you — is often the single biggest driver of conversions for local and service businesses whose customers are searching on the go.",
            ],
          },
          {
            heading: "E-Commerce and Payment Integration",
            body: [
              "For online stores we build high-performance e-commerce experiences with smooth product discovery, a frictionless checkout, and integrations that fit the Indian market — Razorpay, PayU, CCAvenue, Cashfree, and UPI, alongside international gateways like Stripe and PayPal for global sellers. We handle product catalog management, inventory, order tracking, and GST-compliant invoicing.",
              "Every storefront is built for both conversion and SEO, with product schema, fast category and product pages, and a structure that scales from a handful of products to thousands without becoming slow or hard to crawl.",
            ],
          },
          {
            heading: "Launch, Maintenance, and Ongoing Support",
            body: [
              "A great launch is the start, not the finish. Every site ships with cross-browser testing, a security pass, and careful go-live handling, and comes with a maintenance warranty. Beyond that we offer ongoing plans covering hosting management, security and plugin updates, content edits, uptime monitoring, and performance tuning.",
              "We also make sure you are never locked out of your own site — you get a user-friendly CMS to update content yourself, full ownership of all assets, and a partner on call when you need bigger changes. The result is a website that stays fast, secure, and effective long after launch.",
            ],
          },
          {
            heading: "Redesigns and Migrations Without Losing Rankings",
            body: [
              "Redesigning an existing website carries a hidden risk most teams discover too late: a careless migration can wipe out years of accumulated SEO authority overnight. We treat redesigns and replatforming as an SEO-critical exercise — mapping every existing URL, preserving or redirecting it correctly, and carrying over the on-page signals that earn your current rankings. The result is a site that looks and performs better without the traffic collapse that so often follows a rebuild.",
              "Before launch we benchmark your current performance, and after go-live we monitor rankings and crawl health closely, catching and resolving any issues before they cost you visibility or revenue.",
            ],
          },
          {
            heading: "Forms, CRM, and Lead Capture Integration",
            body: [
              "A website that generates enquiries is only as valuable as what happens after someone hits submit. We integrate contact, quote, and lead-capture forms directly with your CRM or lead management system, auto-tagging leads by source and triggering instant email or WhatsApp follow-up so no enquiry slips through the cracks. Speed-to-lead is one of the strongest predictors of conversion, and automation makes fast, consistent follow-up effortless.",
              "Combined with conversion tracking, this turns your website into a measurable part of your sales pipeline — you can see exactly which pages and channels produce real leads, and invest accordingly.",
            ],
          },
          {
            heading: "Analytics and Continuous Improvement Built In",
            body: [
              "A website should get smarter over time, not stay frozen at launch. We build in analytics from day one — GA4, conversion tracking, and event tracking on the actions that matter — so you can see how real visitors behave: where they come from, what they click, where they drop off, and which pages drive enquiries. That visibility turns guesswork into informed decisions.",
              "With that data we run iterative improvements long after launch: testing headlines and calls to action, refining layouts that underperform, and doubling down on the pages and paths that convert. A website backed by analytics and a willingness to iterate compounds in value, steadily turning more of your existing traffic into customers month after month.",
            ],
          },
        ]}
      />
      <HostingerPartnerSection service="Website Design & Development" />
      <FAQSection pageSlug="services/web-design" title="Website Design FAQs" subtitle="Answers about our web development process, technologies, timelines, and pricing." />
    </>
  );
}
