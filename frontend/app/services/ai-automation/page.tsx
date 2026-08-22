import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "AI Automation Services India | Workflow Automation | TechGeekStudio",
  openGraph: {
    title: "AI Automation Services India | Workflow Automation | TechGeekStudio",
    description: "Cut manual work by 80% with AI-powered business automation. Workflow automation, RPA, AI data processing, intelligent document handling â all tailored for your business.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "AI Automation Services India | Workflow Automation | TechGeekStudio" }],
  },
  alternates: { canonical: "https://techgeekstudio.com/services/ai-automation/" },
  description: "Cut manual work by 80% with AI-powered business automation. Workflow automation, RPA, AI data processing, intelligent document handling â all tailored for your business.",
};

const data = {
  color: "#0AFF9D",
  badge: "AI Automation",
  title: "Automate Everything.",
  titleHighlight: "Scale Without Limits.",
  subtitle: "Replace repetitive manual work with intelligent AI workflows. From lead nurturing to invoice processing â we automate the tasks that drain your team so you can focus on growth.",
  heroStats: [
    { value: "80%", label: "Manual Work Eliminated" },
    { value: "10Ã", label: "Process Speed Increase" },
    { value: "40hrs", label: "Avg. Weekly Hours Saved" },
  ],
  services: [
    { title: "Workflow Automation", desc: "Design and deploy end-to-end automated workflows across your CRM, email, spreadsheets, and custom tools using AI decision logic." },
    { title: "Robotic Process Automation (RPA)", desc: "Software bots that mimic human actions across web apps, desktop software, and databases â working 24/7 without errors." },
    { title: "AI Data Processing & ETL", desc: "Automated data extraction, transformation, and loading pipelines that move information between systems in real-time." },
    { title: "Intelligent Document Processing", desc: "AI reads, understands, and processes invoices, contracts, forms, and PDFs â extracting structured data automatically." },
    { title: "Email & Lead Automation", desc: "Smart email sequences, lead scoring, CRM updates, and follow-up triggers that respond to user behavior in real time." },
    { title: "API Integration Automation", desc: "Connect any two systems via custom API bridges, webhooks, and middleware â no more manual data entry between platforms." },
    { title: "Reporting & Alert Automation", desc: "Automated dashboards, KPI reports, and anomaly alerts sent to your team â zero manual compilation needed." },
    { title: "AI-Powered Decision Engines", desc: "Business rules + ML models that automatically approve, reject, route, or escalate tasks based on context and historical data." },
  ],
  process: [
    { step: "01", title: "Process Audit", desc: "Map all manual workflows, identify automation ROI, and prioritize by time savings and impact." },
    { step: "02", title: "Architecture Design", desc: "Design the automation architecture â tools, triggers, data flow, and AI decision logic." },
    { step: "03", title: "Build & Test", desc: "Develop automation workflows in a sandbox environment with extensive testing and edge-case handling." },
    { step: "04", title: "Deploy & Monitor", desc: "Go live with monitoring dashboards, error alerts, and human-in-the-loop escalation for exceptions." },
    { step: "05", title: "Optimize & Expand", desc: "Continuous improvement based on performance data, plus expansion to additional business processes." },
  ],
  faq: [],
};

export default function AiAutomationPage() {

  const serviceSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "name": "AI Automation Services",
      "description": "End-to-end workflow automation using AI to eliminate manual tasks and scale operations without headcount.",
      "serviceType": "ArtificialIntelligence",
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
      "url": "https://techgeekstudio.com/services/ai-automation/",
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
          "name": "AI Automation Services",
          "item": "https://techgeekstudio.com/services/ai-automation/"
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
      <FAQSection pageSlug="services/ai-automation" title="AI Automation FAQs" subtitle="Common questions about AI workflow automation, implementation timelines, and ROI." />
    </>
  );
}
