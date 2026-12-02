import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import { serviceProofContent } from "@/lib/proof-data";

export const metadata: Metadata = {
  title: "AI Automation Services India | Workflow & Process Automation", // template adds brand
  description: "End-to-end workflow automation, RPA, AI data processing, document extraction & intelligent decision engines, starting with the repetitive work that costs your team the most time.",
  alternates: { canonical: "https://techgeekstudio.com/services/ai-automation" },
  openGraph: {
    title: "AI Automation Services India | Workflow & Process Automation | TechGeekStudio",
    description: "End-to-end workflow automation, RPA, AI data processing, document extraction & intelligent decision engines, starting with the repetitive work that costs your team the most time.",
    url: "https://techgeekstudio.com/services/ai-automation",
    images: [{ url: "https://techgeekstudio.com/og/ai-automation.png", width: 1200, height: 630, alt: "TechGeekStudio AI Automation" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Automation Services India | Workflow & Process Automation | TechGeekStudio",
    description: "Workflow automation, RPA, AI data processing & intelligent decision engines for Indian businesses.",
    images: ["https://techgeekstudio.com/og/ai-automation.png"],
  },
};

const data = {
  hideSchemas: true,
  color: "#2563EB",
  badge: "AI Automation",
  title: "Automate Everything.",
  titleHighlight: "Scale Without Limits.",
  subtitle: "Replace repetitive manual work with intelligent AI workflows. From lead nurturing to invoice processing — we automate the tasks that drain your team so you can focus on growth.",
  heroStats: [
    { value: "Map", label: "Workflow Discovery" },
    { value: "Build", label: "Automations + Agents" },
    { value: "Track", label: "Hours Saved Reports" },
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
  longForm: [
    {"heading": "n8n workflow automation services", "body": ["Connect approved lead forms, CRM, email and reporting tools through a documented n8n workflow. Agree where it runs, who owns the credentials and what happens when an upstream provider fails before implementation.", "A working demonstration should include a successful run, a repeat event, a provider error and recovery. Scope retries, idempotency, monitoring, human approval and running costs separately from the initial build. Do not send live customer data through a demo without an agreed data-handling plan."]},
    {
      heading: "Automation That Pays for Itself",
      body: [
        "Every business runs on repetitive work — data entry, follow-ups, routing, reporting, reconciliations — that quietly consumes hours and invites errors. Business automation uses software and AI to handle that work for you, reliably and around the clock. Done well, it does not just save time; it removes the mistakes, delays, and bottlenecks that slow your whole operation down.",
        "We approach automation as an investment with a clear return. By targeting your highest-volume, most error-prone processes first, the early automations free up real time and pay for themselves quickly — and that momentum funds expanding automation across the rest of your business.",
      ],
    },
    {
      heading: "Where Automation Delivers the Most",
      body: [
        "The best automation opportunities share a pattern: they are repetitive, rules-based or judgement-light, high-volume, and currently done by hand. Lead capture and routing, follow-up sequences, data syncing between systems, invoicing and billing, inventory and order updates, and routine reporting are classic examples where automation removes hours of manual effort.",
        "We start by mapping how work actually flows through your business to find these opportunities, then prioritize by impact — so we automate the processes that will free the most time and remove the most friction first, rather than whatever is simplest to build.",
      ],
    },
    {
      heading: "AI Automation vs. Rule-Based Automation",
      body: [
        "Traditional automation follows fixed rules and works well until it meets something unexpected, at which point it breaks or needs a human. AI automation adds reasoning and language understanding, so it can handle messy, unstructured inputs — classifying an email, summarising a document, extracting data from a form, or deciding how to route an ambiguous request.",
        "This means AI automation can take on work that rigid, rule-based tools never could. We combine both approaches — dependable rules where the process is clear, and AI where judgement or unstructured data is involved — to automate far more of your operation than either could alone.",
      ],
    },
    {
      heading: "Connecting Your Entire Stack",
      body: [
        "Most businesses run on a dozen or more disconnected tools that do not talk to each other, forcing staff to copy data between them. We connect your stack — CRM, ERP, e-commerce, WhatsApp and email, Slack, payment gateways, analytics, HR, inventory, and cloud storage — so information flows automatically and your systems work as one.",
        "Where a standard integration exists we use it; where one does not, we build a custom connection through APIs. The result is an operation where a lead captured on your site flows straight into the right systems and triggers the right actions, with no manual hand-offs.",
      ],
    },
    {
      heading: "End-to-End Process Automation",
      body: [
        "The biggest gains come from automating whole processes, not just single steps. We build workflows that run end to end — for example, capturing a lead, qualifying it, creating a CRM record, assigning it to the right person, and starting a follow-up sequence, all automatically. Each step that used to require manual effort and could be forgotten now happens reliably every time.",
        "Automating complete processes removes the gaps where work falls through the cracks, speeds up everything from sales follow-up to fulfilment, and gives you a consistent, dependable operation that does not depend on someone remembering to do the next step.",
      ],
    },
    {
      heading: "Communication and Revenue Automation",
      body: [
        "Two areas where automation pays off fast are communication and revenue. We automate multi-channel outreach — triggered emails, WhatsApp messages, and sequences that respond to customer behaviour — so the right message reaches the right person at the right time without manual effort. On the revenue side, we automate billing, renewals, payment reminders, and upsell triggers.",
        "These automations directly protect and grow revenue: faster, more consistent follow-up converts more leads, and automated billing and renewals reduce the leakage that comes from missed invoices and forgotten follow-ups.",
      ],
    },
    {
      heading: "Reliability and Human-in-the-Loop",
      body: [
        "Automation has to be trustworthy, so we build it to be reliable and observable. Workflows run in monitored environments with error handling, alerts, and clear logs, and for sensitive or ambiguous steps we add human-in-the-loop checkpoints so a person reviews before anything critical happens. Automation should reduce risk, not introduce it.",
        "This means you get the efficiency of automation with confidence that exceptions are caught and handled properly, rather than silently failing — which is exactly what makes automation safe to rely on for important processes.",
      ],
    },
    {
      heading: "Security and Control",
      body: [
        "Automation touches your data and systems, so security is built in. We use secure authentication and permissions, protect credentials and data, and give each automation only the access it genuinely needs. You retain full visibility and control over what is automated and how it behaves.",
        "This careful, least-privilege approach keeps your data and systems safe while automation does its work, meeting the security expectations that come with connecting and acting across your core business tools.",
      ],
    },
    {
      heading: "How We Approach an Automation Project",
      body: [
        "We begin by understanding and mapping your current processes to identify the highest-impact automation opportunities. We then design the architecture, build the workflows in a safe sandbox with thorough testing and edge-case handling, and deploy with monitoring and escalation in place. After launch, we keep optimizing based on real performance and expand to new processes.",
        "Starting with a clear, valuable use case proves the approach and builds trust before we scale automation across your operation — so you see results early and grow automation deliberately rather than all at once.",
      ],
    },
    {
      heading: "Augmenting Your Team, Not Replacing It",
      body: [
        "Automation is most powerful when it is aimed at the tedious, repetitive work that frustrates your team and holds them back — not at replacing people. By handing that work to automation, you free your team to focus on the judgement, creativity, and relationship-building that machines cannot do, which usually improves both results and morale.",
        "The outcome is a business that runs more smoothly and scales more easily, with a team doing more of their best work and less of the busywork — a combination that compounds into a real competitive advantage over time.",
      ],
    },
    {
      heading: "Real Examples of What We Automate",
      body: [
        "It helps to make automation concrete. We have automated lead journeys where a website enquiry is instantly captured, qualified, added to the CRM, assigned to the right salesperson, and entered into a personalized follow-up sequence — all without anyone lifting a finger. We have automated operations like inventory updates, order processing, and fulfilment notifications, and back-office work like invoice generation, payment reminders, and recurring reports.",
        "On the communication side, we automate multi-channel outreach across email and WhatsApp triggered by customer behaviour, and on the analytics side, we automate the gathering and formatting of data into the reports leaders actually read. The common thread is removing manual, repetitive steps so processes run reliably and instantly.",
      ],
    },
    {
      heading: "Automation and Your Existing Software",
      body: [
        "You do not need to rip out and replace your current tools to automate. In most cases we automate around and between the software you already use, connecting systems and adding intelligence on top rather than forcing a disruptive migration. Your team keeps working in familiar tools while the tedious connecting work happens automatically in the background.",
        "Where a tool is genuinely holding you back, we will say so and recommend a better option — but our default is to make your existing stack work better together, which is faster, cheaper, and far less disruptive than replacing everything.",
      ],
    },
    {
      heading: "Why Now Is the Time to Automate",
      body: [
        "Automation used to be expensive and brittle, reserved for large enterprises with big budgets. AI has changed that — it is now practical and affordable for businesses of all sizes to automate work that previously required custom development or large teams. The barrier to entry has fallen dramatically, and the businesses moving now are building an efficiency advantage their slower competitors will struggle to match.",
        "Every month of manual work is a month of unnecessary cost, errors, and missed opportunities. Starting with even one or two high-impact automations begins compounding those savings immediately, and creates the foundation to automate more as you see the returns.",
      ],
    },
  ],
  ...serviceProofContent["ai-automation"],
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "AI Automation Services India",
  description: "Reduce repetitive manual work with AI-powered business automation. Workflow automation, RPA, AI data processing, intelligent document handling — all tailored for your business.",
  url: "https://techgeekstudio.com/services/ai-automation",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "AI Automation", item: "https://techgeekstudio.com/services/ai-automation" },
  ],
};

export default function AiAutomationPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate {...data} />
      <FAQSection pageSlug="services/ai-automation" title="AI Automation FAQs" subtitle="Common questions about AI workflow automation, implementation timelines, and ROI." />
    </>
  );
}
