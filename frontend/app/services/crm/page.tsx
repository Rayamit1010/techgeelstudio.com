import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "CRM Development & Integration Services India | Custom CRM Solutions | TechGeekStudio",
  description: "Custom CRM development and CRM integration services. Salesforce, HubSpot, Zoho, or fully custom CRM systems to automate your sales pipeline and customer management.",
  keywords: ["CRM development India", "custom CRM solutions", "Salesforce integration", "HubSpot development", "CRM automation India"],
  openGraph: {
    title: "CRM Development & Integration Services India | Custom CRM Solutions | TechGeekStudio",
    description: "Custom CRM development and CRM integration services. Salesforce, HubSpot, Zoho, or fully custom CRM systems to automate your sales pipeline and customer management.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "CRM Development & Integration Services India | Custom CRM Solutions | TechGeekStudio" }],
  },
  alternates: { canonical: "https://techgeekstudio.com/services/crm/" },
};

const data = {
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
};

export default function CrmPage() {

  const serviceSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "name": "CRM Development & Integration",
      "description": "Custom CRM development, Salesforce, HubSpot and Zoho CRM customisation and automation.",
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
      "url": "https://techgeekstudio.com/services/crm/",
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
          "name": "CRM Development & Integration",
          "item": "https://techgeekstudio.com/services/crm/"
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
        pageSlug="services/crm"
        title="CRM Development FAQs"
        subtitle="Questions about our CRM development services, platforms, integrations, and timelines."
      />
    </>
  );
}
