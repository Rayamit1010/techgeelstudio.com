/** Plain text for cards and summaries. Never use this as an HTML sanitizer. */
export function contentText(value: string | null | undefined): string {
  return (value || "")
    .replace(/\\u([0-9a-f]{4})/gi, (_, code: string) => String.fromCharCode(parseInt(code, 16)))
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*[-*>]\s+/gm, "")
    .replace(/(\*\*|__|~~|`)/g, "")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#(?:39|x27);/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function summaryPoints(excerpt: string, points: string[] | null | undefined, title: string): string[] {
  const titleKey = contentText(title).toLocaleLowerCase();
  const candidates = points?.length ? points : contentText(excerpt).split(/(?<=[.!?])\s+/);
  return [...new Set(candidates.map(contentText))]
    .filter(point => point.length > 25 && point.toLocaleLowerCase() !== titleKey)
    .slice(0, 6);
}

export function hasArticleFaq(html: string): boolean {
  return /<h[2-6]\b[^>]*>\s*(?:<[^>]+>\s*)*(?:\d+[.)]\s*)?(?:frequently asked questions|faqs?)(?:\s*[:—–-][\s\S]*?)?\s*(?:<\/[^>]+>\s*)*<\/h[2-6]>/i.test(html);
}

export function tocLabel(value: string): string {
  return contentText(value).replace(/^\d+(?:\.\d+)*[.)]\s+/, "");
}
