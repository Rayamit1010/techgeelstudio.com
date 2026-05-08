import type { Metadata } from "next";
import BlogClient from "./BlogClient";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Digital Marketing Blog | TechGeekStudio",
  description: "Expert insights on SEO, PPC, social media, and digital marketing strategy. Real tactics from practitioners managing millions in ad spend.",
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
