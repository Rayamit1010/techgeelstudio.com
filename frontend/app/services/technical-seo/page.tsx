import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Technical SEO Services India | Technical SEO Audit From ₹12,000", // template adds brand
  description:
    "Technical SEO services: crawl and indexing fixes, Core Web Vitals and site speed, structured data, site architecture, redirects and migrations. One-time technical SEO audits from ₹12,000.",
  alternates: { canonical: "https://techgeekstudio.com/services/technical-seo" },
  keywords:
    "technical seo services india, technical seo audit, technical seo agency, core web vitals optimization, website crawl errors, seo site migration",
  openGraph: {
    title: "Technical SEO Services India | TechGeekStudio",
    description: "Crawl and indexing fixes, Core Web Vitals, structured data and SEO-safe migrations. Technical audits from ₹12,000.",
    url: "https://techgeekstudio.com/services/technical-seo",
    images: [{ url: "https://techgeekstudio.com/og/technical-seo.png", width: 1200, height: 630, alt: "TechGeekStudio Technical SEO" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Technical SEO Services India | TechGeekStudio",
    description: "Make sure search engines can crawl, render and index your site properly.",
    images: ["https://techgeekstudio.com/og/technical-seo.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Technical SEO Services",
  serviceType: "Technical SEO",
  description:
    "Technical SEO audits and implementation: crawlability and indexing, Core Web Vitals and speed, structured data, internal linking and architecture, redirects and site migrations.",
  url: "https://techgeekstudio.com/services/technical-seo",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: [
    { "@type": "Country", name: "India" },
    { "@type": "Country", name: "United States" },
    { "@type": "Country", name: "United Kingdom" },
    { "@type": "Country", name: "United Arab Emirates" },
    { "@type": "Country", name: "Australia" },
  ],
  offers: { "@type": "Offer", price: "12000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "Technical SEO", item: "https://techgeekstudio.com/services/technical-seo" },
  ],
};

export default function TechnicalSeoPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        slug="technical-seo"
        color="#2563EB"
        badge="Technical SEO"
        title="Search Engines Can't Rank"
        titleHighlight="What They Can't Crawl."
        subtitle="We find and fix the technical problems that stop good pages from being crawled, rendered and indexed, from wasted crawl budget and broken redirects to slow pages and missing structured data."
        heroStats={[
          { value: "₹12,000", label: "Technical Audit" },
          { value: "Crawl", label: "Index & Render" },
          { value: "Fix", label: "Not Just Report" },
        ]}
        services={[
          { title: "Technical SEO Audit", desc: "A full crawl plus Search Console review covering indexing, redirects, canonicals, speed, mobile, structured data and architecture, with issues ranked by impact." },
          { title: "Indexing & Crawlability", desc: "Fixing noindex mistakes, orphan pages, redirect chains, soft 404s, duplicate URLs and robots rules that hide important pages." },
          { title: "Core Web Vitals & Speed", desc: "Improving LCP, INP and CLS with image, script, font and caching fixes, measured with real-user data where available." },
          { title: "Structured Data", desc: "Organization, LocalBusiness, Service, Product, Article, FAQ and Breadcrumb schema that matches what's on the page." },
          { title: "Site Architecture & Internal Links", desc: "Clear URL structure and internal linking so important pages are close to the home page and topics are grouped logically." },
          { title: "JavaScript SEO", desc: "Checking that pages built with React, Next.js or other frameworks render content and links search engines can see." },
          { title: "Migrations & Redesigns", desc: "URL mapping, redirects and post-launch monitoring so a new site or domain keeps the rankings you already have." },
          { title: "International & Multi-Location", desc: "hreflang for multiple languages or countries, and location pages that don't compete with each other." },
        ]}
        process={[
          { step: "01", title: "Crawl & Collect", desc: "Crawl the site, pull Search Console coverage and performance data, and test key templates." },
          { step: "02", title: "Diagnose", desc: "Group issues by template and cause, so one fix solves hundreds of pages instead of one." },
          { step: "03", title: "Prioritise", desc: "Rank fixes by traffic at stake and effort, with clear instructions your developer can follow." },
          { step: "04", title: "Implement", desc: "Make the fixes ourselves or work alongside your developers, depending on who owns the code." },
          { step: "05", title: "Verify & Monitor", desc: "Recrawl, request reindexing and watch Search Console to confirm the fixes held." },
        ]}
        faq={[]}
        longForm={[
          {
            heading: "What Technical SEO Actually Covers",
            body: [
              "Content and backlinks decide how well a page can rank; technical SEO decides whether it can compete at all. If search engines can't crawl a page, can't render its content, or find ten slightly different versions of it, even an excellent article won't perform.",
              "Technical SEO covers crawlability and indexing, redirects and canonical tags, page speed and Core Web Vitals, mobile usability, structured data, site architecture, internal linking, and the special cases of JavaScript sites, international sites and migrations.",
            ],
          },
          {
            heading: "Start With Search Console, Not a Tool Score",
            body: [
              "Automated SEO tools produce long lists of warnings, many of which don't matter. We start with Google Search Console, which shows which pages Google has actually indexed, which it excluded and why, and how pages perform in search.",
              "We then crawl the site to explain what Search Console reports: which templates create duplicates, where redirect chains come from, which important pages have no internal links. That turns a list of symptoms into a small number of causes.",
            ],
          },
          {
            heading: "Indexing Problems That Hide Good Pages",
            body: [
              "Common culprits are a noindex tag left on after a redesign, canonical tags pointing to the wrong URL, parameter and filter pages creating thousands of near-duplicates, redirect chains, and pages that return a 200 status but show an error message.",
              "Fixing them is often the fastest SEO win available, because it lets pages you've already built compete. We fix causes at the template level and then request reindexing for the most important URLs.",
            ],
          },
          {
            heading: "Speed and Core Web Vitals",
            body: [
              "Google uses Core Web Vitals as part of its page experience signals, and slow pages lose visitors regardless of rankings. We look at real-user data in Search Console and PageSpeed Insights where the site has enough traffic, and lab tests where it doesn't.",
              "Typical fixes are serving images in modern formats at the right size, deferring scripts that aren't needed immediately, reducing layout shifts from late-loading elements, and caching. We prioritise the templates that receive the most search traffic.",
            ],
          },
          {
            heading: "Structured Data That Matches the Page",
            body: [
              "Structured data helps search engines understand what a page is about: a business, a service, a product, an article or a set of questions. It can also make pages eligible for richer search results.",
              "We add schema that describes what's genuinely on the page, validate it with Google's Rich Results Test, and avoid markup that exaggerates, such as reviews or prices that aren't shown to visitors, which can lead to manual actions.",
            ],
          },
          {
            heading: "Migrations Without Losing Traffic",
            body: [
              "Redesigns, platform changes and domain moves are where sites lose the most search traffic, usually because old URLs disappear without redirects or new templates drop important content and internal links.",
              "We benchmark before launch, map every old URL to its new equivalent, test redirects on staging, check that titles, canonicals and structured data carry over, and monitor crawl errors and rankings closely after launch.",
            ],
          },
          {
            heading: "Audit Only, or Audit and Fix",
            body: [
              "A one-time technical SEO audit costs ₹12,000 and gives you a prioritised list of issues with clear instructions, which suits businesses with their own developers.",
              "If you'd rather we implement the fixes and keep the site healthy as it changes, technical SEO is part of our ongoing SEO plans, which start at ₹25,000/month. Many issues come back as sites add pages and plugins, so regular checks matter.",
            ],
          },
        ]}
      />
      <FAQSection pageSlug="services/technical-seo" title="Technical SEO FAQs" subtitle="Audits, indexing, Core Web Vitals, migrations and pricing." />
    </>
  );
}
