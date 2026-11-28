import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Marketing Automation Services India | Lead Nurture, CRM & WhatsApp", // template adds brand
  description:
    "Marketing automation services: leads routed into your CRM, scored and followed up automatically by email and WhatsApp, with sales alerts, nurture sequences and reporting from first touch to sale.",
  alternates: { canonical: "https://techgeekstudio.com/services/marketing-automation" },
  keywords:
    "marketing automation services india, marketing automation agency india, lead nurturing automation, crm automation, whatsapp automation, email automation",
  openGraph: {
    title: "Marketing Automation Services India | TechGeekStudio",
    description: "Leads routed into your CRM, scored and followed up automatically by email and WhatsApp.",
    url: "https://techgeekstudio.com/services/marketing-automation",
    images: [{ url: "https://techgeekstudio.com/og/marketing-automation.png", width: 1200, height: 630, alt: "TechGeekStudio Marketing Automation" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Marketing Automation Services India | TechGeekStudio",
    description: "Fast, consistent lead follow-up by email and WhatsApp, connected to your CRM.",
    images: ["https://techgeekstudio.com/og/marketing-automation.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Marketing Automation Services",
  serviceType: "Marketing automation",
  description:
    "Lead capture routed into a CRM, lead scoring, automated email and WhatsApp follow-up and nurture sequences, sales alerts and funnel reporting.",
  url: "https://techgeekstudio.com/services/marketing-automation",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: [
    { "@type": "Country", name: "India" },
    { "@type": "Country", name: "United States" },
    { "@type": "Country", name: "United Kingdom" },
    { "@type": "Country", name: "United Arab Emirates" },
    { "@type": "Country", name: "Australia" },
  ],
  offers: { "@type": "Offer", price: "18000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "Marketing Automation", item: "https://techgeekstudio.com/services/marketing-automation" },
  ],
};

export default function MarketingAutomationPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        slug="marketing-automation"
        color="#7C3AED"
        badge="Marketing Automation"
        title="Every Lead Followed Up."
        titleHighlight="Automatically, and in Your Voice."
        subtitle="We connect your forms, ads and chat to a CRM, score every lead, reply in minutes by email or WhatsApp, and keep nurturing the people who aren't ready yet, so no enquiry slips through the cracks."
        heroStats={[
          { value: "Capture", label: "Forms, Ads & Chat" },
          { value: "Score", label: "Route to Sales" },
          { value: "Nurture", label: "Email & WhatsApp" },
        ]}
        services={[
          { title: "Lead Capture to CRM", desc: "Website forms, lead ads, chat and calls flowing into one CRM with source, campaign and landing page recorded on every lead." },
          { title: "Lead Scoring & Routing", desc: "Scores from budget, service, behaviour and fit, with hot leads routed to the right person straight away." },
          { title: "Speed-to-Lead Replies", desc: "Instant acknowledgement by email or WhatsApp, plus alerts and reminders so your team calls back while interest is high." },
          { title: "Email Nurture Sequences", desc: "Useful, short sequences for leads who aren't ready to buy yet, stopped automatically when someone replies or books." },
          { title: "WhatsApp Automation", desc: "Opt-in based WhatsApp Business API messages for confirmations, reminders and follow-ups, with easy handover to a person." },
          { title: "Pipeline Automation", desc: "Stage changes that create tasks, send proposals for approval and remind owners about stalled deals." },
          { title: "Re-engagement", desc: "Win-back sequences for old enquiries and past customers, respecting unsubscribes and consent." },
          { title: "Funnel Reporting", desc: "Leads, qualified leads, meetings, proposals and revenue by channel, so you can see what the automation is worth." },
        ]}
        process={[
          { step: "01", title: "Map the Journey", desc: "Every way leads arrive today, what happens next, and where enquiries currently get lost or go cold." },
          { step: "02", title: "Choose the Stack", desc: "Your existing CRM where it works, or a fit-for-purpose option such as HubSpot, Zoho or a custom build." },
          { step: "03", title: "Build the Flows", desc: "Capture, scoring, replies, alerts and nurture sequences, written in your voice and tested with real scenarios." },
          { step: "04", title: "Launch with Guardrails", desc: "Consent, unsubscribe and approval rules in place, with monitoring for anything that fails." },
          { step: "05", title: "Measure & Improve", desc: "Monthly review of reply times, conversion by stage and which sequences earn their place." },
        ]}
        faq={[]}
        longForm={[
          {"heading": "Lead scoring and routing you can inspect", "body": ["Start with agreed fit and intent signals, a score threshold and an owner for each route. Test a hot enquiry, a low-fit enquiry, missing data and a repeat submission. Record when a human needs to review the score.", "Measure time to first response and qualified-to-booked progression, not only messages sent. Suppress unsubscribed contacts, handle failed deliveries and prevent repeat triggers from sending the same sequence twice."]},
          {
            heading: "The Leak Most Businesses Don't See",
            body: [
              "Businesses spend heavily to generate enquiries and then lose a surprising share of them after the form is submitted. A lead waits a day for a reply, lands in someone's inbox during a busy week, or gets one call and is never contacted again. By the time anyone follows up, the buyer has spoken to a competitor.",
              "Marketing automation closes that gap. It doesn't replace your sales team; it makes sure every lead is recorded, acknowledged quickly, routed to the right person and followed up consistently, while your team spends its time on the conversations most likely to become business.",
            ],
          },
          {
            heading: "One Place for Every Lead",
            body: [
              "Automation only works if leads end up in one system. We connect website forms, Meta and LinkedIn lead ads, chat, WhatsApp and call tracking to a single CRM, and record where each lead came from: the source, campaign, landing page and first page visited.",
              "That record is what makes everything else possible: routing by service or location, scoring by fit, reminders when nobody has responded, and reporting that shows which channels produce customers rather than just form fills.",
            ],
          },
          {
            heading: "Scoring and Routing",
            body: [
              "Not every enquiry deserves the same response. A business with a clear budget and a start date next month needs a call today; a student researching a project needs a helpful email. Lead scoring uses the details people give you, such as service, budget and timeline, together with their behaviour, to sort leads automatically.",
              "High-scoring leads go straight to the right person with an alert, while others enter a nurture sequence. The scoring rules are written down and adjusted as you learn which leads actually close.",
            ],
          },
          {
            heading: "Email and WhatsApp Follow-Up That Sounds Human",
            body: [
              "Automated messages don't have to feel robotic. We write short, specific messages in your voice: an immediate acknowledgement that says what happens next, a reminder if a meeting is booked, and a nurture sequence with genuinely useful content for people who aren't ready to buy yet.",
              "On WhatsApp we use the official Business API with opt-in, approved message templates and an easy handover to a person. Sequences stop automatically when someone replies, books a call or becomes a customer, so nobody gets chased after they've already said yes.",
            ],
          },
          {
            heading: "Guardrails: Consent, Approval and Monitoring",
            body: [
              "Automation that sends the wrong message at scale does real damage, so guardrails come first. Every flow respects consent and unsubscribes, and messages that commit you to something, such as proposals or pricing, can be held for human approval before they're sent.",
              "We also monitor the automations themselves. If an integration fails, a form stops posting to the CRM or a sequence errors, someone is alerted, rather than leads quietly disappearing for weeks.",
            ],
          },
          {
            heading: "Choosing the Right Tools",
            body: [
              "We don't push a particular platform. If your current CRM works, we build around it. For businesses starting fresh, HubSpot and Zoho are common, sensible choices, and n8n or custom integrations fill gaps between tools. Where off-the-shelf tools don't fit, we build lightweight custom CRM and automation systems.",
              "The deciding questions are practical: what your team will actually use, what it costs as you grow, and whether the data stays in accounts you own.",
            ],
          },
          {
            heading: "How Marketing Automation Fits With Our Other Services",
            body: [
              "Marketing automation sits between the channels that bring leads in and the sales conversations that close them. It works best alongside lead generation, which fills the pipeline, and conversion rate optimisation, which turns more visitors into enquiries.",
              "If you're looking to automate operations beyond marketing and sales, such as documents, internal workflows or support, see our AI automation service. For campaign work on a single channel, see our email marketing and WhatsApp marketing services.",
            ],
          },
        ]}
      />
      <FAQSection
        pageSlug="services/marketing-automation"
        title="Marketing Automation FAQs"
        subtitle="How lead follow-up automation works, which tools we use and what it costs."
      />
    </>
  );
}
