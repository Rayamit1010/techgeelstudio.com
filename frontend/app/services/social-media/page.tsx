import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Social Media Marketing Services", // template adds brand
  description: "Turn followers into revenue. Social media strategy, content creation, community management & paid social for growing brands.",
  alternates: { canonical: "https://techgeekstudio.com/services/social-media" },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Social Media Marketing Services",
  description: "Social media strategy, content creation, community management, and paid social advertising for growing brands across India.",
  url: "https://techgeekstudio.com/services/social-media",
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
    { "@type": "ListItem", position: 3, name: "Social Media Marketing", item: "https://techgeekstudio.com/services/social-media" },
  ],
};

export default function SocialMediaServicePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        color="#FF3CAC"
        badge="Social Media Marketing"
        title="Followers Don't Pay Bills."
        titleHighlight="Revenue Does."
        subtitle="Social media that drives real business outcomes — brand awareness, community engagement, lead generation, and direct revenue attribution."
        heroStats={[
          { value: "190x", label: "Peak Follower Growth" },
          { value: "8.7%", label: "Avg. Engagement Rate" },
          { value: "$4.2M", label: "Social Revenue Generated" },
        ]}
        services={[
          { title: "Social Media Strategy", desc: "Platform selection, content pillars, tone of voice, and competitive positioning tailored to your brand and audience." },
          { title: "Content Creation", desc: "Scroll-stopping graphics, carousels, Reels scripts, and copy created by our in-house creative team." },
          { title: "Community Management", desc: "Daily monitoring, responding to comments and DMs, and community building to drive engagement and loyalty." },
          { title: "Instagram Growth", desc: "Hashtag strategy, Reels optimization, story tactics, and engagement pods to grow your Instagram organically." },
          { title: "LinkedIn Marketing", desc: "B2B-focused LinkedIn strategy for thought leadership, lead generation, and professional brand building." },
          { title: "Paid Social Advertising", desc: "Meta, Instagram, LinkedIn, and Twitter/X paid campaigns that amplify organic content and drive conversions." },
          { title: "Influencer Marketing", desc: "Micro and macro influencer identification, outreach, campaign management, and ROI tracking." },
          { title: "Social Analytics", desc: "Monthly reports tracking reach, engagement, follower growth, website traffic from social, and revenue attribution." },
        ]}
        process={[
          { step: "01", title: "Brand Audit", desc: "Review current social presence, competitor analysis, and audience persona research." },
          { step: "02", title: "Content Strategy", desc: "Build content pillars, posting calendar, and creative templates aligned with brand identity." },
          { step: "03", title: "Content Production", desc: "Weekly content creation, scheduling, and publishing across chosen platforms." },
          { step: "04", title: "Engage & Grow", desc: "Daily community management, hashtag optimization, and engagement tactics." },
          { step: "05", title: "Analyse & Scale", desc: "Monthly performance review with content refresh and new growth tactics each cycle." },
        ]}
        faq={[]}
      />
      <FAQSection pageSlug="services/social-media" title="Social Media Marketing FAQs" subtitle="Common questions about our social media management, content creation, and growth strategy." />
    </>
  );
}
