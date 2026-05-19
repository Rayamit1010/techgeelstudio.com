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
        color="#7B2FFF"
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
      />
      <FAQSection pageSlug="services/content-marketing" title="Content Marketing FAQs" subtitle="Questions about AI content creation, SEO writing, blog management, and content strategy." />
    </>
  );
}
