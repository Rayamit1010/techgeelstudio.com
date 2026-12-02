/**
 * Original vector artwork. Symbolic UI illustrations, never screenshots,
 * client results or measured performance. No emoji/font/network dependency.
 */
const ICONS = {
  inbox: '<path d="M4 4h16v16H4zM4 13h5l2 3h2l2-3h5"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  chat: '<path d="M4 4h16v12H9l-5 4zM8 8h8M8 12h5"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6M10 7v6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  megaphone: '<path d="m3 9 14-5v16L3 15zM3 9v6M8 17l2 5M21 8v8"/>',
  spark: '<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3z"/>',
  link: '<path d="m10 8 3-3a4 4 0 0 1 6 6l-3 3M14 16l-3 3a4 4 0 0 1-6-6l3-3M8 16l8-8"/>',
  chart: '<path d="M3 3v18h18M7 16v-4M12 16V7M17 16V9"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  check: '<path d="m5 12 4 4L20 5"/>',
  cursor: '<path d="m5 3 15 9-7 2-3 7z"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4M10 10h4v4h-4z"/>',
  heart: '<path d="M12 21S2 14 2 8a5 5 0 0 1 10-2A5 5 0 0 1 22 8c0 6-10 13-10 13z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6M17 2v6M3 11h18M7 15h3M14 15h3"/>',
};
function iconFor(text, fallback = "spark") {
  const s = String(text).toLowerCase();
  if (/\b(reply|respond|message|chat|conversation|support)\b/.test(s)) return "chat";
  if (/\b(owner|assign|profile|customer|team|audience|contact|contacts)\b/.test(s)) return "user";
  if (/\b(measure|report|analytics|track|review|data)\b/.test(s)) return "chart";
  if (/\b(capture|enquiry|enquiries|inbox|lead|leads|form)\b/.test(s)) return "inbox";
  if (/\b(search|seo|google|listing|keyword|visibility)\b/.test(s)) return "search";
  if (/\b(link|url|utm|connect)\b/.test(s)) return "link";
  if (/\b(automation|automate|ai|workflow|agent)\b/.test(s)) return "chip";
  if (/\b(ad|ads|campaign|promote|offer)\b/.test(s)) return "megaphone";
  if (/\b(website|page|site|store|mobile|browser)\b/.test(s)) return "globe";
  if (/\b(schedule|calendar|holiday|date|hours|plan)\b/.test(s)) return "calendar";
  if (/\b(test|check|confirm|verify|complete)\b/.test(s)) return "check";
  return ICONS[fallback] ? fallback : "spark";
}
function matchingScene(value) {
  const s = String(value || "").toLowerCase();
  if (/\b(seo|google|search|listing|keyword)\b/.test(s)) return "search";
  if (/\b(lead|leads|crm|enquiry|enquiries|reply)\b/.test(s)) return "leads";
  if (/\b(automation|automate|ai|workflow|agent)\b/.test(s)) return "automation";
  if (/\b(social|instagram|content|carousel|reel)\b/.test(s)) return "social";
  if (/\b(ads|advertising|ppc|campaign|creative)\b/.test(s)) return "ads";
  if (/\b(analytics|reporting|measure|outcomes|data)\b/.test(s)) return "analytics";
  if (/\b(web|website|site|page|shop|store)\b/.test(s)) return "web";
  return null;
}
function sceneFor(raw) {
  return matchingScene(raw.category) || matchingScene(raw.headline) || "strategy";
}
function icon(name, x, y, size, color, stroke = 1.8) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + size / 24 + ')" fill="none" stroke="' + color +
    '" stroke-width="' + stroke + '" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || ICONS.spark) + '</g>';
}
function illustration(kind, { x, y, width, height, accent, dark = false, step = 0 }) {
  const ink = "#17251F", mint = "#A9E9D0", amber = "#FFD07A", soft = "#E4F1E7";
  const r = (x, y, w, h, fill, radius = 10) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + radius + '" fill="' + fill + '"/>';
  const c = (x, y, radius, fill) => '<circle cx="' + x + '" cy="' + y + '" r="' + radius + '" fill="' + fill + '"/>';
  const path = (d, color, stroke = 3) => '<path d="' + d + '" stroke="' + color + '" stroke-width="' + stroke + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  const badge = (name, x, y, fill, color = ink, size = 56) => r(x, y, size, size, fill, 16) + icon(name, x + 13, y + 13, size - 26, color);
  const browser = (x = 35, y = 50, w = 270, h = 200) => r(x, y + 8, w, h, dark ? "#112018" : "#D7E4DA", 20) +
    r(x, y, w, h, "#FFFFFF", 20) + r(x, y, w, 35, soft, 20) + r(x, y + 21, w, 14, soft, 0) +
    c(x + 18, y + 18, 3, accent) + c(x + 30, y + 18, 3, "#99B5A2") + c(x + 42, y + 18, 3, "#99B5A2");
  let art = r(24, 43, 304, 224, dark ? "#294234" : "#DEEEE2", 35);
  art += '<g transform="rotate(-6 180 150)">' + r(36, 32, 290, 224, accent, 28) + '</g>';
  if (kind === "leads") {
    art += browser(28, 55, 245, 194);
    for (let i = 0; i < 3; i++) {
      const yy = 106 + i * 44;
      art += c(59, yy, 12, i === step - 1 ? mint : soft) + icon("user", 51, yy - 8, 16, accent) +
        r(80, yy - 9, 102 - i * 12, 7, "#B7CEBD", 3) + r(80, yy + 5, 72, 5, "#DFEAE1", 2);
    }
    art += path("M183 128h30q16 0 16 16v20", accent, 4) + badge(step === 2 ? "user" : step === 3 ? "chat" : "inbox", 216, 145, ink, "#FFFFFF", 100) +
      badge("check", 288, 216, mint);
  } else if (kind === "search") {
    art += browser() + r(57, 105, 200, 37, soft, 12) + icon("search", 69, 113, 21, accent) + r(101, 119, 104, 7, "#A7C4B0", 3) +
      r(58, 163, 140, 8, "#B4C9BA", 4) + r(58, 185, 118, 6, "#DEE9E1", 3) + r(58, 205, 150, 6, "#DEE9E1", 3) +
      '<circle cx="261" cy="188" r="43" fill="#A9E9D0" stroke="' + ink + '" stroke-width="10"/>' +
      path("M292 220l32 34", ink, 15) + icon("target", 238, 165, 46, accent) + badge("spark", 260, 30, amber);
  } else if (kind === "ads") {
    art += r(44, 61, 272, 180, "#FFFFFF", 24) +
      '<g transform="translate(61 85) rotate(-12 60 60)">' + icon("megaphone", 0, 0, 130, accent, 1.5) + '</g>' +
      c(272, 104, 42, amber) + icon("target", 242, 74, 60, ink) + badge("cursor", 215, 190, mint, ink, 76) +
      path("M192 104l16-13M195 140l24 4M177 69l6-18", accent, 4);
  } else if (kind === "social") {
    art += '<g transform="rotate(-10 116 157)">' + r(52, 69, 145, 190, "#D8EDDF", 18) + r(65, 84, 118, 110, accent, 12) + '</g>';
    art += r(137, 43, 159, 208, "#FFFFFF", 19) + c(159, 65, 8, mint) + r(175, 61, 67, 6, "#BDD0C3", 3) +
      r(150, 86, 132, 106, soft, 12) + c(248, 109, 15, amber) +
      '<path d="m151 185 45-56 27 34 20-25 39 47z" fill="' + accent + '"/>' +
      icon("heart", 152, 205, 22, accent) + icon("chat", 185, 205, 22, ink) + badge("spark", 278, 209, mint);
  } else if (kind === "automation") {
    art += r(45, 59, 270, 188, "#FFFFFF", 24) +
      path("M93 104h42v44h45m-87 67h42v-44h45m89-67h-42v44h-45m87 67h-42v-44h-45", "#98C7A9", 4) +
      badge("chip", 143, 118, accent, "#FFFFFF", 74) +
      badge("inbox", 58, 75, soft, accent) + badge("chat", 246, 75, mint) +
      badge("user", 58, 190, amber) + badge("check", 246, 190, soft, accent);
  } else if (kind === "analytics") {
    art += browser() + r(62, 108, 94, 10, "#C2D5C8", 4) +
      r(65, 184, 36, 43, soft, 6) + r(118, 144, 36, 83, accent, 6) +
      r(171, 164, 36, 63, mint, 6) + r(224, 121, 36, 106, "#95CDA7", 6) + badge("search", 274, 199, amber);
  } else if (kind === "web") {
    art += browser(43, 53, 267, 180) + r(61, 103, 103, 95, soft, 12) +
      r(179, 105, 104, 13, accent, 5) + r(179, 130, 90, 7, "#B4CDBE", 3) +
      r(179, 147, 76, 7, "#D5E4DA", 3) + r(179, 171, 69, 22, mint, 8) +
      r(30, 235, 297, 15, ink, 7) + r(252, 146, 71, 126, ink, 14) +
      r(259, 157, 57, 97, "#FFFFFF", 8) + r(266, 170, 43, 40, soft, 5) + r(266, 222, 38, 14, accent, 5);
  } else {
    art += r(75, 43, 213, 216, "#FFFFFF", 22) + r(131, 29, 102, 32, ink, 12);
    for (let i = 0; i < 3; i++) art += badge(i === step - 1 ? "check" : "target", 94, 83 + i * 51, i === step - 1 ? mint : soft, accent, 42) +
      r(152, 96 + i * 51, 105 - i * 13, 8, i === step - 1 ? accent : "#BCD0C2", 4);
    art += badge("cursor", 265, 209, amber);
  }
  art += icon("spark", 14, 17, 25, dark ? mint : accent) + c(338, 123, 6, amber) + path("M21 252h13M27 246v13", dark ? "#94C7A5" : "#74B78A", 2);
  const scale = Math.min(width / 360, height / 300);
  return '<g data-illustration="' + kind + '" transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' + art + '</g>';
}
module.exports = { icon, iconFor, sceneFor, illustration, ICONS };
