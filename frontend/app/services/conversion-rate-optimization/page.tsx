import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Conversion Rate Optimisation Services India | More Enquiries From Your Traffic", // template adds brand
  description:
    "Conversion rate optimisation (CRO) services: analytics and heatmap research, landing page and form improvements, speed fixes and A/B tests that turn more of your existing visitors into enquiries.",
  alternates: { canonical: "https://techgeekstudio.com/services/conversion-rate-optimization" },
  keywords:
    "conversion rate optimization services india, cro agency india, landing page optimization, website conversion rate, a/b testing services",
  openGraph: {
    title: "Conversion Rate Optimisation Services India | TechGeekStudio",
    description: "Research, landing page and form improvements, speed fixes and A/B tests that turn more visitors into enquiries.",
    url: "https://techgeekstudio.com/services/conversion-rate-optimization",
    images: [{ url: "https://techgeekstudio.com/og/conversion-rate-optimization.png", width: 1200, height: 630, alt: "TechGeekStudio Conversion Rate Optimisation" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Conversion Rate Optimisation Services India | TechGeekStudio",
    description: "Turn more of the traffic you already have into enquiries.",
    images: ["https://techgeekstudio.com/og/conversion-rate-optimization.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Conversion Rate Optimisation Services",
  serviceType: "Conversion rate optimisation",
  description:
    "Conversion research with analytics, heatmaps and session recordings, prioritised improvements to landing pages, forms and page speed, and A/B testing where traffic allows.",
  url: "https://techgeekstudio.com/services/conversion-rate-optimization",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: [
    { "@type": "Country", name: "India" },
    { "@type": "Country", name: "United States" },
    { "@type": "Country", name: "United Kingdom" },
    { "@type": "Country", name: "United Arab Emirates" },
    { "@type": "Country", name: "Australia" },
  ],
  offers: { "@type": "Offer", price: "55000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "Conversion Rate Optimisation", item: "https://techgeekstudio.com/services/conversion-rate-optimization" },
  ],
};

export default function ConversionRateOptimizationPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        slug="conversion-rate-optimization"
        color="#4338CA"
        badge="Conversion Rate Optimisation"
        title="More Enquiries"
        titleHighlight="From the Traffic You Already Have."
        subtitle="Before you pay for more clicks, find out why visitors leave without enquiring. We research what's stopping them, fix the pages and forms that matter most, and measure whether each change worked."
        heroStats={[
          { value: "Research", label: "Analytics & Recordings" },
          { value: "Prioritise", label: "Biggest Leaks First" },
          { value: "Measure", label: "Every Change" },
        ]}
        services={[
          { title: "Conversion Tracking Setup", desc: "GA4 key events for forms, calls, WhatsApp and bookings, checked end to end, so every change is measured against real enquiries." },
          { title: "Conversion Research", desc: "Funnel reports, heatmaps and session recordings to see where visitors hesitate, scroll past the offer or abandon forms." },
          { title: "Landing Page Optimisation", desc: "Clearer headlines, offers and proof, one obvious next step, and pages that match the ad or search that brought people there." },
          { title: "Form & Checkout Improvements", desc: "Fewer fields, two-step forms, clear error messages and mobile-friendly inputs, so interested visitors actually finish." },
          { title: "Speed & Mobile Fixes", desc: "Image, script and layout fixes for slow or jumpy pages, tested on real phones and slower connections." },
          { title: "A/B Testing", desc: "Controlled tests of headlines, offers and layouts when traffic is high enough to reach a reliable answer." },
          { title: "Trust & Proof", desc: "Placing reviews, live work, guarantees you actually offer and clear pricing where visitors make the decision." },
          { title: "Reporting", desc: "What changed, why, and what happened to enquiries afterwards, in plain language every month." },
        ]}
        process={[
          { step: "01", title: "Measure", desc: "Fix tracking first, so we know today's conversion rate for each page and channel." },
          { step: "02", title: "Research", desc: "Analytics funnels, heatmaps, recordings and your sales team's feedback on what buyers ask." },
          { step: "03", title: "Prioritise", desc: "Rank ideas by expected impact, traffic on the page and effort, and start with the biggest leak." },
          { step: "04", title: "Change & Test", desc: "Ship improvements, A/B testing where traffic allows and comparing before and after where it doesn't." },
          { step: "05", title: "Learn & Repeat", desc: "Keep what works, roll back what doesn't, and move to the next page on the list." },
        ]}
        faq={[]}
        longForm={[
          {
            heading: "Why Conversion Comes Before More Traffic",
            body: [
              "If a page turns one visitor in a hundred into an enquiry, doubling that rate has the same effect on leads as doubling your traffic, without doubling your ad spend. Conversion work also makes every future marketing rupee more effective, because SEO and ads send people to pages that are better at persuading them.",
              "That's why we look at conversion early. There's little point scaling a Google Ads budget into a landing page that loses most visitors in the first few seconds, or ranking a service page that doesn't make the next step obvious.",
            ],
          },
          {
            heading: "It Starts With Measurement You Can Trust",
            body: [
              "Many sites can't answer a basic question: how many enquiries did each page produce last month? Form plugins that don't fire events, calls and WhatsApp clicks that aren't tracked, and thank-you pages that anyone can reach all make the numbers unreliable.",
              "So the first job is tracking. We set up GA4 key events for form submissions, calls, WhatsApp clicks and bookings, test them end to end, and connect them to the lead source, so every improvement is judged against real enquiries rather than time on page.",
            ],
          },
          {
            heading: "Research: Finding Out Why Visitors Leave",
            body: [
              "Good CRO ideas come from evidence, not opinions about button colours. We look at funnel reports to see where visitors drop, heatmaps to see what they click and how far they scroll, and session recordings to watch real people struggle with a form or miss a key detail.",
              "We also talk to whoever answers your enquiries. The questions buyers ask on calls are often the objections the website fails to answer, and turning them into clear copy, pricing and proof on the page is one of the most reliable improvements there is.",
            ],
          },
          {
            heading: "Landing Pages and Forms",
            body: [
              "The biggest wins are usually on the pages that receive paid or high-intent traffic. A visitor who searched for a specific service should land on a page about that service, see the promise from the ad repeated, understand what happens next and find a form short enough to finish on a phone.",
              "For forms we remove fields that aren't needed at the first step, use two-step forms when you need qualification details, write error messages that say how to fix the problem, and make sure the form works with autofill and mobile keyboards.",
            ],
          },
          {
            heading: "A/B Testing, Honestly",
            body: [
              "A/B tests give the clearest answers, but only when a page gets enough traffic and conversions for a result to be more than noise. For many small and mid-sized business sites that isn't the case, and running underpowered tests produces confident-looking conclusions that are wrong.",
              "When traffic is high enough, we run controlled tests and wait for a reliable result. When it isn't, we make research-backed changes, compare performance before and after over a sensible period, and watch recordings to confirm the change behaves as intended. Either way, we tell you how confident we are in the result.",
            ],
          },
          {
            heading: "Speed, Mobile and Trust",
            body: [
              "Slow pages lose visitors before they read a word, and most visitors in India arrive on a phone. We fix heavy images, unnecessary scripts and layout shifts, and test key pages on real devices and slower connections.",
              "Trust matters just as much. Visitors deciding whether to contact a business look for real proof, clear pricing or a sense of cost, and reassurance about what happens after they enquire. We put that information where the decision is made, using only proof you can stand behind.",
            ],
          },
          {
            heading: "What to Expect",
            body: [
              "Conversion work is a steady process, not a one-off redesign. Early changes often fix obvious problems quickly, such as broken tracking, a confusing form or a slow landing page. After that, improvements come from a regular cycle of research, change and measurement.",
              "We don't promise a percentage increase before seeing your data, because results depend on your traffic, offer and market. What we commit to is a clear list of priorities, careful measurement, and honest reporting on what each change did to your enquiries.",
            ],
          },
        ]}
      />
      <FAQSection
        pageSlug="services/conversion-rate-optimization"
        title="Conversion Rate Optimisation FAQs"
        subtitle="How CRO works, what it costs and what results to expect."
      />
    </>
  );
}
