import './blog-canonical.test.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contentText, summaryPoints, hasArticleFaq, tocLabel } from '../lib/content-text.ts';
import { correctedArticleAnchorLinks } from '../lib/editorial-corrections.ts';
import { chatTextParts } from '../lib/chat-text.ts';
import './blog-cover.test.mjs';

test('legacy API strings become readable card text without injecting HTML', () => {
  assert.equal(contentText('## **Revenue** of \\u20b980L from [campaigns](https://example.com)'), 'Revenue of ₹80L from campaigns');
  assert.equal(contentText('<p>A &amp; B</p><script>alert(1)</script>'), 'A & B');
  assert.equal(contentText(null), '');
});
test('summaries do not repeat the title or duplicate points', () => {
  const point = '**Measure** leads before comparing campaign performance.';
  assert.deepEqual(summaryPoints('## A long article title that is not a summary', null, 'A long article title that is not a summary'), []);
  assert.deepEqual(summaryPoints('', [point, point], 'Title'), ['Measure leads before comparing campaign performance.']);
});
test('only actual FAQ headings suppress the extra FAQ widget', () => {
  assert.equal(hasArticleFaq('<h2 id="faq">Frequently Asked Questions</h2><p>Answer</p>'), true);
  assert.equal(hasArticleFaq('<h3><strong>FAQ</strong></h3>'), true);
  assert.equal(hasArticleFaq('<h2>12. FAQs</h2>'), true);
  assert.equal(hasArticleFaq('<p>Read our FAQ for details.</p><h2>FAQ tooling examples</h2>'), false);
});
test('TOC numbering is displayed once', () => {
  assert.equal(tocLabel('2.1. Choose your CRM'), 'Choose your CRM');
  assert.equal(tocLabel('2026 trends'), '2026 trends');
  assert.equal(tocLabel('Choose your CRM'), 'Choose your CRM');
});

test('chat formatting emits only text and explicitly supported display tokens', () => {
  assert.deepEqual(chatTextParts('<b>Literal</b>\n**Bold** *emphasis* `literal code`'), [
    { kind: 'text', text: '<b>Literal</b>' }, { kind: 'break' },
    { kind: 'strong', text: 'Bold' }, { kind: 'text', text: ' ' },
    { kind: 'emphasis', text: 'emphasis' }, { kind: 'text', text: ' ' },
    { kind: 'code', text: 'literal code' },
  ]);
});

test('chat generates contact links from recognized addresses and phone numbers only', () => {
  assert.deepEqual(chatTextParts('hello+info@example.com or +91 9876543210'), [
    { kind: 'link', text: 'hello+info@example.com', href: 'mailto:hello+info@example.com' },
    { kind: 'text', text: ' or ' },
    { kind: 'link', text: '+91 9876543210', href: 'tel:+919876543210' },
  ]);
  assert.deepEqual(chatTextParts('https://example.com 123456789012'), [{ kind: 'text', text: 'https://example.com 123456789012' }]);
});

test('very long chat messages stay plain text rather than running the formatter', () => {
  const value = 'a'.repeat(20_001) + '**no formatting**';
  assert.deepEqual(chatTextParts(value), [{ kind: 'text', text: value }]);
});

test('legacy links in the two audited articles land on their actual article sections', () => {
  const vital = 'technical-seo-audit-checklist-for-growing-websites-Fv7V';
  const flutter = 'flutter-app-development-company-india-complete-guide-2026-4jWn';
  const sample = '<a href="/#why-audit">Why audit</a><a href="/#faq">FAQ</a><a href="/contact/#cta">Other page</a>';
  assert.equal(correctedArticleAnchorLinks(vital, sample), '<a href="#why-a-technical-seo-audit-matters-now-why-audit">Why audit</a><a href="#common-questions-faq">FAQ</a><a href="/contact/#cta">Other page</a>');
  assert.equal(correctedArticleAnchorLinks('unrelated', sample),sample);
  const old = "<a href='#pricing-models--typical-cost-ranges-%E2%82%B9'>Price</a>";
  assert.equal(correctedArticleAnchorLinks(flutter, old), "<a href='#pricing-models-amp-typical-cost-ranges-'>Price</a>");
  assert.equal(correctedArticleAnchorLinks(vital,'<a data-href="/#faq" href="/contact/">Other</a>'), '<a data-href="/#faq" href="/contact/">Other</a>');
});
