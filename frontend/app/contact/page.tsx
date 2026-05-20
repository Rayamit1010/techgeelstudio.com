import type { Metadata } from "next";
import ContactClient from "./ContactClient";
import FAQSection from "@/components/sections/FAQSection";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

export const metadata: Metadata = {
  title: "Contact TechGeekStudio | Free SEO Audit & Growth Consultation",
  description: "Talk to our team about your SEO, paid media, or AI automation goals. Get a free site audit and 30-minute strategy call — no commitment required.",
  alternates: { canonical: "https://techgeekstudio.com/contact" },
  openGraph: {
    title: "Contact TechGeekStudio | Free SEO Audit & Growth Consultation",
    description: "Free site audit + 30-minute strategy call. No commitment required. Talk to our growth experts today.",
    url: "https://techgeekstudio.com/contact",
    images: [{ url: "https://techgeekstudio.com/og/contact.png", width: 1200, height: 630, alt: "Book a Free Strategy Session" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Book a Free Strategy Session | TechGeekStudio",
    description: "Free 30-min strategy call + custom growth roadmap. No obligation.",
    images: ["https://techgeekstudio.com/og/contact.png"],
  },
};

export default function ContactPage() {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Contact", url: "https://techgeekstudio.com/contact" },
      ]} />
      <ContactClient />
      <FAQSection pageSlug="contact" title="Got Questions?" subtitle="Find answers to the most common questions about working with TechGeekStudio." />
    </>
  );
}
