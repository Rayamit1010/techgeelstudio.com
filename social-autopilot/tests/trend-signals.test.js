const test = require('node:test');
const assert = require('node:assert/strict');
const { parseSearchTrends } = require('../trend-signals');
const now = new Date('2026-10-28T12:00:00Z');
const item = (title, date = 'Wed, 28 Oct 2026 08:00:00 GMT') => `<item><title>${title}</title><pubDate>${date}</pubDate></item>`;
test('reads only fresh RSS items, not channel titles or old/future headlines', () => {
  const xml = `<rss><channel><title>Trending Now</title>${item('AI &amp; business')}${item('Old', 'Wed, 01 Oct 2025 08:00:00 GMT')}${item('Future', 'Wed, 29 Oct 2026 08:00:00 GMT')}${item('Missing', '')}</channel></rss>`;
  assert.deepEqual(parseSearchTrends(xml, now), ['AI & business']);
});
test('handles CDATA, deduplication, limits and malformed responses', () => {
  assert.deepEqual(parseSearchTrends(item('<![CDATA[Marketing]]>') + item('marketing'), now), ['Marketing']);
  assert.equal(parseSearchTrends(Array.from({ length: 20 }, (_, i) => item(`Topic ${i}`)).join(''), now).length, 12);
  assert.deepEqual(parseSearchTrends('<html>unavailable</html>', now), []);
  assert.deepEqual(parseSearchTrends('x'.repeat(1000001), now), []);
});
