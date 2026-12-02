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
 * All copy is drawn as vector outlines from the bundled Poppins TTFs, so the
 * output does not depend on any font being installed on the rendering host.
 * Exports JPEG (Instagram-ready).
 */

const fs = require("fs");
const path = require("path");
const opentype = require("opentype.js");

let sharp;
try {
  sharp = require("sharp");
} catch {
  sharp = require("B:/Techgeekstudio/frontend/node_modules/sharp");
}

const W = 1080, H = 1080, M = 88;              // canvas + side margin
const CW = W - M * 2;                          // content width (904)
const REEL_W = 1080, REEL_H = 1920, REEL_M = 92;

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

/* ---- fonts as OUTLINES, not <text> -------------------------------------------
 * sharp rasterises SVG through librsvg, which resolves fonts via system
 * fontconfig and IGNORES @font-face — including base64 data: URIs. The previous
 * version embedded Poppins that way and believed it was rendering Poppins; it
 * never was. librsvg silently fell back to whatever fontconfig offered, so the
 * creative rendered in a slab serif on this laptop and, on the server (which
 * has almost no fonts installed), in .notdef boxes — every published post was
 * a grid of tofu squares.
 *
 * Converting each string to a <path> removes font resolution from the pipeline
 * entirely: the JPEG is now byte-identical whether it renders on a laptop, a
 * GitHub runner, or Hostinger, and it is finally actually Poppins.
 */
const FDIR = path.join(__dirname, "fonts");
const loadFont = (f) => {
  const buf = fs.readFileSync(path.join(FDIR, f));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
};
const FONTS = {
  xb: loadFont("Poppins-ExtraBold.ttf"),
  sb: loadFont("Poppins-SemiBold.ttf"),
  md: loadFont("Poppins-Medium.ttf"),
};

/**
 * Serialise a glyph outline ourselves instead of using opentype's
 * `toPathData()`. At certain accumulated pen positions that helper emits a
 * literal "NaN" into a curve endpoint, and librsvg silently stops parsing the
 * path at the first bad number — which truncated copy mid-word ("techgeekstudio.com"
 * rendered as "tech"). The raw `commands` are always sound, so we format them.
 */
function pathToD(p) {
  const n = (v) => {
    if (!Number.isFinite(v)) throw new Error(`non-finite path coordinate: ${v}`);
    return String(Math.round(v * 100) / 100);
  };
  let d = "";
  for (const c of p.commands) {
    switch (c.type) {
      case "M": d += `M${n(c.x)} ${n(c.y)}`; break;
      case "L": d += `L${n(c.x)} ${n(c.y)}`; break;
      case "C": d += `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`; break;
      case "Q": d += `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`; break;
      case "Z": d += "Z"; break;
      default: break;
    }
  }
  return d;
}

/** Characters the chosen face has no glyph for — these would render as tofu. */
function missingGlyphs(key, text) {
  const font = FONTS[key];
  const out = [];
  for (const ch of String(text)) {
    if (ch === " ") continue;
    const g = font.charToGlyph(ch);
    if (!g || g.index === 0) out.push(ch);
  }
  return out;
}

/**
 * Make a string safe to draw. Poppins covers Latin, ₹/€/£, dashes and smart
 * quotes, but has no emoji or dingbats — and AI-written social copy is full of
 * them. Dropping a decorative character is much better than throwing away the
 * whole day's post, so unsupported characters are removed here and the hard
 * error in tp() stays purely as a backstop.
 */
const CHAR_FIX = { " ": " ", "✓": "", "✔": "", "✅": "", "→": "", "➜": "" };
function clean(s) {
  let out = String(s ?? "");
  for (const [from, to] of Object.entries(CHAR_FIX)) out = out.split(from).join(to);
  const font = FONTS.xb;                       // same charset across the family
  out = [...out]
    .filter((ch) => ch === " " || (font.charToGlyph(ch) || {}).index !== 0)
    .join("");
  return out.replace(/\s+/g, " ").trim();
}

/** Advance width of `text`, honouring kerning and SVG-style letter-spacing. */
function measure(key, text, size, tracking = 0) {
  const font = FONTS[key];
  const scale = size / font.unitsPerEm;
  const glyphs = font.stringToGlyphs(String(text));
  let w = 0;
  for (let i = 0; i < glyphs.length; i++) {
    w += glyphs[i].advanceWidth * scale;
    if (i < glyphs.length - 1) {
      w += (font.getKerningValue(glyphs[i], glyphs[i + 1]) || 0) * scale;
      w += tracking;
    }
  }
  return w;
}

/**
 * One <path> for a run of text. `x`/`y` keep <text> semantics (y = baseline),
 * and anchor start|middle|end mirrors text-anchor.
 */
