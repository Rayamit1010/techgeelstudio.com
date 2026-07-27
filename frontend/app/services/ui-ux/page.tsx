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
  color: "#4338CA",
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
  longForm: [
    {
      heading: "Why UX Is the Difference Between Software People Love and Abandon",
      body: [
        "Two products can offer the same features and have wildly different outcomes, and the difference is almost always user experience. Good UX makes a product feel effortless — people accomplish what they came to do without friction or confusion — while poor UX drives them away no matter how powerful the underlying technology. We design experiences that people actually want to use, because that is what determines whether a product succeeds.",
        "UX is not about making things pretty; it is about making them work for real human beings. Every screen, flow, and interaction is shaped around how people think and behave, so your product reduces effort instead of adding to it.",
      ],
    },
    {
      heading: "It Starts With Research, Not Pixels",
      body: [
        "Great design begins with understanding, not assumptions. We start with research — user interviews, stakeholder conversations, and competitive analysis — to learn who your users are, what they are trying to achieve, and where they currently struggle. This empathy is the foundation that keeps design grounded in real needs rather than internal opinions or guesswork.",
        "Skipping research is how teams build beautiful products that nobody uses. By investing upfront in understanding the problem, we make sure the solution we design is the right one before a single screen is built.",
      ],
    },
    {
      heading: "Information Architecture and User Flows",
      body: [
        "Before any visuals, we map how the product is structured and how people move through it. Information architecture organizes content and features so users can find what they need intuitively, and user flows chart the steps to complete key tasks. Getting this skeleton right is what makes a product feel logical and easy rather than cluttered and confusing.",
        "A clear structure also pays off in development and growth: it is far cheaper to fix a flawed flow in a flowchart than after it has been designed, built, and shipped to users.",
      ],
    },
    {
      heading: "Wireframing and Rapid Prototyping",
      body: [
        "We design in increasing fidelity — from low-fidelity wireframes that focus on structure and content, to interactive prototypes that feel like the real thing. Prototypes let us test ideas and validate decisions early, with real feedback, before committing to expensive development. You can click through your product and experience it long before it is built.",
        "This iterative approach surfaces problems when they are cheap to fix and gives everyone — you, your team, and your developers — a shared, concrete understanding of what is being built.",
      ],
    },
    {
      heading: "Visual Design That Serves Usability",
      body: [
        "Once the structure and flows are right, we layer on visual design that is both attractive and functional. Colour, typography, spacing, and imagery are used deliberately to create hierarchy, guide attention, and reinforce your brand — never decoration for its own sake. Beautiful design that hurts usability is a failure; we make the two work together.",
        "The result is an interface that looks polished and professional while remaining effortless to use, because every visual decision is made in service of the user's goals.",
      ],
    },
    {
      heading: "Design Systems for Consistency and Scale",
      body: [
        "For any product that will grow, we build a design system — a library of reusable components, patterns, and guidelines. This ensures consistency across every screen, speeds up both design and development, and makes the product far easier to maintain and extend over time. New features look and behave like they belong, because they are built from the same tested building blocks.",
        "A design system is an investment that compounds: it pays for itself many times over as your product and team grow, preventing the visual and behavioural drift that makes ageing software feel disjointed.",
      ],
    },
    {
      heading: "Usability Testing and Iteration",
      body: [
        "We do not assume our designs are right — we test them. Usability testing with real users reveals where people hesitate, get confused, or fail to complete tasks, giving us concrete evidence to improve the design rather than relying on opinion. Watching real people use a product is humbling and invaluable, and it consistently surfaces issues no internal review would catch.",
        "Design is iterative by nature, and this test-and-refine loop is how we move a product from good to genuinely excellent before it reaches a wide audience.",
      ],
    },
    {
      heading: "Designing for Conversion",
      body: [
        "For commercial products, a beautiful experience that does not convert is incomplete. We design with business goals in mind — reducing friction in sign-up and checkout flows, clarifying calls to action, and removing the obstacles that cause people to abandon. Small UX improvements at key moments often produce outsized gains in conversion and revenue.",
        "We balance user delight with commercial results, because the best experiences serve both: when a product is easy and trustworthy to use, people are far more likely to complete the actions that matter to your business.",
      ],
    },
    {
      heading: "Accessibility and Inclusive Design",
      body: [
        "Good design works for everyone, including people with disabilities and those using assistive technology. We design with accessibility in mind — sufficient colour contrast, clear focus states, keyboard navigation, and semantic structure — so your product is usable by the widest possible audience. Accessibility is both the right thing to do and increasingly a legal and commercial expectation.",
        "Inclusive design also tends to be better design for everyone: the clarity and structure that help users with disabilities make products easier for all users to navigate.",
      ],
    },
    {
      heading: "Mobile and Responsive Design",
      body: [
        "With so much usage on mobile, we design for smaller screens and touch interaction as a first-class concern, not an afterthought. Responsive design ensures your product adapts gracefully across phones, tablets, and desktops, with layouts and interactions tuned for each context rather than awkwardly squeezed down from a desktop design.",
        "Designing mobile-first forces clarity and prioritization — focusing on what truly matters — which improves the experience on every device, not just the small ones.",
      ],
    },
    {
      heading: "Developer-Ready Handoff",
      body: [
        "Design only delivers value when it is built faithfully, so we hand off in a way developers love. That means organized files, clear specifications, documented components, and the assets and tokens engineers need to implement the design accurately and efficiently. A clean handoff prevents the gap between design and reality that so often degrades the final product.",
        "Because we understand development as well as design, our handoffs are practical and complete, reducing back-and-forth and making sure what ships matches what was designed.",
      ],
    },
    {
      heading: "Why Teams Choose Us for UI/UX",
      body: [
        "We combine genuine user empathy, strong visual craft, and an understanding of business goals and technical reality. That means our design is researched, tested, and buildable — not just attractive mockups that look good in a portfolio but fall apart in practice. We collaborate closely, communicate clearly, and treat your product's success as the measure of our work.",
        "Whether you are designing a new product from scratch or fixing a struggling existing one, we bring a rigorous, user-centred process that turns interfaces into experiences people genuinely enjoy using.",
      ],
    },
  ],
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
