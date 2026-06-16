import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "AI Marketing Services India | GEO, AEO & AI SEO", // template adds brand
  description: "Rank in ChatGPT, Perplexity, and Google AI Overviews. Our AI marketing stack covers GEO, AEO, predictive analytics, and automated campaign optimization.",
  alternates: { canonical: "https://techgeekstudio.com/services/ai-marketing" },
  openGraph: {
    title: "AI Marketing Services India | GEO, AEO & AI SEO | TechGeekStudio",
    description: "Rank in ChatGPT, Perplexity, and Google AI Overviews. GEO, AEO, predictive analytics, and automated campaign optimization.",
    url: "https://techgeekstudio.com/services/ai-marketing",
    images: [{ url: "https://techgeekstudio.com/og/ai-marketing.png", width: 1200, height: 630, alt: "TechGeekStudio AI Marketing" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Marketing Services India | GEO, AEO & AI SEO | TechGeekStudio",
    description: "Rank in ChatGPT, Perplexity, and Google AI Overviews. GEO, AEO & automated campaign optimization.",
    images: ["https://techgeekstudio.com/og/ai-marketing.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "AI Marketing Services",
  description: "AI-assisted audience research, ad creative testing, dynamic email personalization, and cross-channel reporting.",
  url: "https://techgeekstudio.com/services/ai-marketing",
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
    { "@type": "ListItem", position: 3, name: "AI Marketing", item: "https://techgeekstudio.com/services/ai-marketing" },
  ],
};

const data = {
  hideSchemas: true,
  color: "#FF3CAC",
  badge: "AI Marketing",
  title: "Marketing That",
  titleHighlight: "Thinks & Learns.",
  subtitle: "Stop guessing. Start learning faster. Our AI-assisted marketing workflows analyze your data, surface useful audiences, personalize touchpoints, and support campaign optimization.",
  heroStats: [
    { value: "AI", label: "Audience Research" },
    { value: "Variants", label: "Creative Testing" },
    { value: "Reports", label: "Insight Summaries" },
  ],
  services: [
    { title: "Predictive Audience Targeting", desc: "ML models that identify your highest-converting audience segments before you spend a single rupee on ads." },
    { title: "AI Ad Creative Optimization", desc: "AI-assisted A/B testing of ad creatives, headlines, and CTAs so your team can identify winners faster." },
    { title: "Personalized Email Marketing", desc: "Dynamic email content that changes based on each subscriber's behavior, preferences, and stage in the buyer journey." },
    { title: "AI-Powered Retargeting", desc: "Smart retargeting that shows the right ad to the right person at the right moment — not just everyone who visited your site." },
    { title: "Customer Lifetime Value Prediction", desc: "Identify your highest-LTV customers early and allocate marketing budget where it will generate the most long-term revenue." },
    { title: "Churn Prediction & Prevention", desc: "AI detects early churn signals and triggers personalized retention campaigns before customers leave." },
    { title: "Dynamic Pricing & Promotions", desc: "AI-driven pricing that responds to demand, competition, and customer segments to maximize revenue and conversion." },
    { title: "Cross-Channel Attribution", desc: "True multi-touch attribution using ML — understand exactly which channels and touchpoints drive revenue, not just last click." },
  ],
  process: [
    { step: "01", title: "Data Audit & Integration", desc: "Connect all your data sources — CRM, ads, website, email — into a unified customer data platform." },
    { step: "02", title: "AI Model Setup", desc: "Build and train predictive models specific to your business: conversion prediction, churn, LTV, and segment clustering." },
    { step: "03", title: "Campaign Architecture", desc: "Design AI-driven campaign structures with dynamic creative, automated rules, and budget optimization logic." },
    { step: "04", title: "Launch & Learn", desc: "Deploy campaigns with AI-assisted optimization support from day one, then refine based on real performance signals." },
    { step: "05", title: "Insights & Scale", desc: "Weekly AI-generated reports with actionable insights, plus continuous budget reallocation to maximize returns." },
  ],
  faq: [],
  longForm: [
    {
      heading: "AI Marketing: Speed and Precision, Human Judgement",
      body: [
        "AI is changing marketing faster than any technology before it, but the hype obscures what actually matters. AI marketing is not about replacing marketers with robots — it is about using artificial intelligence to make marketing faster, smarter, and more personalized, while human strategists provide the direction, creativity, and judgement that get results. The winners are not the businesses that use the most AI, but the ones that combine it best with human expertise.",
        "That is exactly how we work. AI handles the heavy lifting of research, analysis, and execution at a scale and speed no team could match, and our senior strategists own the strategy, brand, and quality. The result is marketing that moves faster and performs better without losing the human judgement that great marketing requires.",
      ],
    },
    {
      heading: "What AI Changes in Marketing",
      body: [
        "AI improves marketing in concrete ways. It finds patterns in your data that humans miss, predicts which leads and audiences are most valuable, optimizes campaigns continuously in real time, personalizes messaging at a scale impossible to do by hand, and accelerates content and creative production dramatically. Each of these translates into lower acquisition costs and higher conversion from the same budget.",
        "Crucially, these gains compound. Better targeting feeds better optimization, which produces better data, which sharpens targeting further — so an AI-augmented marketing program keeps improving rather than plateauing.",
      ],
    },
    {
      heading: "Predictive Targeting and Lead Scoring",
      body: [
        "Not all leads and audiences are equal, and AI is exceptional at telling them apart. We build predictive models that score leads by their likelihood to convert and identify the audiences most likely to become valuable customers, so your budget and your sales team focus on the prospects that matter most. This alone often transforms marketing efficiency.",
        "Instead of treating every lead the same, predictive scoring lets you prioritize the hot ones, nurture the warm ones automatically, and stop wasting effort on those that will never convert — improving both conversion rates and your team's productivity.",
      ],
    },
    {
      heading: "AI-Assisted Content and Creative",
      body: [
        "Content and creative are where AI's speed is most visible, but quality still depends on humans. We use AI to accelerate research, generate drafts and variations, and test creative at scale, then human specialists add expertise, brand voice, and accuracy. This lets us produce more high-quality content and test more creative angles than a traditional process ever could.",
        "The discipline matters: unedited, mass-produced AI content hurts a brand and its SEO. Our humanization and editing process ensures every piece reads naturally and carries genuine authority, capturing the speed of AI without the quality cost.",
      ],
    },
    {
      heading: "Campaign Optimization in Real Time",
      body: [
        "Human marketers cannot watch and adjust campaigns every minute, but AI can. We use AI-driven optimization to continuously adjust bids, budgets, audiences, and creative based on live performance, shifting spend toward what works and away from what does not — far faster and more granularly than manual management allows.",
        "This real-time optimization squeezes more return from every rupee of spend, and it runs around the clock, so your campaigns keep improving even when your team is asleep.",
      ],
    },
    {
      heading: "Personalization at Scale",
      body: [
        "Customers expect relevance, and generic messaging increasingly falls flat. AI lets us personalize at a scale that manual marketing cannot — tailoring content, offers, and timing to segments and even individuals based on their behaviour and stage in the journey. The right message to the right person at the right time consistently outperforms one-size-fits-all campaigns.",
        "We build personalization into your email, ads, and on-site experience, so each prospect feels understood rather than broadcast to — which lifts engagement, conversion, and loyalty.",
      ],
    },
    {
      heading: "Analytics That Recommend, Not Just Report",
      body: [
        "Most analytics tell you what happened; AI-powered analytics tell you what to do about it. We turn your marketing data into clear, prioritized recommendations — surfacing what is working, what is not, and where the biggest opportunities are — so decisions are based on insight rather than dashboards full of numbers nobody acts on.",
        "This shifts your marketing from reactive reporting to proactive optimization, with a clear line from data to decision to result, and transparent reporting that connects every activity back to business outcomes.",
      ],
    },
    {
      heading: "AI and SEO",
      body: [
        "Search is being reshaped by AI on both sides — how content is created and how results are generated. We use AI to accelerate keyword research, content production, and technical SEO analysis, while keeping the human expertise that satisfies Google's emphasis on genuine experience and authority. The result is SEO that scales without sacrificing quality.",
        "As search increasingly surfaces AI-generated answers, being a credible, well-structured, genuinely useful source matters more than ever. Our AI-assisted approach helps you produce that kind of content at the volume modern SEO demands.",
      ],
    },
    {
      heading: "Human Oversight and Brand Safety",
      body: [
        "AI is powerful but imperfect, and unsupervised it can produce off-brand, inaccurate, or inappropriate output. That is why human oversight is built into everything we do — strategists set the direction, review the work, and own the quality and brand safety before anything goes live. AI accelerates the work; humans guarantee it is right.",
        "This balance protects your brand while capturing AI's speed and scale, giving you the best of both: marketing that is fast and data-driven, but also accurate, on-brand, and strategically sound.",
      ],
    },
    {
      heading: "Measuring What Matters",
      body: [
        "We tie AI marketing to the metrics that determine business success — qualified leads, conversion rate, cost per acquisition, return on ad spend, and revenue — through full-funnel analytics. AI helps surface insights and optimization opportunities, and you get transparent reporting that shows exactly how every activity contributes to growth.",
        "The point of AI marketing is not novelty; it is results. We use it where it genuinely improves performance, measure honestly, and keep optimizing toward the outcomes that actually grow your business.",
      ],
    },
    {
      heading: "Marketing Automation and Nurture",
      body: [
        "Most leads are not ready to buy the moment they find you, and without nurture they simply go cold. AI-powered marketing automation keeps every lead warm with the right message at the right time — welcome sequences, educational content, social proof, and timely offers delivered across email and WhatsApp based on each person's behaviour and stage. This happens automatically, at scale, for every lead.",
        "Because the automation is driven by behaviour and scoring rather than a fixed schedule, prospects receive genuinely relevant communication that moves them toward a purchase, and your team is alerted when a lead is hot — so nothing falls through the cracks and no opportunity is wasted.",
      ],
    },
    {
      heading: "AI for Paid Media and Budget Allocation",
      body: [
        "Paid media is where AI's ability to optimize continuously pays off most directly. We use AI to decide where budget works hardest — across channels, campaigns, audiences, and creative — and to shift spend in near real time toward what is converting. This granular, constant reallocation captures returns that periodic manual adjustments simply miss.",
        "Combined with predictive audience targeting and automated creative testing, AI-driven paid media consistently lowers cost per acquisition and raises return on ad spend, turning the same budget into measurably more leads and sales.",
      ],
    },
    {
      heading: "Getting Started With AI Marketing",
      body: [
        "Adopting AI marketing does not mean overhauling everything overnight. We typically start by connecting and cleaning your data, then introduce AI where it will have the clearest impact — often predictive lead scoring, content acceleration, or campaign optimization — and expand from there as the results prove out. You see value early and build on a solid foundation.",
        "This staged approach means you are not taking a leap of faith. Each step is measurable and builds on the last, so AI becomes a growing, dependable part of your marketing rather than a risky all-at-once experiment.",
      ],
    },
    {
      heading: "Why AI Marketing Is a Competitive Necessity",
      body: [
        "AI in marketing has crossed from optional advantage to competitive necessity. Your competitors are using it to target more precisely, produce more content, optimize faster, and personalize at a scale manual marketing cannot match. Businesses that do not adopt it find their costs rising and their results slipping relative to those that do, and the gap compounds over time.",
        "The good news is that the right partner makes adoption straightforward. We bring the AI capability and the human strategy together, so you capture the efficiency and precision of AI marketing while keeping the brand judgement and creativity that protect and differentiate your business — putting you on the right side of the widening divide.",
      ],
    },
    {
      heading: "AI Marketing for Indian and Global Businesses",
      body: [
        "We apply AI marketing for businesses competing both in India and internationally, and we understand the nuances each market brings — from language and channel preferences to buying behaviour and price sensitivity. AI lets us tailor targeting, content, and timing to each market far more precisely than a one-size-fits-all approach, whether you are reaching customers in Mumbai, the UAE, the UK, or the US.",
        "Because our AI-assisted workflows scale efficiently, even smaller businesses can access the kind of data-driven, personalized marketing that was once the preserve of large enterprises with big teams and budgets — levelling the playing field and helping you punch above your weight against bigger competitors. That access to enterprise-grade marketing intelligence, without enterprise-grade overhead, is one of the most exciting shifts AI has brought to the field, and it is available to your business today.",
      ],
    },
  ],
};

export default function AiMarketingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate {...data} />
      <FAQSection pageSlug="services/ai-marketing" title="AI Marketing FAQs" subtitle="Questions about AI-powered marketing, predictive targeting, and campaign optimization." />
    </>
  );
}
