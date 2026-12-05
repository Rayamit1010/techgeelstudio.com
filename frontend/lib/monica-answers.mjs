/** Stable Studio answers, used even if the chat API is offline. */
const page = (href, label, hiLabel = label) => ({ href, label, hiLabel });

const LINKS = Object.freeze({
  pricing: page("/pricing/", "See published pricing", "Published pricing dekhein"),
  usd: page("/contact/?topic=us-business&request=usd-quote", "Request a scoped quote in USD", "USD quote mangayein"),
  seo: page("/services/seo/", "Explore SEO services", "SEO services dekhein"),
  local: page("/services/local-seo/", "Explore local SEO"),
  owner: page("/industries/property-management/", "Marketing for property managers"),
  maintenance: page("/industries/property-maintenance/", "Marketing for maintenance companies"),
  conversion: page("/services/conversion-tracking/", "Explore conversion tracking"),
  caseStudy: page("/portfolio/5-star-property-management-el-paso/", "See the El Paso property management case study"),
  portfolio: page("/portfolio/", "Browse selected work", "Portfolio dekhein"),
  ads: page("/services/ppc/", "Explore paid advertising"),
  adsAudit: page("/free-google-ads-audit/", "Explore the Google Ads audit"),
  websiteAudit: page("/free-website-audit/", "Open the website audit", "Website audit kholein"),
  website: page("/services/web-development/", "Explore website development"),
  ecommerce: page("/services/shopify/", "Explore Shopify development"),
  ai: page("/services/ai-automation/", "Explore workflow automation"),
  crm: page("/services/crm/", "Explore custom CRM development"),
  social: page("/services/social-media/", "Explore social media marketing"),
  contact: page("/contact/", "Open the contact page", "Contact page kholein"),
});

export const MONICA_RESOURCE_PATHS = Object.freeze(Object.values(LINKS).map(link => link.href));

const TOPICS = [
  ["maintenance", /\b(property maintenance|commercial maintenance|maintenance contracts?|facility maintenance)\b/i],
  ["owner", /\b(property manage(?:r|rs|ment)|owner leads?|owner enquir(?:ies|y)|owner inquiries|tenant requests?)\b/i],
  ["crm", /\b(crm|dashboard|customer relationship management|lead pipeline)\b/i],
  ["ecommerce", /\b(shopify|woocommerce|e[ -]?commerce|online store)\b/i],
  ["conversion", /\b(conversion tracking|ga4|google analytics|meta pixel|conversion api|track(?:ing)? (?:forms|calls|leads?))\b/i],
  ["ads", /\b(google ads|meta ads|facebook ads|instagram ads|ppc|paid ads|adwords|ad campaigns?|roas)\b/i],
  ["local", /\b(local seo|map pack|google maps|google business profile)\b/i],
  ["seo", /\b(seo|rankings?|rank on google|organic search|keywords?|backlinks?)\b/i],
  ["ai", /\b(automation|automat(?:e|ion|ing)|ai agents?|chatbots?|n8n|workflows?)\b/i],
  ["social", /\b(social media|instagram|reels|facebook|linkedin)\b/i],
  ["website", /\b(website|wordPress|web design|web development|landing pages?|redesign)\b/i],
];

