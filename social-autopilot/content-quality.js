const { localDate } = require("./editorial");
const { proofIssues, captionIssues, offerForTopic, cleanSocialCopy } = require("./content-policy");
const CLICHES = /game.changer|unlock your|unleash|supercharge|revolutioni[sz]e|in today.s fast.paced|take it to the next level/i;
const GENERIC = /^(find the first gap|fix one step today|measure the change|use a clear hook|keep brand consistency)$/i;
function qualityIssues(topic) {
  if (!topic || typeof topic !== "object" || Array.isArray(topic)) return ["a structured content brief is required"];
  const issues = [];
  const text = [topic.headline, topic.hook, topic.subtext, topic.facebook, topic.instagram, topic.linkedin, topic.caption, ...(Array.isArray(topic.points) ? topic.points : [])].filter(Boolean).join(" ");
  if (typeof topic.headline !== "string" || !topic.headline.trim() || topic.headline.length > 64) issues.push("headline must be specific and at most 64 characters");
  if (!Array.isArray(topic.points) || topic.points.length !== 3) issues.push("three concrete takeaways required");
  else if (new Set(topic.points.map(x => String(x).toLowerCase().trim())).size !== 3 ||
    topic.points.some(x => typeof x !== "string" || x.length < 8 || x.length > 60 || GENERIC.test(x))) issues.push("takeaways must be distinct and practical");
  if (CLICHES.test(text)) issues.push("generic marketing cliche");
  if (/\b\d[\d.]*\s*%|\b\d+(?:\.\d+)?x\s+(?:more|better|growth)|guaranteed\s+(?:results|leads|sales)/i.test(text)) issues.push("unsupported numerical or guaranteed result");
  return [...issues, ...proofIssues(topic)];
}
function calendarIssues(topic, context) {
  const text = [topic.headline, topic.hook, topic.facebook, topic.instagram, topic.caption].filter(Boolean).join(" ").toLowerCase();
  const knownNames = new Set([...require("./editorial-calendar.json").map(e => e.name), ...context.events.map(e => e.name)]);
  // Detect mentions using the whole registry, not only the 14-day research
  // window. Otherwise "Christmas is today" would pass in November.
  const mentioned = [...knownNames].filter(name => text.includes(name.toLowerCase()));
  if (!topic.event_name && !topic.event_date) return mentioned.length ? ["calendar mention needs verified event metadata"] : [];
  const event = context.events.find(e => e.name === topic.event_name && e.date === topic.event_date);
  if (!event) return ["event date is not in the verified calendar"];
  if (event.daysAway > 0 && /(?:is|celebrate|celebrating|observing|happy).{0,50}\btoday\b/i.test(text)) return ["upcoming event is described as happening today"];
  return [];
}
const FALLBACKS = [
  ["Email Delivery", "Check Where Your Website Emails Arrive", "A sent message is not a delivered message", ["Test delivery to a real mailbox", "Review bounce and error records", "Check the reply-to address"], "Send a realistic enquiry from your website. Check whether the notification arrives, whether a reply works and whether a failed delivery is visible to your team."],
  ["Seasonal Campaigns", "Prepare the Journey Before the Promotion", "Make the offer easy to understand and use", ["Confirm the offer and its dates", "Check stock or service availability", "Test the final enquiry step"], "Before announcing a seasonal offer, check its dates, availability and customer journey. Your website and team should be ready to answer the same questions your post raises."],
  ["Landing Pages", "Make Your Landing Page Match the Promise", "Keep the journey consistent after the click", ["Repeat the specific offer clearly", "Show the relevant service proof", "Use one obvious primary action"], "Compare your campaign message with its landing page. Check whether the offer, proof and next step stay consistent. A visitor should immediately recognise why they clicked."],
  ["Customer Reviews", "Make Review Requests Easy to Answer", "Ask after a useful customer interaction", ["Choose a natural follow-up moment", "Share the direct review link", "Respond with a specific thank-you"], "Ask for a review after a useful customer interaction. Share a direct link and let the customer describe their own experience. Keep the request simple and avoid scripting praise."],
  ["Search Content", "Answer the Question Behind the Keyword", "Useful answers need more than repetition", ["Identify the actual customer question", "Put the answer near the top", "Add a relevant worked example"], "Read a page as a customer with a specific question. Put a clear answer near the top, support it with an example and remove repeated phrases that do not help the reader."],
  ["Internal Links", "Give Helpful Pages a Clear Route Forward", "Connect information to the next useful step", ["Find a relevant supporting page", "Use a descriptive link label", "Check the destination on mobile"], "Connect a useful article to the service, guide or checklist a reader may need next. Use a descriptive link label and check that the destination still works."],
  ["Accessibility", "Check Whether Everyone Can Use the Form", "Small interface details affect completion", ["Give every field a visible label", "Explain errors beside the input", "Try the journey with a keyboard"], "Try your contact form without a mouse. Check the labels, focus order and error messages. A useful form tells people what went wrong and how to complete the next step."],
  ["Customer Data", "Ask Only for Details Your Team Will Use", "Keep the first conversation simple", ["Review each required form field", "Explain how details will be used", "Remove unnecessary free-text requests"], "Review the information you request before a first conversation. Keep only the details your team needs to respond and explain what happens after the customer submits them."],
  ["LinkedIn Content", "Share the Decision Behind Your Work", "Show your reasoning, not a generic claim", ["Choose one real project decision", "Explain the constraint and trade-off", "Share a lesson others can use"], "A useful professional post can explain one real decision: the constraint, the trade-off and what you learned. Use facts you can support rather than inventing a client success story."],
  ["Short Video", "Let the Opening Explain Why to Watch", "Give the viewer a clear reason to stay", ["Name one recognisable problem", "Show a specific practical fix", "End with a useful takeaway"], "Start a short video with one recognisable customer problem. Show a practical fix and finish with a takeaway. Remove introductions that delay the useful part."],
  ["Campaign Reporting", "Separate Activity From Business Outcomes", "A completed upload is only the first check", ["Confirm the published post ID", "Review reach and useful responses", "Connect enquiries to source links"], "Review publishing, engagement and enquiries separately. A completed upload confirms delivery to a platform; useful responses and attributed enquiries show what happened afterwards."],
  ["Support Handoffs", "Give Automation a Clear Human Handoff", "Make unresolved cases visible to the team", ["Define which requests need a person", "Carry the conversation context forward", "Track unresolved handoffs"], "When an automated reply cannot answer a customer, send the context to the right person. Make the handoff visible and track it until someone has responded."],
  ["Local SEO", "Make Your Google Profile Easier to Choose", "Help nearby customers take the next step", ["Check hours before the holiday", "Add recent service photographs", "Test your call and website links"], "Customers should not have to guess whether you are open. Check your hours, photographs and contact links before your next promotion."],
  ["Lead Follow-Up", "Give Every New Enquiry a Clear Next Step", "A useful reply beats an empty acknowledgement", ["Confirm what the customer needs", "Assign one person to follow up", "Offer a clear time to speak"], "When an enquiry arrives, confirm the need, name the person who will help and suggest a time to talk. Make the next step easy."],
  ["Website UX", "Test Your Contact Form on Your Phone", "Follow the same path your next customer will", ["Submit a realistic test enquiry", "Check the inbox and CRM record", "Confirm the reply reaches you"], "Open your site on a phone and send a test enquiry. Check the inbox, the CRM record and the reply. A form submission alone is not proof of delivery."],
  ["Google Ads", "Check Search Terms Before Raising Spend", "Find the intent behind the clicks", ["Review actual search terms", "Exclude irrelevant searches", "Match the landing page promise"], "Before increasing an ad budget, review what people actually searched for. Remove irrelevant terms and check whether your landing page answers the search."],
  ["Content Strategy", "Turn One Customer Question Into a Post", "Useful questions make stronger briefs", ["Choose a real recurring question", "Show one worked example", "Give a step readers can try"], "Use a question your customers ask repeatedly. Answer it with one practical example and a step they can try today. Specific advice earns more trust than broad promises."],
  ["Analytics", "Keep Campaign Links Easy to Trace", "Know which post brought the enquiry", ["Set source and campaign tags", "Use a unique post identifier", "Keep the tags in your CRM"], "Give each campaign link a clear source, campaign and post identifier. Keep those details with the enquiry so your next review can connect content to conversations."],
  ["AI Automation", "Automate the Handoff Before the Pitch", "Start with a repeated task you can verify", ["Map the current handoff steps", "Define when a person takes over", "Log the outcome and failures"], "Choose one repeated handoff before adding AI to a workflow. Define the input, expected output and when a person should take over. Review failures as carefully as completed tasks."],
  ["Mobile UX", "Put the Next Step Within Easy Reach", "Make the mobile journey easier to finish", ["Keep one primary action visible", "Remove unnecessary form fields", "Check contrast and tap targets"], "Try your key customer journey on a small screen. Keep one clear action, ask only for essential details and check whether every button is easy to use."],
];
function fallbackTopic(avoid = [], { date = new Date(), event = null } = {}) {
  if (event) {
    return { category: "Seasonal Planning", headline: (event.daysAway === 0 ? `${event.name}: Make Customer Details Clear` : `Prepare Your Business for ${event.name}`).replace(/^(.{1,64})(?:\s.*|$)/, "$1"),
      subtext: `Planning for ${event.date}`, hook: `Before your ${event.name} campaign, check the customer journey.`,
      points: ["Confirm your opening and support hours", "Test the offer and enquiry journey", "Tag campaign links before sharing"],
      caption: `${event.daysAway === 0 ? event.name + " is today." : event.name + " is on " + event.date + "."} ${event.angle} Confirm your availability, test the customer journey and make the next step clear.`,
      cta: "Save this checklist", _source: "calendar", _event: { name: event.name, date: event.date, source: event.source } };
  }
  const normalized = new Set(avoid.map(x => String(x).toLowerCase()));
  const start = Math.floor(Date.parse(localDate(date)) / 86400000) % FALLBACKS.length;
  let item;
  for (let i = 0; i < FALLBACKS.length; i++) { const candidate = FALLBACKS[(start + i) % FALLBACKS.length]; if (!normalized.has(candidate[1].toLowerCase())) { item = candidate; break; } }
  item ||= FALLBACKS[start];
  const [category, headline, subtext, points, caption] = item;
  return { category, headline, hook: headline, subtext, points: [...points], caption, cta: "Save this checklist", _source: "bank" };
}
function trackedLink(platform, date = new Date(), base = "https://techgeekstudio.com/contact/") {
  const url = new URL(base);
  url.searchParams.set("utm_source", platform); url.searchParams.set("utm_medium", "social");
  url.searchParams.set("utm_campaign", "daily_editorial"); url.searchParams.set("utm_content", localDate(date));
  return url.toString();
}
function platformCaptions(topic, date = new Date()) {
  const clean = cleanSocialCopy;
  const body = clean(topic.facebook || topic.caption || topic.fullCaption || topic.hook || topic.headline);
  const safeTags = value => Array.isArray(value) ? value : [];
  const tags = Array.isArray(topic.hashtags) ? topic.hashtags : [...safeTags(topic.hashtags?.primary), ...safeTags(topic.hashtags?.niche)];
  const hashtags = [...new Set(tags.filter(x => /^#[\p{L}\p{N}_]+$/u.test(x)))];
  const hook = clean(topic.hook || topic.headline);
  const offer = offerForTopic(topic);
  const destination = topic._blogSlug ? "https://techgeekstudio.com/blog/" + encodeURIComponent(topic._blogSlug) + "/" : "https://techgeekstudio.com/contact/";
  const link = platform => trackedLink(platform, date, destination);
  const resource = topic._blogSlug ? "Full guide" : offer.label;
  const takeaways = (topic.points || []).map(p => "• " + p).join("\n");
  const twitter = `${hook}\n\n${link("twitter")}`;
  // X's usual URL weight is 23 characters. Keep the plain text safely under 250.
  const budget = Math.max(0, 279 - [...link("twitter")].length - 1);
  const draftHook = [...hook].slice(0, budget).join("");
  const lastSpace = draftHook.lastIndexOf(" ");
  const shortHook = [...hook].length <= budget ? hook : lastSpace > 0 ? draftHook.slice(0, lastSpace).trim() : "";
  return {
    facebook: `${body}\n\n${takeaways}\n\nSave this checklist. ${resource} link in the first comment.`,
    facebookReel: `${body}\n\n${takeaways}\n\n${resource}: ${link("facebook")}`,
    facebookComment: `${resource}: ${link("facebook")}`,
    instagram: `${clean(topic.instagram || topic.caption || body)}\n\n${takeaways}\n\n${offer.dm}${hashtags.length ? "\n\n" + hashtags.slice(0, 8).join(" ") : ""}`,
    linkedin: `${clean(topic.linkedin || body)}\n\n${takeaways}\n\nWhich step would you check first?\n${link("linkedin")}`,
    threads: `${[...hook].slice(0, 160).join("")}\n\n${link("threads")}`,
    twitter: twitter.length < 280 ? twitter : `${shortHook}\n${link("twitter")}`,
    youtube: `${hook}\n\n${takeaways}\n\n${link("youtube")}\n\n#Shorts #DigitalMarketing`,
  };
}
module.exports = { qualityIssues, calendarIssues, fallbackTopic, platformCaptions, trackedLink, captionIssues };

