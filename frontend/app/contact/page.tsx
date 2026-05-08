import type { Metadata } from "next";
import ContactClient from "./ContactClient";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Contact TechGeekStudio | Book Free Strategy Session",
  description: "Book a free 30-minute strategy call and get a custom growth roadmap. No obligation, no pushy sales tactics — just real insights.",
  alternates: { canonical: "https://techgeekstudio.com/contact" },
  openGraph: {
    title: "Book a Free Strategy Session | TechGeekStudio",
    description: "Get a free 30-min strategy call + custom growth roadmap. No obligation. Real insights from experts managing 500+ brands.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "Contact TechGeekStudio" }],
  },
};

export default function ContactPage() {
  return (
    <>
      <FAQSection pageSlug="contact" title="Got Questions?" subtitle="Find answers to the most common questions about working with TechGeekStudio." />
      <ContactClient />
    </>
  );
}
