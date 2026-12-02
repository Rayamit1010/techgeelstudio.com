/**
 * The free calculators, and which service pages and blog posts promote each.
 * Used by CalculatorPromo (service pages, blog posts) and RelatedCalculators
 * (the calculators themselves).
 */
export interface CalculatorInfo {
  href: string;
  icon: string;
  title: string;
  desc: string;
  services: string[];
}

export const CALCULATORS: CalculatorInfo[] = [
  {
    href: "/tools/marketing-roi-calculator/",
    icon: "💹",
    title: "Marketing ROI Calculator",
    desc: "See the return, cost per customer and payback on a marketing budget, agency fees included.",
    services: ["seo", "ppc", "google-ads", "social-media", "lead-generation", "content-marketing", "email-marketing", "local-seo", "ai-marketing", "conversion-rate-optimization"],
  },
  {
    href: "/tools/website-cost-calculator/",
    icon: "🧱",
    title: "Website Cost Calculator",
    desc: "Scope your website, see what drives its cost and get a quote for exactly that scope.",
    services: ["web-design", "web-development", "wordpress-development", "cms-development", "shopify", "ui-ux", "app-development"],
  },
  {
    href: "/tools/seo-roi-calculator/",
    icon: "📈",
    title: "SEO ROI Calculator",
    desc: "Estimate the leads, customers and revenue organic search could bring in.",
    services: ["seo", "technical-seo", "local-seo", "ecommerce-seo", "content-marketing"],
  },
  {
    href: "/tools/cost-per-lead-calculator/",
    icon: "🎯",
    title: "Cost Per Lead Calculator",
    desc: "Work out your cost per lead, cost per customer and return on ad spend.",
    services: ["ppc", "google-ads", "lead-generation", "conversion-rate-optimization", "social-media"],
  },
  {
    href: "/tools/ad-budget-calculator/",
    icon: "💸",
    title: "Ad Budget Split Calculator",
    desc: "Split a monthly budget between Google and Meta and compare the leads each returns.",
    services: ["ppc", "google-ads", "social-media"],
  },
  {
    href: "/tools/ai-agent-savings-calculator/",
    icon: "🤖",
    title: "AI Automation Savings Calculator",
    desc: "See the savings, payback and ROI of automating repetitive work.",
    services: ["ai-agents", "ai-automation", "marketing-automation", "whatsapp-marketing", "crm"],
  },
];

export function calculatorsFor(service: string | undefined, limit = 2): CalculatorInfo[] {
  if (!service) return [];
  return CALCULATORS.filter((c) => c.services.includes(service)).slice(0, limit);
}

/**
 * Monthly plan fees exactly as published on /pricing/. Change both together.
 */
export const PLAN_FEES = [
  { id: "starter", label: "Starter", monthly: 25000, annual: 20000 },
  { id: "growth", label: "Growth", monthly: 55000, annual: 45000 },
  { id: "scale", label: "Scale", monthly: 120000, annual: 99000 },
] as const;