function tp(key, text, x, y, size, fill, { anchor = "start", tracking = 0 } = {}) {
  const str = String(text ?? "");
  if (!str) return "";
  const missing = missingGlyphs(key, str);
  if (missing.length) {
    // Loud on purpose. A missing glyph is exactly how every post ended up as
    // tofu squares, and a silent fallback is what let it ship for weeks.
    throw new Error(
      `render: font "${key}" has no glyph for ${JSON.stringify(missing.join(""))} in ${JSON.stringify(str)}`
    );
  }
  const font = FONTS[key];
  const scale = size / font.unitsPerEm;
  const glyphs = font.stringToGlyphs(str);
  const total = measure(key, str, size, tracking);
  let pen = anchor === "middle" ? x - total / 2 : anchor === "end" ? x - total : x;
  let d = "";
  for (let i = 0; i < glyphs.length; i++) {
    d += pathToD(glyphs[i].getPath(pen, y, size));
    pen += glyphs[i].advanceWidth * scale;
    if (i < glyphs.length - 1) {
      pen += (font.getKerningValue(glyphs[i], glyphs[i + 1]) || 0) * scale;
      pen += tracking;
    }
  }
  return d ? `<path d="${d}" fill="${fill}"/>` : "";
}

/** Greedy word-wrap using real glyph widths rather than a character count. */
function wrapByWidth(text, key, fsize, tracking, maxW) {
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  const pieces = words.flatMap(word => {
    if (measure(key, word, fsize, tracking) <= maxW) return [word];
    const chunks = []; let chunk = "";
    for (const char of word) {
      if (chunk && measure(key, chunk + char, fsize, tracking) > maxW) { chunks.push(chunk); chunk = ""; }
      chunk += char;
    }
    if (chunk) chunks.push(chunk);
    return chunks;
  });
  const lines = []; let line = "";
  for (const word of pieces) {
    const candidate = line ? line + " " + word : word;
    if (line && measure(key, candidate, fsize, tracking) > maxW) { lines.push(line); line = word; }
    else line = candidate;
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Largest size at which `text` fits maxLines x maxW inside budgetH.
 *
 * The old version wrapped on an estimated character count and folded any
 * overflow into the final line, then picked a size with a hard 52px floor — so
 * a long headline printed a line that ran clean off the right edge and silently
 * dropped the words after it. Measuring means the type can only ever get
 * smaller, and if it truly cannot fit it is ellipsised rather than clipped.
 */
function fitLines(text, key, { maxLines, tracking = 0, maxW = CW, budgetH = Infinity, fsMax, fsMin, lhRatio = 1.06 }) {
  for (let fsize = fsMax; fsize >= fsMin; fsize -= 2) {
    const lines = wrapByWidth(text, key, fsize, tracking, maxW);
    const lh = Math.round(fsize * lhRatio);
    if (lines.length <= maxLines && lines.length * lh <= budgetH) return { lines, fsize, lh };
  }
  const fsize = fsMin, lh = Math.round(fsize * lhRatio);
  const allowed = Math.min(maxLines, Math.floor(budgetH / lh));
  if (allowed < 1) throw new Error("Text box has no room for a readable line");
  const all = wrapByWidth(text, key, fsize, tracking, maxW);
  const lines = all.slice(0, allowed);
  if (all.length > allowed && lines.length) {
    let last = lines[lines.length - 1];
    while (last && measure(key, last + "…", fsize, tracking) > maxW) last = last.slice(0, -1);
    lines[lines.length - 1] = last.replace(/[\s,;:]+$/, "") + "…";
  }
  return { lines, fsize, lh };
}

/** Headline lines in near-black; the final word takes the accent for emphasis. */
function headline(lines, x, y0, fsize, lh, accent) {
  const TR = -1.5;                                // matches the old letter-spacing
  return lines.map((line, i) => {
    const y = y0 + i * lh;
    if (i === lines.length - 1) {
      const words = line.split(" ");
      if (words.length > 1) {
        const last = words.pop();
        const head = words.join(" ") + " ";
        // Two runs, so the accent word can carry its own fill. The second run
        // starts at the measured width of the first — no tspan needed.
        return (
          tp("xb", head, x, y, fsize, INK, { tracking: TR }) +
          tp("xb", last, x + measure("xb", head, fsize, TR) + TR, y, fsize, accent, { tracking: TR })
        );
      }
      return tp("xb", line, x, y, fsize, accent, { tracking: TR });
    }
    return tp("xb", line, x, y, fsize, INK, { tracking: TR });
  }).join("\n  ");
}

/** Three numbered takeaway rows — the structural device that makes posts saveable. */
function takeaways(points, yTop, accent, soft) {
  const rowH = 96;
  return points.slice(0, 3).map((p, i) => {
    const y = yTop + i * rowH;
    const text = String(p).replace(/\.$/, "");
    // One line inside the pill; shrink (then ellipsise) rather than run past it.
    const avail = CW - 72 - 24;
    const { lines, fsize } = fitLines(text, "sb", { maxLines: 1, maxW: avail, fsMax: 27, fsMin: 20 });
    return (
      `<rect x="${M}" y="${y}" width="${CW}" height="72" rx="14" fill="${soft}"/>` +
      `<rect x="${M + 18}" y="${y + 18}" width="36" height="36" rx="10" fill="${accent}"/>` +
      tp("xb", i + 1, M + 36, y + 43, 20, "#FFFFFF", { anchor: "middle" }) +
      tp("sb", lines[0] || "", M + 72, y + 45, fsize, INK)
    );
  }).join("\n  ");
}

/**
 * @param {object} t  { category, headline, subtext, points? }
 * @param {string} outPath
 * @param {number} [themeIndex]  override accent (default: rotates by day)
 */
async function renderEditorialPost(raw, outPath, themeIndex) {
  const th = THEMES[(themeIndex ?? Math.floor(Date.now() / 86400000)) % THEMES.length];
  const title = clean(raw.headline || "A practical marketing checklist");
  const category = clean(raw.category || "Digital Marketing").slice(0, 30).toUpperCase();
  const points = (raw.points || []).slice(0, 3).map(clean);
  const heading = fitLines(title, "xb", { maxLines: 3, maxW: 892, budgetH: 242, fsMax: 84, fsMin: 48, lhRatio: 1.1 });
  const eventLabel = raw._event ? clean(raw._event.name + " / " + raw._event.date) : "ONE IDEA. THREE PRACTICAL STEPS.";
  const heroY = 300;
  const subY = heroY + (heading.lines.length - 1) * heading.lh + 62;
  const subtitle = fitLines(clean(raw.subtext || ""), "md", { maxLines: 1, maxW: 888, fsMax: 27, fsMin: 23 });
  const rows = points.map((point, i) => {
    const y = 624 + i * 101;
    const text = fitLines(point, "sb", { maxLines: 2, maxW: 742, fsMax: 34, fsMin: 26, lhRatio: 1.18 });
    return `<rect x="82" y="${y - 37}" width="916" height="89" rx="18" fill="${i % 2 ? "#FFFFFF" : th.soft}"/>
      <circle cx="119" cy="${y + 4}" r="23" fill="${th.accent}"/>
      ${tp("sb", String(i + 1), 119, y + 13, 24, "#FFFFFF", { anchor: "middle" })}
      ${text.lines.map((line, k) => tp("sb", line, 166, y + k * text.lh, text.fsize, INK)).join("")}`;
  }).join("");
  const cta = clean(raw.cta || "Save this checklist").slice(0, 26);
  const ctaWidth = measure("sb", cta, 21) + 52;
  const svg = `<svg width="1080" height="1080" xmlns="http://www.w3.org/2000/svg">
    <rect width="1080" height="1080" fill="#F8FAFC"/>
    <rect x="82" y="68" width="56" height="56" rx="15" fill="${th.accent}"/>
    ${tp("xb", "TG", 110, 105, 23, "#FFFFFF", { anchor: "middle" })}
    ${tp("sb", "TechGeekStudio", 155, 94, 27, INK)}
    ${tp("md", "PRACTICAL IDEAS FOR GROWING BUSINESSES", 156, 120, 13, BODY, { tracking: 1 })}
    <rect x="0" y="166" width="1080" height="389" fill="#0F172A"/>
    <circle cx="1000" cy="180" r="198" fill="${th.accent}" opacity=".16"/>
    <circle cx="1000" cy="180" r="140" fill="none" stroke="${th.accent}" stroke-width="2" opacity=".35"/>
    <rect x="82" y="201" width="7" height="22" rx="3" fill="#60A5FA"/>
    ${tp("sb", category, 104, 220, 18, "#93C5FD", { tracking: 1.3 })}
    ${heading.lines.map((line, i) => tp("xb", line, 82, heroY + i * heading.lh, heading.fsize, "#FFFFFF", { tracking: -1.1 })).join("")}
    ${subtitle.lines.map(line => tp("md", line, 82, Math.min(subY, 527), subtitle.fsize, "#CBD5E1")).join("")}
    ${rows}
    <line x1="82" x2="998" y1="921" y2="921" stroke="#CBD5E1"/>
    ${tp("md", clean(eventLabel).slice(0, 68), 82, 952, 16, BODY)}
    ${tp("sb", "techgeekstudio.com", 82, 1009, 24, INK)}
    <rect x="${998 - ctaWidth}" y="974" width="${ctaWidth}" height="54" rx="27" fill="${th.accent}"/>
    ${tp("sb", cta, 998 - ctaWidth / 2, 1008, 21, "#FFFFFF", { anchor: "middle" })}
  </svg>`;
  if (/NaN|undefined|Infinity/.test(svg)) throw new Error("Invalid editorial layout");
  await sharp(Buffer.from(svg)).jpeg({ quality: 92, chromaSubsampling: "4:4:4" }).toFile(outPath);
  return outPath;
}

async function renderPost(raw, outPath, themeIndex) {
  if (raw.designVersion !== "legacy" && raw.designVersion !== "editorial-v3") return writeStudio(raw, outPath, { format: "square", themeIndex });
  if (raw.designVersion === "editorial-v3") return renderEditorialPost(raw, outPath, themeIndex);
  // Sanitise every incoming string once, up front, so no downstream layout
  // maths is done against characters that will not be drawn.
  const t = {
    category: clean(raw.category || "Digital Marketing"),
    headline: clean(raw.headline),
    subtext: clean(raw.subtext),
    points: Array.isArray(raw.points) ? raw.points.map(clean).filter(Boolean) : [],
  };

  const th = THEMES[(themeIndex ?? Math.floor(Date.now() / 86400000)) % THEMES.length];
  const accent = th.accent;
  const category = t.category.toUpperCase();

  // Detect a leading stat ("90%", "3x", "$4.4T") → hero-number layout.
  const sm = String(t.headline || "").match(/^(\$?\d[\d,.]*\s?(?:%|x|×|\+|k|m|bn?|t|hrs?|hours?|days?|min)?)\s+(.+)$/i);
  const useStat = sm && sm[1].replace(/\s/g, "").length <= 6 && sm[2].length > 4;

  const points = t.points.slice(0, 3);
  const hasPoints = points.length === 3;

  let hero = "";
  let cursor;                                   // y after the hero block

  if (useStat) {
    const stat = sm[1].trim();
    const rest = sm[2].trim();
    // Size the hero number to the measured width so a long stat ("$4.4T")
    // cannot run past the margin.
    let statFs = 240;
    while (statFs > 110 && measure("xb", stat, statFs, -6) > CW) statFs -= 4;
    const { lines: restLines, fsize: rFs, lh: rLh } =
      fitLines(rest, "xb", { maxLines: 2, tracking: -1.5, fsMax: 64, fsMin: 40, lhRatio: 1.08 });

    // With takeaways the stat sits high so the rows fill the lower half. Without
    // them, centre the whole block between the two rules — a fixed y left a dead
    // band across the bottom third of the card.
    let statY = 400;
    if (!hasPoints) {
      // Solve for the baseline that puts the block's optical centre on the
      // midpoint of the two rules (180..928 -> 554):
      //   top    = statY - 0.72*statFs           (cap height above baseline)
      //   bottom = statY + 74 + (n-1)*rLh + 56 + (s-1)*42 + 8
      const s = t.subtext ? fitLines(t.subtext, "md", { maxLines: 2, fsMax: 29, fsMin: 29, lhRatio: 1.45 }).lines.length : 0;
      const trail = 74 + (restLines.length - 1) * rLh + (s ? 56 + (s - 1) * 42 + 8 : 0);
      statY = Math.round((2 * 554 + 0.72 * statFs - trail) / 2);
      statY = Math.max(360, Math.min(600, statY));
    }
    const restY0 = statY + 74;
    hero =
      tp("xb", stat, M, statY, statFs, accent, { tracking: -6 }) + "\n  " +
      headline(restLines, M, restY0, rFs, rLh, accent);
    cursor = restY0 + (restLines.length - 1) * rLh + 56;
  } else {
    // Statement layout — tighter when takeaways follow, larger when they don't.
    const { lines, fsize: fs, lh } = fitLines(t.headline || "", "xb", {
      maxLines: hasPoints ? 3 : 4,
      tracking: -1.5,
      budgetH: hasPoints ? 300 : 460,
      fsMax: hasPoints ? 82 : 94,
      fsMin: 44,
      lhRatio: 1.06,
    });
    // With takeaways the headline sits high and the rows fill the lower half.
    // Without them, centre the block between the two rules so the card never
    // ends up with a dead band under the type.
    let y0 = 330;
    if (!hasPoints) {
      const subN = t.subtext ? fitLines(t.subtext, "md", { maxLines: 2, fsMax: 29, fsMin: 29 }).lines.length : 0;
      const blockH = lines.length * lh + (subN ? 42 * subN + 20 : 0);
      y0 = Math.round(180 + (928 - 180 - blockH) / 2 + fs * 0.78);
    }
    hero = headline(lines, M, y0, fs, lh, accent);
    cursor = y0 + (lines.length - 1) * lh + 52;
  }

  // Supporting line (skip when takeaways carry the detail and space is tight).
  let sub = "";
  if (t.subtext && (!hasPoints || !useStat)) {
    const { lines: subLines } = fitLines(t.subtext, "md", { maxLines: 2, fsMax: 29, fsMin: 29 });
    sub = subLines
      .map((l, i) => tp("md", l, M, cursor + i * 42, 29, BODY))
      .join("\n  ");
    cursor += (subLines.length - 1) * 42 + 62;
  }

  const rows = hasPoints ? takeaways(points, Math.max(cursor, 560), accent, th.soft) : "";

  // Widths are measured from the real glyphs now, instead of guessed from
  // character counts (`length * 13.5`), which mis-sized the pill and button
  // for any string that wasn't average-width.
  // Poppins ships no U+2192, so the arrow is drawn rather than typed — that
  // character was rendering as a .notdef box inside the button.
  const cta = "Get a Free Audit";
  const ctaTextW = measure("sb", cta, 22);
  const ARROW_W = 22, ARROW_GAP = 14;
  const ctaW = Math.round(ctaTextW + ARROW_GAP + ARROW_W + 56);
  const ctaX = W - M - ctaW;
  const pillW = Math.round(measure("sb", category, 17, 1.6) + 40);
  const pillX = W - M - pillW;

  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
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
  ${tp("xb", "TG", M + 29, 118, 24, "#FFFFFF", { anchor: "middle" })}
  ${tp("sb", "TechGeekStudio", M + 74, 108, 26, INK)}
  ${tp("md", "AI-POWERED DIGITAL MARKETING", M + 75, 132, 13.5, MUTE, { tracking: 3 })}

  <!-- category pill -->
  <rect x="${pillX}" y="88" width="${pillW}" height="42" rx="21" fill="${th.soft}"/>
  ${tp("sb", category, pillX + pillW / 2, 115, 17, accent, { anchor: "middle", tracking: 1.6 })}

  <line x1="${M}" y1="180" x2="${W - M}" y2="180" stroke="${HAIR}" stroke-width="1.5"/>

  ${hero}

  ${sub}

  ${rows}

  <!-- footer -->
  <line x1="${M}" y1="928" x2="${W - M}" y2="928" stroke="${HAIR}" stroke-width="1.5"/>
  ${tp("sb", "techgeekstudio.com", M, 982, 25, INK)}
  ${tp("md", "Free Website & SEO Audit · 24-Hour Delivery", M, 1010, 16, MUTE, { tracking: 0.3 })}
  <rect x="${ctaX}" y="956" width="${ctaW}" height="58" rx="29" fill="${accent}"/>
  ${tp("sb", cta, ctaX + 28, 993, 22, "#FFFFFF")}
  <g stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <line x1="${ctaX + 28 + ctaTextW + ARROW_GAP}" y1="985" x2="${ctaX + 28 + ctaTextW + ARROW_GAP + ARROW_W}" y2="985"/>
    <polyline points="${ctaX + 28 + ctaTextW + ARROW_GAP + ARROW_W - 7},978 ${ctaX + 28 + ctaTextW + ARROW_GAP + ARROW_W},985 ${ctaX + 28 + ctaTextW + ARROW_GAP + ARROW_W - 7},992"/>
  </g>
</svg>`;

  // Last line of defence: librsvg fails soft on a malformed path (it just stops
  // drawing), so a bad number silently ships a half-rendered creative. Refuse
  // to rasterise instead — a missing post is recoverable, a published one isn't.
  if (/NaN|undefined|Infinity/.test(svg)) {
    throw new Error("render: SVG contains a non-finite value — refusing to publish a broken creative");
  }

  await sharp(Buffer.from(svg)).jpeg({ quality: 92, chromaSubsampling: "4:4:4" }).toFile(outPath);
  return outPath;
}

/* ------------------------------------------------------------- carousel ---- */

/** Shared furniture so every slide reads as one series. */
function slideChrome(accent, { counter } = {}) {
  return (
    `<rect width="${W}" height="${H}" fill="${BG}"/>` +
    `<rect width="${W}" height="${H}" fill="url(#dots)"/>` +
    `<rect x="0" y="0" width="10" height="${H}" fill="${accent}"/>` +
    `<rect x="${M}" y="72" width="46" height="46" rx="12" fill="url(#mark)"/>` +
    tp("xb", "TG", M + 23, 103, 19, "#FFFFFF", { anchor: "middle" }) +
    tp("sb", "TechGeekStudio", M + 60, 102, 21, INK) +
    (counter ? tp("md", counter, W - M, 102, 17, MUTE, { anchor: "end", tracking: 1.2 }) : "")
  );
}

function slideDefs(accent) {
  return `<defs>
    <linearGradient id="mark" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${accent}"/><stop offset="100%" stop-color="#7C3AED"/>
    </linearGradient>
    <pattern id="dots" width="34" height="34" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="1.5" r="1.5" fill="${INK}" fill-opacity="0.05"/>
    </pattern>
  </defs>`;
}

async function writeSlide(inner, accent, outPath) {
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  ${slideDefs(accent)}
  ${inner}
</svg>`;
  if (/NaN|undefined|Infinity/.test(svg)) {
    throw new Error("carousel: SVG contains a non-finite value — refusing to publish");
  }
  await sharp(Buffer.from(svg)).jpeg({ quality: 92, chromaSubsampling: "4:4:4" }).toFile(outPath);
  return outPath;
}

/** Write a native 9:16 scene. Reels must be composed vertically, not made by
 * padding a square card with empty space. */
async function writeReelScene(inner, accent, outPath) {
  const svg = `<svg width="${REEL_W}" height="${REEL_H}" xmlns="http://www.w3.org/2000/svg">
  ${slideDefs(accent)}
  ${inner}
</svg>`;
  if (/NaN|undefined|Infinity/.test(svg)) {
    throw new Error("reel scene: SVG contains a non-finite value — refusing to publish");
  }
  await sharp(Buffer.from(svg)).jpeg({ quality: 92, chromaSubsampling: "4:4:4" }).toFile(outPath);
  return outPath;
}

function reelChrome(accent, counter) {
  return (
    `<rect width="${REEL_W}" height="${REEL_H}" fill="${BG}"/>` +
    `<rect width="${REEL_W}" height="${REEL_H}" fill="url(#dots)"/>` +
    `<rect x="0" y="0" width="12" height="${REEL_H}" fill="${accent}"/>` +
    `<rect x="${REEL_M}" y="82" width="54" height="54" rx="14" fill="url(#mark)"/>` +
    tp("xb", "TG", REEL_M + 27, 119, 21, "#FFFFFF", { anchor: "middle" }) +
    tp("sb", "TechGeekStudio", REEL_M + 70, 119, 24, INK) +
    tp("md", counter, REEL_W - REEL_M, 119, 18, MUTE, { anchor: "end", tracking: 1.3 })
  );
}

function reelFooter(accent, label = "SAVE THIS") {
  return (
    `<rect x="${REEL_M}" y="1790" width="${REEL_W - REEL_M * 2}" height="2" fill="${HAIR}"/>` +
    tp("sb", label, REEL_M, 1848, 20, accent, { tracking: 2.2 }) +
    tp("md", "techgeekstudio.com", REEL_W - REEL_M, 1848, 22, INK, { anchor: "end" })
  );
}

/**
 * Render a Reel as true vertical scenes: hook → three value beats → CTA.
 * Text is intentionally large and subtitle-safe so the same asset works with
 * voiceover or native audio layered later by video.js.
 */
async function renderLegacyReelScenes(raw, outDir, themeIndex) {
  const t = {
    category: clean(raw.category || "Digital Marketing"),
    headline: clean(raw.headline),
    hook: clean(raw.hook || raw.headline),
    subtext: clean(raw.subtext),
    points: Array.isArray(raw.points) ? raw.points.map(clean).filter(Boolean).slice(0, 3) : [],
  };
  if (t.points.length !== 3) throw new Error(`reel scenes need exactly 3 points, got ${t.points.length}`);
  fs.mkdirSync(outDir, { recursive: true });
  const th = THEMES[(themeIndex ?? Math.floor(Date.now() / 86400000)) % THEMES.length];
  const accent = th.accent;
  const paths = [];
  const file = (n) => path.join(outDir, `reel-${n}.jpg`);
  const maxW = REEL_W - REEL_M * 2;

  // 1 — hook: readable in the first second and strong as the Reel cover.
  {
    const h = fitLines(t.hook, "xb", { maxLines: 5, tracking: -1.7, maxW, budgetH: 650, fsMax: 104, fsMin: 54, lhRatio: 1.03 });
    const y0 = 530;
    let inner = reelChrome(accent, "01 / 05") +
      tp("sb", t.category.toUpperCase(), REEL_M, 310, 22, accent, { tracking: 2.4 }) +
      headline(h.lines, REEL_M, y0, h.fsize, h.lh, accent);
    const after = y0 + (h.lines.length - 1) * h.lh + 82;
    if (t.subtext) {
      const s = fitLines(t.subtext, "md", { maxLines: 3, maxW, fsMax: 34, fsMin: 28, lhRatio: 1.2 });
      inner += s.lines.map((l, i) => tp("md", l, REEL_M, after + i * s.lh, s.fsize, BODY)).join("");
    }
    inner += reelFooter(accent, "WATCH THE FIX");
    paths.push(await writeReelScene(inner, accent, file(1)));
  }

  // 2-4 — one visual beat per scene; each gets a progress number and ample air.
  for (let i = 0; i < 3; i++) {
    const h = fitLines(t.points[i], "xb", { maxLines: 4, tracking: -1.5, maxW, budgetH: 520, fsMax: 92, fsMin: 48, lhRatio: 1.06 });
    const badgeY = 455;
    const y0 = 715;
    const inner = reelChrome(accent, `0${i + 2} / 05`) +
      `<circle cx="${REEL_M + 56}" cy="${badgeY}" r="56" fill="${accent}"/>` +
      tp("xb", String(i + 1), REEL_M + 56, badgeY + 20, 56, "#FFFFFF", { anchor: "middle" }) +
      h.lines.map((l, k) => tp("xb", l, REEL_M, y0 + k * h.lh, h.fsize, INK, { tracking: -1.5 })).join("") +
      tp("md", "ONE PRACTICAL MOVE", REEL_M, 1340, 22, accent, { tracking: 2.2 }) +
      reelFooter(accent, "SAVE THIS STEP");
    paths.push(await writeReelScene(inner, accent, file(i + 2)));
  }

  // 5 — CTA: deliberately different from the hook and safe for a cover grid.
  {
    const h = fitLines("Put one step into practice", "xb", { maxLines: 3, maxW, budgetH: 400, fsMax: 92, fsMin: 54, lhRatio: 1.06 });
    const y0 = 610;
    const btnW = Math.round(measure("sb", clean(raw.cta || "Save this checklist"), 28) + 88);
    const inner = reelChrome(accent, "05 / 05") +
      headline(h.lines, REEL_M, y0, h.fsize, h.lh, accent) +
      tp("md", "Choose one step. Try it. Review the result.", REEL_M, 980, 34, BODY) +
      `<rect x="${REEL_M}" y="1080" width="${btnW}" height="82" rx="41" fill="${accent}"/>` +
      tp("sb", clean(raw.cta || "Save this checklist"), REEL_M + 44, 1133, 28, "#FFFFFF") +
      reelFooter(accent, "SAVE FOR YOUR NEXT REVIEW");
    paths.push(await writeReelScene(inner, accent, file(5)));
  }
  return paths;
}

/**
 * Render a 5-slide carousel: cover → 3 takeaways → CTA.
 *
 * Carousels are among the strongest engagement formats because each swipe is a
 * fresh impression, and we already generate exactly the material they need —
 * the model returns 3 short `points` for every post and they were previously
 * squeezed into one square. Deliberately a SEPARATE function: renderPost is the
 * verified daily path and is not touched here.
 *
 * @returns {Promise<string[]>} slide paths in order (Instagram needs 3-10).
 */
async function renderLegacyCarousel(raw, outDir, themeIndex) {
  fs.mkdirSync(outDir, { recursive: true });
  const t = {
    category: clean(raw.category || "Digital Marketing"),
    headline: clean(raw.headline),
    subtext: clean(raw.subtext),
    points: Array.isArray(raw.points) ? raw.points.map(clean).filter(Boolean).slice(0, 3) : [],
  };
  if (t.points.length !== 3) {
    throw new Error(`carousel needs exactly 3 points, got ${t.points.length}`);
  }

  const th = THEMES[(themeIndex ?? Math.floor(Date.now() / 86400000)) % THEMES.length];
  const accent = th.accent;
  const total = 5;
  const paths = [];
  const file = (n) => path.join(outDir, `slide-${n}.jpg`);

  /* 1 — cover: the hook, big. */
  {
    const { lines, fsize, lh } = fitLines(t.headline, "xb", {
      maxLines: 4, tracking: -1.5, budgetH: 430, fsMax: 96, fsMin: 46, lhRatio: 1.06,
    });
    const y0 = Math.round(300 + fsize * 0.78);
    let inner = slideChrome(accent, { counter: `1/${total}` }) +
      headline(lines, M, y0, fsize, lh, accent);
    let cursor = y0 + (lines.length - 1) * lh + 54;
    if (t.subtext) {
      const { lines: sub } = fitLines(t.subtext, "md", { maxLines: 2, fsMax: 30, fsMin: 30 });
      inner += sub.map((l, i) => tp("md", l, M, cursor + i * 42, 30, BODY)).join("");
    }
    inner += tp("sb", "SWIPE", M, 992, 19, accent, { tracking: 2.4 }) +
      `<g stroke="${accent}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none">` +
      `<line x1="${M + 84}" y1="985" x2="${M + 116}" y2="985"/>` +
      `<polyline points="${M + 109},978 ${M + 116},985 ${M + 109},992"/></g>`;
    paths.push(await writeSlide(inner, accent, file(1)));
  }

  /* 2-4 — one takeaway per slide, given room to breathe. */
  for (let i = 0; i < 3; i++) {
    const n = i + 2;
    const { lines, fsize, lh } = fitLines(t.points[i], "xb", {
      maxLines: 4, tracking: -1.5, budgetH: 400, fsMax: 84, fsMin: 44, lhRatio: 1.08,
    });
    // Centre badge + text as one block between the header and the foot, rather
    // than pinning to a fixed y — a short one-line takeaway otherwise left the
    // bottom half of the slide empty.
    const BADGE = 86, GAP = 46;
    const blockH = BADGE + GAP + fsize * 1.02 + (lines.length - 1) * lh;
    const badgeY = Math.round(Math.max(210, 560 - blockH / 2));
    const y0 = Math.round(badgeY + BADGE + GAP + fsize * 0.78);
    const inner = slideChrome(accent, { counter: `${n}/${total}` }) +
      `<rect x="${M}" y="${badgeY}" width="${BADGE}" height="${BADGE}" rx="22" fill="${accent}"/>` +
      tp("xb", String(i + 1), M + BADGE / 2, badgeY + 64, 46, "#FFFFFF", { anchor: "middle" }) +
      lines.map((l, k) => tp("xb", l, M, y0 + k * lh, fsize, INK, { tracking: -1.5 })).join("");
    paths.push(await writeSlide(inner, accent, file(n)));
  }

  /* 5 — the ask. */
  {
    const { lines, fsize, lh } = fitLines("Put one step into practice", "xb", {
      maxLines: 2, tracking: -1.5, fsMax: 84, fsMin: 52, lhRatio: 1.06,
    });
    // Flow everything from the headline block. Fixed y values collided the
    // moment the headline wrapped to two lines — the descender of "you?" ran
    // straight through the supporting copy.
    const hY = 400;
    const afterH = hY + (lines.length - 1) * lh + Math.round(fsize * 0.30) + 56;
    const btnY = afterH + 42 + 46;
    const btnW = Math.round(measure("sb", clean(raw.cta || "Save this checklist"), 26) + 72);
    const inner = slideChrome(accent, { counter: `${total}/${total}` }) +
      headline(lines, M, hY, fsize, lh, accent) +
      tp("md", "Choose one step to put into practice.", M, afterH, 30, BODY) +
      tp("md", "Keep this checklist for your next review.", M, afterH + 42, 30, BODY) +
      `<rect x="${M}" y="${btnY}" width="${btnW}" height="72" rx="36" fill="${accent}"/>` +
      tp("sb", clean(raw.cta || "Save this checklist"), M + 36, btnY + 46, 26, "#FFFFFF") +
      tp("sb", "techgeekstudio.com", M, 992, 25, INK);
    paths.push(await writeSlide(inner, accent, file(total)));
  }

  return paths;
}

const { compose, VERSION: CREATIVE_VERSION } = require("./studio-design");
function composeCreative(raw, options = {}) {
  return compose(raw, { ...options, themeIndex: options.themeIndex ?? Math.floor(Date.now() / 86400000) }, { clean, tp, fitLines, measure });
}
async function writeStudio(raw, output, options) {
  const { svg } = composeCreative(raw, options);
  await sharp(Buffer.from(svg)).jpeg({ quality: 94, chromaSubsampling: "4:4:4" }).toFile(output);
  return output;
}
async function renderSeries(raw, dir, format, themeIndex) {
  fs.mkdirSync(dir, { recursive: true });
  const paths = [];
  for (let slide = 0; slide < 5; slide++) {
    const output = path.join(dir, (format === "reel" ? "reel-" : "slide-") + (slide + 1) + ".jpg");
    paths.push(await writeStudio(raw, output, { format, slide, themeIndex }));
  }
  return paths;
}
async function renderCarousel(raw, dir, themeIndex) {
  if (["legacy", "editorial-v3"].includes(raw.designVersion)) return renderLegacyCarousel(raw, dir, themeIndex);
  return renderSeries(raw, dir, "carousel", themeIndex);
}
async function renderReelScenes(raw, dir, themeIndex) {
  if (["legacy", "editorial-v3"].includes(raw.designVersion)) return renderLegacyReelScenes(raw, dir, themeIndex);
  return renderSeries(raw, dir, "reel", themeIndex);
}
// Explicit service-demo preview path. Existing automated publication uses renderReelScenes.
async function renderServiceReel(raw, dir, themeIndex = 0) {
  if (!require("./service-campaigns").campaignFor(raw)) throw new Error("Service campaign required");
  fs.mkdirSync(dir, { recursive: true });
  const frames = [{ slide: 0, reveal: 3, duration: 3 }];
  for (let slide = 1; slide <= 3; slide++) for (let reveal = 1; reveal <= 3; reveal++) frames.push({ slide, reveal, duration: reveal === 3 ? 3 : .8 });
  frames.push({ slide: 4, reveal: 3, duration: 5.2 });
  const paths = [];
  for (const [i, frame] of frames.entries()) {
    const output = path.join(dir, "frame-" + String(i + 1).padStart(2, "0") + ".jpg");
    paths.push(await writeStudio(raw, output, { format: "reel", slide: frame.slide, reveal: frame.reveal, themeIndex }));
  }
  return { paths, sceneDurations: frames.map(f => f.duration), frames };
}
module.exports = { renderPost, renderCarousel, renderReelScenes, renderServiceReel, composeCreative, CREATIVE_VERSION, REEL_W, REEL_H, typography: { tp, measure, wrapByWidth } };

if (require.main === module) {
  const [category, headline, subtext, out, theme, pts] = process.argv.slice(2);
  renderPost(
    {
      category: category || "Local SEO",
      headline: headline || "Make Your Google Profile Easier to Choose",
      subtext: subtext || "Is your business the one they find first?",
      points: pts ? pts.split("|") : undefined,
    },
    out || "sample.jpg",
    theme !== undefined && theme !== "" ? Number(theme) : undefined
  ).then((p) => console.log("rendered:", p));
}


