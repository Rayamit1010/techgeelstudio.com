import type { Metadata } from "next";
import TestimonialsClient from "./TestimonialsClient";

export const metadata: Metadata = {
  title: "Client Testimonials | TechGeekStudio — What Our Clients Say",
  description: "Read what 500+ satisfied clients say about TechGeekStudio's digital marketing, AI automation, and web development services. Real reviews, real results.",
  alternates: { canonical: "https://techgeekstudio.com/testimonials" },
  openGraph: {
    title: "Client Testimonials — TechGeekStudio",
    description: "500+ satisfied clients. Read real reviews about our digital marketing and AI automation services.",
    url: "https://techgeekstudio.com/testimonials",
    images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630, alt: "Client Testimonials" }],
  },
};

export default function TestimonialsPage() {
  return <TestimonialsClient />;
}
