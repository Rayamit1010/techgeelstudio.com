import type { Metadata } from "next";
import Link from "next/link";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

const SITE = "https://techgeekstudio.com";

export const metadata: Metadata = {
  title: "White Label SEO & PPC Services for Agencies", // template adds brand
  description:
    "Outsource SEO and PPC under your agency’s brand. See how pilot onboarding, branded reporting, and per-account quotes work with TechGeekStudio.",
  alternates: { canonical: `${SITE}/services/white-label` },
  keywords:
    "white label seo, white label ppc, white label digital marketing india, seo reseller india, outsourced seo for agencies, white label google ads",
  openGraph: {
    title: "White Label SEO & PPC for Agencies | TechGeekStudio",
    description: "Delivery capacity under your brand: SEO, Google Ads, content and builds. NDA first, your reports, your client relationship.",
    url: `${SITE}/services/white-label`,
    images: [{ url: `${SITE}/og/white-label.png`, width: 1200, height: 630, alt: "White label SEO and PPC for agencies" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "White Label SEO & PPC for Agencies | TechGeekStudio",
    description: "Delivery capacity under your brand. NDA first, your reports, your client relationship.",
    images: [`${SITE}/og/white-label.png`],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "White Label SEO and PPC Services",
  serviceType: "White label digital marketing",
  description:
    "White label SEO, Google Ads, content production and web development delivered for agencies under their own brand, with reporting in the agency's name.",
  url: `${SITE}/services/white-label`,
  provider: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "TechGeekStudio" },
  audience: { "@type": "BusinessAudience", audienceType: "Marketing agencies, web studios and freelance consultants" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE },
    { "@type": "ListItem", position: 2, name: "Services", item: `${SITE}/services` },
    { "@type": "ListItem", position: 3, name: "White Label SEO & PPC", item: `${SITE}/services/white-label` },
  ],
};

export default function WhiteLabelPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas
        color="#4338CA"
        badge="White Label"
        title="Delivery Capacity,"
        titleHighlight="Under Your Brand."
        subtitle="For agencies, web studios and consultants who've sold more than they can deliver this quarter. We do the work, you keep the client, the brand and the margin."
        heroStats={[
          { value: "NDA", label: "Signed before scoping" },
          { value: "Your brand", label: "On every report" },
          { value: "No contact", label: "With your clients unless you ask" },
        ]}
        services={[
          { title: "Technical SEO and audits", desc: "Crawl, indexing, Core Web Vitals, structured data and migration checks, written up in your template and your tone so you can send them on." },
          { title: "Ongoing SEO delivery", desc: "Keyword mapping, on-page work, internal linking and content briefs, run to an agreed monthly cadence per account." },
          { title: "Google Ads build and management", desc: "Account builds, conversion tracking, search-term reviews and optimisation. We work inside the client's own account, invited by you." },
          { title: "Content production", desc: "Briefs, drafts and revisions to your style guide. Named writers, revision rounds agreed upfront, no machine-translated filler." },
          { title: "Websites and landing pages", desc: "WordPress, Shopify and custom builds from your designs, or ours if you'd rather. Handed over clean, with documentation." },
          { title: "Reporting in your name", desc: "Monthly reports carrying your logo and colours, written so an account manager can present them without translating anything first." },
          { title: "Overflow capacity", desc: "One-off help when a pitch lands or someone leaves: an audit, a migration, a month of campaign cover." },
          { title: "Tracking and analytics setup", desc: "GA4, conversion tracking, call tracking and lead attribution, so your reports show leads rather than sessions." },
        ]}
        process={[
          { step: "01", title: "NDA, then scope", desc: "We sign your NDA (or ours) before we look at anything, then talk through the accounts, the cadence and how you want to be involved." },
          { step: "02", title: "One pilot account", desc: "We start with a single account or a single deliverable. You see the quality, the turnaround and the communication before anything bigger is agreed." },
          { step: "03", title: "Access, not passwords", desc: "You or your client invite us as users to the accounts we need. Nothing moves into our own manager account, and access is removed the day you say so." },
          { step: "04", title: "A fixed delivery cadence", desc: "Agreed deliverables per account per month, a named point of contact on each side, and a shared board so you can see status without asking." },
          { step: "05", title: "Reports before your deadline", desc: "Reports land ahead of your client reporting date, in your brand, with the commentary already written." },
        ]}
        longForm={[
          {
            heading: "What white label means here, exactly",
            body: [
              "We are your supplier, not your competitor. Your client stays your client: we don't contact them, don't appear in their inbox, and don't pitch them anything. If you'd rather we join a call, we'll join as part of your team and follow your lead on how we're introduced.",
              "We'll put that in writing, including a non-solicitation clause, so it isn't a matter of trust in a first meeting. The work is yours to present as yours.",
            ],
          },
          {
            heading: "How we quote white-label SEO and PPC",
            body: [
              "You set the retail price to your client; we quote you a wholesale price per account or per deliverable, based on what the work actually takes. There's no published rate card for this, because a five-page brochure site and a 2,000-product store are not the same job.",
              "We scope quotes around site size, technical complexity, target markets, content, reporting, and paid media. For a pilot or a multi-account quote, tell us your account count, services needed, and intended start date. US and other international partners can include working-hour overlap and reporting deadlines.",
            ],
          },
          {
            heading: "Where white label usually goes wrong",
            body: [
              "It fails in three predictable ways, and each is worth asking any supplier about, including us.",
              "First, quality drift: the pilot is excellent and month four is filler. Ask who the named person on your account is and what happens when they're on leave. Second, slow communication: a client question takes three days because it's passed through two companies. Fix that with a direct channel and an agreed response time. Third, the supplier who quietly resells your work to someone else — ask whether anything is subcontracted, and get the answer in writing.",
              "We'd rather lose a deal at that question than have you find out in month four.",
            ],
          },
          {
            heading: "Who this suits",
            body: [
              "Small agencies and studios that win more work than they can staff, freelancers who want to take on retainers without hiring, and web companies whose clients keep asking for SEO or ads they don't want to build a team for.",
              "It suits you less if you need someone physically at your client's premises, if the work is heavily regulated and needs local sign-off, or if you want a supplier who will also handle the client relationship — that's a referral arrangement, not white label, and we're happy to talk about that instead.",
            ],
          },
        ]}
        faq={[]}
        slug="white-label"
      />
      <section className="section-padding" aria-labelledby="partner-report">
        <div className="container" style={{ maxWidth: 850 }}>
          <h2 id="partner-report">What a branded monthly SEO report can show</h2>
          <p>Illustrative report excerpt for an agency partner.</p>
          <ul>
            <li><strong>Work completed:</strong> Reviewed service-page indexing and improved links to the priority landing page.</li>
            <li><strong>What we observed:</strong> The page gained visibility for relevant non-branded searches. We’ll review lead quality as more data comes in.</li>
            <li><strong>Next priority:</strong> Clarify the service scope and answer the most common pricing question.</li>
            <li><strong>Agency action:</strong> Approve the revised scope before implementation.</li>
          </ul>
          <Link href="/contact/?service=white-label" className="btn btn-primary">Request a partner quote</Link>
        </div>
      </section>
      <FAQSection
        pageSlug="services/white-label"
        title="White Label FAQs"
        subtitle="How pricing, communication, confidentiality and account access work when we deliver behind your brand."
      />
    </>
  );
}
