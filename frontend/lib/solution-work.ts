import { portfolioWebsites } from "./portfolio-websites";

export type WorkExample = {
  title: string;
  context: string;
  description: string;
  link?: string;
};

const commercialPlatforms: Readonly<Record<string, string>> = {
  wordpress: "WordPress", shopify: "Shopify", react: "React", "html-css": "HTML/CSS",
};

export const studioWork = {
  dashboard: {
    title: "TechGeekStudio operations dashboard",
    context: "Studio-built · Internal tool",
    description: "A workspace for viewing and managing leads, publishing tasks, and site operations. The interface is built with React and Next.js.",
  },
  crm: {
    title: "TechGeekStudio lead management",
    context: "Studio-built · Internal tool",
    description: "An enquiry workspace with searchable leads, pipeline stages, source information, and controlled export. The lead workflow runs behind sign-in.",
  },
  cms: {
    title: "TechGeekStudio publishing workspace",
    context: "Studio-built · Internal tool",
    description: "A content workspace for creating and editing articles and managing their publishing status, with public pages separated from editor access.",
  },
} satisfies Record<string, WorkExample>;

const studioStack: Readonly<Record<string, readonly WorkExample[]>> = {
  react: [studioWork.dashboard],
  nextjs: [studioWork.dashboard, studioWork.cms],
  typescript: [studioWork.dashboard],
  javascript: [studioWork.dashboard],
  php: [studioWork.crm, studioWork.cms],
  laravel: [studioWork.crm, studioWork.cms],
};

// Only exact public portfolio platform labels qualify. A WordPress listing
// is not proof of Elementor, WooCommerce, a custom PHP build, or a DB engine.
export function technologyWork(slug: string): WorkExample[] {
  const platform = commercialPlatforms[slug];
  const publicWork = platform ? portfolioWebsites.filter((p) => p.technology === platform).map((p) => ({
    title: p.name,
    context: "Public portfolio · " + p.technology + " · " + p.category,
    description: p.description,
    link: p.url,
  })) : [];
  return [...publicWork, ...(studioStack[slug] ?? [])];
}