const ANSWERS = {
  maintenance: ["For a property maintenance company, start with a page for commercial maintenance and an enquiry form that captures service area, job type and urgency. Keep requests from existing tenants separate so you can tell whether marketing is bringing in new contracts.", "Property maintenance ke liye commercial work ka alag page rakhein. Form mein service area, job type aur urgency poochein, aur existing tenant requests ko new contract enquiries se alag track karein."],
  owner: ["To get more property-owner enquiries, give owners their own landing page and contact form, separate from tenant requests. Then track owner calls and forms as distinct conversions so you know which searches or ads bring in the right leads.", "Property owners ke liye alag landing page aur enquiry form banayein. Tenant requests ko alag rakhein, taaki pata chale kaunse searches aur ads owner leads la rahe hain."],
  crm: ["Yes, TechGeekStudio builds custom CRMs and dashboards. Start with the steps your team already follows: who owns each lead, what happens next, and which follow-ups are overdue. Add integrations or dashboards once that workflow is clear.", "Haan, hum custom CRM aur dashboards banate hain. Pehle lead stages, har stage ka owner aur follow-up rules define karein. Uske baad integrations aur dashboards add karein."],
  ecommerce: ["TechGeekStudio builds and improves Shopify stores. If you already have a store, start by finding where shoppers drop out on mobile: the product page, cart, or checkout. That tells you whether you need a targeted fix or a rebuild.", "Haan, hum Shopify stores banate aur improve karte hain. Existing store hai to pehle dekhein mobile par shoppers product page, cart ya checkout mein kahan drop off karte hain."],
  conversion: ["Conversion tracking records actions such as a submitted form, a qualified call or a purchase. Set the event to fire after success, count it once, and compare it with what reached your CRM or order system.", "Conversion tracking batata hai kitne forms, calls ya purchases really complete huye. Event success ke baad ek baar fire karein aur count ko CRM ya orders se match karein."],
  ads: ["TechGeekStudio can help with paid campaigns. If you already run ads, check whether completed forms and calls are counted correctly before raising spend. Then compare campaign and search-term performance against qualified leads, not clicks.", "Haan, hum paid campaigns mein help karte hain. Budget badhane se pehle check karein ki forms aur calls sahi count ho rahe hain. Phir clicks ke bajay qualified leads compare karein."],
  local: ["Local SEO helps people find your business in nearby searches and on Google Maps. An effective first check is whether your business profile and your most important service page clearly match what local customers are looking for.", "Local SEO se nearby customers aapko Google Search aur Maps par dhoondh sakte hain. Pehle check karein ki Business Profile aur main service page unki search se match karte hain."],
  seo: ["SEO helps people find your website through unpaid search results. I’d start by comparing the pages Google can find, the searches those pages target, and whether those pages make it easy to enquire.", "SEO se customers aapko unpaid Google results mein dhoondh sakte hain. Pehle indexing, target keywords aur enquiry flow check karein."],
  ai: ["Start with one repetitive workflow that has a clear owner and an outcome you can test. For example, route new enquiries to the right person and flag overdue follow-ups before automating the entire sales process.", "Ek repetitive workflow se shuru karein jiska owner aur result clear ho. Jaise new enquiries sahi person ko bhejna aur overdue follow-ups flag karna."],
  social: ["Start by choosing what social media should achieve: reach, relevant conversations, or qualified enquiries. Build a small set of posts around that goal and track the action you want people to take, not just likes.", "Pehle decide karein social media ka goal reach hai, conversations hain ya enquiries. Usi goal ke hisaab se content banayein aur sirf likes ke bajay actual actions measure karein."],
  website: ["TechGeekStudio builds and redesigns business websites. A useful first decision is what someone should do after landing on the site: call, enquire, buy, or book. Use that to define the first pages and features.", "Haan, hum business websites banate aur redesign karte hain. Pehle decide karein visitor ka main next step kya hona chahiye: call, enquiry, purchase ya booking."],
};

const TOPIC_NAMES = {
  maintenance: "property maintenance marketing", owner: "property management marketing", crm: "custom CRM development",
  ecommerce: "Shopify work", conversion: "conversion tracking", ads: "paid ads", local: "local SEO",
  seo: "SEO", ai: "automation", social: "social media", website: "website development",
};
const SUGGESTIONS = ["How can I get more qualified leads?", "Can you improve my website?", "What can I automate?"];
const HINDI_SUGGESTIONS = ["Zyada qualified leads kaise milengi?", "Website improve kaise karein?", "Kya automate kar sakte hain?"];
const isHinglish = (text) => /[\u0900-\u097f]|\b(namaste|namaskar|shukriya|dhanyavaad|aap|mera|meri|chahiye|kaise|kya|kitna|kitni|kitne|batao|dekhna)\b/i.test(text);
const clean = (text) => text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ").trim().replace(/\s+/g, " ");
const topicOf = (text) => TOPICS.find(([, pattern]) => pattern.test(text))?.[0];

