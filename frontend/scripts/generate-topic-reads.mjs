/**
 * Build step: which blog posts each service page links to.
 *
 * Service pages linked to a hand-picked list of posts, so every new autopilot
 * post started life orphaned (20 posts had no internal link on 2026-09-14).
 * This fetches all published posts, assigns each to a service with
 * lib/topic-rules.json, and writes lib/generated/topic-reads.json, which the
 * service template renders into the static HTML.
 *
 * Runs as `prebuild`. If the API is unreachable the previous file is kept, so
 * a network blip never ships service pages without their guides.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outFile = join(root, "lib", "generated", "topic-reads.json");
const industryFile = join(root, "lib", "generated", "industry-reads.json");
const industryTerms = JSON.parse(readFileSync(join(root, "lib", "industry-terms.json"), "utf8")).industries;
const PER_INDUSTRY = 4;
const rules = JSON.parse(readFileSync(join(root, "lib", "topic-rules.json"), "utf8")).rules;
const backend = process.env.NEXT_PUBLIC_BACKEND_URL || "https://techgeekstudio.com";
const PER_SERVICE = 6;

const serviceFor = (post) => {
  const text = ` ${`${post.title} ${post.target_keyword ?? ""}`.toLowerCase()} `;
  return rules.find((r) => r.terms.some((t) => text.includes(t)));
};

const ownCanonical = (post) => {
  if (!post.canonical_url) return true;
  const target = post.canonical_url.replace(/^https?:\/\/(www\.)?techgeekstudio\.com/, "").replace(/\/+$/, "");
  return target === `/blog/${post.slug}`;
};

const summary = (text) => {
  // Excerpts are cut from the article body, so they can start with its markdown H1.
  const clean = String(text ?? "")
    .replace(/<[^>]+>/g, "")
    .split("\n").filter((line) => !/^\s*#/.test(line)).join(" ")
    .replace(/[*_`>|]/g, "")
    .replace(/\s+/g, " ").trim();
  return clean.length > 150 ? `${clean.slice(0, 147).replace(/\s+\S*$/, "")}…` : clean;
};

async function main() {
  const posts = [];
  for (let page = 1, last = 1; page <= last && page <= 20; page++) {
    const res = await fetch(`${backend}/api/blogs?status=published&limit=200&fields=card&page=${page}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    posts.push(...(data.data ?? []));
    last = Number(data.last_page ?? 1);
  }
  if (posts.length === 0) throw new Error("API returned no posts");

  const byService = {};
  for (const post of posts) {
    if (!post.slug || post.slug.startsWith("_") || !ownCanonical(post)) continue;
    const rule = serviceFor(post);
    if (!rule) continue;
    (byService[rule.service] ??= []).push({
      title: post.title,
      href: `/blog/${post.slug}/`,
      category: rule.label,
      summary: summary(post.excerpt),
      published_at: post.published_at,
    });
  }

  // Industry pages: posts whose title or keyword mentions the industry.
  const byIndustry = {};
  for (const post of posts) {
    if (!post.slug || post.slug.startsWith("_") || !ownCanonical(post)) continue;
    const text = ` ${`${post.title} ${post.target_keyword ?? ""}`.toLowerCase()} `;
    for (const [industry, words] of Object.entries(industryTerms)) {
      if (words.some((w) => text.includes(w))) {
        (byIndustry[industry] ??= []).push({ title: post.title, href: `/blog/${post.slug}/`, summary: summary(post.excerpt), published_at: post.published_at });
      }
    }
  }
  const industries = {};
  for (const [industry, list] of Object.entries(byIndustry)) {
    industries[industry] = list
      .sort((a, b) => String(b.published_at).localeCompare(String(a.published_at)))
      .slice(0, PER_INDUSTRY)
      .map(({ published_at, ...read }) => read);
  }
  writeFileSync(industryFile, `${JSON.stringify(industries, null, 2)}\n`);

  const result = {};
  for (const [service, list] of Object.entries(byService)) {
    result[service] = list
      .sort((a, b) => String(b.published_at).localeCompare(String(a.published_at)))
      .slice(0, PER_SERVICE)
      .map(({ published_at, ...read }) => read);
  }

  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, `${JSON.stringify(result, null, 2)}\n`);
  const counts = Object.entries(result).map(([s, l]) => `${s}:${l.length}`).join(" ");
  console.log(`[topic-reads] ${posts.length} posts → ${counts}`);
}

main().catch((err) => {
  console.warn(`[topic-reads] kept existing ${outFile}: ${err.message}`);
});
