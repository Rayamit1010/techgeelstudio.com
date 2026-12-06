import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { contentText } from "../lib/content-text.ts";
import { elPasoCasePath } from "../lib/el-paso-case.ts";
import * as detailPolicy from "../lib/portfolio-public-detail.ts";

// Render the actual client component as static HTML without a network/Next server.
// The showcase tab and CTA banner don't participate in the case-card behavior.
process.env.__NEXT_TRAILING_SLASH = "true";
const nativeRequire = createRequire(import.meta.url);
const imports = {
  "@/lib/content-text": { contentText },
  "@/lib/el-paso-case": { elPasoCasePath },
  "@/lib/portfolio-public-detail": detailPolicy,
  "@/lib/portfolio-websites": { portfolioWebsites: [] },
  "@/components/sections/CtaBanner": { default: () => null },
};
const file = new URL("../app/portfolio/PortfolioClient.tsx", import.meta.url);
const compiled = ts.transpileModule(readFileSync(file, "utf8"), {
  compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const importsForSsr = (name) => imports[name] ?? nativeRequire(name);
const compiledExports = {};
new Function("require", "exports", compiled)(importsForSsr, compiledExports);
const PortfolioClient = compiledExports.default;

const caseItem = {
  id: 1, slug: "illustrative-example", title: "Illustrative SEO scenario",
  short_description: "Example methodology", category: "SEO", featured_image: null,
  results_summary: "An example action plan", tags: ["SEO"], is_illustrative: true,
};

test("illustrative cards keep their label and content without a click target", () => {
  const html = renderToStaticMarkup(createElement(PortfolioClient, { initialCases: [caseItem] }));
  const card = html.match(/<article class="case-card">.*?<\/article>/s)?.[0];
  assert.ok(card, "illustrative case should remain visible as an article");
  assert.match(card, /Illustrative example — not a client result/);
  assert.match(card, /Illustrative SEO scenario/);
  assert.match(card, /An example action plan/);
  assert.doesNotMatch(card, /<a\b|<button\b|\btabindex\b|View Case Study/);
  assert.doesNotMatch(html, /href="\/portfolio\/illustrative-example\//);
});

test("real case studies remain linked, including the separately featured El Paso project", () => {
  const html = renderToStaticMarkup(createElement(PortfolioClient, { initialCases: [
    caseItem, { ...caseItem, id: 2, slug: "verified-case", title: "Client result", is_illustrative: false },
  ] }));
  const anchor = [...html.matchAll(/<a\b[^>]*>.*?<\/a>/gs)].map(([markup]) => markup)
    .find(markup => markup.includes('href="/portfolio/verified-case/"'));
  assert.ok(anchor);
  assert.match(anchor, /Client result/);
  assert.match(anchor, /View Case Study/);
  assert.doesNotMatch(anchor, /Illustrative example/);
  assert.ok(html.includes(`href="${elPasoCasePath}"`));
});

test("offline fallback case examples never emit detail links", () => {
  const html = renderToStaticMarkup(createElement(PortfolioClient));
  assert.equal((html.match(/<article class="case-card">/g) ?? []).length, 6);
  assert.doesNotMatch(html, /View Case Study|href="\/portfolio\/(?:healthcare-seo|ecommerce-ppc|d2c-social|legal-seo|saas-content|restaurant-web)\//);
});

test("the retirement rule wins over redirects and stale files for only the eight verified slugs", () => {
  const rules = readFileSync(new URL("../public/.htaccess", import.meta.url), "utf8");
  const rule = /^\s*RewriteRule (\^portfolio\/[^\s]+) - \[G,L\]$/m.exec(rules);
  assert.ok(rule);
  assert.ok(rule.index < rules.indexOf("# ── Canonical trailing slash"));
  assert.ok(rule.index < rules.indexOf("# Serve existing files directly"));
  const matches = new RegExp(rule[1]);
  const retired = [
    "ai-automation-lead-nurturing", "content-marketing-b2b-saas-pipeline",
    "ecommerce-seo-340-percent-traffic", "local-seo-restaurant-chain",
    "ppc-roas-8x-real-estate", "shopify-d2c-beauty-brand",
    "social-media-growth-edtech", "web-design-conversion-rate-saas",
  ];
  assert.deepEqual([...detailPolicy.retiredIllustrativePortfolioSlugs].sort(), [...retired].sort());
  for (const slug of retired) {
    for (const suffix of ["", "/", "/index.html", ".html"]) {
      assert.ok(matches.test(`portfolio/${slug}${suffix}`));
    }
    assert.ok(!matches.test(`portfolio/${slug}-new/`));
  }
  for (const path of [
    "portfolio/", elPasoCasePath.slice(1), "portfolio/opulent-echoes/",
    "portfolio/real-client-project/index.html", "blog/local-seo-restaurant-chain/",
  ]) {
    assert.ok(!matches.test(path), path);
  }
});

test("sitemap and static detail generation share the public eligibility rule", () => {
  const { hasPublicPortfolioDetail, retiredIllustrativePortfolioSlugs } = detailPolicy;
  assert.equal(hasPublicPortfolioDetail(caseItem), false);
  assert.equal(hasPublicPortfolioDetail({ slug: "verified-client" }), true);
  assert.equal(hasPublicPortfolioDetail({}), false);
  for (const slug of retiredIllustrativePortfolioSlugs) {
    assert.equal(hasPublicPortfolioDetail({ slug, is_illustrative: false }), false);
  }
  for (const file of ["../app/sitemap.ts", "../app/portfolio/[slug]/page.tsx"]) {
    const source = readFileSync(new URL(file, import.meta.url), "utf8");
    assert.match(source, /\.filter\([^]*?hasPublicPortfolioDetail\([ip]\).*?opulentEchoesCasePath, elPasoCasePath/s);
  }
});