function make(language, en, hi, link, followups) {
  return {
    content: language ? hi : en,
    ...(link ? { resource: { href: link.href, label: language ? link.hiLabel : link.label } } : {}),
    ...(followups ? { quickReplies: language ? HINDI_SUGGESTIONS : followups } : {}),
  };
}

/** Return only greetings, acknowledgements and a few high-confidence definitions locally by default. */
export function monicaInstantAnswer(message) {
  const t = clean(message);
  const hi = isHinglish(t);
  if (/^(hi+|hey+|hello+|hiya|howdy|good (morning|afternoon|evening)|namaste|namaskar|नमस्ते|नमस्कार|हाय)( monica( ai)?| there)?$/.test(t))
    return make(hi, "Hi! What can I help you with today?", "Namaste! Aaj kis cheez mein help chahiye?", null, SUGGESTIONS);
  if (/^(thanks|thank you|thanks monica|thank you monica|shukriya|dhanyavaad|धन्यवाद|शुक्रिया)( so much)?$/.test(t))
    return make(hi, "You’re welcome. If you have another question, just ask.", "Koi baat nahi! Aur koi sawaal ho to poochhiye.");
  if (/^(what is|what s|explain) (a )?backlinks?$/.test(t) || /^backlinks? (kya (hai|hote hain)|मतलब)$/.test(t))
    return make(hi, "A backlink is a link from another website to yours. A relevant link that helps its readers is more useful than dozens of generic directory links.", "Backlink doosri website se aapki website par aane wala link hai. Relevant aur useful link, bahut saare random directory links se behtar hota hai.", LINKS.seo);
  if (/^(what is|what s|explain) (a )?(ctr|click through rate)$/.test(t) || /^ctr kya hai$/.test(t))
    return make(hi, "CTR is click-through rate: clicks divided by impressions, multiplied by 100. For example, 5 clicks from 100 impressions gives a 5% CTR.", "CTR clicks ko impressions se divide karke 100 se multiply karte hain. 100 impressions par 5 clicks ka CTR 5% hai.");
  return null;
}

