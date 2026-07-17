/**
 * render.js — turn a topic into a professional 1080x1080 social creative.
 *
 * Design system: dark editorial layout, real Poppins typography (embedded, so it
 * renders identically locally and on CI — no system fonts), atmospheric glows +
 * fine grain for depth, restrained mint accent, and an automatic big-stat
 * treatment when a headline leads with a number. Exports JPEG (Instagram-ready).
 */

const fs = require("fs");
const path = require("path");

let sharp;
try {
  sharp = require("sharp");
} catch {
  sharp = require("B:/Techgeekstudio/frontend/node_modules/sharp");
}

const W = 1080, H = 1080, M = 90;             // canvas + left/right margin
const CW = W - M * 2;                          // content width (900)
const INK = "#F4F5FF";                         // near-white text
const MUTE = "#9BA0BF";                        // muted text
const MINT = "#0AFF9D";

/* ---- embed fonts once (distinct families so weight matching is unambiguous) -- */
const FDIR = path.join(__dirname, "fonts");
const b64 = (f) => fs.readFileSync(path.join(FDIR, f)).toString("base64");
let FONT_CSS = null;
function fontCss() {
  if (FONT_CSS) return FONT_CSS;
  // librsvg only applies an @font-face if it carries a matching font-weight
  // descriptor; the utility classes then set family + weight together.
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

/** Render wrapped headline lines; last word of the last line gets the mint accent. */
function headline(lines, x, y0, fs, lh) {
  return lines.map((line, i) => {
    const y = y0 + i * lh;
    const common = `x="${x}" y="${y}" class="xb" font-size="${fs}" letter-spacing="-1"`;
    if (i === lines.length - 1) {
      const words = line.split(" ");
      if (words.length > 1) {
        const last = words.pop();
        return `<text ${common} fill="${INK}">${esc(words.join(" ") + " ")}<tspan fill="${MINT}">${esc(last)}</tspan></text>`;
      }
      return `<text ${common} fill="${MINT}">${esc(line)}</text>`;
    }
    return `<text ${common} fill="${INK}">${esc(line)}</text>`;
  }).join("\n  ");
}

async function renderPost(t, outPath) {
  const category = (t.category || "Digital Marketing").toUpperCase();

  // Detect a leading stat ("90%", "5", "3x", "$4.4T") for a hero-number layout.
  const sm = String(t.headline || "").match(/^(\$?\d[\d,\.]*\s?(?:%|x|×|\+|k|m|bn?|t|hrs?|hours?|days?|min)?)\s+(.+)$/i);
  const useStat = sm && sm[1].replace(/\s/g, "").length <= 6 && sm[2].length > 4;

  let hero = "";
  let subTop;
  if (useStat) {
    const stat = sm[1].trim();
    const rest = sm[2].trim();
    let statFs = Math.floor(CW / (Math.max(1, stat.length) * 0.62));
    statFs = Math.max(150, Math.min(268, statFs));
    const statY = 388;
    const restLines = wrap(rest, 20, 3);
    const rLongest = Math.max(1, ...restLines.map((l) => l.length));
    let rFs = Math.max(48, Math.min(72, Math.floor(CW / (rLongest * 0.60))));
    const rLh = Math.round(rFs * 1.04);
    const restY0 = statY + 78;
    hero =
      `<text x="${M}" y="${statY}" class="xb" font-size="${statFs}" letter-spacing="-4" fill="url(#statGrad)">${esc(stat)}</text>\n  ` +
      headline(restLines, M, restY0, rFs, rLh);
    subTop = restY0 + (restLines.length - 1) * rLh + 74;
  } else {
    const lines = wrap(t.headline || "", 16, 4);
    const longest = Math.max(1, ...lines.map((l) => l.length));
    let fs = Math.max(54, Math.min(94, Math.floor(CW / (longest * 0.60))));
    let lh = Math.round(fs * 1.05);
    while (lines.length * lh > 470 && fs > 50) { fs -= 3; lh = Math.round(fs * 1.05); }
    const y0 = 372;
    hero = headline(lines, M, y0, fs, lh);
    subTop = y0 + (lines.length - 1) * lh + 76;
  }

  const subLines = wrap(t.subtext || "", 52, 2);
  const sub = subLines
    .map((l, i) => `<text x="${M}" y="${subTop + i * 46}" class="md" font-size="30" fill="${MUTE}">${esc(l)}</text>`)
    .join("\n  ");

  const cta = "Get a Free Audit  →";
  const ctaW = Math.round(cta.length * 14 + 60);
  const ctaX = W - M - ctaW;

  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>${fontCss()}</style>
    <radialGradient id="gV" cx="86%" cy="10%" r="60%">
      <stop offset="0%" stop-color="#7B2FFF" stop-opacity="0.55"/><stop offset="55%" stop-color="#7B2FFF" stop-opacity="0.10"/><stop offset="100%" stop-color="#050510" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="gM" cx="6%" cy="96%" r="52%">
      <stop offset="0%" stop-color="${MINT}" stop-opacity="0.26"/><stop offset="100%" stop-color="#050510" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="gP" cx="100%" cy="64%" r="34%">
      <stop offset="0%" stop-color="#FF3CAC" stop-opacity="0.16"/><stop offset="100%" stop-color="#050510" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="statGrad" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/><stop offset="55%" stop-color="#CFF9E8"/><stop offset="100%" stop-color="${MINT}"/>
    </linearGradient>
    <linearGradient id="mono" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${MINT}"/><stop offset="100%" stop-color="#7B2FFF"/>
    </linearGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" result="n"/>
      <feColorMatrix in="n" type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.055"/></feComponentTransfer></filter>
  </defs>

  <rect width="${W}" height="${H}" fill="#050510"/>
  <circle cx="905" cy="150" r="360" fill="none" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="1.5"/>
  <circle cx="905" cy="150" r="250" fill="none" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="1.5"/>
  <rect width="${W}" height="${H}" fill="url(#gV)"/>
  <rect width="${W}" height="${H}" fill="url(#gM)"/>
  <rect width="${W}" height="${H}" fill="url(#gP)"/>
  <rect width="${W}" height="${H}" filter="url(#grain)"/>

  <!-- brand lockup -->
  <rect x="${M}" y="86" width="64" height="64" rx="17" fill="none" stroke="url(#mono)" stroke-width="3"/>
  <text x="${M + 32}" y="129" class="xb" font-size="27" text-anchor="middle" fill="url(#mono)">TG</text>
  <text x="${M + 82}" y="116" class="sb" font-size="27" fill="${INK}">TechGeekStudio</text>
  <text x="${M + 83}" y="141" class="md" font-size="14.5" letter-spacing="3.2" fill="${MUTE}">AI-POWERED DIGITAL MARKETING</text>

  <!-- kicker -->
  <text x="${W - M}" y="112" class="sb" font-size="19" letter-spacing="2.5" text-anchor="end" fill="${MINT}">${esc(category)}</text>
  <text x="${W - M}" y="140" class="md" font-size="14.5" letter-spacing="2.5" text-anchor="end" fill="${MUTE}">INSIGHT · TECHGEEKSTUDIO.COM</text>

  <!-- top divider -->
  <line x1="${M}" y1="188" x2="${W - M}" y2="188" stroke="#FFFFFF" stroke-opacity="0.11" stroke-width="1"/>

  <!-- hero -->
  ${hero}

  <!-- subtext -->
  ${sub}

  <!-- footer -->
  <line x1="${M}" y1="912" x2="${W - M}" y2="912" stroke="#FFFFFF" stroke-opacity="0.11" stroke-width="1"/>
  <text x="${M}" y="972" class="sb" font-size="25" fill="${INK}">techgeekstudio.com</text>
  <text x="${M}" y="1000" class="md" font-size="16" letter-spacing="0.5" fill="${MUTE}">Free Website &amp; SEO Audit · 24-Hour Delivery</text>
  <rect x="${ctaX}" y="946" width="${ctaW}" height="60" rx="30" fill="${MINT}"/>
  <text x="${ctaX + ctaW / 2}" y="984" class="sb" font-size="23" text-anchor="middle" fill="#04120C">${esc(cta)}</text>
</svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 92, chromaSubsampling: "4:4:4" }).toFile(outPath);
  return outPath;
}

module.exports = { renderPost };

if (require.main === module) {
  const [category, headline, subtext, out] = process.argv.slice(2);
  renderPost(
    { category: category || "Local SEO", headline: headline || "90% of Buyers Check Google Before They Call", subtext: subtext || "Is your business the one they find first?" },
    out || "sample.jpg"
  ).then((p) => console.log("rendered:", p));
}
