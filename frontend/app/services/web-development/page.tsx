import USServiceLinks from "@/components/sections/USServiceLinks";
import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import HostingerPartnerSection from "@/components/common/HostingerPartner";

export const metadata: Metadata = {
  title: "Website Development Company | Next.js, WordPress & Laravel", // template adds brand
  description:
    "Website development services for businesses: fast Next.js and WordPress websites, Laravel back ends, web applications, payment and CRM integrations, and migrations that keep your rankings.",
  alternates: { canonical: "https://techgeekstudio.com/services/web-development" },
  keywords:
    "website development company india, web development services india, website development company delhi, wordpress development, next.js development, custom web application development",
  openGraph: {
    title: "Website Development Company | TechGeekStudio",
    description:
      "Next.js and WordPress websites, Laravel back ends, web apps, integrations and migrations that keep your rankings.",
    url: "https://techgeekstudio.com/services/web-development",
    images: [{ url: "https://techgeekstudio.com/og/web-development.png", width: 1200, height: 630, alt: "TechGeekStudio Website Development" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Website Development Company | TechGeekStudio",
    description: "Fast websites, web apps and integrations built on Next.js, WordPress and Laravel.",
    images: ["https://techgeekstudio.com/og/web-development.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Website Development Services",
  serviceType: "Website development",
  description:
    "Website and web application development on Next.js, React, WordPress and Laravel, including ecommerce builds, payment and CRM integrations, website migrations and ongoing maintenance.",
  url: "https://techgeekstudio.com/services/web-development",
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
    { "@type": "ListItem", position: 3, name: "Website Development", item: "https://techgeekstudio.com/services/web-development" },
  ],
};

export default function WebDevelopmentServicePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        slug="web-development"
        color="#2563EB"
        badge="Website Development"
        title="Websites and Web Apps"
        titleHighlight="Built to Grow With You."
        subtitle="We develop fast, secure websites and web applications on the right platform for your business, connect them to the tools you already use, and hand you something your team can run."
        heroStats={[
          { value: "Next.js", label: "WordPress & Laravel" },
          { value: "Integrations", label: "Payments & CRM" },
          { value: "You Own It", label: "Code, Domain & Hosting" },
        ]}
        services={[
          { title: "Business Website Development", desc: "Multi-page company and service websites with a CMS your team can edit, clean URLs, and SEO foundations built in from the start." },
          { title: "Next.js & React Development", desc: "Fast, modern front ends with server rendering or static export, for sites where speed and flexibility matter most." },
          { title: "WordPress Development", desc: "Custom WordPress themes and blocks without plugin bloat, for content-heavy sites that marketing teams update every week." },
          { title: "Laravel Back Ends & APIs", desc: "Robust back ends, admin panels and APIs for bookings, portals, dashboards and anything a plugin can't do well." },
          { title: "Web Applications & Portals", desc: "Customer portals, booking systems, dashboards and internal tools with user roles, logins and the workflows your business runs on." },
          { title: "Ecommerce Development", desc: "Shopify and WooCommerce stores with Indian and international payment gateways, shipping rules and GST-ready invoicing." },
          { title: "Integrations", desc: "Razorpay, Stripe and UPI payments, CRM and lead routing, WhatsApp and email notifications, and analytics with conversion tracking." },
          { title: "Migrations & Replatforming", desc: "Moving from an old site or platform with every URL mapped and redirected, so you don't lose the rankings you've already earned." },
        ]}
        process={[
          { step: "01", title: "Scope", desc: "Pages, features, integrations and who provides content, written down with a clear quote and timeline." },
          { step: "02", title: "Architecture", desc: "Platform choice, data model and hosting plan, chosen for how your team will use and update the site." },
          { step: "03", title: "Build", desc: "Development in short milestones with a staging site you can review as it takes shape." },
          { step: "04", title: "Test & Launch", desc: "Mobile, browser, speed, form and tracking checks, redirects in place, then a careful go-live." },
          { step: "05", title: "Handover & Care", desc: "Logins, documentation and training for your team, with maintenance available if you want it." },
        ]}
        faq={[]}
        longForm={[
          {
            heading: "Development That Starts With How the Site Will Be Used",
            body: [
              "The most expensive website problems start before any code is written: a platform that doesn't fit how the team works, a structure that can't grow, or integrations nobody planned for. A marketing team that publishes every week needs something different from a business that needs customer logins and bookings.",
              "So we start with questions, not a stack. Who will update the site, and how often? What needs to connect to it: payments, a CRM, WhatsApp, an inventory system? What has to work on a slow mobile connection? The answers decide the platform, the architecture and the budget, and they're written into the scope before development begins.",
            ],
          },
          {
            heading: "Choosing Between Next.js, WordPress and Laravel",
            body: [
              "WordPress is a sensible choice for content-led business websites: it's familiar, editors can publish without a developer, and the ecosystem is huge. The risk is plugin bloat, so we build custom themes and blocks and keep plugins to the ones that earn their place.",
              "Next.js and React suit sites where speed, custom interactions or a headless CMS matter, and they can be exported as static files that are fast and hard to break. Laravel is our choice for back ends: admin panels, APIs, portals and business logic that goes beyond a website. Many projects combine them, such as a Next.js front end with a Laravel API, which is how our own site is built.",
            ],
          },
          {
            heading: "Web Applications, Portals and Custom Features",
            body: [
              "When a website needs logins, bookings, quotes, dashboards or anything that stores and processes data, it has become a web application. That changes the work: user roles and permissions, data validation, security, automated tests and a plan for how the system will be maintained.",
              "We build the smallest version that solves the main problem first, get it into real users' hands, and add features based on how people actually use it. It's faster to launch, cheaper to change, and avoids paying for features nobody needs.",
            ],
          },
          {
            heading: "Integrations That Remove Manual Work",
            body: [
              "A website is most valuable when it's connected to the rest of the business. Enquiry forms can create a lead in your CRM with its source recorded, alert the right person and send an instant WhatsApp or email acknowledgement. Payment gateways such as Razorpay, Stripe and UPI can take bookings and deposits. Order and inventory systems can stay in sync without someone copying data between them.",
              "We plan integrations during scoping, test them with real scenarios before launch, and log failures so nothing silently stops working. Every integration is documented so your team, or another developer, can understand it later.",
            ],
          },
          {
            heading: "Speed, Security and Accessibility",
            body: [
              "Performance is engineered in rather than patched on: optimised images, minimal JavaScript, caching, and hosting sized to the site. We check Core Web Vitals in Google's own tools during development, not just at the end.",
              "Security basics are part of every build: HTTPS, up-to-date dependencies, validated forms with spam protection, least-privilege admin access and regular backups. We also build with accessibility in mind, with semantic HTML, keyboard-friendly navigation, readable contrast and alt text, because a site everyone can use is better for customers and for search.",
            ],
          },
          {
            heading: "Migrations Without Losing Rankings",
            body: [
              "Replacing an old website is one of the riskiest moments for your search traffic. If old URLs disappear without redirects, the rankings and backlinks they earned go with them. We crawl the existing site, map every URL to its new equivalent, carry over titles and descriptions that work, and test redirects before launch.",
              "After go-live we watch Search Console for crawl errors and fix anything that slipped through quickly. The aim is a better site with the search visibility you already had intact.",
            ],
          },
          {
            heading: "You Own What We Build",
            body: [
              "Your domain, hosting account, code repository, analytics and content belong to your business. We work inside accounts you own, or transfer everything at handover, and you receive every login. Nobody should be locked into a developer because they don't control their own website.",
              "Handover includes documentation of how the site is built and how to update it, plus a training session for the people who'll use the CMS. Ongoing maintenance, updates and improvements are available, but they're a choice, not a dependency.",
            ],
          },
          {
            heading: "Website Development and Website Design",
            body: [
              "Design decides how a site looks, reads and guides visitors to act; development decides how it works, how fast it is, what it connects to and how easily it grows. Most projects need both. If your priority is a new look, conversion-focused pages or a landing page for a campaign, start with our website design service. If you need a new platform, custom features, integrations or a migration, this is the right place to start.",
              "Either way, we'll recommend the simplest build that does the job, and give you an itemised quote after a short scoping call.",
            ],
          },
        ]}
      />
      <HostingerPartnerSection service="Website Design & Development" />
      <FAQSection
        pageSlug="services/web-development"
        title="Website Development FAQs"
        subtitle="Platforms, timelines, ownership and what a website development project costs."
      />
      <USServiceLinks type="website" />
    </>
  );
}
