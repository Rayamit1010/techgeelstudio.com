import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllCaseStudies, getCaseStudy } from "@/lib/case-study-data";
import CaseStudyClient from "./CaseStudyClient";

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllCaseStudies().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cs = getCaseStudy(slug);
  if (!cs) return { title: "Case Study | TechGeekStudio" };
  return {
    title: cs.metaTitle,
    description: cs.metaDesc,
    openGraph: {
      title: cs.metaTitle, description: cs.metaDesc,
      type: "article",
      images: [{ url: "https://techgeekstudio.com/og-image.jpg", width: 1200, height: 630 }],
    },
    alternates: { canonical: `https://techgeekstudio.com/case-studies/${slug}/` },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cs = getCaseStudy(slug);
  if (!cs) notFound();

  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: cs.heroHeadline,
    description: cs.metaDesc,
    author: { "@type": "Organization", name: "TechGeekStudio", url: "https://techgeekstudio.com" },
    publisher: { "@type": "Organization", name: "TechGeekStudio", logo: { "@type": "ImageObject", url: "https://techgeekstudio.com/logo.png" } },
    mainEntityOfPage: { "@type": "WebPage", "@id": `https://techgeekstudio.com/case-studies/${slug}/` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <CaseStudyClient cs={cs} />
    </>
  );
}
