import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "AI Agent Development India | Custom LLM Assistants", // template adds brand
  description: "Build custom AI agents for support, sales, research, and operations. LLM-powered, 24/7, handling 95% of queries without human intervention. India's AI experts.",
  alternates: { canonical: "https://techgeekstudio.com/services/ai-agents" },
  openGraph: {
    title: "AI Agent Development India | Custom LLM Assistants | TechGeekStudio",
    description: "Build custom AI agents for support, sales, research, and operations. LLM-powered, 24/7, handling 95% of queries without human intervention.",
    url: "https://techgeekstudio.com/services/ai-agents",
    images: [{ url: "https://techgeekstudio.com/og/ai-agents.png", width: 1200, height: 630, alt: "TechGeekStudio AI Agents" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Agent Development India | Custom LLM Assistants | TechGeekStudio",
    description: "Build custom AI agents for support, sales, research, and operations. LLM-powered, 24/7 autonomous.",
    images: ["https://techgeekstudio.com/og/ai-agents.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "AI Agent Development Services",
  description: "Custom LLM-powered AI agents for customer support, sales outreach, research, and complex multi-step business workflows. Built on Claude, GPT-4o, and Gemini.",
  url: "https://techgeekstudio.com/services/ai-agents",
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
    { "@type": "ListItem", position: 3, name: "AI Agents", item: "https://techgeekstudio.com/services/ai-agents" },
  ],
};

const data = {
  hideSchemas: true,
  color: "#7B2FFF",
  badge: "AI Agents",
  title: "Build AI That",
  titleHighlight: "Works For You 24/7.",
  subtitle: "Custom AI agents that think, decide, and act autonomously. From customer support bots to sales outreach agents — we build AI that handles complex tasks end-to-end without human intervention.",
  heroStats: [
    { value: "24/7", label: "Always-On Operation" },
    { value: "95%", label: "Query Resolution Rate" },
    { value: "3×", label: "Agent ROI vs Human" },
  ],
  services: [
    { title: "Customer Support AI Agents", desc: "LLM-powered agents that understand natural language, access your knowledge base, resolve tickets, and escalate only when needed." },
    { title: "Sales Outreach Agents", desc: "AI agents that research prospects, personalize outreach, handle follow-ups, qualify leads, and book meetings automatically." },
    { title: "Research & Analysis Agents", desc: "Agents that browse the web, read documents, synthesize information, and deliver structured research reports on demand." },
    { title: "Internal Knowledge Agents", desc: "Trained on your docs, SOPs, and data — answers employee questions instantly without waiting for human SMEs." },
    { title: "Multi-Agent Orchestration", desc: "Complex workflows with specialized sub-agents working in parallel — planner agents, executor agents, and critic agents in sync." },
    { title: "Voice AI Agents", desc: "Phone and voice-based AI agents for customer service, appointment scheduling, and information queries." },
    { title: "E-commerce AI Agents", desc: "Agents that handle product recommendations, order tracking, returns, and customer queries across your store." },
    { title: "Custom LLM Fine-Tuning", desc: "Fine-tune foundation models on your proprietary data for domain-specific accuracy that generic AI can't match." },
  ],
  process: [
    { step: "01", title: "Use Case Discovery", desc: "Identify the highest-value agent use cases, define success metrics, and map the agent's decision boundaries." },
    { step: "02", title: "Knowledge Engineering", desc: "Build the knowledge base, tool integrations, and data pipelines the agent needs to operate intelligently." },
    { step: "03", title: "Agent Architecture", desc: "Design the agent loop: perception, reasoning, planning, tool use, and memory — using the right LLM for the task." },
    { step: "04", title: "Train & Evaluate", desc: "Extensive evaluation against real-world scenarios, edge cases, and adversarial inputs before deployment." },
    { step: "05", title: "Deploy & Improve", desc: "Production deployment with monitoring, human-in-the-loop escalation, and continuous improvement from real interactions." },
  ],
  faq: [],
};

export default function AiAgentsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate {...data} />
      <FAQSection pageSlug="services/ai-agents" title="AI Agents FAQs" subtitle="Common questions about building custom AI agents, LLMs, and intelligent automation." />
    </>
  );
}
