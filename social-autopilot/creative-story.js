const { sceneFor, iconFor } = require("./creative-art");
const ENDINGS = {
  leads: ["Check your", "enquiry journey."], search: ["Review your", "search presence."],
  ads: ["Review your", "next campaign."], automation: ["Review your", "next workflow."],
  social: ["Plan your", "next post."], analytics: ["Make your", "report useful."],
  web: ["Review your", "visitor journey."], strategy: ["Choose your", "next action."],
};
function stepStory(point, scene, index) {
  const p = String(point), s = p.toLowerCase();
  const make = (key, title, detail, labels, icons, question, layout = "flow") =>
    ({ key, title, detail, labels, icons, question, layout, sourcePoint: p });
  if (/\b(assign|owner|ownership)\b/.test(s)) return make("ownership", "Give it an owner.",
    "Name the person responsible and record the next action.",
    ["New enquiry", "Owner", "Next action"], ["inbox", "user", "check"],
    "Is there one clear person responsible for the next step?");
  if (/\b(reply|respond|response|conversation)\b/.test(s)) return make("response", "Track the first reply.",
    "Keep the response status visible so the next hand-off is clear.",
    ["Received", "Assigned", "Replied"], ["inbox", "user", "chat"],
    "Can the team tell whether a reply has actually been sent?");
  if (/\b(capture|form|inbox)\b/.test(s) || (/\b(enquiry|enquiries)\b/.test(s) && !/\b(track|measure)\b/.test(s))) return make("capture", "Capture it once.",
    "Bring the enquiry and its contact details into one record.",
    ["Form", "Inbox", "CRM"], ["globe", "inbox", "user"],
    "Can you find the enquiry without checking several inboxes?");
  if (/\b(test|compare|experiment)\b/.test(s)) return make("test", p,
    "Change one element while keeping the other conditions consistent.",
    ["Current version", "One change"], ["target", "cursor"],
    "Have you named the one change you want to learn from?", "comparison");
  if (/\b(contact|profile|hours|address)\b/.test(s)) return make("profile", p,
    "Check that the details agree wherever a customer finds your business.",
    ["Business profile", "Website", "Contact"], ["user", "globe", "chat"],
    "Do the name, contact method and opening details agree?");
  if (/\b(search|seo|keyword|listing|visibility)\b/.test(s)) return make("search", p,
    "Review the path from a search result to a useful next action.",
    ["Search", "Listing", "Contact"], ["search", "globe", "chat"],
    "Can a customer quickly find the information needed to act?");
  if (/\b(link|url|utm)\b/.test(s)) return make("links", p,
    "Keep the source and destination clear when you share a link.",
    ["Source", "Tagged link", "Destination"], ["megaphone", "link", "globe"],
    "Does the link reach the right page and preserve its source?");
  if (/\b(track|measure|report|review|data|outcome)\b/.test(s)) return make("measurement", p,
    "Choose the business outcome to review before comparing activity.",
    ["Activity", "Outcome", "Review"], ["megaphone", "target", "chart"],
    "Does the report help decide what to change next?");
  if (/\b(automation|automate|workflow|agent|ai)\b/.test(s)) return make("automation", p,
    "Define the input, hand-off and fallback before automating.",
    ["Trigger", "Action", "Fallback"], ["inbox", "chip", "user"],
    "Is there a clear fallback when an automated step fails?");
  if (/\b(audience|offer|ad|ads|message|campaign)\b/.test(s)) return make("campaign", p,
    "Keep the audience, message and next action connected.",
    ["Audience", "Message", "Action"], ["user", "megaphone", "cursor"],
    "Do all three parts support the same offer?");
  if (/\b(page|website|site|mobile|visitor)\b/.test(s)) return make("web", p,
    "Check the path a visitor follows from the page to the next action.",
    ["Page", "Action", "Enquiry"], ["globe", "cursor", "inbox"],
    "Can the visitor see what to do next?");
  if (/\b(schedule|calendar|date|plan)\b/.test(s)) return make("schedule", p,
    "Bring the action, responsible person and date together.",
    ["Action", "Owner", "Date"], ["check", "user", "calendar"],
    "Are the action and its deadline clear to the person doing it?");
  const fallback = [
    make("focus", p, "Name the specific task before choosing how to do it.", ["Goal", "Task", "Owner"], ["target", iconFor(p), "user"], "Is the task specific enough for someone else to carry out?"),
    make("practice", p, "Apply the advice to one concrete item before repeating it.", ["One item", "One action", "Check"], [iconFor(p), "cursor", "check"], "What is the first item you will apply this to?"),
    make("review", p, "Review what happened and decide the next action.", ["Result", "Review", "Next action"], ["chart", "search", "check"], "What would make you keep, change or stop this approach?"),
  ];
  return fallback[index % 3];
}
function storyFor(raw) {
  const scene = sceneFor(raw);
  const points = Array.isArray(raw.points) ? raw.points.filter(p => typeof p === "string" && p.trim()).slice(0, 3) : [];
  const steps = points.map((p, i) => stepStory(p, scene, i));
  const layouts = { leads: "process", search: "illustration", ads: "comparison", automation: "process", social: "illustration", analytics: "comparison", web: "process", strategy: "illustration" };
  const comparison = scene === "ads" ? ["Mixed messages", "One clear action"] : scene === "analytics" ? ["Activity alone", "Outcome + action"] : ["Unclear next step", "Clear next step"];
  return { scene, steps, layout: ["illustration", "process", "comparison"].includes(raw.coverLayout) ? raw.coverLayout : layouts[scene],
    ending: ENDINGS[scene], comparison };
}
module.exports = { storyFor, stepStory };

