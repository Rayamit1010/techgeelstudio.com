/**
 * Narrow display corrections until the source API articles are edited.
 * Both the static article and the client fallback use this function.
 */
const FLUTTER_SLUG = "flutter-app-development-company-india-complete-guide-2026-4jWn";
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

// Alias specific old in-article links to the actual generated heading IDs.
// Scope this to confirmed production links and leave unrelated URLs alone.
const vitalAnchors = new Map([
  ["/#why-audit", "why-a-technical-seo-audit-matters-now-why-audit"],
  ["/#core-checklist", "the-core-technical-seo-audit-checklist-core-checklist"],
  ["/#compare", "diy-vs-professional-audit-tradeoffs-compare"],
  ["/#mistakes", "common-mistakes-to-avoid-mistakes"],
  ["/#quick-checklist", "quick-action-checklist-quick-checklist"],
  ["/#pricing", "pricing-snapshot-what-youll-pay-in-india-pricing"],
  ["/#faq", "common-questions-faq"],
  ["/#cta", "get-my-free-seo-audit-cta"],
]);
const flutterAnchors = new Map([
  ["#key-services-to-expect-from-a-flutter-app-development-company-india", "key-services-to-expect-from-a-flutter-app-development-company-in"],
  ["#pricing-models--typical-cost-ranges-%E2%82%B9", "pricing-models-amp-typical-cost-ranges-"],
  ["#how-to-evaluate-technical-capability---a-7-step-checklist", "how-to-evaluate-technical-capability-a-7step-checklist"],
  ["#action-checklist-your-5-day-vetting-sprint", "action-checklist-your-5day-vetting-sprint"],
]);

export function correctedArticleAnchorLinks(slug: string, html: string): string {
  const aliases = slug === VITALS_SLUG ? vitalAnchors : slug === FLUTTER_SLUG ? flutterAnchors : null;
  if (!aliases) return html;
  return html.replace(/(<a\b[^>]*?\s+href\s*=\s*)(["'])([^"']*)\2/gi, (entire, name, quote, href) => {
    const id = aliases.get(href);
    return id ? name + quote + "#" + id + quote : entire;
  });
}
