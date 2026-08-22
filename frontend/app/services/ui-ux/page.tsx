import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "UI/UX Design Services India | User Experience Design Agency | TechGeekStudio",
  description: "Professional UI/UX design services — user research, wireframing, prototyping, usability testing & high-fidelity design. Build products people love to use.",
  keywords: ["UI UX design India", "user experience design agency", "UX design services", "UI design company India", "product design agency"],
  openGraph: {
    title: "UI/UX Design Services India | User Experience Design Agency | TechGeekStudio",
    description: "Professional UI/UX design services — user research, wireframing, prototyping, usability testing & high-fidelity design. Build products people love to use.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "UI/UX Design Services India | User Experience Design Agency | TechGeekStudio" }],
  },
  alternates: { canonical: "https://techgeekstudio.com/services/ui-ux/" },
};

const data = {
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

  const serviceSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "name": "UI/UX Design",
      "description": "User experience research, wireframing, prototyping and visual UI design for web and mobile products.",
      "serviceType": "GraphicDesign",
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
      "url": "https://techgeekstudio.com/services/ui-ux/",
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
          "name": "UI/UX Design",
          "item": "https://techgeekstudio.com/services/ui-ux/"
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
        pageSlug="services/ui-ux"
        title="UI/UX Design FAQs"
        subtitle="Everything about our UX research process, design deliverables, tools, and how we measure design success."
      />
    </>
  );
}
