import type { Metadata } from "next";
import AboutClient from "./AboutClient";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "About TechGeekStudio | AI-Powered Digital Marketing Agency",
  description: "We're the team that builds growth engines, not just campaigns. Learn about our mission, team, and why 500+ brands trust TechGeekStudio.",
  alternates: { canonical: "https://techgeekstudio.com/about/" },
  openGraph: {
    title: "About TechGeekStudio | AI-Powered Digital Marketing Agency",
    description: "We build growth engines, not just campaigns. 500+ brands, 7+ years, 98% retention. Meet the team behind real results.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "About TechGeekStudio" }],
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": ["Organization", "LocalBusiness", "ProfessionalService"],
  "@id": "https://techgeekstudio.com/#organization",
  name: "TechGeekStudio",
  url: "https://techgeekstudio.com",
  logo: {
    "@type": "ImageObject",
    url: "https://techgeekstudio.com/logo.png",
    width: 200,
    height: 60,
  },
  image: "https://techgeekstudio.com/og-image.jpg",
  description: "India's AI-powered digital marketing agency. SEO, PPC, Social Media, Web Design & AI Automation for 500+ brands.",
  foundingDate: "2018",
  numberOfEmployees: { "@type": "QuantitativeValue", value: 25 },
  slogan: "We Make Brands Rank, Convert & Dominate",
  email: "hello@techgeekstudio.com",
  telephone: "+91-9354223369",
  priceRange: "₹₹",
  currenciesAccepted: "INR, USD",
  paymentAccepted: "Credit Card, Bank Transfer, UPI",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Noida",
    addressRegion: "Uttar Pradesh",
    postalCode: "201301",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 28.5355,
    longitude: 77.3910,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday"],
      opens: "09:00",
      closes: "19:00",
    },
  ],
  sameAs: [
    "https://linkedin.com/company/techgeekstudio",
    "https://twitter.com/techgeekstudio",
    "https://instagram.com/techgeekstudio",
  ],
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.9",
    reviewCount: "127",
    bestRating: "5",
    worstRating: "1",
  },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Digital Marketing Services",
    itemListElement: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "SEO Services" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "PPC / Google Ads" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Social Media Marketing" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Web Design & Development" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "AI Automation" } },
    ],
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com/" },
    { "@type": "ListItem", position: 2, name: "About", item: "https://techgeekstudio.com/about/" },
  ],
};

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <AboutClient />
      <FAQSection pageSlug="about" title="Questions About TechGeekStudio" subtitle="Everything you want to know about who we are, how we work, and what makes us different." />
    </>
  );
}
