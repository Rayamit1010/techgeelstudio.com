/** Search interest is a discovery signal, never an Instagram popularity claim. */
function parseSearchTrends(xml, now = new Date()) {
  const time = new Date(now).getTime();
  if (!Number.isFinite(time) || typeof xml !== 'string' || xml.length > 1000000) return [];
  const titles = [];
  for (const item of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) {
    const published = Date.parse(item[1].match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1] || '');
    if (!Number.isFinite(published) || published > time || time - published > 72 * 3600000) continue;
    const title = (item[1].match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '')
      .replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1')
      .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
      .replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    if (title && title.length <= 160 && !titles.some(t => t.toLowerCase() === title.toLowerCase())) titles.push(title);
    if (titles.length === 12) break;
  }
  return titles;
}
module.exports = { parseSearchTrends };
