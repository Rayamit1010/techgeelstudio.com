/**
 * Narrow display corrections until the source API articles are edited.
 * Both the static article and the client fallback use this function.
 */
const VITALS_SLUG = "technical-seo-audit-checklist-for-growing-websites-Fv7V";
const DELHI_SEO_PRICING_SLUG = "local-seo-pricing-what-a-delhi-business-should-budget-gA3Z";

export function correctedArticleContent(slug: string, content: string): string {
  if (slug === VITALS_SLUG) {
    // Good INP is <= 200 ms: https://web.dev/articles/inp.
    return content.replace(/\bFID\s*(?:<|&lt;|≤|&le;)\s*100\s*ms\b/g, "INP ≤ 200 ms");
  }
  if (slug === DELHI_SEO_PRICING_SLUG) {
    return content.replace(
      /(^|[\s"'(<\[])(?:(?:https?:\/\/(?:www\.)?techgeekstudio\.com)?\/local-growth-plan\/?)(?=$|[\s"')>\],]|\.(?=\s|$))/gm,
      "$1https://techgeekstudio.com/pricing/",
    );
  }
  return content;
}
