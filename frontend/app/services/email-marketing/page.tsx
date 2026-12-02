import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";


export const metadata: Metadata = {
  title: "Email Marketing Services India | Campaigns That Convert",
  description: "Email marketing services for Indian businesses — list building, automation sequences, newsletter campaigns, and cart recovery, with reporting from opens to revenue.",
  alternates: { canonical: "https://techgeekstudio.com/services/email-marketing" },
  keywords: "email marketing services india, email marketing agency india, email automation india, newsletter marketing india, drip campaigns india",
  openGraph: {
    title: "Email Marketing Services India | TechGeekStudio",
    description: "Email campaigns that actually get opened and clicked. Automated sequences, newsletters, and cart recovery for Indian businesses.",
    url: "https://techgeekstudio.com/services/email-marketing",
    images: [{ url: "https://techgeekstudio.com/og/content-marketing.png", width: 1200, height: 630, alt: "Email Marketing Services India" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Email Marketing Services India | TechGeekStudio",
    description: "Email campaigns, automation, newsletters, and cart recovery for Indian businesses.",
    images: ["https://techgeekstudio.com/og/content-marketing.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Email Marketing Services India",
  description: "Professional email marketing services in India including campaign management, automation sequences, list building, and performance reporting.",
  url: "https://techgeekstudio.com/services/email-marketing",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: "18000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "Email Marketing", item: "https://techgeekstudio.com/services/email-marketing" },
  ],
};

export default function EmailMarketingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        color="#7C3AED"
        badge="Email Marketing"
        title="Email That Gets"
        titleHighlight="Opened, Clicked, Converted."
        subtitle="The average Indian professional gets 80+ emails a day. Yours needs to earn its place in the inbox — with the right subject, the right timing, and the right offer."
        heroStats={[
          { value: "Lists", label: "Segmentation" },
          { value: "Auto", label: "Sequences" },
          { value: "Reports", label: "Opens to Revenue" },
        ]}
        services={[
          { title: "Email Strategy & Audit", desc: "Audit your existing email setup — list health, deliverability score, open rates, and automation gaps. Then build a 90-day email growth plan." },
          { title: "Welcome & Onboarding Sequences", desc: "Automated email sequences that turn new subscribers into engaged customers within the first 7 days." },
          { title: "Newsletter Campaigns", desc: "Weekly or monthly newsletters that your subscribers actually want to read — combining useful content with soft conversion nudges." },
          { title: "Drip Campaigns", desc: "Behaviour-triggered email sequences for leads at different stages of the funnel — nurturing them toward a buying decision." },
          { title: "Cart Abandonment Recovery", desc: "E-commerce email sequences that win back abandoned carts through timed, personalised reminders." },
          { title: "Re-engagement Campaigns", desc: "Win back inactive subscribers with targeted campaigns before cleaning your list for deliverability." },
          { title: "Transactional Emails", desc: "Order confirmations, booking reminders, and account emails optimised for click-through and upsell opportunities." },
          { title: "Email List Building", desc: "Lead magnet creation, landing page setup, and opt-in optimisation to grow a quality, segmented subscriber list." },
        ]}
        process={[
          { step: "01", title: "Deliverability Audit", desc: "Check SPF, DKIM, DMARC, sender reputation, and list hygiene before sending a single campaign." },
          { step: "02", title: "Strategy & Segmentation", desc: "Map the full email journey — welcome, nurture, re-engage, transact — and segment your list by behaviour." },
          { step: "03", title: "Content & Design", desc: "Write and design emails that match your brand voice, mobile-first layouts, and clear CTAs." },
          { step: "04", title: "Test & Send", desc: "A/B test subject lines, send times, and CTAs. Optimise based on open rate and click data." },
          { step: "05", title: "Report & Improve", desc: "Monthly performance reports with open rate, CTR, unsubscribes, and revenue attributed to email." },
        ]}
        faq={[]}
        slug="email-marketing"
        featuredReads={[
          { title: "Email Marketing: A Practical Guide", href: "/guides/email-marketing-guide/", category: "Email", summary: "Plan opt-in lists, useful campaigns and automated journeys." },
          { title: "Marketing Automation vs CRM", href: "/blog/marketing-automation-vs-crm-what-each-does-and-when-you-need-both-WLGa/", category: "Automation", summary: "Understand the system around customer follow-up." },
        ]}
        longForm={[
          { heading: "Abandoned cart email automation", body: ["Agree a short reminder sequence for opted-in contacts, stop messages after purchase and suppress unsubscribed recipients. Recovery reporting should distinguish attributed orders from incremental sales; a discount is not always the right first message."] },
          { heading: "Customer win-back sequences", body: ["Define inactivity for your buying cycle, segment previous customers and test a useful reason to return. Set frequency limits and a stop condition; repeatedly emailing inactive contacts can damage deliverability."] },
        ]}
      />
      <FAQSection
        pageSlug="services/email-marketing"
        title="Email Marketing FAQs"
        subtitle="Everything you want to know about email marketing services, costs, and expected results for Indian businesses."
      />
    </>
  );
}
