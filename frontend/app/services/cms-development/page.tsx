import ProjectEvidence from "@/components/solutions/ProjectEvidence";
import { studioWork } from "@/lib/solution-work";
import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import HostingerPartnerSection from "@/components/common/HostingerPartner";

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
  color: "#2563EB",
  badge: "CMS Development",
  title: "Content Systems That",
  titleHighlight: "Scale With You.",
  subtitle:
    "From WordPress powerhouses to cutting-edge headless CMS architectures — we build content management systems that give your team full control without needing a developer for every update.",
  heroStats: [
    { value: "Headless", label: "Or WordPress" },
    { value: "Roles", label: "Editor Permissions" },
    { value: "No-Code", label: "Content Updates" },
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
  longForm: [
    {
      heading: "A CMS That Empowers Your Team, Not Frustrates It",
      body: [
        "A content management system exists to let your team publish and update content easily, without needing a developer for every change. Yet many CMS setups do the opposite — they are confusing, fragile, and so awkward that staff avoid using them. We build content management experiences your team actually finds easy, so updating your website becomes a quick, confident task rather than a dreaded chore.",
        "When the CMS fits how your team works, your website stays fresh and current, which is good for users and for SEO. The right CMS turns content from a bottleneck into a strength.",
      ],
    },
    {
      heading: "Choosing the Right CMS for Your Needs",
      body: [
        "There is no universally best CMS — only the best fit for your goals, team, and budget. We help you choose wisely between options like WordPress, headless platforms, and custom builds, weighing factors such as ease of use, flexibility, performance, security, and total cost of ownership. The wrong choice creates years of friction; the right one quietly supports your growth.",
        "We make this recommendation based on your actual requirements rather than whatever we happen to prefer, and we explain the trade-offs clearly so you can make an informed decision with confidence.",
      ],
    },
    {
      heading: "Headless CMS and Modern Architecture",
      body: [
        "For performance-critical and multi-channel projects, a headless CMS — where content is managed separately from how it is displayed — offers real advantages. It lets us build blazing-fast front-ends with modern frameworks while giving your team a clean editing experience, and it makes the same content reusable across a website, app, and other channels from one source of truth.",
        "Headless architecture is more future-proof: as channels and technology evolve, your content stays portable and your front-end can be rebuilt without re-doing all your content. We implement it where it genuinely fits, not as a buzzword.",
      ],
    },
    {
      heading: "WordPress Done Properly",
      body: [
        "WordPress powers a huge share of the web for good reason, but most WordPress sites are slow, bloated, and insecure because they are built carelessly with too many plugins. We build WordPress the right way — lean, fast, secure, and maintainable — with custom themes, only the plugins you actually need, and proper performance and security hardening.",
        "Done properly, WordPress gives you a powerful, familiar CMS without the sluggishness and vulnerability that give it a bad reputation. Our WordPress sites are quick to load, easy to manage, and built to last.",
      ],
    },
    {
      heading: "Custom CMS When You Need It",
      body: [
        "Sometimes off-the-shelf platforms cannot do what a business needs, and forcing them to creates more problems than it solves. When your content structures or workflows are genuinely unique, we build a custom CMS tailored precisely to your requirements — with exactly the content types, fields, roles, and automations you need, and nothing you do not.",
        "A custom CMS gives you complete control and a perfect fit, and because it is built around your real process, your team finds it intuitive rather than fighting against a generic tool's assumptions.",
      ],
    },
    {
      heading: "Content Modeling and Editor Experience",
      body: [
        "The quality of a CMS is largely determined by how its content is structured and how editing feels. We model your content thoughtfully — defining clear, reusable content types and relationships — and design an editor experience that is logical and forgiving, so your team can create and update content quickly without breaking layouts or making mistakes.",
        "Good content modeling pays off for years: it keeps content consistent, makes it reusable across the site, and ensures the CMS remains manageable as your content library grows.",
      ],
    },
    {
      heading: "Performance and SEO Built In",
      body: [
        "A CMS-driven site must be fast and search-friendly, and we build both in from the start. That means optimized rendering, image handling, and caching for speed, plus clean URLs, structured data, sitemaps, and editor-level SEO controls so your team can optimize content as they publish. A fast, well-structured CMS site ranks better and converts better.",
        "We make sure your CMS supports SEO rather than fighting it, giving your team the tools to keep content optimized without needing a developer for every meta tag.",
      ],
    },
    {
      heading: "Integrations and Automated Workflows",
      body: [
        "Your CMS rarely works in isolation. We integrate it with the tools your business relies on — CRMs, email and marketing platforms, e-commerce, analytics, and more — and automate content workflows like approvals, scheduling, and publishing. This connects your content operation to the rest of your stack and removes manual, error-prone steps.",
        "Automated workflows and integrations let your team move faster and focus on creating content rather than copying data between systems or chasing approvals.",
      ],
    },
    {
      heading: "Migration Without Data Loss",
      body: [
        "Moving to a new CMS is a high-stakes operation, and a careless migration can lose content or wreck your SEO. We handle migrations meticulously — transferring all your content accurately, preserving URLs and setting up redirects, and protecting your search rankings throughout. You get the benefits of a better CMS without losing what you have built.",
        "We benchmark before the move and verify carefully after, so the transition is smooth and nothing important is lost in the process.",
      ],
    },
    {
      heading: "Security and Maintenance",
      body: [
        "A CMS is a common target for attacks, so security is built into how we develop and maintain your site. We harden the platform, keep it and its components updated, and offer ongoing maintenance plans that include security monitoring, backups, and updates. A neglected CMS is a liability; a maintained one is a dependable asset.",
        "Ongoing maintenance keeps your site secure, fast, and compatible as the web evolves, protecting both your investment and your reputation from the issues that plague unmaintained sites.",
      ],
    },
    {
      heading: "Multi-Language and Multi-Site",
      body: [
        "For businesses serving multiple markets or running several brands, we build CMS setups that handle multi-language content and multiple sites from a manageable, unified system. This lets you reach different audiences in their own language and maintain several properties without multiplying the operational burden.",
        "Especially for Indian and international businesses, the ability to publish in multiple languages and manage several sites efficiently opens up audiences that a single-language, single-site setup leaves on the table.",
      ],
    },
    {
      heading: "Training, Handover, and Support",
      body: [
        "We make sure your team is fully equipped to own the CMS. That includes hands-on training, clear documentation, and ongoing support, so your staff can confidently manage content without depending on us for routine updates. The goal is to empower your team, not to lock you into needing a developer for every change.",
        "We also stay available for bigger enhancements as your needs evolve, so you always have a partner who knows your setup ready to help your content operation grow.",
      ],
    },
    {
      heading: "Why Businesses Choose Us for CMS Development",
      body: [
        "We bring something many CMS developers lack: a clear focus on the people who will actually use the system day to day. We do not just install a platform and hand over the keys — we choose the right CMS for your needs, structure it around your content and workflows, build it fast and secure, and make sure your team is genuinely comfortable running it. The result is a content operation that works smoothly long after launch.",
        "Whether you need a lean WordPress build, a modern headless setup, or a fully custom CMS, we combine the right technical decisions with a relentless focus on usability and performance — so your website stays fast, secure, easy to manage, and ready to grow with your business.",
      ],
    },
  ],
};

export default function CmsDevelopmentPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate {...data} />
      <HostingerPartnerSection service="Website Design & Development" />
      <ProjectEvidence embedded work={[studioWork.cms]} subject="custom CMS" />
      <FAQSection
        pageSlug="services/cms-development"
        title="CMS Development FAQs"
        subtitle="Questions about our CMS development services, platform choices, migration, and content management."
      />
    </>
  );
}
