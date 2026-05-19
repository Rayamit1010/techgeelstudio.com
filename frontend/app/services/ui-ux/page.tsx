import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "UI/UX Design Services India | User Research & Design Systems", // template adds brand
  description: "User research, wireframing, prototyping, and design systems built in Figma. We design interfaces that reduce friction and increase product adoption.",
  keywords: ["UI UX design India", "user experience design agency", "UX design services", "UI design company India", "product design agency"],
  alternates: { canonical: "https://techgeekstudio.com/services/ui-ux" },
  openGraph: {
    title: "UI/UX Design Services India | User Research & Design Systems | TechGeekStudio",
    description: "User research, wireframing, prototyping, and design systems built in Figma. Interfaces that reduce friction and increase product adoption.",
    url: "https://techgeekstudio.com/services/ui-ux",
    images: [{ url: "https://techgeekstudio.com/og/ui-ux.png", width: 1200, height: 630, alt: "TechGeekStudio UI/UX Design" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "UI/UX Design Services India | User Research & Design Systems | TechGeekStudio",
    description: "User research, wireframing, prototyping, and design systems built in Figma. Reduce friction, increase adoption.",
    images: ["https://techgeekstudio.com/og/ui-ux.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "UI/UX Design Services",
  description: "User research, wireframing, prototyping, design systems, and usability testing to create digital products that convert and delight users.",
  url: "https://techgeekstudio.com/services/ui-ux",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: "30000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "UI/UX Design", item: "https://techgeekstudio.com/services/ui-ux" },
  ],
};

const data = {
  hideSchemas: true,
  color: "#7B2FFF",
  badge: "UI / UX Design",
  title: "Interfaces That",
  titleHighlight: "People Actually Want to Use.",
  subtitle:
    "Great design is invisible — it just works. We research, prototype, test, and iterate until every pixel serves a purpose and every interaction feels effortless for your users.",
  heroStats: [
    { value: "+180%", label: "Avg. Conversion Rate Lift" },
    { value: "70%", label: "Drop in User Abandonment" },
    { value: "4.9★", label: "Usability Test Scores" },
  ],
  services: [
    {
      title: "UX Research & Discovery",
      desc: "User interviews, surveys, competitive analysis, heatmaps, and session recordings to understand exactly what your users need and where they struggle.",
    },
    {
      title: "Information Architecture",
      desc: "Sitemap planning, user flow mapping, and navigation structure that makes every piece of content findable in 3 clicks or fewer.",
    },
    {
      title: "Wireframing & Prototyping",
      desc: "Low-fidelity wireframes to establish structure, then high-fidelity interactive Figma prototypes that feel like the real product before a single line of code.",
    },
    {
      title: "Visual UI Design",
      desc: "Beautiful, brand-aligned interface design with consistent design systems, component libraries, and style guides that developers love working with.",
    },
    {
      title: "Design Systems & Component Libraries",
      desc: "Scalable design systems in Figma with tokens, components, patterns, and documentation — enabling fast, consistent product development.",
    },
    {
      title: "Usability Testing",
      desc: "Moderated and unmoderated usability tests with real users to validate designs, identify friction, and prioritize UX improvements with data.",
    },
    {
      title: "Mobile App UI/UX",
      desc: "iOS and Android app interface design following Human Interface Guidelines and Material Design — native-feeling experiences that users enjoy daily.",
    },
    {
      title: "Conversion Rate Optimization (CRO)",
      desc: "UX-driven CRO — A/B test hypotheses, heatmap analysis, funnel optimization, and landing page redesigns that measurably increase conversions.",
    },
  ],
  process: [
    { step: "01", title: "Discover & Research", desc: "User research, stakeholder interviews, and competitive analysis to build empathy maps." },
    { step: "02", title: "Define & Ideate", desc: "Synthesize research into user personas, journey maps, and design opportunity statements." },
    { step: "03", title: "Design & Prototype", desc: "Wireframes → visual design → interactive prototype — with feedback loops at each stage." },
    { step: "04", title: "Test & Iterate", desc: "User testing, usability scoring, iteration, and handoff with developer-ready specifications." },
  ],
  faq: [],
};

export default function UiUxPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate {...data} />
      <FAQSection
        pageSlug="services/ui-ux"
        title="UI/UX Design FAQs"
        subtitle="Everything about our UX research process, design deliverables, tools, and how we measure design success."
      />
    </>
  );
}
