// These previously published detail URLs are retired, even if old API data
// temporarily loses its illustrative flag. Keep the .htaccess 410 list aligned.
export const retiredIllustrativePortfolioSlugs = [
  "ai-automation-lead-nurturing",
  "content-marketing-b2b-saas-pipeline",
  "ecommerce-seo-340-percent-traffic",
  "local-seo-restaurant-chain",
  "ppc-roas-8x-real-estate",
  "shopify-d2c-beauty-brand",
  "social-media-growth-edtech",
  "web-design-conversion-rate-saas",
] as const;

type PortfolioCase = { slug?: string; is_illustrative?: boolean };
const retired = new Set<string>(retiredIllustrativePortfolioSlugs);

export function isIllustrativePortfolioCase(item: PortfolioCase): boolean {
  return item.is_illustrative === true || retired.has(item.slug ?? "");
}

export function hasPublicPortfolioDetail<T extends PortfolioCase>(item: T): item is T & { slug: string } {
  return Boolean(item.slug) && !isIllustrativePortfolioCase(item);
}
