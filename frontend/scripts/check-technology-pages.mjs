// Run after static export: node scripts/check-technology-pages.mjs
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { customSoftwarePath, dashboardsPath, existingTechnologies, technologiesPath, technologyPages } from "../lib/technology-services.ts";

import { technologySearch } from "../lib/technology-search.ts";

const root = process.argv[2] ?? "out";
const html = (path) => readFile(join(root, path, "index.html"), "utf8");
const sitemap = await readFile(join(root, "sitemap.xml"), "utf8");
const hub = await html(technologiesPath);
const services = await html("/services/");
const home = await html("/");
const homeTech = home.match(/<section[^>]+id="technologies"[\s\S]*?<\/section>/)?.[0];
assert.ok(homeTech, "missing homepage technology section");
for (const path of [technologiesPath, "/services/wordpress-development/", "/services/shopify/", "/technologies/php/", "/technologies/laravel/", "/technologies/react/", "/technologies/nextjs/"]) {
  assert.ok(homeTech.includes('href="' + path + '"'), "missing homepage technology link: " + path);
}

const officialLogoNames = ["wordpress.png", "react.svg", "nextjs.svg", "php.svg"];
for (const file of officialLogoNames) {
  const asset = "/technologies/marks/" + file;
  assert.ok(homeTech.includes('src="' + asset + '"'), "missing official logo: " + file);
  assert.ok((await readFile(join(root, asset))).byteLength > 100, "empty logo: " + file);
}
const directoryMarks = {
  "/services/wordpress-development/": ["wordpress.png"],
  "/technologies/html-css/": ["html5.svg", "css.svg"],
  "/technologies/typescript/": ["typescript.svg"],
  "/technologies/react/": ["react.svg"],
  "/technologies/nextjs/": ["nextjs.svg"],
  "/technologies/php/": ["php.svg"],
  "/technologies/python/": ["python.svg"],
};
const directoryCards = [...hub.matchAll(/<a(?=[^>]+aria-label="Explore [^"]+ development")[^>]*href="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)];
assert.equal(directoryCards.length, technologyPages.length + existingTechnologies.length);
assert.equal(new Set(directoryCards.map(([, href]) => href)).size, directoryCards.length);
for (const [card, href] of directoryCards) {
  const expected = directoryMarks[href] ?? [];
  const actual = [...card.matchAll(/<img[^>]*src="\/technologies\/marks\/([^"]+)"/g)].map(([, filename]) => filename);
  assert.deepEqual(actual, expected, "incorrect mark or text fallback for " + href);
  assert.equal((card.match(/<h3(?:[ >])/g) ?? []).length, 1, "missing visible technology name: " + href);
  for (const filename of expected) {
    assert.ok((await readFile(join(root, "technologies", "marks", filename))).byteLength > 100, "missing file: " + filename);
  }
}
assert.ok(hub.includes("https://creativecommons.org/licenses/by/3.0/"));
assert.ok(hub.includes("https://creativecommons.org/licenses/by-sa/4.0/"));
assert.ok(homeTech.includes("Technologies we use"));
assert.match(home, /<a[^>]+class="navbar__link[^"]*"[^>]*>Technologies<\/a>/, "missing primary Technologies navigation");
const paths = [customSoftwarePath, dashboardsPath, technologiesPath, ...technologyPages.map((t) => technologiesPath + t.slug + "/")];
assert.equal(new Set(paths).size, paths.length);
const titles = new Set();
for (const path of paths) {
  const markup = await html(path);
  assert.ok(sitemap.includes(path + "</loc>"), "missing sitemap entry: " + path);
  assert.ok(markup.includes('rel="canonical" href="https://techgeekstudio.com' + path + '"'), "missing canonical: " + path);
  assert.equal([...markup.matchAll(/<h1[ >]/g)].length, 1, path);
  assert.ok(markup.includes('href="/contact/"'), "missing contact link: " + path);
  const title = markup.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), "missing/duplicate title: " + path);
  titles.add(title);
}
for (const tech of technologyPages) {
  const path = technologiesPath + tech.slug + "/";
  assert.ok(hub.includes('href="' + path + '"'), "unlinked route: " + path);
  const markup = await html(path);
  assert.ok(markup.includes('href="/services/' + tech.related + '/"'));
  assert.ok(markup.includes('id="technology-example"') && markup.includes('id="technology-faq"'), "missing unique example or FAQ: " + path);
  assert.ok(markup.toLowerCase().includes(technologySearch[tech.slug].primary.toLowerCase().replaceAll("&", "&amp;")), "missing primary query: " + path);
  await html("/services/" + tech.related + "/");
}
for (const tech of existingTechnologies) {
  assert.ok(hub.includes('href="' + tech.href + '"'));
  await html(tech.href);
}
for (const path of [customSoftwarePath, technologiesPath]) {
  assert.ok(services.includes('href="' + path + '"'));
}
const software = await html(customSoftwarePath);
for (const label of ["Custom dashboards", "Custom CRM development", "Custom CMS development"]) {
  assert.ok(software.includes(label));
}
for (const path of [dashboardsPath, "/services/crm/", "/services/cms-development/"]) {
  assert.ok(software.includes('href="' + path + '"'), "missing software detail link: " + path);
  assert.ok((await html(path)).includes("Relevant work"), "missing studio work: " + path);
}
for (const [path, project] of [["/services/wordpress-development/", "Smartworld India"], ["/services/shopify/", "Opulent Echoes"], ["/technologies/react/", "SkillzRevo"]]) {
  assert.ok((await html(path)).includes(project), "missing verified project: " + project);
}
assert.ok(!(await html("/technologies/elementor/")).includes("Smartworld India"), "a WordPress showcase does not establish Elementor");
console.log("Verified " + paths.length + " unique routes, titles, canonicals, sitemap entries and internal links.");
