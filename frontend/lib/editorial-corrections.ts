/**
 * Narrow, reviewed display correction for a published API article. Both static
 * rendering and the SPA fallback use this until the source article is edited.
 * Do not broadly rewrite historical metric discussions or unrelated articles.
 * Reference: https://web.dev/articles/inp (good INP is <= 200 ms).
 */
export function correctedArticleContent(slug: string, content: string): string {
  if (slug !== "technical-seo-audit-checklist-for-growing-websites-Fv7V") return content;
  return content.replace(/\bFID\s*(?:<|&lt;|≤|&le;)\s*100\s*ms\b/g, "INP ≤ 200 ms");
}
