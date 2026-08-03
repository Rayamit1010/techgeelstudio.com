/**
 * render.js — turn a topic into a professional 1080x1080 social creative.
 *
 * Design system: dark editorial layout, real Poppins typography (embedded, so it
 * renders identically locally and on CI — no system fonts), atmospheric glows +
 * fine grain for depth, and an automatic big-stat treatment when a headline leads
 * with a number. Three accent THEMES rotate by day so the feed reads as a designed
 * series, not one template on repeat. Exports JPEG (Instagram-ready).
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
const BG = "#0B1120";                          // deep navy base (matches brand)
const INK = "#F1F5F9";                         // near-white text
const MUTE = "#94A3B8";                        // slate muted text

/* On-brand accent themes (light-enterprise blue family — no neon). accent =
   readable highlight on the navy ground; ctaFill = CTA button colour; ctaInk =
   text on the CTA; stat = big-number gradient stops; glowA/B/C = atmospheric
   radial glows; deco = corner decoration. Rotated daily so the feed reads as a
   designed series. */
const THEMES = [
  { // Blue
    accent: "#60A5FA", ctaFill: "#2563EB", ctaInk: "#FFFFFF",
    stat: ["#FFFFFF", "#BFDBFE", "#3B82F6"],
    glowA: { cx: "86%", cy: "10%", r: "60%", c: "#2563EB", o: 0.50 },
    glowB: { cx: "6%", cy: "96%", r: "52%", c: "#4338CA", o: 0.30 },
    glowC: { cx: "100%", cy: "64%", r: "34%", c: "#7C3AED", o: 0.16 },
    deco:
      `<circle cx="905" cy="150" r="360" fill="none" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="1.5"/>` +
      `<circle cx="905" cy="150" r="250" fill="none" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="1.5"/>`,
  },
  { // Indigo
    accent: "#818CF8", ctaFill: "#4338CA", ctaInk: "#FFFFFF",
    stat: ["#FFFFFF", "#C7D2FE", "#6366F1"],
    glowA: { cx: "88%", cy: "8%", r: "58%", c: "#4338CA", o: 0.48 },
    glowB: { cx: "4%", cy: "98%", r: "54%", c: "#2563EB", o: 0.30 },
    glowC: { cx: "98%", cy: "70%", r: "32%", c: "#7C3AED", o: 0.16 },
    deco:
      `<line x1="742" y1="0" x2="1080" y2="330" stroke="#818CF8" stroke-opacity="0.22" stroke-width="2"/>` +
      `<line x1="852" y1="0" x2="1080" y2="228" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="1.5"/>`,
  },
  { // Violet
    accent: "#A78BFA", ctaFill: "#7C3AED", ctaInk: "#FFFFFF",
    stat: ["#FFFFFF", "#DDD6FE", "#8B5CF6"],
    glowA: { cx: "84%", cy: "12%", r: "62%", c: "#7C3AED", o: 0.50 },
    glowB: { cx: "8%", cy: "94%", r: "50%", c: "#2563EB", o: 0.26 },
    glowC: { cx: "100%", cy: "56%", r: "34%", c: "#4338CA", o: 0.18 },
    deco:
      `<circle cx="130" cy="1015" r="430" fill="none" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="1.5"/>` +
      `<circle cx="958" cy="122" r="150" fill="none" stroke="#A78BFA" stroke-opacity="0.18" stroke-width="2"/>`,
  },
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

/** Render wrapped headline lines; last word of the last line gets the accent. */
function headline(lines, x, y0, fs, lh, accent) {
  return lines.map((line, i) => {
    const y = y0 + i * lh;
    const common = `x="${x}" y="${y}" class="xb" font-size="${fs}" letter-spacing="-1"`;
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

function glow(id, g) {
  return `<radialGradient id="${id}" cx="${g.cx}" cy="${g.cy}" r="${g.r}">` +
    `<stop offset="0%" stop-color="${g.c}" stop-opacity="${g.o}"/>` +
    `<stop offset="55%" stop-color="${g.c}" stop-opacity="${(g.o * 0.18).toFixed(3)}"/>` +
    `<stop offset="100%" stop-color="${BG}" stop-opacity="0"/></radialGradient>`;
}

/**
 * @param {object} t  { category, headline, subtext }
 * @param {string} outPath
 * @param {number} [themeIndex]  override theme (default: rotates by day)
 */
async function renderPost(t, outPath, themeIndex) {
  const th = THEMES[(themeIndex ?? Math.floor(Date.now() / 86400000)) % THEMES.length];
  const accent = th.accent;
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
      headline(restLines, M, restY0, rFs, rLh, accent);
    subTop = restY0 + (restLines.length - 1) * rLh + 74;
  } else {
    const lines = wrap(t.headline || "", 16, 4);
    const longest = Math.max(1, ...lines.map((l) => l.length));
    let fs = Math.max(54, Math.min(94, Math.floor(CW / (longest * 0.60))));
    let lh = Math.round(fs * 1.05);
    while (lines.length * lh > 470 && fs > 50) { fs -= 3; lh = Math.round(fs * 1.05); }
    const y0 = 372;
    hero = headline(lines, M, y0, fs, lh, accent);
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
    ${glow("gA", th.glowA)}
    ${glow("gB", th.glowB)}
    ${glow("gC", th.glowC)}
    <linearGradient id="statGrad" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="${th.stat[0]}"/><stop offset="55%" stop-color="${th.stat[1]}"/><stop offset="100%" stop-color="${th.stat[2]}"/>
    </linearGradient>
    <linearGradient id="mono" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2563EB"/><stop offset="100%" stop-color="#7C3AED"/>
    </linearGradient>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0%" stop-color="#0E1730"/><stop offset="55%" stop-color="${BG}"/><stop offset="100%" stop-color="#080D18"/>
    </linearGradient>
    <pattern id="dots" width="38" height="38" patternUnits="userSpaceOnUse">
      <circle cx="1.6" cy="1.6" r="1.6" fill="#FFFFFF" fill-opacity="0.045"/>
    </pattern>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" result="n"/>
      <feColorMatrix in="n" type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.055"/></feComponentTransfer></filter>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#bgGrad)"/>
  <rect width="${W}" height="${H}" fill="url(#dots)"/>
  ${th.deco}
  <rect width="${W}" height="${H}" fill="url(#gA)"/>
  <rect width="${W}" height="${H}" fill="url(#gB)"/>
  <rect width="${W}" height="${H}" fill="url(#gC)"/>
  <rect width="${W}" height="${H}" filter="url(#grain)"/>

  <!-- brand lockup -->
  <rect x="${M}" y="86" width="64" height="64" rx="17" fill="none" stroke="url(#mono)" stroke-width="3"/>
  <text x="${M + 32}" y="129" class="xb" font-size="27" text-anchor="middle" fill="url(#mono)">TG</text>
  <text x="${M + 82}" y="116" class="sb" font-size="27" fill="${INK}">TechGeekStudio</text>
  <text x="${M + 83}" y="141" class="md" font-size="14.5" letter-spacing="3.2" fill="${MUTE}">AI-POWERED DIGITAL MARKETING</text>

  <!-- kicker -->
  <text x="${W - M}" y="112" class="sb" font-size="19" letter-spacing="2.5" text-anchor="end" fill="${accent}">${esc(category)}</text>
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
  <rect x="${ctaX}" y="946" width="${ctaW}" height="60" rx="30" fill="${th.ctaFill}"/>
  <text x="${ctaX + ctaW / 2}" y="984" class="sb" font-size="23" text-anchor="middle" fill="${th.ctaInk}">${esc(cta)}</text>
</svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 92, chromaSubsampling: "4:4:4" }).toFile(outPath);
  return outPath;
}

module.exports = { renderPost };

if (require.main === module) {
  const [category, headline, subtext, out, theme] = process.argv.slice(2);
  renderPost(
    { category: category || "Local SEO", headline: headline || "90% of Buyers Check Google Before They Call", subtext: subtext || "Is your business the one they find first?" },
    out || "sample.jpg",
    theme !== undefined ? Number(theme) : undefined
  ).then((p) => console.log("rendered:", p));
}
