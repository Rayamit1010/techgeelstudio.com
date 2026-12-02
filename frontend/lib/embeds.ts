/**
 * Calculators other sites can embed (/embed/[tool]).
 *
 * The tools were built for visitors we don't yet have: six calculators drew 5
 * search impressions in 90 days. Letting other people put them on their own
 * pages turns them into something that earns links instead of waiting for
 * traffic — the attribution link in the frame is the whole exchange.
 */
export interface EmbeddableTool {
  slug: string;
  title: string;
  description: string;
  /** Starting iframe height in px: measured at desktop width plus ~50px. The
   *  frame also posts its real height (tgs-embed-height) for hosts that listen. */
  height: number;
}

export const EMBEDDABLE_TOOLS: EmbeddableTool[] = [
  { slug: "marketing-roi-calculator", title: "Marketing ROI Calculator", description: "Return, cost per customer, break-even and lifetime value on a marketing budget.", height: 1820 },
  { slug: "website-cost-calculator", title: "Website Cost Calculator", description: "Scope a website and see what drives its cost, plus the yearly running costs.", height: 2980 },
  { slug: "seo-roi-calculator", title: "SEO ROI Calculator", description: "Estimate the leads, customers and revenue organic search could return.", height: 1580 },
  { slug: "cost-per-lead-calculator", title: "Cost Per Lead Calculator", description: "Cost per lead, cost per customer and return on ad spend.", height: 1520 },
  { slug: "ad-budget-calculator", title: "Ad Budget Split Calculator", description: "Split a budget between Google and Meta and compare cost per lead.", height: 1520 },
  { slug: "ai-agent-savings-calculator", title: "AI Automation Savings Calculator", description: "Savings, payback and first-year ROI from automating repetitive work.", height: 1440 },
];

export function embedSnippet(tool: EmbeddableTool): string {
  return `<iframe src="https://techgeekstudio.com/embed/${tool.slug}/" width="100%" height="${tool.height}" style="border:1px solid #e2e8f0;border-radius:12px;max-width:100%" loading="lazy" title="${tool.title}"></iframe>`;
}
