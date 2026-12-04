// Run against a production export: node scripts/check-public-forms.mjs [out]
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const root = process.argv[2] ?? "out";
const routes = new Map([
  ["", ["cta-form", "nl-form"]], ["contact", ["contact-form"]],
  ["free-audit", ["fa-form"]], ["free-seo-checklist", ["sc-form"]],
  ["free-ppc-budget-template", ["pb-form"]], ["free-website-audit", ["aud-form"]],
  ["free-google-ads-audit", ["asc-form"]], ["free-local-seo-audit", ["asc-form"]],
  ["tools/website-cost-calculator", ["wcc-form"]], ["checkout", ["tgs-form"]],
]);
const forms = (markup) => [...markup.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/gi)];
const attr = (tag, name) => tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1] ?? "";
const splits = (s) => s.split(/\s+/);
for (const [route, classes] of routes) {
  const html = await readFile(join(root, route, "index.html"), "utf8");
  for (const name of classes) {
    const match = forms(html).find((m) => splits(attr(m[1], "class")).includes(name));
    assert.ok(match, `/${route}: form ${name} was not rendered`);
    assert.ok(splits(attr(match[1], "class")).includes("tgs-form"), `/${route}: missing shared form style`);
  }
}

const files = (await readdir(root, { recursive: true })).filter((p) => p.endsWith("index.html"));
let checked = 0;
for (const file of files) {
  const html = await readFile(join(root, file), "utf8");
  for (const [, attrs, form] of forms(html)) {
    if (!splits(attr(attrs, "class")).includes("tgs-form")) continue;
    const labels = new Set([...form.matchAll(/<label\b([^>]*)>/gi)].map(([, a]) => attr(a, "for")));
    for (const [, control] of form.matchAll(/<(?:input|select|textarea)\b([^>]*)>/gi)) {
      if (attr(control, "type") === "hidden") continue;
      const id = attr(control, "id");
      assert.ok(id && labels.has(id), `${file}: control ${id || control} is missing an explicit visible label`);
    }
    assert.match(form, /<button\b[^>]*type="submit"/i, `${file}: missing submit button`);
    checked++;
  }
}
console.log(`Verified 10 entry pages, ${checked} public form instances in ${files.length} exported pages.`);
