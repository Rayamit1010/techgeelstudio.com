import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Social Media Marketing Services | TechGeekStudio",
  description: "Turn followers into revenue. Social media strategy, content creation, community management & paid social for growing brands.",
  openGraph: {
    title: "Social Media Marketing Services | TechGeekStudio",
    description: "Turn followers into revenue. Social media strategy, content creation, community management & paid social for growing brands.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "Social Media Marketing Services | TechGeekStudio" }],
  },
  alternates: { canonical: "https://techgeekstudio.com/services/social-media/" },
};

export default function SocialMediaServicePage() {

  const serviceSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "name": "Social Media Marketing",
      "description": "Full-service social media management including strategy, content creation, community management and paid ads.",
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
      "url": "https://techgeekstudio.com/services/social-media/",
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
          "name": "Social Media Marketing",
          "item": "https://techgeekstudio.com/services/social-media/"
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
