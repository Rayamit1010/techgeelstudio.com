import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Mobile App Development India | iOS & Android", // template adds brand
  description: "Custom iOS and Android app development with clean UX, API integration, and scalable architecture. From MVP to production — built on time and on spec.",
  keywords: ["mobile app development India", "iOS app development", "Android app development", "React Native agency India", "Flutter development"],
  alternates: { canonical: "https://techgeekstudio.com/services/app-development" },
  openGraph: {
    title: "Mobile App Development India | iOS & Android | TechGeekStudio",
    description: "Custom iOS and Android app development with clean UX, API integration, and scalable architecture. From MVP to production.",
    url: "https://techgeekstudio.com/services/app-development",
    images: [{ url: "https://techgeekstudio.com/og/app-development.png", width: 1200, height: 630, alt: "TechGeekStudio App Development" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mobile App Development India | iOS & Android | TechGeekStudio",
    description: "Custom iOS and Android app development with clean UX, API integration, and scalable architecture.",
    images: ["https://techgeekstudio.com/og/app-development.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Mobile App Development Services",
  description: "Custom iOS and Android app development using React Native and Flutter. From concept to App Store in 60 days for startups and enterprises.",
  url: "https://techgeekstudio.com/services/app-development",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: "150000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "App Development", item: "https://techgeekstudio.com/services/app-development" },
  ],
};

const data = {
  hideSchemas: true,
  color: "#7B2FFF",
  badge: "App Development",
  title: "Mobile Apps That",
  titleHighlight: "Users Actually Love.",
  subtitle:
    "From startup MVPs to enterprise apps — we design and build iOS and Android applications with exceptional UX, scalable architecture, and performance that impresses in every app store review.",
  heroStats: [
    { value: "40+", label: "Apps Launched" },
    { value: "4.8★", label: "Avg. App Store Rating" },
    { value: "60 Days", label: "MVP Delivery Timeline" },
  ],
  services: [
    {
      title: "iOS App Development",
      desc: "Native Swift/SwiftUI iOS apps with Apple Human Interface Guidelines compliance, App Store submission, and push notification setup.",
    },
    {
      title: "Android App Development",
      desc: "Native Kotlin/Java Android apps optimized for Google Play, various screen sizes, and Android's fragmented device ecosystem.",
    },
    {
      title: "React Native Development",
      desc: "Cross-platform apps for iOS and Android from a single codebase — 70% code reuse, 40% faster development, same native performance feel.",
    },
    {
      title: "Flutter Development",
      desc: "Google's Flutter framework for beautiful, natively compiled apps with consistent UI across iOS, Android, and web from one codebase.",
    },
    {
      title: "MVP & Prototype Development",
      desc: "Validate your app idea fast with a focused MVP — core features, clean UX, and real user testing in 4–8 weeks.",
    },
    {
      title: "App UI/UX Design",
      desc: "User research-driven app design with wireframes, interactive prototypes, and pixel-perfect mockups before development begins.",
    },
    {
      title: "Backend & API Development",
      desc: "Robust backend infrastructure — REST APIs, GraphQL, Node.js, Django, or Laravel — that scales as your user base grows.",
    },
    {
      title: "App Store Optimization (ASO)",
      desc: "Keyword optimization, A/B testing of screenshots, compelling descriptions, and review management to maximize app downloads.",
    },
  ],
  process: [
    { step: "01", title: "Discovery & Scoping", desc: "Define user personas, core features, technical requirements, and a detailed project scope." },
    { step: "02", title: "UI/UX Design", desc: "Interactive Figma prototypes reviewed and approved before a single line of code is committed." },
    { step: "03", title: "Agile Development", desc: "2-week sprints with regular demo calls, continuous testing, and transparent progress tracking." },
    { step: "04", title: "QA & Launch", desc: "Comprehensive QA testing across devices, App Store/Play Store submission, and post-launch support." },
  ],
  faq: [],
};

export default function AppDevelopmentPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate {...data} />
      <FAQSection
        pageSlug="services/app-development"
        title="App Development FAQs"
        subtitle="Common questions about our mobile app development process, timelines, technologies, and pricing."
      />
    </>
  );
}
