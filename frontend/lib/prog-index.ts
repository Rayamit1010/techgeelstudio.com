/**
 * Which service × city pages are indexable. Kept free of heavy imports so the
 * client-side service template can use it without bundling location-data.
 * lib/programmatic-data.ts builds on this; keep PROG_CITY_NAMES in line with
 * the cities that get programmatic pages there (not retired, not hub-only).
 */
export const PROG_CITY_NAMES: Record<string, string> = {
  delhi: "Delhi",
  noida: "Noida",
  mumbai: "Mumbai",
  bangalore: "Bangalore",
  hyderabad: "Hyderabad",
  chennai: "Chennai",
  pune: "Pune",
  ahmedabad: "Ahmedabad",
  kolkata: "Kolkata",
};

/**
 * Service × city pairs consolidated in Sept 2026: zero Search Console
 * impressions in the 90 days to 2026-09-12 (docs/city-pages-review-2026-09.md).
 * Their pages still build so old links resolve, but they are noindex, left out
 * of the sitemap and the internal link mesh, and city pages link to the main
 * service page instead. Delhi and Noida are priority markets and are exempt.
 * Delete a line to bring a pair back once there is demand for it.
 */
export const CONSOLIDATED_PAIRS = new Set([
  "seo/pune",
  "ppc/mumbai", "ppc/ahmedabad",
  "social-media/mumbai", "social-media/bangalore", "social-media/hyderabad",
  "social-media/chennai", "social-media/pune", "social-media/kolkata",
  "web-design/mumbai", "web-design/bangalore", "web-design/hyderabad",
  "web-design/chennai", "web-design/pune", "web-design/ahmedabad", "web-design/kolkata",
  "content-marketing/mumbai", "content-marketing/bangalore", "content-marketing/chennai",
  "content-marketing/pune", "content-marketing/ahmedabad",
  "shopify/chennai", "shopify/pune", "shopify/ahmedabad",
  "app-development/bangalore", "app-development/pune",
  "graphic-design/pune", "graphic-design/kolkata",
]);

export function isConsolidatedPair(serviceSlug: string, citySlug: string): boolean {
  return CONSOLIDATED_PAIRS.has(`${serviceSlug}/${citySlug}`);
}
