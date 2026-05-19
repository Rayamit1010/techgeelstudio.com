import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Graphic Design Services India | Brand & Creative", // template adds brand
  description: "Logo design, brand identity, social media creatives, pitch decks and ad creatives. Consistent visuals that build brand recognition and drive engagement.",
  keywords: ["graphic design India", "logo design agency", "brand identity design", "social media graphic design", "creative design agency India"],
  alternates: { canonical: "https://techgeekstudio.com/services/graphic-design" },
  openGraph: {
    title: "Graphic Design Services India | Brand & Creative | TechGeekStudio",
    description: "Logo design, brand identity, social media creatives, pitch decks and ad creatives. Consistent visuals that build brand recognition and drive engagement.",
    url: "https://techgeekstudio.com/services/graphic-design",
    images: [{ url: "https://techgeekstudio.com/og/graphic-design.png", width: 1200, height: 630, alt: "TechGeekStudio Graphic Design" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Graphic Design Services India | Brand & Creative | TechGeekStudio",
    description: "Logo design, brand identity, social media creatives, pitch decks and ad creatives. Consistent visuals that build brand recognition.",
    images: ["https://techgeekstudio.com/og/graphic-design.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Graphic Design & Branding Services",
  description: "Professional graphic design including logos, brand identity, social media graphics, marketing collateral, and motion graphics for businesses across India.",
  url: "https://techgeekstudio.com/services/graphic-design",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: "8000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "Graphic Design", item: "https://techgeekstudio.com/services/graphic-design" },
  ],
};

const data = {
  hideSchemas: true,
  color: "#FF3CAC",
  badge: "Graphic Design",
  title: "Design That",
  titleHighlight: "Speaks Before You Do.",
  subtitle:
    "From logos to social media graphics, we craft visual identities and creative systems that make your brand easier to recognize and trust.",
  heroStats: [
    { value: "Brand", label: "Identity Systems" },
    { value: "Social", label: "Creative Formats" },
    { value: "Ads", label: "Campaign Assets" },
  ],
  services: [
    {
      title: "Logo & Brand Identity",
      desc: "Full brand identity systems — logo, color palette, typography, brand guidelines — crafted to represent your vision and resonate with your target audience.",
    },
    {
      title: "Social Media Graphics",
      desc: "Eye-catching post templates, story graphics, carousel designs, and ad creatives for Instagram, Facebook, LinkedIn, and all major platforms.",
    },
    {
      title: "Marketing Collateral",
      desc: "Business cards, brochures, flyers, banners, pitch decks, and presentation templates that represent your brand professionally at every touchpoint.",
    },
    {
      title: "UI Mockups & Wireframes",
      desc: "High-fidelity website and app mockups, wireframes, and clickable prototypes that validate design decisions before development begins.",
    },
    {
      title: "Infographics & Data Visualization",
      desc: "Complex data transformed into compelling, shareable visual stories. Perfect for reports, blogs, and educational content that needs to engage.",
    },
    {
      title: "Ad Creative Design",
      desc: "Conversion-tested ad visuals for Google Display, Meta, YouTube, and programmatic campaigns. Design built to stop the scroll and drive the click.",
    },
    {
      title: "Packaging Design",
      desc: "Product packaging that stands out on shelves and screens — from concept to print-ready files with full bleed and dieline specifications.",
    },
    {
      title: "Motion Graphics & Reels",
      desc: "Animated logos, GIF banners, short-form video graphics, and Instagram/YouTube Reel overlays that bring your brand to life.",
    },
  ],
  process: [
    { step: "01", title: "Brief & Discovery", desc: "We learn your brand, audience, goals, and preferences through a structured design brief." },
    { step: "02", title: "Concept Development", desc: "2–3 initial concepts with different directions so you can see the possibilities before committing." },
    { step: "03", title: "Refinement", desc: "Structured feedback rounds to refine the design until it matches the agreed direction." },
    { step: "04", title: "Final Delivery", desc: "Production-ready files in all formats: PNG, SVG, PDF, AI, EPS — ready for web, print, and social." },
  ],
  faq: [],
};

export default function GraphicDesignPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate {...data} />
      <FAQSection
        pageSlug="services/graphic-design"
        title="Graphic Design FAQs"
        subtitle="Everything you need to know about our creative design process, turnaround times, and deliverables."
      />
    </>
  );
}
