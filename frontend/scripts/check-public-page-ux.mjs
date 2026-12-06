// Run after a production static export; no provider access or submissions.
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const root = process.argv[2] ?? "out";
const html = (route) => readFile(join(root, route, "index.html"), "utf8");
async function routes(dir, route = "") {
  const results = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory() && !e.name.startsWith("_") && !/^(dashboard|portal|embed|api|404|login|forgot-password|reset-password)$/.test(e.name)) {
      results.push(...await routes(join(dir, e.name), route + "/" + e.name));
    } else if (e.name === "index.html" && !route.endsWith("/_placeholder")) results.push(route + "/");
  }
  return results;
}

const publicRoutes = await routes(root);
assert.ok(publicRoutes.length > 100, "incomplete public export");
for (const route of publicRoutes) {
  const markup = (await html(route)).replace(/<script\b[\s\S]*?<\/script>/g, "");
  assert.equal((markup.match(/<main(?:\s|>)/g) ?? []).length, 1, "expected one main landmark: " + route);
  assert.doesNotMatch(markup, /href\s*=\s*["'](?:https?:)?\/\/(?:wa\.me|(?:api|web)\.whatsapp\.com)(?:[/:?#]|["'])/i, "unexpected public WhatsApp link: " + route);
  assert.doesNotMatch(markup, /\b(?:Chat on WhatsApp|WhatsApp Us|Share on WhatsApp|Phone \/ WhatsApp|Message us on WhatsApp)\b/i, "unexpected public WhatsApp contact or share control: " + route);
  const nav = markup.match(/<nav[^>]+aria-label="On this page"[\s\S]*?<\/nav>/)?.[0];
  if (route.startsWith("/industries/") && route !== "/industries/" || route.startsWith("/locations/") && route !== "/locations/") {
    assert.ok(nav, "missing page section index: " + route);
  }
  if (nav) for (const [, target] of nav.matchAll(/href="#([a-z-]+)"/g)) {
    assert.equal(markup.split('id="' + target + '"').length - 1, 1, "missing/duplicate link target: " + route + "#" + target);
  }
}
for (const route of ["/", "/contact/", "/technologies/"]) {
  const footer = (await html(route)).match(/<footer\b[^>]*id="site-footer"[^>]*>[\s\S]*?<\/footer>/)?.[0];
  assert.ok(footer, "missing shared footer: " + route);
  for (const item of [
    'aria-labelledby="footer-services"', 'aria-labelledby="footer-quick-links"',
    'aria-labelledby="footer-contact"', 'aria-label="Legal"',
    'mailto:hello@techgeekstudio.com', 'tel:+919354223369',
    'class="footer__support"', 'Hostinger Partner', '/privacy-policy/', '/company-policies/',
    '/portal/login/', '/free-website-audit/',
  ]) assert.ok(footer.includes(item), "missing footer element " + item + " on " + route);
  assert.ok(!footer.includes(".footer::before"), "footer decoration must not paint over links");
}

const usRoutes = ["/us/", "/industries/property-management/", "/industries/property-maintenance/"];
const map = await readFile(join(root, "sitemap.xml"), "utf8");
// The build sets this origin (localhost in hosted CI). Page canonicals remain public.
const sitemapOrigin = (process.env.NEXT_PUBLIC_SITE_URL || "https://techgeekstudio.com").replace(/\/+$/, "");
const titles = new Set();
for (const target of usRoutes) {
  const markup = (await html(target)).replace(/<script\b[\s\S]*?<\/script>/g, "");
  const canonical = 'https://techgeekstudio.com' + target;
  assert.ok(markup.includes('rel="canonical" href="' + canonical + '"'), "missing self-canonical: " + target);
  assert.ok(map.includes("<loc>" + sitemapOrigin + target + "</loc>"), "missing sitemap entry: " + target);
  assert.equal((markup.match(/<h1\b/g) ?? []).length, 1, "expected one market page H1: " + target);
  assert.ok(markup.includes('lang="en-US"'), "missing locale for " + target);
  assert.ok(markup.includes('href="/contact/?topic=us-'), "missing market inquiry context: " + target);
  const title = markup.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), "missing or duplicate page title: " + target);
  titles.add(title);
}
for (const route of ["/", "/locations/", "/services/", "/industries/", "/services/google-ads/", "/services/web-design/", "/services/lead-generation/"]) {
  const markup = (await html(route)).replace(/<script\b[\s\S]*?<\/script>/g, "");
  const main = markup.match(/<main[^>]*>[\s\S]*?<\/main>/)?.[0] ?? "";
  const targets = route === "/industries/" ? usRoutes.slice(1) : ["/", "/services/google-ads/", "/services/web-design/", "/services/lead-generation/"].includes(route) ? usRoutes : usRoutes.slice(0, 1);
  for (const target of targets) assert.ok(main.includes('href="' + target + '"') || main.includes('href="' + target.slice(0, -1) + '"'), "missing " + target + " contextual link on " + route);
}

const casePath = "/portfolio/5-star-property-management-el-paso/";
const caseMarkup = (await html(casePath)).replace(/<script\b[\s\S]*?<\/script>/g, "");
assert.ok(caseMarkup.includes('rel="canonical" href="https://techgeekstudio.com' + casePath + '"'), "5 Star case study needs a self-canonical");
assert.ok(caseMarkup.includes('id="case-title"') && caseMarkup.includes("Google Search impressions"), "5 Star case study content missing");
assert.ok(map.includes("<loc>" + sitemapOrigin + casePath + "</loc>"), "5 Star case missing from the sitemap");
for (const route of ["/portfolio/", "/industries/property-management/"]) {
  assert.ok((await html(route)).includes('href="' + casePath + '"'), "missing 5 Star case link on " + route);
}
for (const route of ["/", "/contact/", casePath]) {
  const markup = await html(route);
  const icons = [...markup.matchAll(/<link[^>]+rel="icon"[^>]+href="([^"]+)"/g)].map(match => match[1]).sort();
  assert.deepEqual(icons, ["/brand/favicon-v1-48.png", "/brand/favicon-v1.svg"], "competing favicon or absent brand icon on " + route);
  const apple = [...markup.matchAll(/<link[^>]+rel="apple-touch-icon"[^>]+href="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(apple, ["/brand/apple-touch-icon-v1.png"], "wrong Apple icon on " + route);
}
for (const [versioned, fallback] of [
  ["brand/favicon-v1-48.png", "favicon-48x48.png"],
  ["brand/favicon-v1.svg", "favicon.svg"],
  ["brand/apple-touch-icon-v1.png", "apple-touch-icon.png"],
]) {
  assert.ok((await readFile(join(root, versioned))).equals(await readFile(join(root, fallback))), "brand icon differs from fallback: " + versioned);
}

const blog = await html("/blog/");
assert.ok(blog.includes('id="blog-search"') && blog.includes('for="blog-search"'), "search field label missing");
assert.ok(blog.includes('aria-label="Filter articles by topic"') && blog.includes('aria-pressed="true"'), "filter state missing");
assert.ok(blog.includes('role="status"'), "result status missing");
console.log("Public UI/UX HTML checks passed for " + publicRoutes.length + " routes.");
