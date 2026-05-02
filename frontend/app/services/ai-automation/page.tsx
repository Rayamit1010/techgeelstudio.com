import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import { serviceProofContent } from "@/lib/proof-data";

export const metadata: Metadata = {
  title: "AI Automation Services India | Workflow Automation", // template adds brand
  description: "Cut manual work by 80% with AI-powered business automation. Workflow automation, RPA, AI data processing, intelligent document handling — all tailored for your business.",
  alternates: { canonical: "https://techgeekstudio.com/services/ai-automation" },
};

const data = {
  color: "#0AFF9D",
  badge: "AI Automation",
  title: "Automate Everything.",
  titleHighlight: "Scale Without Limits.",
  subtitle: "Replace repetitive manual work with intelligent AI workflows. From lead nurturing to invoice processing — we automate the tasks that drain your team so you can focus on growth.",
  heroStats: [
    { value: "80%", label: "Manual Work Eliminated" },
    { value: "10×", label: "Process Speed Increase" },
    { value: "40hrs", label: "Avg. Weekly Hours Saved" },
  ],
  services: [
    { title: "Workflow Automation", desc: "Design and deploy end-to-end automated workflows across your CRM, email, spreadsheets, and custom tools using AI decision logic." },
    { title: "Robotic Process Automation (RPA)", desc: "Software bots that mimic human actions across web apps, desktop software, and databases — working 24/7 without errors." },
    { title: "AI Data Processing & ETL", desc: "Automated data extraction, transformation, and loading pipelines that move information between systems in real-time." },
    { title: "Intelligent Document Processing", desc: "AI reads, understands, and processes invoices, contracts, forms, and PDFs — extracting structured data automatically." },
    { title: "Email & Lead Automation", desc: "Smart email sequences, lead scoring, CRM updates, and follow-up triggers that respond to user behavior in real time." },
    { title: "API Integration Automation", desc: "Connect any two systems via custom API bridges, webhooks, and middleware — no more manual data entry between platforms." },
    { title: "Reporting & Alert Automation", desc: "Automated dashboards, KPI reports, and anomaly alerts sent to your team — zero manual compilation needed." },
    { title: "AI-Powered Decision Engines", desc: "Business rules + ML models that automatically approve, reject, route, or escalate tasks based on context and historical data." },
  ],
  process: [
    { step: "01", title: "Process Audit", desc: "Map all manual workflows, identify automation ROI, and prioritize by time savings and impact." },
    { step: "02", title: "Architecture Design", desc: "Design the automation architecture — tools, triggers, data flow, and AI decision logic." },
    { step: "03", title: "Build & Test", desc: "Develop automation workflows in a sandbox environment with extensive testing and edge-case handling." },
    { step: "04", title: "Deploy & Monitor", desc: "Go live with monitoring dashboards, error alerts, and human-in-the-loop escalation for exceptions." },
    { step: "05", title: "Optimize & Expand", desc: "Continuous improvement based on performance data, plus expansion to additional business processes." },
  ],
  faq: [],
  slug: "ai-automation",
  ...serviceProofContent["ai-automation"],
};

export default function AiAutomationPage() {
  return (
    <>
      <ServiceDetailTemplate {...data} />
      <FAQSection pageSlug="services/ai-automation" title="AI Automation FAQs" subtitle="Common questions about AI workflow automation, implementation timelines, and ROI." />
    </>
  );
}
