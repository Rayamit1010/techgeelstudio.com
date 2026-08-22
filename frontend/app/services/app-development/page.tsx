import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Mobile App Development India | iOS & Android App Agency | TechGeekStudio",
  description: "Custom mobile app development for iOS and Android. React Native, Flutter, native apps — from concept to App Store. We build apps users love and businesses scale with.",
  keywords: ["mobile app development India", "iOS app development", "Android app development", "React Native agency India", "Flutter development"],
  openGraph: {
    title: "Mobile App Development India | iOS & Android App Agency | TechGeekStudio",
    description: "Custom mobile app development for iOS and Android. React Native, Flutter, native apps — from concept to App Store. We build apps users love and businesses scale with.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "Mobile App Development India | iOS & Android App Agency | TechGeekStudio" }],
  },
  alternates: { canonical: "https://techgeekstudio.com/services/app-development/" },
};

const data = {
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

  const serviceSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "name": "App Development",
      "description": "iOS, Android and cross-platform mobile app development from MVP to full-featured production apps.",
      "serviceType": "SoftwareApplication",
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
      "url": "https://techgeekstudio.com/services/app-development/",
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
          "name": "App Development",
          "item": "https://techgeekstudio.com/services/app-development/"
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
        pageSlug="services/app-development"
        title="App Development FAQs"
        subtitle="Common questions about our mobile app development process, timelines, technologies, and pricing."
      />
    </>
  );
}
