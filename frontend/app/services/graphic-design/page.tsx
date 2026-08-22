import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Graphic Design Services India | Brand Identity & Visual Design | TechGeekStudio",
  description: "Professional graphic design services — logos, brand identity, social media graphics, UI mockups, print design & more. AI-assisted creative design for businesses.",
  keywords: ["graphic design India", "logo design agency", "brand identity design", "social media graphic design", "creative design agency India"],
  openGraph: {
    title: "Graphic Design Services India | Brand Identity & Visual Design | TechGeekStudio",
    description: "Professional graphic design services — logos, brand identity, social media graphics, UI mockups, print design & more. AI-assisted creative design for businesses.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "Graphic Design Services India | Brand Identity & Visual Design | TechGeekStudio" }],
  },
  alternates: { canonical: "https://techgeekstudio.com/services/graphic-design/" },
};

const data = {
  color: "#FF3CAC",
  badge: "Graphic Design",
  title: "Design That",
  titleHighlight: "Speaks Before You Do.",
  subtitle:
    "From logos that command respect to social media graphics that stop the scroll — we craft visual identities that make your brand unforgettable and your competition irrelevant.",
  heroStats: [
    { value: "500+", label: "Designs Delivered" },
    { value: "2 Days", label: "Avg. Turnaround" },
    { value: "100%", label: "Revision Flexibility" },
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
    { step: "03", title: "Refinement", desc: "Unlimited feedback rounds until the design is exactly what you envisioned — no shortcuts." },
    { step: "04", title: "Final Delivery", desc: "Production-ready files in all formats: PNG, SVG, PDF, AI, EPS — ready for web, print, and social." },
  ],
  faq: [],
};

export default function GraphicDesignPage() {

  const serviceSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "name": "Graphic Design",
      "description": "Professional brand identity, social media graphics, marketing collateral and motion graphics.",
      "serviceType": "GraphicDesign",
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
      "url": "https://techgeekstudio.com/services/graphic-design/",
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
          "name": "Graphic Design",
          "item": "https://techgeekstudio.com/services/graphic-design/"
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
      <ServiceDetailTemplate {...data} />
      <FAQSection
        pageSlug="services/graphic-design"
        title="Graphic Design FAQs"
        subtitle="Everything you need to know about our creative design process, turnaround times, and deliverables."
      />
    </>
  );
}
