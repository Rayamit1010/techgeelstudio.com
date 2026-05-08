import type { Metadata } from "next";
import BlogClient from "./BlogClient";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Digital Marketing Blog | TechGeekStudio",
  description: "Expert insights on SEO, PPC, social media, and digital marketing strategy. Real tactics from practitioners managing millions in ad spend.",
  openGraph: {
    title: "Digital Marketing Blog | TechGeekStudio",
    description: "Expert insights on SEO, PPC, social media, and digital marketing strategy. Real tactics from practitioners managing millions in ad spend.",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "Digital Marketing Blog | TechGeekStudio" }],
  },
  alternates: { canonical: "https://techgeekstudio.com/blog" },
};

export default function BlogPage() {
  return (
    <>
      <BlogClient />
      <FAQSection pageSlug="blog" title="Blog FAQs" subtitle="Questions about our content, publishing schedule, and how to get more from our insights." />
    </>
  );
}
