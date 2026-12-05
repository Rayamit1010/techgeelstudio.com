import USServiceLinks from "@/components/sections/USServiceLinks";
import ProjectEvidence from "@/components/solutions/ProjectEvidence";
import { studioWork } from "@/lib/solution-work";
import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import { serviceProofContent } from "@/lib/proof-data";

export const metadata: Metadata = {
  title: "Custom CRM Development & Integrations", // template adds brand
  description: "Custom CRM builds and integrations with HubSpot, Zoho, Salesforce & more. Automate your lead pipeline, track every touchpoint, and close faster.",
  keywords: ["CRM development India", "custom CRM solutions", "Salesforce integration", "HubSpot development", "CRM automation India"],
  alternates: { canonical: "https://techgeekstudio.com/services/crm" },
  openGraph: {
    title: "Custom CRM Development & Integrations | TechGeekStudio",
    description: "Custom CRM builds and integrations with HubSpot, Zoho, Salesforce & more. Automate your lead pipeline, track every touchpoint, close faster.",
    url: "https://techgeekstudio.com/services/crm",
    images: [{ url: "https://techgeekstudio.com/og/crm.png", width: 1200, height: 630, alt: "TechGeekStudio CRM Development" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Custom CRM Development & Integrations | TechGeekStudio",
    description: "Custom CRM builds and integrations with HubSpot, Zoho, Salesforce & more. Automate your lead pipeline.",
    images: ["https://techgeekstudio.com/og/crm.png"],
  },
};

const data = {
  hideSchemas: true,
  color: "#7C3AED",
  badge: "CRM Development",
  title: "CRM Systems That",
  titleHighlight: "Close More Deals.",
  subtitle:
    "Custom CRM development and integration that aligns with your unique sales process — not the other way around. Automate follow-ups, track every lead, and scale your revenue with precision.",
  heroStats: [
    { value: "Pipeline", label: "Stages You Define" },
    { value: "WhatsApp", label: "Email + Payments" },
    { value: "Reports", label: "Revenue by Source" },
  ],
  services: [
    {
      title: "Custom CRM Development",
      desc: "Fully custom CRM systems built for your specific sales workflow — lead stages, pipeline visualization, team permissions, and automation rules.",
    },
    {
      title: "CRM Integration & Migration",
      desc: "Seamless integration of your CRM with website, email platform, WhatsApp, ERP, and third-party tools. Migrate data from any existing CRM without data loss.",
    },
    {
      title: "Salesforce Development",
      desc: "Salesforce CRM customization, Lightning app development, workflow automation, and Apex/Flow development for enterprise sales teams.",
    },
    {
      title: "HubSpot CRM Setup & Automation",
      desc: "HubSpot CRM setup, pipeline configuration, marketing automation, sequence creation, and reporting dashboards for inbound sales teams.",
    },
    {
      title: "Zoho CRM Customization",
      desc: "Zoho CRM customization with custom modules, workflows, Deluge scripting, and integration with Zoho's full suite of business tools.",
    },
    {
      title: "Sales Pipeline Automation",
      desc: "Automated lead assignment, follow-up sequences, deal stage triggers, and task creation — so your sales team focuses on selling, not data entry.",
    },
    {
      title: "CRM Reporting & Dashboards",
      desc: "Real-time sales dashboards tracking pipeline value, conversion rates, team performance, and revenue forecasts with drill-down capability.",
    },
    {
      title: "Lead Scoring & Segmentation",
      desc: "AI-powered lead scoring models that prioritize your hottest leads, automatic segmentation, and behavior-based nurture sequences.",
    },
  ],
  process: [
    { step: "01", title: "Sales Process Audit", desc: "Map your current sales workflow, identify bottlenecks, and define requirements." },
    { step: "02", title: "CRM Architecture Design", desc: "Design the CRM structure — fields, pipelines, automations — before building." },
    { step: "03", title: "Development & Testing", desc: "Agile CRM development with weekly demos and user acceptance testing by your team." },
    { step: "04", title: "Training & Handover", desc: "Full team training, documentation, and ongoing support to ensure adoption." },
  ],
  faq: [],
  slug: "crm",
  longForm: [
    {
      heading: "A CRM Your Team Will Actually Use",
      body: [
        "A CRM is only valuable if your team uses it, and most do not — because they are bloated, generic, and built around the software vendor's idea of how you should work rather than how you actually do. The result is half-entered data, abandoned pipelines, and decisions made on gut feel instead of facts. We build CRMs around your real process, so using the system is the path of least resistance rather than an extra chore.",
        "When the CRM fits how your team sells and serves customers, adoption follows naturally — and a CRM that is actually used becomes the single source of truth that makes your whole revenue operation faster and smarter.",
      ],
    },
    {
      heading: "Why Off-the-Shelf CRMs Often Fall Short",
      body: [
        "Generic CRM platforms try to be everything to everyone, which means they are rarely a great fit for anyone. You pay for features you never touch, fight the software to model your own workflow, and still end up exporting to spreadsheets for the reports you really need. Per-user pricing also punishes you for growing your team.",
        "A custom CRM flips that equation: you get exactly the fields, pipelines, automations, and reports your business needs, nothing you do not, and full ownership without escalating per-seat costs. For many growing businesses, a tailored system pays for itself in adoption and efficiency alone.",
      ],
    },
    {
      heading: "Custom CRM Built Around Your Process",
      body: [
        "We start by mapping how your business actually works — how leads arrive, how they are qualified, what stages a deal moves through, who does what, and where things currently break down. Then we design a CRM that mirrors that process, with the right stages, fields, and permissions, so the system reinforces good habits instead of fighting them.",
        "Because it is built around your workflow rather than a template, the CRM removes friction at every step — capturing data automatically where possible, prompting the next action, and giving each role exactly the view they need to do their job well.",
      ],
    },
    {
      heading: "Pipeline, Lead Scoring, and Automation",
      body: [
        "At the heart of the CRM is a clear pipeline that shows exactly where every deal and lead stands. We add lead scoring so your team focuses on the prospects most likely to convert, and automation that handles the repetitive work — assigning leads, sending follow-ups, creating tasks, and updating records — so nothing slips through the cracks and your team spends time selling rather than doing admin.",
        "Automated, scored, and well-organized pipelines mean faster follow-up, fewer lost leads, and a sales process that runs consistently regardless of how busy your team gets.",
      ],
    },
    {
      heading: "Integrations That Connect Your Stack",
      body: [
        "A CRM that lives in isolation creates double entry and blind spots. We integrate yours with the tools you already use — your website and lead forms, email, calendar, accounting and invoicing, marketing platforms, and support systems — so data flows automatically and everyone works from the same up-to-date information.",
        "Where a standard connector does not exist, we build custom integrations through APIs. The goal is a connected operation where a lead captured on your site flows straight into the pipeline, triggers the right follow-up, and is visible to everyone who needs it.",
      ],
    },
    {
      heading: "WhatsApp, Email, and Multi-Channel Communication",
      body: [
        "In India especially, customers expect to be reached on WhatsApp, not just email. We build communication directly into the CRM — WhatsApp, email, and SMS — with templates, sequences, and automation so your team can engage prospects and customers on their preferred channel without leaving the system. Every conversation is logged against the contact, giving you a complete history at a glance.",
        "Multi-channel communication built into the CRM means faster responses, consistent messaging, and no more scattered conversations across personal phones and inboxes that disappear when someone leaves.",
      ],
    },
    {
      heading: "Dashboards and Reporting You Can Trust",
      body: [
        "A CRM should answer the questions leaders actually ask: where is revenue coming from, which channels and salespeople perform, where do deals stall, and what is the forecast. We build dashboards and reports tailored to your business so you can see performance in real time and make decisions based on facts rather than guesswork.",
        "Because the reporting is built on a CRM your team actually uses, the numbers are trustworthy — turning your CRM from a record-keeping tool into a genuine decision-making engine.",
      ],
    },
    {
      heading: "Data Security and Access Control",
      body: [
        "Your customer data is one of your most valuable assets, and we treat it that way. Custom CRMs are built with role-based access control so each team member sees only what they should, encryption to protect data at rest and in transit, audit trails, and secure hosting. You retain full ownership and control of your data rather than handing it to a third-party platform.",
        "For businesses handling sensitive information or operating under data-protection obligations, this control and security is often a decisive advantage over generic cloud CRMs.",
      ],
    },
    {
      heading: "Onboarding, Training, and Adoption",
      body: [
        "The best CRM fails if the team does not adopt it, so we treat onboarding as part of the build, not an afterthought. We migrate your existing data cleanly, train your team on the workflows that matter to them, provide documentation, and support you through the transition until the CRM is genuinely embedded in daily work.",
        "We also stay available after handover for changes and improvements, because a CRM should evolve with your business. The outcome is not just software delivered, but a system your team relies on to sell and serve better every day.",
      ],
    },
    {
      heading: "A CRM That Grows With Your Business",
      body: [
        "Your business will not look the same in two years, and your CRM should not hold you back when it changes. Because we build custom, your system can evolve with you — new pipelines for a new product line, additional automations as your team scales, fresh integrations as your tools change, and new reports as the questions leadership asks get sharper. You are never stuck waiting for a vendor to ship a feature or paying more per seat just to keep growing.",
        "This adaptability is the long-term payoff of a tailored CRM: it bends to fit your business instead of forcing your business to bend around it, protecting your investment and your team's productivity as you scale.",
      ],
    },
  ],
  ...serviceProofContent.crm,
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Custom CRM Development & Integrations",
  description: "Custom CRM development and CRM integration services. Salesforce, HubSpot, Zoho, or fully custom CRM systems to automate your sales pipeline and customer management.",
  url: "https://techgeekstudio.com/services/crm",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "CRM Development", item: "https://techgeekstudio.com/services/crm" },
  ],
};

export default function CrmPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate {...data} />
      <ProjectEvidence embedded work={[studioWork.crm]} subject="CRM" />
      <FAQSection
        pageSlug="services/crm"
        title="CRM Development FAQs"
        subtitle="Questions about our CRM development services, platforms, integrations, and timelines."
      />
      <USServiceLinks type="lead" />
    </>
  );
}
