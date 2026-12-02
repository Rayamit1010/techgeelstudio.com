import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] || "out");
const htmlFiles = [];
function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (entry.name.endsWith(".html")) htmlFiles.push(file);
  }
}
walk(root);

const issues = [];
const titles = new Map();
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  const route = "/" + path.relative(root, file).replace(/\\/g, "/").replace(/index\.html$/, "").replace(/\.html$/, "");
  const isPrivateOrUtility = /^\/(dashboard|portal|checkout)(\/|$)/.test(route) || /^\/(404|500|_not-found|blog\/_placeholder|login|forgot-password|reset-password)(\/|$)/.test(route);
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() || "";
  const description = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)?.[1]?.trim() || "";
  if (isPrivateOrUtility) continue;
  if (!title) issues.push(route + ": missing title");
  if (!description || description.length < 50) issues.push(route + ": missing or short meta description");
  if (title) titles.set(title, [...(titles.get(title) || []), route]);
}
for (const [title, routes] of titles) {
  if (routes.length > 1) issues.push("duplicate title (" + routes.length + "): " + title + " -> " + routes.slice(0, 4).join(", "));
}

if (issues.length) {
  console.error("seo-crawl: " + issues.length + " issue(s)");
  for (const issue of issues.slice(0, 40)) console.error("- " + issue);
  process.exitCode = 1;
} else {
  console.log("seo-crawl: " + htmlFiles.length + " HTML pages have titles and descriptions with no duplicates.");
}
