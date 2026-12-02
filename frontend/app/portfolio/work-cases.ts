import { contentText } from "@/lib/content-text";

export interface WorkCase {
  id: number;
  slug: string;
  title: string;
  short_description: string;
  category: string;
  is_illustrative: boolean | null;
}

const CATEGORY: Record<string, string> = {
  seo: "SEO", ppc: "PPC", "social-media": "Social Media", "web-design": "Web Design",
  "content-marketing": "Content Marketing", "ai-automation": "Automation", shopify: "Shopify",
};

export function normalizeWorkCases(payload: unknown): WorkCase[] {
  if (!Array.isArray(payload)) return [];
  return payload.flatMap((item): WorkCase[] => {
    if (!item || typeof item !== "object") return [];
    const { id, slug, title, short_description, challenge, service_type, category, is_illustrative } = item as Record<string, unknown>;
    if (typeof id !== "number" || typeof slug !== "string" || !/^[a-zA-Z0-9][a-zA-Z0-9-]{0,119}$/.test(slug) || typeof title !== "string") return [];
    const type = typeof service_type === "string" ? service_type : "";
    const content = typeof short_description === "string" ? short_description : typeof challenge === "string" ? challenge : "";
    return [{
      id, slug, title: contentText(title), short_description: contentText(content).slice(0, 180),
      category: CATEGORY[type] || (typeof category === "string" ? contentText(category) : "Project"),
      is_illustrative: typeof is_illustrative === "boolean" ? is_illustrative : null,
    }];
  });
}

export const illustrativeCases: WorkCase[] = [
  { is_illustrative: true, id: 1, slug: "healthcare-seo", title: "Healthcare SEO: Technical Cleanup", short_description: "SEO overhaul focused on crawlability, content depth, and qualified search demand.", category: "SEO" },
  { is_illustrative: true, id: 2, slug: "ecommerce-ppc", title: "E-Commerce PPC: Budget Waste Audit", short_description: "Rebuilt campaign structure, search terms, and conversion tracking for clearer optimization.", category: "PPC" },
  { is_illustrative: true, id: 3, slug: "d2c-social", title: "D2C Social: Content System", short_description: "Content pillars, creator-style assets, and paid social testing for a sharper brand engine.", category: "Social Media" },
  { is_illustrative: true, id: 4, slug: "legal-seo", title: "Law Firm SEO: Local Lead Flow", short_description: "Local SEO and landing-page improvements designed to drive qualified enquiries.", category: "SEO" },
  { is_illustrative: true, id: 5, slug: "saas-content", title: "SaaS Content: Topic Cluster Plan", short_description: "Content strategy built around topical authority and demo-intent queries.", category: "Content Marketing" },
  { is_illustrative: true, id: 6, slug: "restaurant-web", title: "Restaurant Website: Conversion Redesign", short_description: "Rebuilt website and landing pages to improve reservation clarity and mobile usability.", category: "Web Design" },
];
