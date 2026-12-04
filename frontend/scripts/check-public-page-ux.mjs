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
    'mailto:hello@techgeekstudio.com', 'tel:+919354223369', 'https://wa.me/919354223369',
    'class="footer__support"', 'Hostinger Partner', '/privacy-policy/', '/company-policies/',
    '/portal/login/', '/free-website-audit/',
  ]) assert.ok(footer.includes(item), "missing footer element " + item + " on " + route);
  assert.ok(!footer.includes(".footer::before"), "footer decoration must not paint over links");
}

const blog = await html("/blog/");
assert.ok(blog.includes('id="blog-search"') && blog.includes('for="blog-search"'), "search field label missing");
assert.ok(blog.includes('aria-label="Filter articles by topic"') && blog.includes('aria-pressed="true"'), "filter state missing");
assert.ok(blog.includes('role="status"'), "result status missing");
console.log("Public UI/UX HTML checks passed for " + publicRoutes.length + " routes.");
