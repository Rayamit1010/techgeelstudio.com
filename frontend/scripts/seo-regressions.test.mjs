import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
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

test("homepage hero keeps the accessible title and real lead paths", () => {
  const source = readFileSync(new URL("../components/sections/HeroSection.tsx", import.meta.url), "utf8");
  assert.equal((source.match(/<h1\b/g) || []).length, 1);
  assert.match(source, /aria-labelledby="home-hero-title"/);
  assert.match(source, /id="home-hero-title"/);
  assert.match(source, /href="\/contact\/#enquiry"/);
  assert.match(source, /href="\/portfolio\/"/);
  assert.doesNotMatch(source, /trackBookCall/);
  const home = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
  assert.match(home, /href="\/free-website-audit\/"/);
  for (const match of (source + home).matchAll(/href[=:]\s*"(\/[^"]+)"/g)) {
    const pathname = match[1].split("#")[0];
    assert.ok(existsSync(new URL("../app" + pathname + "page.tsx", import.meta.url)), pathname);
  }
});

test("hero uses scoped unlayered styling with explicit responsive and focus rules", () => {
  const source = readFileSync(new URL("../components/sections/HeroSection.tsx", import.meta.url), "utf8");
  const css = readFileSync(new URL("../components/sections/HeroSection.module.css", import.meta.url), "utf8");
  assert.match(source, /import styles from "\.\/HeroSection\.module\.css"/);
  assert.match(css, /\.hero \.title\s*\{/);
  assert.match(css, /\.hero \.primary\s*\{[^}]*color: #fff/);
  assert.match(css, /@media \(max-width: 560px\)/);
  assert.match(css, /\.hero a:focus-visible/);
  assert.doesNotMatch(source, /opacity-0|dangerouslySetInnerHTML|gsap|Math\.random/);
});
