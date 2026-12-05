import USServiceLinks from "@/components/sections/USServiceLinks";
import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Lead Generation Services | Track Qualified Leads", // template adds brand
  description:
    "Lead generation services for Indian businesses: Google and Meta Ads, SEO, landing pages, lead qualification and fast follow-up, with every enquiry tracked back to the channel that produced it.",
  alternates: { canonical: "https://techgeekstudio.com/services/lead-generation" },
  keywords:
    "lead generation services india, lead generation agency india, b2b lead generation india, lead generation company delhi, qualified leads",
  openGraph: {
    title: "Lead Generation Services | TechGeekStudio",
    description:
      "Google and Meta Ads, SEO, landing pages and lead follow-up, with every enquiry tracked back to the channel that produced it.",
    url: "https://techgeekstudio.com/services/lead-generation",
    images: [{ url: "https://techgeekstudio.com/og/lead-generation.png", width: 1200, height: 630, alt: "TechGeekStudio Lead Generation Services" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lead Generation Services | TechGeekStudio",
    description: "Qualified leads from Google, Meta and search, tracked to the channel that produced them.",
    images: ["https://techgeekstudio.com/og/lead-generation.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Lead Generation Services",
  serviceType: "Lead generation",
  description:
    "Multi-channel lead generation for businesses: paid search and social campaigns, SEO for buying-intent searches, conversion-focused landing pages, lead qualification, automated follow-up and channel-level reporting.",
  url: "https://techgeekstudio.com/services/lead-generation",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: [
    { "@type": "Country", name: "India" },
    { "@type": "Country", name: "United States" },
    { "@type": "Country", name: "United Kingdom" },
    { "@type": "Country", name: "United Arab Emirates" },
    { "@type": "Country", name: "Australia" },
  ],
  offers: { "@type": "Offer", price: "25000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "Lead Generation", item: "https://techgeekstudio.com/services/lead-generation" },
  ],
};

export default function LeadGenerationServicePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        slug="lead-generation"
        color="#4338CA"
        badge="Lead Generation"
        title="More Enquiries."
        titleHighlight="Traced Back to Their Source."
        subtitle="We run the channels that bring buyers to you, qualify every enquiry, follow up fast, and show you which channel produced each lead, so you spend more where it works and less where it doesn't."
        heroStats={[
          { value: "Channels", label: "Search, Ads & Social" },
          { value: "Qualify", label: "Every Enquiry" },
          { value: "Track", label: "Leads by Source" },
        ]}
        services={[
          { title: "Lead Generation Strategy", desc: "We work out what a customer is worth to you, what you can afford per qualified lead, and which channels your buyers actually use, before any money is spent." },
          { title: "Google Ads Lead Campaigns", desc: "Search campaigns built around buying-intent keywords, with negative keywords, call tracking and conversion tracking set up before launch." },
          { title: "Meta & LinkedIn Lead Ads", desc: "Facebook, Instagram and LinkedIn campaigns with instant forms or landing pages, audience testing and creative refreshed before it goes stale." },
          { title: "SEO for Buying-Intent Searches", desc: "Service, location and comparison pages that rank for the searches people make when they're ready to hire, not just to learn." },
          { title: "Landing Pages That Convert", desc: "One page per offer, with a clear promise, proof you can show, and a short form. Built fast enough that paid clicks aren't wasted." },
          { title: "Lead Qualification", desc: "Two-step forms and qualifying questions that capture budget, timeline and goal, so your team knows who to call first." },
          { title: "Speed-to-Lead Automation", desc: "Instant email and WhatsApp replies, reminders for your team and nurture sequences for leads who aren't ready yet." },
          { title: "CRM Pipeline & Attribution", desc: "Every lead stored with its source, campaign and landing page, then followed through meeting, proposal and won or lost, with revenue by channel." },
        ]}
        process={[
          { step: "01", title: "Audit & Numbers", desc: "Review your current tracking, website and campaigns, and agree a target cost per qualified lead from your own margins." },
          { step: "02", title: "Offer & Landing Pages", desc: "Sharpen the offer for each service and build landing pages and forms that qualify as they capture." },
          { step: "03", title: "Launch Channels", desc: "Start with the one or two channels most likely to work for your market, with conversion tracking verified first." },
          { step: "04", title: "Qualify & Follow Up", desc: "Route leads to your team instantly, score them, and nurture the ones who aren't ready to buy yet." },
          { step: "05", title: "Report & Reallocate", desc: "Monthly reporting on leads, qualified leads, meetings and sales by channel, and budget moved to what's working." },
        ]}
        faq={[]}
        longForm={[
          {
            heading: "Lead Generation Is a System, Not a Channel",
            body: [
              "Most businesses that say lead generation doesn't work have tried one piece of it in isolation: an ad campaign sending traffic to a home page, an SEO retainer with no landing pages, or a stream of enquiries nobody calls back for two days. Each piece can look fine on its own report while the business still gets too few customers.",
              "We treat lead generation as one connected system. Channels bring the right people in. Landing pages and forms turn them into enquiries and tell you how serious they are. Follow-up turns enquiries into conversations. Tracking tells you which channel produced each customer, so next month's budget goes where it earned its keep. When one part is weak, the whole system underperforms, which is why we look at all of it.",
            ],
          },
          {
            heading: "Start From What a Customer Is Worth",
            body: [
              "Before choosing channels, we work out the numbers that decide whether lead generation can be profitable for you: your average sale value, how many qualified leads it takes to win one customer, and how much you're comfortable spending to win that customer. From those three figures you get an affordable cost per qualified lead, and a monthly budget that comes from your economics rather than a guess.",
              "This matters because a lead that looks cheap can be expensive. Ten low-quality enquiries that never convert cost more than two good ones that do. Setting the target around qualified leads and sales, not raw form fills, keeps every decision after that honest.",
            ],
          },
          {
            heading: "Choosing the Right Channels for Your Market",
            body: [
              "Different buyers search in different places. People who need a plumber, a clinic or a lawyer today search on Google, often on their phone, so search ads and local SEO come first. Buyers of considered purchases such as property, education or home interiors research over weeks, so a mix of search, Meta retargeting and nurture works better. B2B buyers are reachable on LinkedIn and through search for specific problems and comparisons.",
              "We usually start with one or two channels and do them properly rather than spreading a small budget across five. Once tracking shows which channel produces qualified leads at a sustainable cost, we scale that channel and test the next one.",
            ],
          },
          {
            heading: "Landing Pages and Forms That Qualify",
            body: [
              "Sending paid traffic to a general home page is one of the most common ways lead budgets get wasted. Visitors who clicked an ad about one service should land on a page about exactly that service, with the promise from the ad repeated, the next step obvious, and a form short enough to finish on a phone.",
              "We use two-step forms where the first step asks only for the essentials, then a second step collects business name, website, goal, budget and timeline. People who complete step two tell you they're serious; people who only complete step one still become a lead you can follow up. Either way, your team sees who to call first.",
            ],
          },
          {
            heading: "Speed-to-Lead: The Part Most Businesses Skip",
            body: [
              "An enquiry is at its warmest in the first few minutes after someone submits it. Every hour it waits, the buyer has more time to contact a competitor or lose interest. Many businesses pay for good leads and then lose them to slow, inconsistent follow-up.",
              "We set up an instant acknowledgement by email or WhatsApp, an alert to the right person on your team, and reminders if nobody responds. Leads who aren't ready to buy get a short nurture sequence that keeps you in mind without spamming them. Every message sent on your behalf follows your approval rules, so nothing goes out in your name that you haven't agreed to.",
            ],
          },
          {
            heading: "Knowing Which Channel Produced Each Customer",
            body: [
              "Platform dashboards each claim credit for the same sale, and none of them know which leads your team actually closed. Without your own attribution you can't tell whether Google, Meta or organic search is paying for itself.",
              "We record the source, campaign, landing page and first page visited for every lead, then follow it through your pipeline: contacted, qualified, meeting booked, proposal sent, and won or lost, with the deal value. Monthly reporting shows leads, qualified leads, meetings and revenue for each channel, which is the information you need to move budget with confidence.",
            ],
          },
          {
            heading: "Lead Generation for Businesses in India and Abroad",
            body: [
              "We're based in Delhi and work with businesses across India, and remotely with clients in the United States, the United Kingdom, the Middle East and Australia. The fundamentals don't change by country, but the details do: search behaviour, ad costs, the platforms people prefer, privacy expectations and the tone that builds trust.",
              "For Indian markets we lean on search, WhatsApp follow-up and local SEO. For overseas buyers we pay closer attention to consent, email-based nurture and proof that a business outside their country can deliver. Either way, the campaigns are built around your customers, not a template.",
            ],
          },
          {
            heading: "What We Need From You",
            body: [
              "Lead generation works best as a partnership. We need access to your ad accounts, analytics and website, which stay owned by you. We need to understand your offer, your best customers and what makes a lead qualified. And we need someone on your side who follows up leads quickly and tells us which ones turned into business.",
              "That last part is the most valuable. When we know which leads became customers, we can optimise campaigns for sales rather than form fills, and the quality of what you receive improves month after month.",
            ],
          },
        ]}
      />
      <FAQSection
        pageSlug="services/lead-generation"
        title="Lead Generation FAQs"
        subtitle="How our lead generation works, what it costs, and what to expect in the first months."
      />
      <USServiceLinks type="lead" />
    </>
  );
}
