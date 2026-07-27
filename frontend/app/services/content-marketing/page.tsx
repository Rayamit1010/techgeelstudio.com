import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Content Marketing Services India | SEO-Led Content", // template adds brand
  description: "Long-form articles, pillar pages, case studies, email sequences & video scripts. AI-assisted writing reviewed by experts — content that ranks and converts.",
  alternates: { canonical: "https://techgeekstudio.com/services/content-marketing" },
  openGraph: {
    title: "Content Marketing Services India | SEO-Led Content | TechGeekStudio",
    description: "Long-form articles, pillar pages, case studies, email sequences & video scripts. AI-assisted writing reviewed by experts — content that ranks and converts.",
    url: "https://techgeekstudio.com/services/content-marketing",
    images: [{ url: "https://techgeekstudio.com/og/content-marketing.png", width: 1200, height: 630, alt: "TechGeekStudio Content Marketing" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Content Marketing Services India | SEO-Led Content | TechGeekStudio",
    description: "Long-form articles, pillar pages, case studies & email sequences. AI-assisted writing reviewed by experts.",
    images: ["https://techgeekstudio.com/og/content-marketing.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Content Marketing Services",
  description: "AI-assisted, human-perfected content strategy including SEO blogs, pillar pages, case studies, and email sequences that rank and convert.",
  url: "https://techgeekstudio.com/services/content-marketing",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: "12000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "Content Marketing", item: "https://techgeekstudio.com/services/content-marketing" },
  ],
};

export default function ContentMarketingServicePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        color="#4338CA"
        badge="Content Marketing"
        title="Content That Ranks."
        titleHighlight="Content That Sells."
        subtitle="AI-assisted research, human-perfected writing. Content strategy that builds topical authority, drives organic traffic, and converts readers into customers."
        heroStats={[
          { value: "Topics", label: "Cluster Strategy" },
          { value: "Briefs", label: "Search Intent Mapping" },
          { value: "Human", label: "Editorial Review" },
        ]}
        services={[
          { title: "Content Strategy", desc: "Topic cluster mapping, content calendar, keyword-content alignment, and competitive content gap analysis." },
          { title: "Long-Form Blog Content", desc: "2,000-5,000 word in-depth articles written by industry specialists and optimized for search and conversions." },
          { title: "Pillar Page Creation", desc: "Comprehensive pillar pages that establish topical authority and serve as link magnets for your niche." },
          { title: "Case Studies & White Papers", desc: "Authority-building long-form content that positions your brand as the definitive expert in your field." },
          { title: "Email Newsletter Sequences", desc: "Nurture sequences, welcome emails, and regular newsletters that keep your audience engaged and buying." },
          { title: "Video Scripts", desc: "YouTube, TikTok, and Reels scripts that combine entertainment with strategic messaging for maximum impact." },
          { title: "Content Repurposing", desc: "Turn one blog post into 10 pieces of content — LinkedIn posts, Twitter threads, carousels, email snippets." },
          { title: "Editorial Quality Review", desc: "Every piece of content is reviewed for clarity, usefulness, originality, brand voice, and search intent before publishing." },
        ]}
        process={[
          { step: "01", title: "Keyword & Topic Research", desc: "AI-powered research to find high-value topics your audience is searching for." },
          { step: "02", title: "Content Brief", desc: "Detailed brief with target keyword, outline, headers, word count, and reference links." },
          { step: "03", title: "AI-Assisted Writing", desc: "First draft created with AI assistance, then thoroughly rewritten by human specialists." },
          { step: "04", title: "Edit, Optimize, Score", desc: "SEO optimization, tone scoring, readability check, and final human editorial review." },
          { step: "05", title: "Publish & Promote", desc: "Content published and promoted through social, email, and link outreach for maximum reach." },
        ]}
        faq={[]}
        longForm={[
          {
            heading: "Content Marketing That Compounds",
            body: [
              "Most marketing channels stop working the moment you stop paying. Content marketing is different: a well-researched article that ranks can attract qualified visitors for years, and a library of useful content compounds into an asset that lowers your cost of acquisition over time. That is why content marketing generates several times more leads than outbound at a fraction of the cost — but only when it is done with strategy and quality, not churned out for the sake of volume.",
              "We build content as a long-term growth engine. Every piece is designed to attract the right audience, answer a real question better than the competing results, and move readers one step closer to becoming customers — while collectively establishing your brand as a credible authority in your category.",
            ],
          },
          {
            heading: "Strategy Before Volume",
            body: [
              "Publishing more content is not a strategy. We start by defining who you are writing for, what they search for at each stage of their journey, which keywords are realistic to target, and how content supports your business goals. The output is a content roadmap organized into topic clusters — groups of related pieces that interlink and build topical authority around the themes that matter to your business.",
              "This structure tells us exactly what to create and why, so effort goes into content with a clear purpose and a path to ranking, rather than scattered posts that never gain traction.",
            ],
          },
          {
            heading: "How We Research What to Write",
            body: [
              "Great content starts with great research. We combine Search Console data on what already brings you traffic, competitor analysis of what works in your space, keyword research on volume and intent, and AI-assisted trend analysis to surface rising topics. Every piece is backed by evidence that real people are searching for it and that you can realistically compete.",
              "This research-first approach is the difference between content that quietly accumulates rankings and traffic, and content that is published, ignored, and forgotten.",
            ],
          },
          {
            heading: "AI-Assisted, Human-Perfected",
            body: [
              "We use AI to do what it does well — research, structure, and accelerate first drafts — and human specialists to do what AI cannot: add genuine expertise, brand voice, real examples, and the nuance that makes content trustworthy. Our process runs every piece through a multi-step humanization and editing workflow so the final result reads naturally, carries authority, and passes AI-detection checks.",
              "The result is the best of both worlds: the speed and scale of AI with the credibility and craft of experienced human writers and editors. Mass-produced, robotic content does more harm than good, and we avoid it deliberately.",
            ],
          },
          {
            heading: "Built for SEO and E-E-A-T",
            body: [
              "Content and SEO are inseparable. Every piece we produce is structured for search from the ground up: a clear heading hierarchy, a target keyword and related terms used naturally, descriptive internal links, relevant schema markup, and a format that answers the searcher's intent comprehensively. We write to satisfy Google's emphasis on experience, expertise, authoritativeness, and trust — because in 2026 that is what separates content that ranks from content that does not.",
              "We also optimize for how people actually search now, including conversational and voice queries, so your content stays discoverable as search behaviour evolves.",
            ],
          },
          {
            heading: "Distribution: The Half Everyone Skips",
            body: [
              "Publishing content is only half the job; getting it in front of people is the other half. We distribute every piece across the channels that fit your audience — social media, email newsletters, content syndication, and targeted outreach for backlinks. A great article that nobody sees delivers no return, so we make sure each piece reaches its maximum potential audience.",
              "This distribution layer is what turns content from a cost center into a growth channel, multiplying the reach and impact of work you have already invested in.",
            ],
          },
          {
            heading: "Updating and Pruning Existing Content",
            body: [
              "New content is not always the fastest path to results. Refreshing a page that already has some authority — updating the information, improving the keyword targeting, and strengthening the structure — often delivers faster SEO wins than starting from scratch. We audit your existing content library, identify underperforming pages with ranking potential, and improve them, while pruning or consolidating thin pages that drag down your site's overall quality.",
              "This ongoing maintenance keeps your content library healthy and competitive, ensuring your best work keeps earning rankings rather than quietly decaying over time.",
            ],
          },
          {
            heading: "Measuring Content ROI",
            body: [
              "We track the metrics that prove content is working: organic traffic to each piece, keyword rankings, engagement signals like dwell time, backlinks earned, and most importantly the leads and revenue that content influences. Monthly reporting ties the content program back to business outcomes, so you can see exactly how your content library is contributing to growth.",
              "Content marketing is a compounding investment, and transparent measurement is how we make sure every piece is pulling its weight and the overall program keeps improving.",
            ],
          },
          {
            heading: "Different Formats for Different Goals",
            body: [
              "Content marketing is far more than blog posts. We produce the full range of formats and match each to a goal: long-form guides and articles to win search rankings, landing-page copy to convert, email sequences to nurture, case studies to build trust, video scripts to capture attention, and lead magnets to grow your list. The right format depends on where your audience is and what you need them to do next.",
              "By orchestrating these formats together rather than in isolation, we build a content ecosystem where each piece reinforces the others — an article captures a searcher, a lead magnet converts them to a subscriber, and an email sequence nurtures them toward a sale.",
            ],
          },
          {
            heading: "Content for Every Stage of the Funnel",
            body: [
              "Not everyone who finds you is ready to buy, and content that ignores this converts poorly. We map content to the buyer's journey: top-of-funnel pieces that answer the questions people ask while they are still learning, middle-of-funnel content that compares options and builds the case for your approach, and bottom-of-funnel content that removes the final doubts before a purchase.",
              "This full-funnel coverage means you attract people early, stay useful as they evaluate, and are the obvious choice when they decide — instead of only competing for the small slice of buyers who are ready to act today.",
            ],
          },
          {
            heading: "Why Indian Businesses Choose Us for Content",
            body: [
              "We combine AI-accelerated production with senior human editorial judgement, which lets us deliver quality content at a volume and consistency most teams struggle to match — without the robotic, generic tone that hurts more than it helps. We understand the Indian market and audience while also producing content for international clients across the UAE, UK, and US, and we can work across English, Hindi, and major regional languages to reach Tier-2 and Tier-3 markets.",
              "Above all, we treat content as a measurable growth investment, not a vanity exercise. If you want a content partner who researches before writing, optimizes for both search engines and real readers, distributes what it produces, and reports honestly on results, that is exactly how we work.",
            ],
          },
        ]}
      />
      <FAQSection pageSlug="services/content-marketing" title="Content Marketing FAQs" subtitle="Questions about AI content creation, SEO writing, blog management, and content strategy." />
    </>
  );
}
