import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";
import { serviceProofContent } from "@/lib/proof-data";

export const metadata: Metadata = {
  title: "WhatsApp Marketing India | Business API & Automation",
  description: "WhatsApp Business API marketing for Indian businesses. Broadcast campaigns, automated sequences, cart recovery, and customer support — all on India's #1 messaging app.",
  alternates: { canonical: "https://techgeekstudio.com/services/whatsapp-marketing" },
  keywords: "whatsapp marketing india, whatsapp business api india, whatsapp automation india, whatsapp marketing agency india, whatsapp campaigns india",
  openGraph: {
    title: "WhatsApp Marketing Services India | TechGeekStudio",
    description: "WhatsApp Business API campaigns, automation, and broadcast marketing for Indian businesses. 98% open rate — no other channel comes close.",
    url: "https://techgeekstudio.com/services/whatsapp-marketing",
    images: [{ url: "https://techgeekstudio.com/og/social-media.png", width: 1200, height: 630, alt: "WhatsApp Marketing Services India" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "WhatsApp Marketing Services India | TechGeekStudio",
    description: "98% open rate. WhatsApp Business API campaigns and automation for Indian businesses.",
    images: ["https://techgeekstudio.com/og/social-media.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "WhatsApp Marketing Services India",
  description: "WhatsApp Business API marketing services in India — broadcast campaigns, chatbot automation, cart recovery, and customer engagement on WhatsApp.",
  url: "https://techgeekstudio.com/services/whatsapp-marketing",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: "15000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "WhatsApp Marketing", item: "https://techgeekstudio.com/services/whatsapp-marketing" },
  ],
};

export default function WhatsAppMarketingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        color="#25D366"
        badge="WhatsApp Marketing"
        title="98% Open Rate."
        titleHighlight="No Other Channel Beats It."
        subtitle="500 million Indians use WhatsApp daily. Your customers are already there — they just need to hear from you in the right way, at the right time."
        heroStats={[
          { value: "Broadcasts", label: "Opt-In Lists" },
          { value: "Flows", label: "Automated Replies" },
          { value: "API", label: "Business Platform" },
        ]}
        services={[
          { title: "WhatsApp Business API Setup", desc: "Official WhatsApp Business API setup with verified green tick, template approval, and integration with your CRM or website." },
          { title: "Broadcast Campaigns", desc: "Targeted WhatsApp broadcasts to opted-in customer segments — promotions, new launches, event invites, and reactivation campaigns." },
          { title: "Automated Chatbot Sequences", desc: "24/7 AI-powered WhatsApp chatbot that handles FAQs, qualifies leads, books appointments, and routes hot prospects to your team." },
          { title: "Cart & Lead Abandonment Recovery", desc: "Automated sequences that recover visitors who didn't complete a purchase or inquiry — triggered by website behaviour." },
          { title: "Post-Purchase Sequences", desc: "Order confirmations, delivery updates, review requests, and upsell offers — all automated via WhatsApp." },
          { title: "Lead Nurturing Drips", desc: "Multi-step WhatsApp sequences that warm up cold leads with relevant content and offers over 7–21 days." },
          { title: "Customer Support Automation", desc: "Handle 80% of common support queries automatically, freeing your team for complex issues only." },
          { title: "WhatsApp Ads via Click-to-Chat", desc: "Facebook and Instagram ads that open a WhatsApp conversation directly — the highest-converting ad format in India." },
        ]}
        process={[
          { step: "01", title: "Strategy & Setup", desc: "Audit your current WhatsApp presence, get Business API access, and design the full messaging funnel." },
          { step: "02", title: "Template Approval", desc: "Create and submit WhatsApp message templates for Meta approval — typically takes 24–48 hours." },
          { step: "03", title: "Integration", desc: "Connect WhatsApp to your website, CRM, and e-commerce platform for triggered automations." },
          { step: "04", title: "Launch & Test", desc: "Send first campaigns, A/B test message formats and timing, optimise for open rate and response." },
          { step: "05", title: "Optimise & Scale", desc: "Monthly reporting on delivery, open, response, and conversion rates. Scale what works." },
        ]}
        faq={[]}
        slug="whatsapp-marketing"
        {...serviceProofContent.seo}
      />
      <FAQSection
        pageSlug="services/social-media"
        title="WhatsApp Marketing FAQs"
        subtitle="Common questions about WhatsApp Business API, broadcast limits, opt-in rules, and costs for Indian businesses."
      />
    </>
  );
}
