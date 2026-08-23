#!/usr/bin/env node
/**
 * Refuse to deploy a build that would poison the index.
 *
 * The blog route falls back to an SPA shell ("Loading Article...") when its
 * build-time API fetch fails. That fallback is correct for a post published
 * since the last build, but when it lands on a post that DOES exist the page
 * ships with no H1, no canonical and a placeholder title — while staying in
 * sitemap.xml. On 2026-08-22 nineteen live posts were in exactly that state,
 * and nothing had noticed, because the build succeeded every time.
 *
 * Exit non-zero so the deploy step never runs. Keeping the previous good
 * build online beats replacing it with nineteen empty pages.
 */
import { readdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

const OUT = process.argv[2] || "out";
const SHELL_MARKER = "Loading Article";
// The shell's own page is supposed to look like this; it is Disallowed in robots.
const ALLOWED = new Set(["_placeholder"]);

const blogDir = join(OUT, "blog");
if (!existsSync(blogDir)) {
  console.error(`verify-build: no ${blogDir} directory — did the build run?`);
  process.exit(1);
}

const entries = await readdir(blogDir, { withFileTypes: true });
const poisoned = [];
let checked = 0;

for (const entry of entries) {
  if (!entry.isDirectory() || ALLOWED.has(entry.name)) continue;

  const file = join(blogDir, entry.name, "index.html");
  if (!existsSync(file)) continue;

  checked++;
  const html = await readFile(file, "utf8");

  // Either symptom alone is enough to make the page worthless to a crawler.
  if (html.includes(SHELL_MARKER) || !/<h1[\s>]/i.test(html)) {
    poisoned.push(entry.name);
  }
}

console.log(`verify-build: checked ${checked} blog page(s) in ${blogDir}`);

// A build can fail by producing NOTHING, not just by producing rubbish.
//
// generateStaticParams() falls back to the placeholder alone when its list
// fetch fails. The placeholder is in ALLOWED, so it is skipped — which meant
// a build with zero real posts reported "checked 0" and PASSED, and the deploy
// would then replace every live post with nothing. The count matters as much
// as the contents.
const EXPECTED_FLOOR = Number(process.env.MIN_BLOG_PAGES || 20);

if (checked < EXPECTED_FLOOR) {
  console.error(
    `
verify-build: only ${checked} blog page(s) were built, expected at least ` +
    `${EXPECTED_FLOOR}.

The post list could not be fetched at build time, so this ` +
    `build has no blog.
Deploying it would remove the live posts. Re-run the build.
` +
    `
(If the blog genuinely has fewer posts than this, set MIN_BLOG_PAGES.)
`,
  );
  process.exit(1);
}

if (poisoned.length > 0) {
  console.error(`\nverify-build: ${poisoned.length} page(s) rendered as an empty shell:\n`);
  for (const slug of poisoned) console.error(`  /blog/${slug}/`);
  console.error(
    "\nThese would be served to Google with no article content while sitting in" +
    "\nsitemap.xml. The API was probably unreachable during the build." +
    "\nRe-run the build; do not deploy this one.\n",
  );
  process.exit(1);
}

console.log("verify-build: every blog page rendered real content.");
