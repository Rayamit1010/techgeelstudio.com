/**
 * blog.js — turn a freshly published blog post into a social promotion.
 *
 * The blog autopilot publishes daily but nothing ever pointed social traffic at
 * it (the Laravel SocialAutoPublishAgent only wrote drafts that were never
 * posted). Rather than run a second publisher against the same accounts — which
 * would double-post — the daily social agent promotes a recent post on some of
 * its "educational" slots.
 *
 * The creative's three takeaways come from the post's own H2 headings, so the
 * card always reflects what the article actually covers. Nothing is invented.
 */

const SITE = process.env.SITE_URL || "https://techgeekstudio.com";

/** Strip markdown emphasis/links so a heading reads cleanly on the creative. */
function clean(s) {
  return String(s || "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")   // [text](url) -> text
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Pull H2 headings from markdown — the article's real sections.
 * Generated headings repeat the target keyword ("Why <keyword> Matters for
 * Indian Businesses"), which is far too long for a creative row, so trim the
 * boilerplate tails and the keyword itself before length-filtering.
 */
function headings(markdown) {
  const all = String(markdown || "")
    .split("\n")
    .filter((l) => /^##\s+/.test(l) && !/^##\s+Related reading/i.test(l))
    .map((l, i) => {
      // Only trim boilerplate tails. Stripping the keyword itself was tried and
      // produced broken fragments ("Why Digital Marketing Agency India Matters
      // for Indian Businesses" -> "Why Matters"), so leave the wording intact.
      const h = clean(l.replace(/^##\s+/, ""))
        .replace(/\s+(for|in)\s+Indian Businesses.*$/i, "")
        .replace(/\s*\?$/, "")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/[:,-]$/, "");
      return { h, i };
    })
    .filter(({ h }) => h.length >= 10 && h.length <= 44);

  // Prefer the shortest headings — they're the clean, scannable ones
  // ("Common Mistakes to Avoid") rather than keyword-stuffed sentences — then
  // restore document order so the card still reads as a logical progression.
  return all
    .sort((a, b) => a.h.length - b.h.length)
    .slice(0, 3)
    .sort((a, b) => a.i - b.i)
    .map(({ h }) => h);
}

/** First real paragraph of the article (the excerpt field holds raw markdown). */
function firstParagraph(markdown) {
  for (const block of String(markdown || "").split(/\n\s*\n/)) {
    const t = clean(block);
    if (!t || /^#/.test(block.trim())) continue;    // skip headings
    if (t.length < 60) continue;                    // skip stray one-liners
    return t;
  }
  return "";
}

/** Shorten a title for the creative without cutting mid-word. */
function shorten(title, max = 46) {
  const t = clean(title).replace(/\s*[|:–—-]\s*Complete Guide.*$/i, "").replace(/\s*\(?20\d\d\)?$/, "").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,:;-]$/, "");
}

/**
 * Fetch the newest published post we haven't promoted yet.
 * @param {string[]} avoidSlugs slugs already promoted (from history)
 */
async function fetchPromotableBlog(avoidSlugs = []) {
  try {
    const res = await fetch(`${SITE}/api/blogs?per_page=12`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    let items = Array.isArray(json) ? json : json.data;
    if (items && !Array.isArray(items) && items.data) items = items.data;
    if (!Array.isArray(items) || !items.length) return null;

    const avoid = new Set(avoidSlugs);
    const pick = items.find((b) => b.slug && !avoid.has(b.slug) && (b.content || "").length > 500);
    return pick || null;
  } catch {
    return null;   // never let a promo attempt break the daily post
  }
}

/**
 * Build a topic object (same shape topics.js returns) that promotes a blog.
 * Deterministic — no AI call, so it cannot invent claims about the article.
 */
function topicFromBlog(blog) {
  const url = `${SITE}/blog/${blog.slug}/`;
  const title = shorten(blog.title);
  const points = headings(blog.content);
  // blog.excerpt holds raw markdown (H1 included), so derive from the body.
  const excerpt = (firstParagraph(blog.content) || clean(blog.excerpt || "")).slice(0, 190);

  const body = excerpt || `A practical walkthrough of ${clean(blog.title)}.`;
  const caption =
    `${body}\n\n` +
    `📖 Read the full guide: ${url}\n\n` +
    `👉 Free audit: techgeekstudio.com/free-audit  📲 WhatsApp: +91 93542 23369`;

  return {
    _source: "blog",
    caption: body,
    cta: "Read the full guide",
    _blogSlug: blog.slug,
    pillar: "Educational",
    category: clean(blog.category?.name || blog.category || "Guide").slice(0, 18),
    headline: title,
    subtext: points.length ? "" : excerpt.slice(0, 58),
    points: points.length === 3 ? points : undefined,
    hook: `New guide: ${title}`,
    captions: { facebook: caption, instagram: caption },
    hashtags: ["#DigitalMarketing", "#SEO", "#IndianSMB", "#MarketingTips", "#DelhiBusiness"],
    fullCaption: caption,
  };
}

module.exports = { fetchPromotableBlog, topicFromBlog, headings, shorten };

