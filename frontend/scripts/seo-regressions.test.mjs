import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { correctedArticleContent } from "../lib/editorial-corrections.ts";
import { SERVICE_CTAS, LEAD_SERVICES, leadServiceFromParam } from "../lib/cta.ts";
import { SERVICE_LINKS } from "../lib/service-links.ts";

const article = "technical-seo-audit-checklist-for-growing-websites-Fv7V";

test("the published checklist uses the current responsiveness metric and threshold", () => {
  const markdown = "Target **LCP < 2.5 s**, **CLS < 0.1**, **FID < 100 ms**.";
  assert.equal(correctedArticleContent(article, markdown), "Target **LCP < 2.5 s**, **CLS < 0.1**, **INP ≤ 200 ms**.");
});

test("HTML fallback content is corrected without breaking markup", () => {
  assert.equal(correctedArticleContent(article, "<strong>FID &lt; 100 ms</strong>"), "<strong>INP ≤ 200 ms</strong>");
});

test("historical and unrelated articles retain the author's original metric text", () => {
  const content = "FID < 100 ms was the historical target.";
  assert.equal(correctedArticleContent("history-of-web-vitals", content), content);
});

test("the correction is idempotent when an API editor has already fixed the article", () => {
  const corrected = "Target INP ≤ 200 ms.";
  assert.equal(correctedArticleContent(article, correctedArticleContent(article, corrected)), corrected);
});

test("all three specialist CTAs select an actual supported enquiry option", () => {
  for (const slug of ["conversion-tracking", "google-shopping", "website-maintenance"]) {
    const cta = SERVICE_CTAS[slug];
    const url = new URL(cta.href, "https://techgeekstudio.com");
    assert.equal(url.pathname, "/contact/");
    const selected = leadServiceFromParam(url.searchParams.get("service"));
    assert.equal(selected, cta.service);
    assert.ok(LEAD_SERVICES.includes(selected));
    assert.equal(leadServiceFromParam(slug), selected);
  }
});

test("commercial cross-links point to source pages that exist", () => {
  const root = fileURLToPath(new URL("../app", import.meta.url));
  for (const links of Object.values(SERVICE_LINKS)) {
    for (const item of links) assert.ok(existsSync(`${root}${item.href}page.tsx`), item.href);
  }
});
