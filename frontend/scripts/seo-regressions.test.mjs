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
  assert.match(source, /href="\/free-website-audit\/"/);
  assert.match(source, /href="\/contact\/"/);
  assert.match(source, /trackBookCall\("home_hero"\)/);
  for (const match of source.matchAll(/href[=:]\s*"(\/[^"]+)"/g)) {
    assert.ok(existsSync(new URL("../app" + match[1] + "page.tsx", import.meta.url)), match[1]);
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

test("the Delhi pricing article links to published pricing in Markdown and HTML", () => {
  const slug = "local-seo-pricing-what-a-delhi-business-should-budget-gA3Z";
  const data = '[Local plan](https://techgeekstudio.com/local-growth-plan) <a href="/local-growth-plan/">Budget options</a>';
  const corrected = '[Local plan](https://techgeekstudio.com/pricing/) <a href="https://techgeekstudio.com/pricing/">Budget options</a>';
  assert.equal(correctedArticleContent(slug, data), corrected);
  assert.equal(correctedArticleContent(slug, corrected), corrected);
  assert.equal(correctedArticleContent("unrelated-article", data), data);
  const similar = "https://another.example/local-growth-plan/ /local-growth-plan/addon /local-growth-plan.xml";
  assert.equal(correctedArticleContent(slug, similar), similar);
});

test("the audit journeys cross-link without promising the same deliverable", () => {
  const source = (p) => readFileSync(new URL("../app/" + p, import.meta.url), "utf8");
  const requestMeta = source("free-audit/page.tsx");
  const request = source("free-audit/FreeAuditClient.tsx");
  const instant = source("free-website-audit/page.tsx");
  const instantClient = source("free-website-audit/AuditClient.tsx");
  assert.match(requestMeta, /Request a Free Website SEO Audit/);
  assert.match(request, /href="\/free-website-audit\/"/);
  assert.doesNotMatch(requestMeta + request, /24 hours|detailed PDF report/i);
  assert.match(instant, /Free Instant Website SEO Audit Tool/);
  assert.match(instant, /href="\/free-audit\/"/);
  assert.match(instantClient, /Request follow-up/);
  assert.doesNotMatch(instantClient, /we.ll email (this report|you a copy)/i);
  for (const html of [request, instantClient]) {
    assert.match(html, /const receipt = res\.ok \? await res\.json\(\)\.catch\(\(\) => null\) : null;/);
    assert.match(html, /if \(!hasAuditLeadReceipt\(receipt\)\) throw new Error[^\n]+;[\s\S]*?trackAuditRequest\(receipt,/);
    assert.match(html, /TurnstileWidget/);
  }
});

test("only a positive numeric backend lead receipt confirms an audit request", async () => {
  const { hasAuditLeadReceipt } = await import("../lib/audit-lead-receipt.ts");
  for (const good of [{ lead_id: 120 }, { lead_id: "120" }]) assert.equal(hasAuditLeadReceipt(good), true);
  for (const bad of [null, {}, "ok", { lead_id: "0" }, { lead_id: true }, { lead_id: 3.1 }, { lead_id: "120oops" }, { lead_id: Number.MAX_SAFE_INTEGER + 1 }]) {
    assert.equal(hasAuditLeadReceipt(bad), false);
  }
});

test("the portfolio describes illustrative case studies without removing either tab", () => {
  const source = readFileSync(new URL("../app/portfolio/PortfolioClient.tsx", import.meta.url), "utf8");
  assert.match(source, /Website Showcase/);
  assert.match(source, /examples are not client results/);
  assert.match(source, /setTab\("cases"\)/);
  assert.match(source, /setTab\("websites"\)/);
  assert.match(source, /Illustrative example — not a client result/);
});
