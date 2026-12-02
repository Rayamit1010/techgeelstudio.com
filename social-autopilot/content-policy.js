// Public copy must stay within approved business facts. No client-proof reuse.
const DISALLOWED_CLIENT_NAMES = /opulent echoes|monk\s*(?:&|and)\s*mei|autonexus|montrose pet clinic|5\s*star property management/i;
const LIMITS = { facebook: 4000, instagram: 2200, linkedin: 3000, threads: 500, twitter: 280, youtube: 5000 };
function copyText(topic = {}) {
  if (!topic || typeof topic !== "object") return "";
  return [topic.headline, topic.hook, topic.subtext, topic.caption, topic.facebook,
    topic.instagram, topic.linkedin, ...(Array.isArray(topic.points) ? topic.points : []),
    ...Object.values(topic.captions || {})].filter(x => typeof x === "string").join("\n");
}
function proofIssues(topic) {
  const text = copyText(topic).replace(/https?:\/\/\S+/gi, ""), issues = [];
  if (/\b\d[\d.]*\s*%|\b\d+(?:\.\d+)?x\s+(?:more|better|growth)|guaranteed\s+(?:results|leads|sales)/i.test(text)) issues.push("numerical or guaranteed result requires approved evidence");
  if (DISALLOWED_CLIENT_NAMES.test(text)) issues.push("client name is not approved for public social proof");
  if (/\b\d+[\d,.]*\+?\s+(?:clients?|projects?|specialists?|cities|industries)\b/i.test(text)) issues.push("business statistic requires approved evidence");
  if (/\bwe\s+(?:helped|scaled|doubled|tripled)\b|\bour\s+clients?\s+(?:saw|achieved|average|report)\b/i.test(text)) issues.push("client outcome requires approved evidence");
  if (/\b(?:24.hour|same.day)\s+(?:turnaround|response|delivery)|\bno\s+lock.in\s+contracts?\b/i.test(text)) issues.push("service promise requires approved offer terms");
  return issues;
}
function captionIssues(topic, platforms) {
  const issues = [], captions = topic?.captions || {};
  const outputs = [...platforms];
  if (platforms.includes("facebook")) for (const key of ["facebookReel", "facebookComment"]) if (captions[key] !== undefined) outputs.push(key);
  for (const platform of outputs) {
    const caption = captions[platform];
    if (typeof caption !== "string" || !caption.trim()) { issues.push(`${platform}: caption is missing`); continue; }
    if ([...caption].length > (LIMITS[platform] || LIMITS.facebook)) issues.push(`${platform}: caption exceeds the publication limit`);
    if (/\[(?:insert|add|your|client|company)[^\]]*\]|\{\{[^}]+\}\}|\b(?:TODO|TBD|LOREM IPSUM)\b/i.test(caption)) issues.push(`${platform}: unfinished placeholder in caption`);
    if (/\b(?:visit|contact us at|learn more at|get (?:an? )?audit at)\s*[.!]?\s*$/i.test(caption)) issues.push(`${platform}: incomplete call to action`);
  }
  return [...proofIssues(topic), ...issues];
}
const OFFERS = [
  { key: "ads", match: /\bads?\b|ppc|paid search|ad spend/i, label: "Discuss your advertising goals", dm: "Message us to discuss your advertising goals." },
  { key: "automation", match: /automation|ai agents?|handoff|follow.up|lead response/i, label: "Discuss your automation workflow", dm: "Message us about a workflow you want to improve." },
  { key: "web", match: /website|web design|landing page|mobile ux|accessibility|forms?/i, label: "Discuss your website goals", dm: "Message us to discuss your website goals." },
  { key: "seo", match: /\bseo\b|local search|google profile|internal links|search content/i, label: "Discuss your SEO goals", dm: "Message us to discuss your SEO goals." },
  { key: "email", match: /email|mailbox|delivery|bounce/i, label: "Discuss your email workflow", dm: "Message us to discuss your email workflow." },
  { key: "content", match: /content|reels?|short video|social|linkedin/i, label: "Discuss your content goals", dm: "Message us to discuss your content goals." },
];
function offerForTopic(topic) {
  const text = [topic.category, topic.headline].filter(x => typeof x === "string").join(" ");
  return OFFERS.find(o => o.match.test(text)) || { key: "strategy", label: "Discuss your marketing goals", dm: "Message us to discuss your marketing goals." };
}
// Remove link-bearing sentences together, so removing a URL cannot leave
// fragments such as "Get an audit at". Never cut copy mid-word to fit a limit.
function cleanSocialCopy(value) {
  const text = String(value || "");
  return text.split("\n").flatMap(line => {
    const masked = line.replace(/https?:\/\/\S+|\b(?:[a-z0-9-]+\.)+(?:com|in|co|io|net|org)(?:\/\S*)?/gi, "\u0000LINK\u0000");
    if (!masked.includes("\u0000LINK\u0000")) return [line];
    return (masked.match(/[^.!?]+[.!?]*\s*/g) || []).filter(s => !s.includes("\u0000LINK\u0000"));
  }).join("\n").replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}
module.exports = { proofIssues, captionIssues, offerForTopic, cleanSocialCopy, LIMITS };
