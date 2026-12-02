import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Ecommerce SEO Services India | Shopify & WooCommerce SEO", // template adds brand
  description:
    "Ecommerce SEO services for Shopify, WooCommerce and custom stores: category and product page optimisation, faceted navigation and duplicate control, product schema, site speed and content that ranks for buying searches.",
  alternates: { canonical: "https://techgeekstudio.com/services/ecommerce-seo" },
  keywords:
    "ecommerce seo services india, ecommerce seo agency india, shopify seo services, woocommerce seo, product page seo, category page seo",
  openGraph: {
    title: "Ecommerce SEO Services India | TechGeekStudio",
    description: "Category and product page SEO, duplicate control, product schema and speed for Shopify, WooCommerce and custom stores.",
    url: "https://techgeekstudio.com/services/ecommerce-seo",
    images: [{ url: "https://techgeekstudio.com/og/ecommerce-seo.png", width: 1200, height: 630, alt: "TechGeekStudio Ecommerce SEO" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ecommerce SEO Services India | TechGeekStudio",
    description: "Rank your categories and products for the searches people make when they're ready to buy.",
    images: ["https://techgeekstudio.com/og/ecommerce-seo.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Ecommerce SEO Services",
  serviceType: "Ecommerce SEO",
  description:
    "SEO for online stores: keyword mapping to categories and products, faceted navigation and duplicate control, product structured data, speed, internal linking and buying-guide content.",
  url: "https://techgeekstudio.com/services/ecommerce-seo",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: [
    { "@type": "Country", name: "India" },
    { "@type": "Country", name: "United States" },
    { "@type": "Country", name: "United Kingdom" },
    { "@type": "Country", name: "United Arab Emirates" },
    { "@type": "Country", name: "Australia" },
  ],
  offers: { "@type": "Offer", price: "25000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "Ecommerce SEO", item: "https://techgeekstudio.com/services/ecommerce-seo" },
  ],
};

export default function EcommerceSeoPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        slug="ecommerce-seo"
        color="#4338CA"
        badge="Ecommerce SEO"
        title="Rank Your Categories and Products"
        titleHighlight="For Searches That Buy."
        subtitle="Online stores have SEO problems brochure sites don't: thousands of filter URLs, thin product pages, out-of-stock items and slow category templates. We fix the structure first, then build the pages and content that win buying searches."
        heroStats={[
          { value: "Shopify", label: "WooCommerce & Custom" },
          { value: "Categories", label: "Products & Filters" },
          { value: "Schema", label: "Product Rich Results" },
        ]}
        services={[
          { title: "Ecommerce SEO Audit", desc: "Crawl and Search Console review of indexing, duplicates, filters, pagination, speed and product data across your store templates." },
          { title: "Keyword Mapping", desc: "Mapping buying searches to category pages, specific product searches to product pages, and research searches to guides." },
          { title: "Category Page Optimisation", desc: "Unique titles, helpful intro and FAQ content, internal links and filter handling on the pages that usually drive most organic revenue." },
          { title: "Product Page Optimisation", desc: "Unique descriptions, specifications, images with alt text, reviews and Product schema with price and availability." },
          { title: "Faceted Navigation & Duplicates", desc: "Deciding which filter combinations deserve their own indexable pages and keeping the rest out of the index." },
          { title: "Store Speed", desc: "Theme, app and image fixes for slow Shopify and WooCommerce stores, prioritising category and product templates." },
          { title: "Buying Guides & Content", desc: "Comparison and how-to-choose content that answers pre-purchase questions and links to the right categories." },
          { title: "Shopping & Merchant Center", desc: "Clean product feeds for Google Merchant Center so products can appear in free listings and Shopping ads." },
        ]}
        process={[
          { step: "01", title: "Audit the Store", desc: "Crawl templates, review Search Console and Merchant Center, and find what's indexed that shouldn't be and vice versa." },
          { step: "02", title: "Map Keywords", desc: "Match buying searches to categories and products, and spot categories you should create." },
          { step: "03", title: "Fix Structure", desc: "Duplicates, filters, canonicals, internal links and speed across templates." },
          { step: "04", title: "Improve Pages", desc: "Category content, product descriptions, schema and buying guides, starting with the highest-revenue sections." },
          { step: "05", title: "Measure Revenue", desc: "Track organic sessions, rankings and revenue by category, not just traffic." },
        ]}
        faq={[]}
        longForm={[
          {
            heading: "Why Ecommerce SEO Is Different",
            body: [
              "A service business might have fifty important pages. A store can have thousands of products, hundreds of categories and many more URLs created by filters, sorting, tracking parameters and variants. Most of those shouldn't be in Google's index, and the ones that should need to be clearly the best version.",
              "That's why ecommerce SEO starts with structure: making sure search engines spend their time on the category and product pages that can earn revenue, rather than on duplicate filter combinations and out-of-date URLs.",
            ],
          },
          {
            heading: "Category Pages Do the Heavy Lifting",
            body: [
              "Searches like \"men's running shoes\" or \"organic face serum\" are usually best answered by a category page, not a single product. For many stores, category pages are where most organic revenue comes from.",
              "We give each important category a unique title and heading built around its main search, a short, genuinely helpful introduction, clear filters, internal links to related categories, and FAQs where buyers commonly have questions. We also look for categories you should create because people search for them.",
            ],
          },
          {
            heading: "Product Pages That Earn Their Place",
            body: [
              "Manufacturer descriptions copied across many stores give search engines no reason to rank yours. Useful product pages have unique descriptions, full specifications, clear images with descriptive alt text, delivery and returns information, and reviews where you have them.",
              "Product structured data with price, availability and reviews helps search engines understand the page and can make it eligible for richer results. We keep that data in sync with what the page shows.",
            ],
          },
          {
            heading: "Filters, Variants and Duplicate Content",
            body: [
              "Faceted navigation is useful for shoppers and dangerous for SEO. Colour, size, price and sort options can multiply into a huge number of near-identical URLs. Some filter combinations have real search demand and deserve their own indexable page; most don't.",
              "We decide which combinations to keep, handle the rest with canonical tags, noindex or robots rules as appropriate, and make sure product variants don't compete with each other.",
            ],
          },
          {
            heading: "Shopify, WooCommerce and Custom Stores",
            body: [
              "Each platform has its own quirks. Shopify creates duplicate product URLs through collection paths and has limited control over some URL structures, while apps can slow stores down. WooCommerce gives more control but depends on theme and plugin quality, hosting and caching.",
              "We work within each platform's constraints and are clear about what needs a theme change, an app, or a developer. See our Shopify development service if your store also needs build work.",
            ],
          },
          {
            heading: "Measuring What Matters: Revenue",
            body: [
              "Traffic is a means to an end. We set up and check ecommerce tracking in Google Analytics 4 so organic revenue can be seen by landing page and category, and report on the sections of the store that are growing or slipping.",
              "That keeps priorities honest: a category with modest traffic and high revenue per visitor often deserves more attention than a blog post that attracts visitors who never buy.",
            ],
          },
          {
            heading: "Pricing",
            body: [
              "Our SEO plans start at ₹25,000/month (₹20,000/month billed annually), covering 10 keywords. Most stores need a wider keyword set and regular content, which the Growth plan at ₹55,000/month includes. A one-time technical SEO audit is ₹12,000, and Google Shopping setup is ₹20,000 one-time.",
            ],
          },
        ]}
      />
      <FAQSection pageSlug="services/ecommerce-seo" title="Ecommerce SEO FAQs" subtitle="Platforms, filters, product pages, timelines and pricing." />
    </>
  );
}
