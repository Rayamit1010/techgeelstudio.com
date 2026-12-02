import type { Metadata } from "next";
import ContactClient from "./ContactClient";
import FAQSection from "@/components/sections/FAQSection";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";

export const metadata: Metadata = {
  title: "Contact TechGeekStudio | Discuss Your Project",
  description: "Discuss your website, SEO, paid media or automation project with TechGeekStudio. Tell the studio what you want to build or improve.",
  alternates: { canonical: "https://techgeekstudio.com/contact" },
  openGraph: {
    title: "Discuss Your Project | TechGeekStudio",
    description: "Tell the studio what you want to build or improve.",
    url: "https://techgeekstudio.com/contact",
    images: [{ url: "https://techgeekstudio.com/og/contact.png", width: 1200, height: 630, alt: "TechGeekStudio contact" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Discuss Your Project | TechGeekStudio",
    description: "Tell the studio what you want to build or improve.",
    images: ["https://techgeekstudio.com/og/contact.png"],
  },
};

const faqs = [
  {
    question: "What should I include in my enquiry?",
    answer: "Your name and email address are enough to get started. If you have a website or know what you want to change, include that so we can give you a useful reply.",
  },
  {
    question: "What happens after I send the form?",
    answer: "A member of TechGeekStudio will review your enquiry and reply by email to discuss a next step. Submitting the form does not book a call.",
  },
  {
    question: "Can I get in touch without using the form?",
    answer: "Yes. You can email hello@techgeekstudio.com or message +91 93542 23369 on WhatsApp.",
  },
  {
    question: "Is the project enquiry the same as the instant audit?",
    answer: "No. The enquiry is reviewed by the studio team. The instant website audit is a separate tool you can run yourself.",
  },
];

export default function ContactPage() {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Contact", url: "https://techgeekstudio.com/contact" },
      ]} />
      <ContactClient />
      <FAQSection pageSlug="contact" title="Before you get in touch" subtitle="A few common questions about contacting the studio." faqs={faqs} />
    </>
  );
}
