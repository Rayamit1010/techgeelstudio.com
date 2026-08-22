import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Content Marketing Services | TechGeekStudio",
  description: "AI-assisted, human-perfected content that ranks on Google and converts visitors into customers. Blogs, case studies, whitepapers & more.",
  openGraph: {
    title: "Content Marketing Services | TechGeekStudio",
    description: "AI-assisted, human-perfected content that ranks on Google and converts visitors into customers. Blogs, case studies, whitepapers & more.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "Content Marketing Services | TechGeekStudio" }],
  },
  alternates: { canonical: "https://techgeekstudio.com/services/content-marketing/" },
};

export default function ContentMarketingServicePage() {

  const serviceSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "name": "Content Marketing",
      "description": "AI-assisted content strategy and creation that drives organic traffic, builds authority and generates leads.",
      "serviceType": "MarketingService",
      "provider": {
        "@type": "LocalBusiness",
        "name": "TechGeekStudio",
        "url": "https://techgeekstudio.com",
        "telephone": "+91-9354223369",
        "address": {
          "@type": "PostalAddress",
          "addressCountry": "IN",
          "addressRegion": "Delhi"
        }
      },
      "areaServed": {
        "@type": "Country",
        "name": "India"
      },
      "url": "https://techgeekstudio.com/services/content-marketing/",
      "offers": {
        "@type": "Offer",
        "priceCurrency": "INR",
        "availability": "https://schema.org/InStock"
      }
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://techgeekstudio.com/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Services",
          "item": "https://techgeekstudio.com/services/"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Content Marketing",
          "item": "https://techgeekstudio.com/services/content-marketing/"
        }
      ]
    }
  ]
};

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <ServiceDetailTemplate
        color="#7B2FFF"
        badge="Content Marketing"
        title="Content That Ranks."
        titleHighlight="Content That Sells."
        subtitle="AI-assisted research, human-perfected writing. Content strategy that builds topical authority, drives organic traffic, and converts readers into customers."
        heroStats={[
          { value: "+280%", label: "Avg. Organic Traffic from Content" },
          { value: "4.2x", label: "Avg. Content ROI" },
          { value: "Human", label: "Tone Quality Guarantee" },
        ]}
        services={[
          { title: "Content Strategy", desc: "Topic cluster mapping, content calendar, keyword-content alignment, and competitive content gap analysis." },
          { title: "Long-Form Blog Content", desc: "2,000-5,000 word in-depth articles written by industry specialists and optimized for search and conversions." },
          { title: "Pillar Page Creation", desc: "Comprehensive pillar pages that establish topical authority and serve as link magnets for your niche." },
          { title: "Case Studies & White Papers", desc: "Authority-building long-form content that positions your brand as the definitive expert in your field." },
          { title: "Email Newsletter Sequences", desc: "Nurture sequences, welcome emails, and regular newsletters that keep your audience engaged and buying." },
          { title: "Video Scripts", desc: "YouTube, TikTok, and Reels scripts that combine entertainment with strategic messaging for maximum impact." },
          { title: "Content Repurposing", desc: "Turn one blog post into 10 pieces of content — LinkedIn posts, Twitter threads, carousels, email snippets." },
          { title: "AI Tone Quality Scoring", desc: "Every piece of content is scored for human-tone naturalness. We guarantee it passes AI detection tools." },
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
