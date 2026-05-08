import type { Metadata } from "next";
import ContactClient from "./ContactClient";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Contact TechGeekStudio | Book Free Strategy Session",
  description: "Book a free 30-minute strategy call and get a custom growth roadmap. No obligation, no pushy sales tactics — just real insights.",
  alternates: { canonical: "https://techgeekstudio.com/contact" },
};

export default function ContactPage() {
  return (
    <>
      <FAQSection pageSlug="contact" title="Got Questions?" subtitle="Find answers to the most common questions about working with TechGeekStudio." />
      <ContactClient />
    </>
  );
}