/** Small, transparent fallback. It never pretends to audit a site, book a call, or know a private price. */
export function monicaFallbackAnswer(message, priorUserMessages = []) {
  const instant = monicaInstantAnswer(message);
  if (instant) return instant;
  const hi = isHinglish(message);
  const own = topicOf(message);
  const latest = [...priorUserMessages].reverse().find(text => topicOf(text));
  const before = latest ? topicOf(latest) : undefined;
  const followup = /^(and |what about |how (?:much|long)|kitn[aei]|aur |price|pricing|cost|timeline|examples|case stud)/i.test(clean(message));
  const topic = own || (followup ? before : undefined);
  if (/\b(timeline|how long|how (?:much|many) time|how soon|kitn[aei] (?:samay|time|din)|how many (?:days|weeks|months))\b/i.test(message) || /कितना समय/.test(message)) {
    if (topic === "seo" || topic === "local")
      return make(hi, "There’s no fixed SEO timeline. Indexing fixes and new content take different amounts of time; competition and site history matter. Agree on early indicators like relevant impressions and qualified enquiries rather than a guaranteed ranking date.", "SEO ka fixed timeline nahi hota. Competition, site ki history aur changes par depend karta hai. Rankings ki guarantee ke bajay relevant impressions aur qualified enquiries track karein.", LINKS[topic]);
    return make(hi, "A timeline depends on scope and what’s already ready. If you tell me the project type, your target date, and what you already have, the team can scope it more accurately.", "Timeline scope aur tayari par depend karti hai. Project type, target date aur jo ready hai woh bata dein, taaki team estimate de sake.", topic ? LINKS[topic] : undefined);
  }
  if (/\b(price|pricing|how much|cost|budget|quote|fees?|retainer|kitn[aei]|kharcha)\b/i.test(message) || /कीमत|खर्च/.test(message)) {
    const region = /\b(usd|usa|united states|dollars|u[.]?s[.]? projects?)\b/i.test(message);
    const subject = topic ? "For " + TOPIC_NAMES[topic] + ", " : "";
    if (region) return make(hi, "The team can quote U.S. projects in USD once the scope is clear. I won’t convert the India plans into a U.S. price or guess a figure.", "U.S. project ka scope clear hone ke baad team USD mein quote de sakti hai. Main India pricing ko U.S. quote nahi maanungi.", LINKS.usd);
    return make(hi, (subject || "Pricing ") + (subject ? "the scope determines the quote. " : "depends on the scope. ") + "Compare the published plans or ask the team for a project-specific estimate.", "Price scope par depend karta hai. Published plans dekhein, ya apne project ke liye team se estimate lein.", LINKS.pricing);
  }
  if (/\b(case stud(?:y|ies)|portfolio|examples?|past projects?|proof|worked with)\b/i.test(message))
    return make(hi, topic === "owner" ? "Yes. TechGeekStudio has a published case study for 5 Star Property Management in El Paso. It shows the work and its measured outcomes, not a forecast for your business." : "You can review selected TechGeekStudio projects in the portfolio. If you tell me the industry or service, I can help you narrow down what to look for.", topic === "owner" ? "Haan. El Paso mein 5 Star Property Management ka published case study hai. Yeh past work dikhata hai, aapke results ki guarantee nahi." : "Portfolio mein selected TechGeekStudio projects hain. Industry ya service batayenge to relevant examples dhoondhne mein help karungi.", topic === "owner" ? LINKS.caseStudy : LINKS.portfolio);
  if (/\b(audit|review my site|website check)\b/i.test(message)) {
    return topic === "ads"
      ? make(hi, "For a Google Ads audit, start with conversion tracking, search terms, and the landing pages receiving spend. The audit page explains how to request a review; I haven’t inspected your account.", "Google Ads audit mein conversion tracking, search terms aur landing pages check hote hain. Maine aapka account inspect nahi kiya hai.", LINKS.adsAudit)
      : make(hi, "You can run the website audit to spot issues to investigate. For a more useful review, tell the team whether the priority is search visibility, speed, or enquiries.", "Website audit se initial issues mil sakte hain. Deeper review ke liye batayein priority search visibility, speed ya enquiries hai.", LINKS.websiteAudit);
  }
  if (/\b(speak to|talk to|human|contact|callback|call me|email the team|book (?:a )?call)\b/i.test(message))
    return make(hi, "Choose **Ask our team** to share your question and contact details, or use the contact page. I haven’t booked a call or sent your details.", "**Ask our team** se apna sawaal aur contact details share kar sakte hain. Abhi koi call book ya details send nahi hui hain.", LINKS.contact);
  if (topic) return make(hi, ...ANSWERS[topic], LINKS[topic]);
  if (/\b(services|what (?:can|do) you do|help me get|leads?|enquir(?:ies|y)|inquiries|leads? chahiye)\b/i.test(message))
    return make(hi, "I can help with SEO, ads, websites and automation. What are you trying to improve first: getting found, getting better enquiries, or saving time on a manual process?", "Main SEO, ads, websites aur automation mein help kar sakti hoon. Aapki main priority kya hai: zyada visibility, better enquiries, ya manual kaam mein time bachana?", null, SUGGESTIONS);
  return make(hi, "I don’t have a reliable answer to that yet. If this is about a business project, tell me what outcome you want and I’ll help you find the right next step.", "Iska reliable jawab abhi mere paas nahi hai. Agar yeh business project hai, to apna goal batayein aur main next step suggest karungi.", null, SUGGESTIONS);
}
