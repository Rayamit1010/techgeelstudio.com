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
  color: "#4338CA",
  badge: "App Development",
  title: "Mobile Apps That",
  titleHighlight: "Users Actually Love.",
  subtitle:
    "From startup MVPs to enterprise apps — we design and build iOS and Android applications with exceptional UX, scalable architecture, and performance that impresses in every app store review.",
  heroStats: [
    { value: "iOS + Android", label: "Cross-Platform Builds" },
    { value: "MVP", label: "Scope First" },
    { value: "Launch", label: "Store Submission Support" },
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
  longForm: [
    {
      heading: "Apps That Earn Their Place on the Home Screen",
      body: [
        "Building an app is easy; building one people keep and use is hard. Most apps are deleted within days because they are slow, confusing, or solve a problem the user did not really have. We start every project with the user and the business goal, not the feature list, so the app we build is genuinely useful, fast, and worth a permanent spot on the home screen.",
        "Whether it is a customer-facing product, an internal tool, or a platform that powers your business, we engineer for adoption and retention — because an app that is not used, however well-built, delivers no return.",
      ],
    },
    {
      heading: "Native vs. Cross-Platform: Choosing Right",
      body: [
        "There is no single right answer to native versus cross-platform — only the right answer for your product. Cross-platform frameworks like React Native let us build for iOS and Android from one codebase, which is faster and more cost-effective for most apps. Fully native development is the better choice when an app demands maximum performance or deep platform-specific capabilities.",
        "We help you make that decision with a clear-eyed view of the trade-offs in cost, timeline, performance, and maintenance, rather than defaulting to whatever is easiest for us to build. The goal is the best long-term outcome for your product and budget.",
      ],
    },
    {
      heading: "UX and UI Design for Mobile",
      body: [
        "Mobile is an unforgiving environment — small screens, divided attention, and high expectations. We design app experiences around real user flows, making the core actions obvious and effortless and stripping away anything that adds friction. Every screen is prototyped and reviewed before development, so we validate the experience early rather than discovering problems after build.",
        "Great mobile UX is the difference between an app users tolerate and one they love. We sweat the details — navigation, feedback, loading states, and gestures — because those details determine whether people stick around.",
      ],
    },
    {
      heading: "Robust Backend and APIs",
      body: [
        "Behind every great app is a backend that keeps it fast and reliable as it grows. We build scalable backends and clean APIs — handling authentication, data, real-time features, payments, and integrations — engineered to perform under load and to evolve as your product does. A weak backend caps how far an app can grow, no matter how good the front-end looks.",
        "We design the data model and architecture deliberately for your use case, so your app stays responsive and dependable from your first hundred users to your hundred-thousandth.",
      ],
    },
    {
      heading: "Performance, Offline, and Reliability",
      body: [
        "Users judge an app in seconds, and a slow or crashy experience is fatal. We optimize for fast launch and response times, smooth scrolling and transitions, and sensible handling of poor connectivity — including offline support where it matters, so the app stays useful even on a patchy network. In India especially, building for variable connectivity is not optional.",
        "Reliability is engineered through testing, monitoring, and careful release management, so issues are caught before users feel them and your app earns a reputation for just working.",
      ],
    },
    {
      heading: "Security and Data Privacy",
      body: [
        "Apps handle sensitive data, and users and app stores both expect it to be protected. We build in secure authentication, encryption of data in transit and at rest, safe handling of credentials and tokens, and compliance with the privacy expectations of your market and platform. Security is designed in from the start, not bolted on before launch.",
        "Getting security and privacy right protects your users, your reputation, and your standing with the App Store and Play Store — all of which are far cheaper to safeguard than to repair after an incident.",
      ],
    },
    {
      heading: "App Store Optimization and Launch",
      body: [
        "A great app that no one can find fails quietly. We handle App Store and Play Store submission correctly the first time and optimize your store presence — keywords, screenshots, descriptions, and review strategy — so your app is discoverable and compelling to the people who land on its listing. App Store Optimization is the SEO of the app world, and it directly affects download volume.",
        "We manage the launch end to end, from store assets to release timing, so going live is smooth rather than a scramble of last-minute rejections and fixes.",
      ],
    },
    {
      heading: "Analytics and Continuous Iteration",
      body: [
        "An app should improve with every release, guided by data rather than guesswork. We build in analytics that show how people actually use the app — where they engage, where they drop off, and which features matter — so product decisions are grounded in evidence. The first version is a starting point, not the finish line.",
        "With that insight we iterate deliberately: refining flows, removing friction, and investing in the features that drive engagement and retention, so the app keeps getting more valuable to users and to your business.",
      ],
    },
    {
      heading: "Maintenance and Ongoing Support",
      body: [
        "An app is a living product, not a one-time deliverable. Operating systems update, devices change, and bugs surface in the real world. We offer ongoing maintenance and support — keeping the app compatible with new OS versions, fixing issues, monitoring performance, and shipping improvements — so your app stays healthy and current long after launch.",
        "This ongoing partnership protects your investment and means you always have a team that knows your codebase ready to evolve the product as your business grows.",
      ],
    },
    {
      heading: "Our App Development Process",
      body: [
        "We run app projects with an agile, transparent process. It begins with discovery and scoping to define users, core features, and requirements, followed by interactive design prototypes you approve before development starts. We then build in two-week sprints with regular demos, continuous testing, and clear progress tracking, so you see the product take shape and can steer it along the way.",
        "This rhythm of frequent demos and tight feedback loops prevents the costly surprises that derail so many app projects, and keeps the build aligned with your goals from start to finish.",
      ],
    },
    {
      heading: "Why Businesses Choose Us to Build Their App",
      body: [
        "We combine product thinking, strong design, and solid engineering, which means we help you build the right app well — not just take an order and write code. We are transparent about cost, scope, and timeline, communicate clearly throughout, and build for the long term so your app can scale and evolve rather than needing a rebuild in a year.",
        "Whether you are a startup launching your first product or an established business digitizing a core process, we bring the same care to making your app fast, reliable, and genuinely useful to the people who use it.",
      ],
    },
    {
      heading: "From MVP to Scale",
      body: [
        "Smart products start lean. For new ideas, we help you define and build a minimum viable product — the smallest version that delivers real value — so you can launch quickly, learn from real users, and avoid spending months building features nobody wants. Validated learning is far cheaper than guesswork, and an MVP is the fastest path to it.",
        "As the product proves itself, we scale it deliberately — hardening the architecture, adding the features users actually ask for, and strengthening the infrastructure to handle growth. Building this way means your investment is guided by evidence at every stage, and your app grows on a foundation that can support it.",
      ],
    },
  ],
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
