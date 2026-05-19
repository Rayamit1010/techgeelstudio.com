import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import { serviceProofContent } from "@/lib/proof-data";

export const metadata: Metadata = {
  title: "CRM Development & Integration Services India", // template adds brand
  description: "Custom CRM builds and integrations with HubSpot, Zoho, Salesforce & more. Automate your lead pipeline, track every touchpoint, and close faster.",
  keywords: ["CRM development India", "custom CRM solutions", "Salesforce integration", "HubSpot development", "CRM automation India"],
  alternates: { canonical: "https://techgeekstudio.com/services/crm" },
  openGraph: {
    title: "CRM Development & Integration Services India | TechGeekStudio",
    description: "Custom CRM builds and integrations with HubSpot, Zoho, Salesforce & more. Automate your lead pipeline, track every touchpoint, close faster.",
    url: "https://techgeekstudio.com/services/crm",
    images: [{ url: "https://techgeekstudio.com/og/crm.png", width: 1200, height: 630, alt: "TechGeekStudio CRM Development" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CRM Development & Integration Services India | TechGeekStudio",
    description: "Custom CRM builds and integrations with HubSpot, Zoho, Salesforce & more. Automate your lead pipeline.",
    images: ["https://techgeekstudio.com/og/crm.png"],
  },
};

const data = {
  hideSchemas: true,
  color: "#FF3CAC",
  badge: "CRM Development",
  title: "CRM Systems That",
  titleHighlight: "Close More Deals.",
  subtitle:
    "Custom CRM development and integration that aligns with your unique sales process — not the other way around. Automate follow-ups, track every lead, and scale your revenue with precision.",
  heroStats: [
    { value: "35+", label: "CRM Systems Built" },
    { value: "3.8x", label: "Sales Team Efficiency Gain" },
    { value: "90 Days", label: "Full CRM Delivery" },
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
  ...serviceProofContent.crm,
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "CRM Development & Integration Services India",
  description: "Custom CRM development and CRM integration services. Salesforce, HubSpot, Zoho, or fully custom CRM systems to automate your sales pipeline and customer management.",
  url: "https://techgeekstudio.com/services/crm",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: "40000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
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
      <FAQSection
        pageSlug="services/crm"
        title="CRM Development FAQs"
        subtitle="Questions about our CRM development services, platforms, integrations, and timelines."
      />
    </>
  );
}
