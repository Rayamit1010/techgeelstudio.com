import type { Metadata } from "next";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import TestimonialsClient from "./TestimonialsClient";

export const metadata: Metadata = {
  title: "Client Proof — Real Brands We've Built",
  description: "See real client brands TechGeekStudio has designed and built — live sites you can inspect, references on request, and results tracked in a shared dashboard.",
  alternates: { canonical: "https://techgeekstudio.com/testimonials" },
  openGraph: {
    title: "Client Proof — TechGeekStudio",
    description: "Real client brands we've designed and built — live sites, references on request, measurable results.",
    url: "https://techgeekstudio.com/testimonials",
    images: [{ url: "https://techgeekstudio.com/og/home.png", width: 1200, height: 630, alt: "Client Proof — TechGeekStudio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Client Proof — TechGeekStudio",
    description: "Real client brands we've designed and built — live sites, references on request, measurable results.",
    images: ["https://techgeekstudio.com/og/home.png"],
  },
};

export default function TestimonialsPage() {
  return (
    <>
      <BreadcrumbSchema items={[
        { name: "Home", url: "https://techgeekstudio.com" },
        { name: "Testimonials", url: "https://techgeekstudio.com/testimonials" },
      ]} />
      <TestimonialsClient />
    </>
  );
}
