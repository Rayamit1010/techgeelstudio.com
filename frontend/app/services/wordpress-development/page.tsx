import ProjectEvidence from "@/components/solutions/ProjectEvidence";
import { technologyWork } from "@/lib/solution-work";
import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import HostingerPartnerSection from "@/components/common/HostingerPartner";

export const metadata: Metadata = {
  title: "WordPress Development Company India | Custom Themes, WooCommerce & Speed", // template adds brand
  description:
    "WordPress development services: custom themes and blocks, WooCommerce stores, speed and security fixes, plugin development, migrations and maintenance, built so your team can edit content easily.",
  alternates: { canonical: "https://techgeekstudio.com/services/wordpress-development" },
  keywords:
    "wordpress development company india, wordpress developer india, custom wordpress theme development, woocommerce development, wordpress speed optimization, wordpress maintenance",
  openGraph: {
    title: "WordPress Development Company India | TechGeekStudio",
    description: "Custom themes and blocks, WooCommerce, speed, security, migrations and maintenance.",
    url: "https://techgeekstudio.com/services/wordpress-development",
    images: [{ url: "https://techgeekstudio.com/og/wordpress-development.png", width: 1200, height: 630, alt: "TechGeekStudio WordPress Development" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "WordPress Development Company India | TechGeekStudio",
    description: "Fast, secure WordPress sites your team can actually edit.",
    images: ["https://techgeekstudio.com/og/wordpress-development.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "WordPress Development Services",
  serviceType: "WordPress development",
  description:
    "Custom WordPress themes and Gutenberg blocks, WooCommerce development, plugin development and integration, speed and security hardening, migrations and maintenance.",
  url: "https://techgeekstudio.com/services/wordpress-development",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: [
    { "@type": "Country", name: "India" },
    { "@type": "Country", name: "United States" },
    { "@type": "Country", name: "United Kingdom" },
    { "@type": "Country", name: "United Arab Emirates" },
    { "@type": "Country", name: "Australia" },
  ],
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "WordPress Development", item: "https://techgeekstudio.com/services/wordpress-development" },
  ],
};

export default function WordPressDevelopmentPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        slug="wordpress-development"
        color="#2563EB"
        badge="WordPress Development"
        title="WordPress Sites That Stay Fast"
        titleHighlight="And Easy to Edit."
        subtitle="We build custom WordPress themes and blocks without plugin bloat, fix slow and fragile sites, develop WooCommerce stores, and keep everything updated and secure, so your team can publish without calling a developer."
        heroStats={[
          { value: "Custom", label: "Themes & Blocks" },
          { value: "WooCommerce", label: "Stores" },
          { value: "Speed", label: "Security & Updates" },
        ]}
        services={[
          { title: "Custom Theme Development", desc: "Lightweight themes built from your design, with only the code your site needs and no heavy multipurpose theme underneath." },
          { title: "Gutenberg Blocks & Page Patterns", desc: "Custom blocks and reusable patterns so editors can build new pages that stay on brand without touching code." },
          { title: "WooCommerce Development", desc: "Stores with Indian and international payment gateways, shipping rules, GST-ready invoices and fast product templates." },
          { title: "Speed Optimisation", desc: "Removing plugin bloat, optimising images, caching, database clean-up and hosting fixes for slow WordPress sites." },
          { title: "Security Hardening", desc: "Updates, least-privilege user roles, login protection, backups and malware clean-up if a site has been compromised." },
          { title: "Plugin Development & Integrations", desc: "Custom plugins and integrations with CRMs, payment gateways, WhatsApp and other business tools when no plugin fits." },
          { title: "Migrations", desc: "Moving from another platform, host or domain, or from a page builder to a cleaner build, with every URL redirected." },
          { title: "Maintenance & Support", desc: "Core, theme and plugin updates, backups, uptime monitoring and small changes, with testing before updates go live." },
        ]}
        process={[
          { step: "01", title: "Review", desc: "For existing sites, a speed, security and plugin review; for new sites, pages, content and editing needs." },
          { step: "02", title: "Plan", desc: "Theme approach, blocks, plugins worth keeping and hosting, written into a clear scope and quote." },
          { step: "03", title: "Build", desc: "Development on a staging site you can review, with content editing tested by your team." },
          { step: "04", title: "Launch", desc: "Speed, security, forms, tracking and redirects checked before and after go-live." },
          { step: "05", title: "Maintain", desc: "Optional care plan with tested updates, backups and monitoring." },
        ]}
        faq={[]}
        longForm={[
          {"heading": "WooCommerce development with checkout evidence", "body": ["A WooCommerce scope should state the payment, tax, shipping, product variation and stock flows it covers. Before launch, test successful and failed checkout paths with the payment provider’s test tools and record the result.", "Separate a new store build from ongoing care. Maintenance includes only the agreed updates and checks; payment gateway subscriptions, licences and major feature changes need their own scope."]},
          {
            heading: "Why WordPress, and Why It Often Goes Wrong",
            body: [
              "WordPress remains a practical choice for content-led business websites: it's familiar to editors, flexible, and has a huge ecosystem. The problems usually come from how it's built, not WordPress itself: heavy multipurpose themes, page builders layered on top, and dozens of plugins doing small jobs.",
              "The result is a site that's slow, awkward to edit and risky to update, because nobody knows which plugin will break what. A well-built WordPress site avoids that with a lean custom theme, a small set of trusted plugins and a clear editing experience.",
            ],
          },
          {
            heading: "Custom Themes and Blocks Instead of Bloat",
            body: [
              "We build themes from your design with only the templates and styles the site needs, and create custom Gutenberg blocks and patterns for the sections your team uses repeatedly, such as service highlights, pricing tables, testimonials and FAQs.",
              "Editors get a simple, visual way to build pages that stay consistent with the brand, and the site loads a fraction of the code a page builder would add.",
            ],
          },
          {
            heading: "Fixing Slow WordPress Sites",
            body: [
              "Most slow WordPress sites share the same causes: unoptimised images, too many plugins loading scripts on every page, a heavy theme or page builder, no caching, and underpowered hosting. We measure first, then fix the biggest causes in order.",
              "Typical work includes replacing or removing plugins, lazy-loading and resizing images, enabling full-page and object caching, cleaning the database, and moving to better hosting where the current plan is the bottleneck.",
            ],
          },
          {
            heading: "Security and Updates",
            body: [
              "Outdated plugins and themes are the most common way WordPress sites get compromised. Security starts with keeping everything updated, removing plugins that aren't needed, strong passwords and limited admin accounts, login protection, and regular off-site backups.",
              "Updates themselves can break sites, so on maintenance plans we test updates before applying them to the live site and keep backups ready to roll back. If a site has already been hacked, we clean it, close the entry point and request review if search engines have flagged it.",
            ],
          },
          {
            heading: "WooCommerce Stores",
            body: [
              "WooCommerce gives stores full control over products, checkout and data, and suits businesses that want to own their platform. It needs good hosting, caching that excludes the cart and checkout, and careful plugin choices to stay fast.",
              "We set up payments with Indian gateways such as Razorpay, PayU and UPI alongside Stripe or PayPal for international orders, shipping rules, tax settings and invoices, and optimise product and category templates for speed and SEO.",
            ],
          },
          {
            heading: "Hosting",
            body: [
              "Hosting has a big effect on WordPress speed and reliability. TechGeekStudio is an official Hostinger partner, so for most business sites we can set up and manage Hostinger hosting in an account you own, with SSL, backups and caching configured.",
              "Whatever the host, you keep ownership of the hosting account, domain and site files, and receive every login at handover.",
            ],
          },
          {
            heading: "WordPress or Something Else?",
            body: [
              "WordPress is a strong fit for content-heavy business sites, blogs and many WooCommerce stores. If you need a very fast custom front end or a web application with complex logic, a different stack may suit better; our website development service covers Next.js and Laravel builds.",
              "We'll recommend what fits how your team works and give you an itemised quote after a short scoping call.",
            ],
          },
        ]}
      />
      <HostingerPartnerSection service="Website Design & Development" />
      <ProjectEvidence embedded work={technologyWork("wordpress")} subject="WordPress" />
      <FAQSection pageSlug="services/wordpress-development" title="WordPress Development FAQs" subtitle="Themes, speed, security, WooCommerce, hosting and pricing." />
    </>
  );
}
