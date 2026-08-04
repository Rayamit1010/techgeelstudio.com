/**
 * render.js — turn a topic into a professional 1080x1080 social creative.
 *
 * Design direction (Aug 2026) is grounded in what the best B2B marketing brands
 * actually post (Semrush / HubSpot / Ahrefs), not in agency-template clichés:
 *   - LIGHT ground + near-black bold type. Reads brighter in-feed than a dark
 *     card and matches the rebranded techgeekstudio.com (light enterprise blue).
 *   - ONE idea, stated plainly, in very large tight-tracked type.
 *   - A structural device rather than empty space: three skimmable takeaway
 *     rows, or a hero stat with a supporting bar. Structure is what makes these
 *     posts saveable/shareable.
 *   - Restrained chrome: small lockup, one accent, one CTA. No stock photos, no
 *     phone numbers, no service lists — that's the low-end template look.
 *
 * Real Poppins is embedded (base64) so CI renders identically to local.
 * Exports JPEG (Instagram-ready).
 */

const fs = require("fs");
const path = require("path");

let sharp;
try {
  sharp = require("sharp");
} catch {
  sharp = require("B:/Techgeekstudio/frontend/node_modules/sharp");
}

const W = 1080, H = 1080, M = 88;              // canvas + side margin
const CW = W - M * 2;                          // content width (904)

/* Light palette, aligned to the site's tokens. */
const BG      = "#FFFFFF";
const BG_TINT = "#F1F5F9";                     // faint band behind the takeaways
const INK     = "#0F172A";                     // headline
const BODY    = "#475569";                     // supporting copy
const MUTE    = "#94A3B8";                     // meta / labels
const HAIR    = "#E2E8F0";                     // hairlines

/* Accent rotates daily so the grid reads as a designed series, not one template.
   All three are the brand's own blues/violet — no neon. */
const THEMES = [
  { accent: "#2563EB", soft: "#EFF6FF" },      // blue
  { accent: "#4338CA", soft: "#EEF2FF" },      // indigo
  { accent: "#7C3AED", soft: "#F5F3FF" },      // violet
];

/* ---- embed fonts once (distinct families so weight matching is unambiguous) -- */
const FDIR = path.join(__dirname, "fonts");
const b64 = (f) => fs.readFileSync(path.join(FDIR, f)).toString("base64");
let FONT_CSS = null;
function fontCss() {
  if (FONT_CSS) return FONT_CSS;
  FONT_CSS = `
    @font-face{font-family:'PopXB';font-weight:800;src:url('data:font/ttf;base64,${b64("Poppins-ExtraBold.ttf")}') format('truetype');}
    @font-face{font-family:'PopSB';font-weight:800;src:url('data:font/ttf;base64,${b64("Poppins-SemiBold.ttf")}') format('truetype');}
    @font-face{font-family:'PopMd';font-weight:800;src:url('data:font/ttf;base64,${b64("Poppins-Medium.ttf")}') format('truetype');}
    .xb{font-family:'PopXB';font-weight:800;}
    .sb{font-family:'PopSB';font-weight:800;}
    .md{font-family:'PopMd';font-weight:800;}`;
  return FONT_CSS;
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Greedy word-wrap into <= maxLines lines of ~maxChars; overflow folds into last. */
function wrap(text, maxChars, maxLines) {
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const w of words) {
    const cand = line ? line + " " + w : w;
    if (cand.length > maxChars && line) { lines.push(line); line = w; }
    else line = cand;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines - 1);
    kept.push(lines.slice(maxLines - 1).join(" "));
    return kept;
  }
  return lines;
}

/** Headline lines in near-black; the final word takes the accent for emphasis. */
function headline(lines, x, y0, fs, lh, accent) {
  return lines.map((line, i) => {
    const y = y0 + i * lh;
    const common = `x="${x}" y="${y}" class="xb" font-size="${fs}" letter-spacing="-1.5"`;
    if (i === lines.length - 1) {
      const words = line.split(" ");
      if (words.length > 1) {
        const last = words.pop();
        return `<text ${common} fill="${INK}">${esc(words.join(" ") + " ")}<tspan fill="${accent}">${esc(last)}</tspan></text>`;
      }
      return `<text ${common} fill="${accent}">${esc(line)}</text>`;
    }
    return `<text ${common} fill="${INK}">${esc(line)}</text>`;
  }).join("\n  ");
}

