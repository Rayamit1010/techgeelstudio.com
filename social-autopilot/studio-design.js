/**
 * Studio v4. Pure composition for square, 4:5 and 9:16 editorial creatives.
 * No accounts, provider requests, hosting or publication in this module.
 */
const VERSION = "studio-v4.5";
const { campaignFor } = require("./service-campaigns");
const { brandLogo } = require("./brand-logo");
const { storyFor } = require("./creative-story");
const { icon, iconFor, illustration } = require("./creative-art");
const COLORS = { paper: "#F7F5EF", ink: "#17251F", muted: "#52645B", rule: "#DCE5DE", white: "#FFFFFF" };
const ACCENTS = ["#007D35", "#007D35", "#007D35"];
const FORMATS = {
  square: { width: 1080, height: 1080, x: 80, widthText: 920, header: 64, category: 163, title: 215, titleH: 290, sub: 515, subH: 78, list: 640, row: 84, footer: 986 },
  carousel: { width: 1080, height: 1350, x: 80, widthText: 920, header: 70, category: 176, title: 245, titleH: 360, sub: 630, subH: 100, list: 860, row: 100, footer: 1236 },
  reel: { width: 1080, height: 1920, x: 96, widthText: 792, header: 220, category: 330, title: 402, titleH: 450, sub: 900, subH: 126, list: 1130, row: 110, footer: 1535 },
};
function compose(raw, options = {}, tools) {
  const { format = "square", slide = 0, themeIndex = 0 } = options;
  if (!FORMATS[format]) throw new Error("Unsupported creative format");
  const f = FORMATS[format], { clean, tp, fitLines, measure } = tools;
  const index = Number.isFinite(Number(themeIndex)) ? Math.abs(Math.trunc(Number(themeIndex))) : 0;
  const accent = ACCENTS[index % ACCENTS.length];
  const story = storyFor(raw);
  const campaign = campaignFor(raw);
  const reveal = options.reveal ?? 3;
  if (!Number.isInteger(reveal) || reveal < 1 || reveal > 3) throw new Error("Invalid diagram reveal");
  const demo = format === "reel" && Boolean(campaign);
  const points = story.steps.map(s => clean(s.sourcePoint));
  if (format !== "square" && points.length !== 3) throw new Error("Series creative requires exactly 3 points");
  if (!Number.isInteger(slide) || slide < 0 || slide > 4) throw new Error("Invalid creative slide");
  const step = slide > 0 && slide < 4, closing = slide === 4, dark = step;
  const bg = closing ? accent : dark ? COLORS.ink : COLORS.paper;
  const ink = dark || closing ? COLORS.white : COLORS.ink;
  const muted = dark || closing ? "#D4E4D9" : COLORS.muted;
  const sections = [], blocks = [], visuals = [], diagrams = [];
  const brandBounds = [];
  const offset = format === "reel" ? 150 : 0;
  const rect = (x, y, w, h, color, r = 0) =>
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + color + '"/>';
  const arrow = (x, y, color, size = 24) =>
    '<path d="M' + x + ' ' + y + 'h' + size + 'm-' + size * .35 + ' -' + size * .35 +
    'L' + (x + size) + ' ' + y + 'l-' + size * .35 + ' ' + size * .35 +
    '" stroke="' + color + '" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  function text(value, opt = {}, target = blocks) {
    const { x = f.x, y, width = f.widthText, height = 80, size = 32, min = 22, lines = 2, weight = "md", color = ink, tracking = 0, accentLast = false } = opt;
    const content = clean(value);
    if (!content) return "";
    const layout = fitLines(content, weight, { maxLines: lines, maxW: width, budgetH: height - Math.ceil(size * .14), fsMax: size, fsMin: min, lhRatio: 1.16, tracking });
    const bottom = y + layout.fsize + (layout.lines.length - 1) * layout.lh + layout.fsize * .25;
    const widths = layout.lines.map(line => measure(weight, line, layout.fsize, tracking));
    if (bottom > y + height + 1 || widths.some(w => w > width + 1)) throw new Error("Creative copy exceeds its text box");
    target.push({ x, y, width, height, bottom, widths, lines: layout.lines, size: layout.fsize });
    return layout.lines.map((line, i) => tp(weight, line, x, y + layout.fsize + i * layout.lh, layout.fsize,
      accentLast && i === layout.lines.length - 1 ? accent : color, { tracking })).join("");
  }
  function brand() {
    const y = f.header;
    const issue = format === "square" ? "GROWTH NOTES" : String(slide + 1).padStart(2, "0") + " / 05";
    const plate = dark || closing;
    const logo = brandLogo(f.x + (plate ? 10 : 0), y - 12 + (plate ? 8 : 0), plate ? 210 : 230, false);
    brandBounds.push({ x: logo.x, y: logo.y, width: logo.width, height: logo.height });
    return (plate ? rect(f.x, y - 12, 230, 108, COLORS.paper, 18) : "") + logo.svg + text(issue, { x: f.x + f.widthText - 170, y: y + 12, width: 170, height: 32, size: 16, min: 14, lines: 1, weight: "sb", color: muted, tracking: 1 });
  }
  function checklist(y) {
    return points.map((point, i) => {
      const yy = y + i * 112, fg = dark || closing ? COLORS.white : COLORS.ink;
      return rect(f.x, yy, f.widthText, 100, dark || closing ? "#006B2E" : COLORS.white, 16) +
        icon(iconFor(point, iconFor(raw.category)), f.x + 18, yy + 26, 48, dark || closing ? COLORS.white : accent, 2) +
        text(point, { x: f.x + 90, y: yy + 8, width: f.widthText - 114, height: 88,
          size: 40, min: 36, lines: 2, weight: "sb", color: fg });
    }).join("");
  }
  function diagram(data, box) {
    const inner = [], labels = [], n = data.labels.length, gap = 32;
    const w = (box.width - gap * (n - 1)) / n, h = box.height;
    for (let i = 0; i < n; i++) {
      const x = box.x + i * (w + gap), y = box.y, active = i === n - 1;
      const fg = active ? COLORS.white : COLORS.ink;
      inner.push('<g opacity="' + (demo && i >= reveal ? .16 : 1) + '">');
      inner.push(rect(x, y + 7, w, h, dark ? "#0F1D16" : "#E2E8DF", 26));
      inner.push(rect(x, y, w, h, active ? accent : COLORS.white, 26));
      inner.push(rect(x + 20, y + 24, 84, 84, active ? "#FFFFFF" : "#E7F3E9", 24));
      inner.push(icon(data.icons[i] || "check", x + 36, y + 40, 52, accent, 2.1));
      inner.push(text(data.labels[i], { x: x + 22, y: y + 132, width: w - 44,
        height: h - 142, size: 40, min: 34, lines: 2, weight: "sb", color: fg }, labels));
      inner.push("</g>");
      if (data.layout !== "comparison" && i < n - 1) {
        const cx = x + w + gap / 2, cy = y + h / 2;
        inner.push('<path d="M' + (cx - 7) + ' ' + cy + 'h14m-6-5 6 5-6 5" fill="none" stroke="' +
          (dark || closing ? "#B7D8C4" : accent) + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>');
      }
    }
    diagrams.push({ ...box, blocks: labels, key: data.key, labels: data.labels });
    return inner.join("");
  }
  sections.push(rect(0, 0, f.width, f.height, bg), rect(0, 0, f.width, 8, accent), brand());
  const category = closing ? (campaign ? "DISCUSS YOUR PROJECT" : "YOUR NEXT CHECK") : step ?
    "STEP " + String(slide).padStart(2, "0") + " / " + clean(raw.category || "Digital Marketing") : clean(campaign ? campaign.service + " / " + campaign.industry : raw.category || "Digital Marketing");
  sections.push(rect(f.x, f.category + 6, 7, 22, dark || closing ? "#A9E9C0" : accent, 3));
  sections.push(text(category.toUpperCase(), { x: f.x + 22, y: f.category, width: f.widthText - 22,
    height: 48, size: 22, min: 18, lines: 1, weight: "sb", color: dark || closing ? "#D7EBDD" : accent, tracking: 1.2 }));
  if (step) {
    const st = story.steps[slide - 1];
    sections.push(text(st.title, { y: 245 + offset, height: 240, size: 88, min: 50, lines: 4, weight: "xb", tracking: -1.6 }));
    const titleBottom = blocks[blocks.length - 1].bottom;
    const detailY = Math.max(420 + offset, titleBottom + 30);
    const detail = demo ? ({ capture: "Keep a new enquiry in one record.", ownership: "Make the next action someone’s responsibility.", response: "Make the reply status visible." }[st.key] || "A simple example of the next step.") : st.detail;
    sections.push(text(detail, { y: detailY, height: 150, size: 40, min: 36, lines: 3, color: muted }));
    sections.push(text(campaign ? campaign.evidenceLabel : "ILLUSTRATIVE EXAMPLE", { y: 682 + offset, height: 34, size: 18, min: 16,
      lines: 1, weight: "sb", color: muted, tracking: 1 }));
    sections.push(diagram(st, { x: f.x, y: 730 + offset, width: f.widthText, height: 270 }));
    sections.push(rect(f.x, 1068 + offset, f.widthText, 128, "#243C2F", 24));
    sections.push(icon("check", f.x + 20, 1106 + offset, 44, "#A9E9D0", 2));
    sections.push(text(demo ? "Example only. The setup depends on your project." : st.question, { x: f.x + 88, y: 1080 + offset, width: f.widthText - 112,
      height: 108, size: 38, min: 34, lines: 2, color: COLORS.white }));
  } else if (closing) {
    (campaign ? campaign.ending : story.ending).forEach((line, i) => sections.push(text(line, { y: 245 + offset + i * 116,
      height: 112, size: 88, min: 64, lines: 1, weight: "xb", tracking: -1.6 })));
    if (campaign) sections.push(text(campaign.scope, { y: 505 + offset, height: 110, size: 36, min: 32, lines: 2, color: muted }));
    sections.push(rect(f.x, 638 + offset, f.widthText, 122, "#00672D", 24));
    sections.push(rect(f.x, 630 + offset, f.widthText, 122, COLORS.white, 24));
    sections.push(icon("check", f.x + f.widthText - 84, 668 + offset, 44, accent, 2.4));
    sections.push(text((campaign && closing ? campaign.cta : raw.cta) || "Save this checklist", { x: f.x + 30, y: 654 + offset,
      width: f.widthText - 140, height: 80, size: 44, min: 36, lines: 1, weight: "sb", color: COLORS.ink }));
    sections.push(text(demo ? "START THE CONVERSATION" : campaign ? "PROJECT DISCUSSION STARTING POINTS" : "THREE CHECKPOINTS TO KEEP", { y: 796 + offset, height: 42, size: 20,
      min: 18, lines: 1, weight: "sb", color: muted, tracking: 1 }));
    if (demo) {
      sections.push(rect(f.x, 850 + offset, f.widthText, 220, "#006B2E", 24));
      sections.push(text("Share your website and your main goal.", { x: f.x + 30, y: 885 + offset, width: f.widthText - 60, height: 150, size: 48, min: 40, lines: 2, weight: "sb" }));
    } else sections.push(checklist(850 + offset));
  } else {
    const square = format === "square", illustrationLed = story.layout === "illustration";
    const title = clean((format === "reel" ? raw.hook : raw.headline) || raw.headline || "A clearer plan for your next campaign.");
    sections.push(text(title, { y: square ? 215 : 245 + offset, width: illustrationLed && square ? 550 : f.widthText,
      height: square ? 280 : 350, size: square ? 78 : 92, min: 48, lines: illustrationLed ? 5 : 4,
      weight: "xb", tracking: -1.7, accentLast: true }));
    const coverTitleBottom = blocks[blocks.length - 1].bottom;
    const subY = square && !illustrationLed ? Math.max(370, coverTitleBottom + 32) : square ? 510 : Math.max(540 + offset, coverTitleBottom + 34);
    sections.push(text(raw.subtext || "", { y: subY, height: square ? 90 : 130,
      size: 38, min: 34, lines: square ? 2 : 3, color: muted }));
    if (illustrationLed) {
      if (square) {
        const box = { x: 660, y: 220, width: 340, height: 284 };
        visuals.push({ ...box, scene: story.scene });
        sections.push(illustration(story.scene, { ...box, accent }));
        sections.push(checklist(620));
      } else {
        const box = { x: f.x + 100, y: 780 + offset, width: f.widthText - 200, height: 340 };
        visuals.push({ ...box, scene: story.scene });
        sections.push(illustration(story.scene, { ...box, accent }));
      }
    } else {
      const example = story.layout === "comparison" ? { key: "cover-comparison", layout: "comparison",
        labels: story.comparison, icons: ["megaphone", "target"] } : story.steps[0] ||
        { key: "cover-flow", labels: ["Plan", "Action", "Review"], icons: ["target", "cursor", "check"] };
      sections.push(text("EXAMPLE / " + (story.layout === "comparison" ? "A CLEARER DIRECTION" : "FOLLOW THE HAND-OFF"),
        { y: square ? 610 : 800 + offset, height: 36, size: 19, min: 17, lines: 1, weight: "sb", color: muted, tracking: 1 }));
      sections.push(diagram(example, { x: f.x, y: square ? 658 : 854 + offset,
        width: f.widthText, height: square ? 275 : 270 }));
    }
    if (!square) sections.push(text(format === "reel" ? "Three steps. One clearer process." : "Swipe for the three checkpoints.", { y: 1155 + offset,
      height: 60, size: 34, min: 32, lines: 1, weight: "sb", color: accent }));
  }
  sections.push(rect(f.x, f.footer, f.widthText, 1, dark || closing ? "#557460" : COLORS.rule));
  sections.push(text(campaign ? "techgeekstudio.com/contact" : "techgeekstudio.com", { y: f.footer + 25, width: campaign ? 510 : 400, height: 46, size: 26, min: 26, lines: 1, weight: "sb", color: ink }));
  if (format === "square") {
    sections.push(text((campaign && closing ? campaign.cta : raw.cta) || "Save this checklist", { x: f.x + (campaign ? 560 : 480), y: f.footer + 25,
      width: f.widthText - (campaign ? 560 : 480), height: 46, size: 26, min: 24, lines: 1, weight: "sb", color: accent }));
  } else {
    for (let i = 0; i < 5; i++) sections.push(rect(f.x + f.widthText - 360 + i * 76, f.footer + 35, 56, 7,
      i === slide ? (dark || closing ? COLORS.white : accent) : (dark || closing ? "#6C8C76" : "#CEDBD0"), 2));
  }
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + f.width + '" height="' + f.height +
    '" viewBox="0 0 ' + f.width + ' ' + f.height + '">' + sections.join("") + '</svg>';
  if (/NaN|Infinity|undefined/.test(svg)) throw new Error("Invalid studio layout");
  return { svg, width: f.width, height: f.height, blocks, visuals, diagrams, brandBounds, campaign, story, layout: story.layout, version: VERSION };
}
module.exports = { compose, VERSION, FORMATS, COLORS };
