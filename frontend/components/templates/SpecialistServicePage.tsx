import type { Metadata } from "next";
import ServiceDetailTemplate from "./ServiceDetailTemplate";
import { SPECIALIST_SERVICES, type SpecialistSlug } from "@/lib/specialist-services";

export function specialistMetadata(slug: SpecialistSlug): Metadata {
  const { metaTitle, description } = SPECIALIST_SERVICES[slug];
  const url = `https://techgeekstudio.com/services/${slug}/`;
  return {
    title: metaTitle,
    description,
    alternates: { canonical: url },
    openGraph: { title: metaTitle, description, url },
    twitter: { card: "summary", title: metaTitle, description },
  };
}

export default function SpecialistServicePage({ slug }: { slug: SpecialistSlug }) {
  return <ServiceDetailTemplate {...SPECIALIST_SERVICES[slug]} slug={slug} />;
}
