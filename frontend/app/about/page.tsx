import type { Metadata } from "next";
import AboutClient from "./AboutClient";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "About TechGeekStudio | AI-Powered Digital Marketing Agency",
  // Note: layout template appends "| TechGeekStudio" — keep brand in title via absolute if needed
  description: "We're the team that builds growth engines, not just campaigns. Learn about our mission, team, and why 500+ brands trust TechGeekStudio.",
  alternates: { canonical: "https://techgeekstudio.com/about" },
};

export default function AboutPage() {
  return (
    <>
      <AboutClient />
      <FAQSection pageSlug="about" title="Questions About TechGeekStudio" subtitle="Everything you want to know about who we are, how we work, and what makes us different." />
    </>
  );
}
