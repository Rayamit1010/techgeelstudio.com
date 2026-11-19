/**
 * Studio v4. Pure composition for square, 4:5 and 9:16 editorial creatives.
 * No accounts, provider requests, hosting or publication in this module.
 */
const VERSION = "studio-v4.1";
const { icon, iconFor, sceneFor, illustration } = require("./creative-art");
const COLORS = { paper: "#F7F5EF", ink: "#142033", muted: "#526079", rule: "#D9DFE8", white: "#FFFFFF" };
const ACCENTS = ["#2455F4", "#5041D9", "#005FC4"];
const FORMATS = {
  square: { width: 1080, height: 1080, x: 80, widthText: 920, header: 64, category: 163, title: 215, titleH: 290, sub: 515, subH: 78, list: 640, row: 84, footer: 956 },
  carousel: { width: 1080, height: 1350, x: 80, widthText: 920, header: 70, category: 176, title: 245, titleH: 360, sub: 630, subH: 100, list: 860, row: 100, footer: 1236 },
  reel: { width: 1080, height: 1920, x: 96, widthText: 792, header: 220, category: 330, title: 402, titleH: 450, sub: 900, subH: 126, list: 1130, row: 110, footer: 1535 },
};
function compose(raw, options = {}, tools) {
  const { format = "square", slide = 0, themeIndex = 0 } = options;
  if (!FORMATS[format]) throw new Error("Unsupported creative format");
  const f = FORMATS[format], { clean, tp, fitLines, measure } = tools;
  const index = Number.isFinite(Number(themeIndex)) ? Math.abs(Math.trunc(Number(themeIndex))) : 0;
  const accent = ACCENTS[index % ACCENTS.length];
  const points = Array.isArray(raw.points) ? raw.points.map(clean).filter(Boolean).slice(0, 3) : [];
  if (format !== "square" && points.length !== 3) throw new Error("Series creative requires exactly 3 points");
  if (!Number.isInteger(slide) || slide < 0 || slide > 4) throw new Error("Invalid creative slide");
  const step = slide > 0 && slide < 4, closing = slide === 4, dark = step;
  const bg = closing ? accent : dark ? COLORS.ink : COLORS.paper;
  const ink = dark || closing ? COLORS.white : COLORS.ink;
  const muted = dark || closing ? "#CBD6EB" : COLORS.muted;
  const sections = [], blocks = [], visuals = [];
  const rect = (x, y, w, h, color, r = 0) =>
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + color + '"/>';
  const arrow = (x, y, color, size = 24) =>
    '<path d="M' + x + ' ' + y + 'h' + size + 'm-' + size * .35 + ' -' + size * .35 +
    'L' + (x + size) + ' ' + y + 'l-' + size * .35 + ' ' + size * .35 +
    '" stroke="' + color + '" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  function text(value, opt = {}) {
    const { x = f.x, y, width = f.widthText, height = 80, size = 32, min = 22, lines = 2, weight = "md", color = ink, tracking = 0, accentLast = false } = opt;
    const content = clean(value);
    if (!content) return "";
    const layout = fitLines(content, weight, { maxLines: lines, maxW: width, budgetH: height - Math.ceil(size * .14), fsMax: size, fsMin: min, lhRatio: 1.16, tracking });
    const bottom = y + layout.fsize + (layout.lines.length - 1) * layout.lh + layout.fsize * .25;
    const widths = layout.lines.map(line => measure(weight, line, layout.fsize, tracking));
    if (bottom > y + height + 1 || widths.some(w => w > width + 1)) throw new Error("Creative copy exceeds its text box");
    blocks.push({ x, y, width, height, bottom, widths, lines: layout.lines, size: layout.fsize });
    return layout.lines.map((line, i) => tp(weight, line, x, y + layout.fsize + i * layout.lh, layout.fsize,
      accentLast && i === layout.lines.length - 1 ? accent : color, { tracking })).join("");
  }
  function brand() {
    const y = f.header;
    const issue = format === "square" ? "GROWTH NOTES" : String(slide + 1).padStart(2, "0") + " / 05";
    return rect(f.x, y, 48, 48, dark || closing ? COLORS.white : COLORS.ink, 12) +
      tp("xb", "TG", f.x + 24, y + 32, 20, dark || closing ? COLORS.ink : COLORS.white, { anchor: "middle" }) +
      tp("sb", "TechGeekStudio", f.x + 64, y + 31, 26, ink) +
      text(issue, { x: f.x + f.widthText - 170, y: y + 12, width: 170, height: 32, size: 16, min: 14, lines: 1, weight: "sb", color: muted, tracking: 1 });
  }
  function checklist(y, row, active = -1) {
    return points.map((point, i) => {
      const selected = i === active;
      const fill = selected ? accent : dark || closing ? (closing ? "#1B46CA" : "#1F2E46") : COLORS.white;
      const numberColor = selected || dark || closing ? COLORS.white : accent;
      return rect(f.x, y + i * row, f.widthText, row - 10, fill, 14) +
        tp("sb", String(i + 1).padStart(2, "0"), f.x + 18, y + i * row + 43, 18, numberColor) +
        rect(f.x + 57, y + i * row + 17, 40, 40, selected ? "#416CF6" : dark || closing ? "#34466A" : "#E8EEFF", 11) +
        icon(iconFor(point, iconFor(raw.category)), f.x + 65, y + i * row + 25, 24, numberColor) +
        text(point, { x: f.x + 120, y: y + i * row + 9, width: f.widthText - 182, height: row - 24,
          size: format === "square" ? 29 : 30, min: 22, lines: 2, weight: "sb",
          color: dark || closing || selected ? COLORS.white : COLORS.ink }) +
        arrow(f.x + f.widthText - 45, y + i * row + (row - 10) / 2, selected || dark || closing ? COLORS.white : accent, 18);
    }).join("");
  }
  const headline = closing ? "Make your next move." : step ? points[slide - 1] :
    clean((format === "reel" ? raw.hook : raw.headline) || raw.headline || "A clearer plan for your next campaign.");
  const titleY = step && format === "carousel" ? 275 : f.title;
  const titleH = format === "reel" && !closing ? 330 : step ? 275 : f.titleH;
  const titleW = format === "reel" || step ? f.widthText : format === "square" ? 550 : 530;
  const artBox = format === "square" ? { x: 660, y: 220, width: 340, height: 284 }
    : format === "reel" ? (closing ? { x: 575, y: 650, width: 313, height: 260 } : { x: 560, y: 790, width: 328, height: 260 })
    : step ? { x: 620, y: 550, width: 380, height: 240 } : { x: 650, y: 270, width: 350, height: 300 };
  sections.push(rect(0, 0, f.width, f.height, bg), rect(0, 0, 12, f.height, accent), brand());
  const category = closing ? "SAVE IT. USE IT." : step ?
    "STEP " + String(slide).padStart(2, "0") + " / " + clean(raw.category || "Digital Marketing") : clean(raw.category || "Digital Marketing");
  sections.push(rect(f.x, f.category + 6, 7, 20, dark || closing ? "#A9C1FF" : accent, 3));
  sections.push(text(category.toUpperCase(), { x: f.x + 22, y: f.category, width: f.widthText - 22, height: 46, size: 19, min: 16, lines: 1, weight: "sb", color: dark || closing ? "#C6D6FF" : accent, tracking: 1.5 }));
  sections.push(text(headline, { y: titleY, width: titleW, height: titleH, size: format === "square" ? 78 : 96, min: 44, lines: format === "square" ? 4 : 5, weight: "xb", tracking: -1.8, accentLast: !dark && !closing }));
  const scene = sceneFor(raw);
  visuals.push({ ...artBox, scene });
  sections.push(illustration(scene, { ...artBox, accent, dark: dark || closing, step: step ? slide : 0 }));
  if (!closing) {
    const sideNote = format === "reel" || (step && format === "carousel");
    sections.push(text(raw.subtext || "", {
      y: format === "reel" ? 830 : step ? 600 : f.sub,
      width: sideNote ? (format === "reel" ? 430 : 500) : f.widthText,
      height: sideNote ? (format === "reel" ? 220 : 160) : f.subH,
      size: format === "reel" ? 32 : 28, min: 23, lines: sideNote ? 5 : 2, color: muted,
    }));
  }
  if (closing) {
    const ctaY = format === "reel" ? 920 : 640;
    sections.push(rect(f.x, ctaY, f.widthText, 120, COLORS.white, 20));
    sections.push(text(raw.cta || "Save this checklist", { x: f.x + 30, y: ctaY + 22, width: f.widthText - 115, height: 78, size: 42, min: 27, lines: 1, weight: "sb", color: COLORS.ink }));
    sections.push(arrow(f.x + f.widthText - 62, ctaY + 60, accent, 28));
  }
  if (points.length) {
    if (format !== "square") sections.push(text(step ? "YOUR CHECKLIST" : closing ? "THREE STEPS TO KEEP" : "YOUR NEXT THREE MOVES",
      { y: f.list - 54, height: 35, size: 17, min: 15, lines: 1, weight: "sb", color: muted, tracking: 1.4 }));
    sections.push(checklist(f.list, f.row, step ? slide - 1 : -1));
  }
  if (raw._event && format === "square") sections.push(text(raw._event.name + " / " + raw._event.date, { y: 920, height: 30, size: 15, min: 13, lines: 1, color: muted }));
  sections.push(rect(f.x, f.footer, f.widthText, 1, dark || closing ? "#52698E" : COLORS.rule));
  sections.push(text("techgeekstudio.com", { y: f.footer + 25, width: format === "square" ? 350 : 400, height: 44, size: 22, min: 20, lines: 1, weight: "sb", color: ink }));
  if (format === "square") {
    sections.push(text(raw.cta || "Save this checklist", { x: f.x + 500, y: f.footer + 25, width: f.widthText - 540, height: 44, size: 22, min: 18, lines: 1, weight: "sb", color: accent }));
    sections.push(arrow(f.x + f.widthText - 25, f.footer + 46, accent, 22));
  } else {
    for (let i = 0; i < 5; i++) sections.push(rect(f.x + f.widthText - 172 + i * 36, f.footer + 35, 24, 5,
      i === slide ? (dark || closing ? COLORS.white : accent) : (dark || closing ? "#60779A" : "#CED5E0"), 2));
  }
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + f.width + '" height="' + f.height +
    '" viewBox="0 0 ' + f.width + ' ' + f.height + '">' + sections.join("") + '</svg>';
  if (/NaN|Infinity|undefined/.test(svg)) throw new Error("Invalid studio layout");
  return { svg, width: f.width, height: f.height, blocks, visuals, version: VERSION };
}
module.exports = { compose, VERSION, FORMATS, COLORS };