/** Three numbered takeaway rows — the structural device that makes posts saveable. */
function takeaways(points, yTop, accent, soft) {
  const rowH = 96;
  return points.slice(0, 3).map((p, i) => {
    const y = yTop + i * rowH;
    const text = String(p).replace(/\.$/, "");
    return (
      `<rect x="${M}" y="${y}" width="${CW}" height="72" rx="14" fill="${soft}"/>` +
      `<rect x="${M + 18}" y="${y + 18}" width="36" height="36" rx="10" fill="${accent}"/>` +
      `<text x="${M + 36}" y="${y + 43}" class="xb" font-size="20" text-anchor="middle" fill="#FFFFFF">${i + 1}</text>` +
      `<text x="${M + 72}" y="${y + 45}" class="sb" font-size="27" fill="${INK}">${esc(text)}</text>`
    );
  }).join("\n  ");
}

/**
 * @param {object} t  { category, headline, subtext, points? }
 * @param {string} outPath
 * @param {number} [themeIndex]  override accent (default: rotates by day)
 */
async function renderPost(t, outPath, themeIndex) {
  const th = THEMES[(themeIndex ?? Math.floor(Date.now() / 86400000)) % THEMES.length];
  const accent = th.accent;
  const category = (t.category || "Digital Marketing").toUpperCase();

  // Detect a leading stat ("90%", "3x", "$4.4T") → hero-number layout.
  const sm = String(t.headline || "").match(/^(\$?\d[\d,.]*\s?(?:%|x|×|\+|k|m|bn?|t|hrs?|hours?|days?|min)?)\s+(.+)$/i);
  const useStat = sm && sm[1].replace(/\s/g, "").length <= 6 && sm[2].length > 4;

  const points = Array.isArray(t.points) ? t.points.filter(Boolean).slice(0, 3) : [];
  const hasPoints = points.length === 3;

  let hero = "";
  let cursor;                                   // y after the hero block

  if (useStat) {
    const stat = sm[1].trim();
    const rest = sm[2].trim();
    let statFs = Math.floor(CW / (Math.max(1, stat.length) * 0.60));
    statFs = Math.max(150, Math.min(240, statFs));
    const statY = 400;
    const restLines = wrap(rest, 22, 2);
    const rLongest = Math.max(1, ...restLines.map((l) => l.length));
    const rFs = Math.max(44, Math.min(64, Math.floor(CW / (rLongest * 0.58))));
    const rLh = Math.round(rFs * 1.08);
    const restY0 = statY + 74;
    hero =
      `<text x="${M}" y="${statY}" class="xb" font-size="${statFs}" letter-spacing="-6" fill="${accent}">${esc(stat)}</text>\n  ` +
      headline(restLines, M, restY0, rFs, rLh, INK === INK ? accent : accent);
    cursor = restY0 + (restLines.length - 1) * rLh + 56;
  } else {
    // Statement layout — tighter when takeaways follow, larger when they don't.
    const maxLines = hasPoints ? 3 : 4;
    const lines = wrap(t.headline || "", hasPoints ? 17 : 16, maxLines);
    const longest = Math.max(1, ...lines.map((l) => l.length));
    let fs = Math.max(52, Math.min(hasPoints ? 82 : 94, Math.floor(CW / (longest * 0.58))));
    let lh = Math.round(fs * 1.06);
    const budget = hasPoints ? 300 : 460;
    while (lines.length * lh > budget && fs > 46) { fs -= 3; lh = Math.round(fs * 1.06); }
    // With takeaways the headline sits high and the rows fill the lower half.
    // Without them, centre the block between the two rules so the card never
    // ends up with a dead band under the type.
    let y0 = 330;
    if (!hasPoints) {
      const subH = t.subtext ? 42 * wrap(t.subtext, 54, 2).length + 20 : 0;
      const blockH = lines.length * lh + subH;
      y0 = Math.round(180 + (928 - 180 - blockH) / 2 + fs * 0.78);
    }
    hero = headline(lines, M, y0, fs, lh, accent);
    cursor = y0 + (lines.length - 1) * lh + 52;
  }

  // Supporting line (skip when takeaways carry the detail and space is tight).
  let sub = "";
  if (t.subtext && (!hasPoints || !useStat)) {
    const subLines = wrap(t.subtext, 54, 2);
    sub = subLines
      .map((l, i) => `<text x="${M}" y="${cursor + i * 42}" class="md" font-size="29" fill="${BODY}">${esc(l)}</text>`)
      .join("\n  ");
    cursor += (subLines.length - 1) * 42 + 62;
  }

  const rows = hasPoints ? takeaways(points, Math.max(cursor, 560), accent, th.soft) : "";

  const cta = "Get a Free Audit  →";
  const ctaW = Math.round(cta.length * 13.5 + 56);
  const ctaX = W - M - ctaW;

  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>${fontCss()}</style>
    <linearGradient id="mark" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${accent}"/><stop offset="100%" stop-color="#7C3AED"/>
    </linearGradient>
    <pattern id="dots" width="34" height="34" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="1.5" r="1.5" fill="${INK}" fill-opacity="0.05"/>
    </pattern>
  </defs>

  <rect width="${W}" height="${H}" fill="${BG}"/>
  <rect width="${W}" height="${H}" fill="url(#dots)"/>
  <!-- accent rule: a single deliberate flourish -->
  <rect x="0" y="0" width="10" height="${H}" fill="${accent}"/>

  <!-- brand lockup -->
  <rect x="${M}" y="80" width="58" height="58" rx="15" fill="url(#mark)"/>
  <text x="${M + 29}" y="118" class="xb" font-size="24" text-anchor="middle" fill="#FFFFFF">TG</text>
  <text x="${M + 74}" y="108" class="sb" font-size="26" fill="${INK}">TechGeekStudio</text>
  <text x="${M + 75}" y="132" class="md" font-size="13.5" letter-spacing="3" fill="${MUTE}">AI-POWERED DIGITAL MARKETING</text>

  <!-- category pill -->
  <rect x="${W - M - (category.length * 12 + 40)}" y="88" width="${category.length * 12 + 40}" height="42" rx="21" fill="${th.soft}"/>
  <text x="${W - M - (category.length * 12 + 40) / 2}" y="115" class="sb" font-size="17" letter-spacing="1.6" text-anchor="middle" fill="${accent}">${esc(category)}</text>

  <line x1="${M}" y1="180" x2="${W - M}" y2="180" stroke="${HAIR}" stroke-width="1.5"/>

  ${hero}

  ${sub}

  ${rows}

  <!-- footer -->
  <line x1="${M}" y1="928" x2="${W - M}" y2="928" stroke="${HAIR}" stroke-width="1.5"/>
  <text x="${M}" y="982" class="sb" font-size="25" fill="${INK}">techgeekstudio.com</text>
  <text x="${M}" y="1010" class="md" font-size="16" letter-spacing="0.3" fill="${MUTE}">Free Website &amp; SEO Audit · 24-Hour Delivery</text>
  <rect x="${ctaX}" y="956" width="${ctaW}" height="58" rx="29" fill="${accent}"/>
  <text x="${ctaX + ctaW / 2}" y="993" class="sb" font-size="22" text-anchor="middle" fill="#FFFFFF">${esc(cta)}</text>
</svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 92, chromaSubsampling: "4:4:4" }).toFile(outPath);
  return outPath;
}

module.exports = { renderPost };

if (require.main === module) {
  const [category, headline, subtext, out, theme, pts] = process.argv.slice(2);
  renderPost(
    {
      category: category || "Local SEO",
      headline: headline || "90% of Buyers Check Google Before They Call",
      subtext: subtext || "Is your business the one they find first?",
      points: pts ? pts.split("|") : undefined,
    },
    out || "sample.jpg",
    theme !== undefined && theme !== "" ? Number(theme) : undefined
  ).then((p) => console.log("rendered:", p));
}
