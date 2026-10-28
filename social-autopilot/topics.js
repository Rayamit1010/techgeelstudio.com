/**
 * topics.js — pick the day's topic.
 *
 * Strategy (best-effort, always returns something usable):
 *   1. Pull real trending search terms in India (Google Trends daily RSS).
 *   2. Ask the AI (OpenRouter) to turn that + the date into ONE on-brand
 *      digital-marketing post (headline / subtext / caption / hashtags).
 *   3. If the AI key is missing or the call fails, fall back to a curated bank
 *      that rotates by date so posts never repeat within the same fortnight.
 */

/* Provider selection. Gemini is preferred when a key is present: Google AI
   Studio's free tier (1500 req/day) comfortably covers one post a day, whereas
   the OpenRouter balance on this account ran dry and every run silently fell
   back to the curated topic bank. OpenRouter stays as the fallback. */
const GEMINI_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";
const AI_KEY = process.env.OPENROUTER_API_KEY || process.env.AI_KEY;
// Default to a current, cheap, widely-available OpenRouter slug. Older pinned
// names (e.g. anthropic/claude-3.5-sonnet) now 404 with "No endpoints found",
// which silently drops every run back to the topic bank. Haiku is plenty for a
// short social post and keeps the daily cost to a fraction of a cent.
const AI_MODEL = process.env.OPENROUTER_MODEL || "anthropic/claude-haiku-4.5";

const WA = "+91 93542 23369";
const AUDIT = "techgeekstudio.com/free-audit";

const { brandBrief } = require("./brand");
const { pillarForToday } = require("./strategy");

/* ---------------------------------------------------------------- trends --- */

async function fetchIndiaTrends() {
  try {
    const res = await fetch("https://trends.google.com/trending/rss?geo=IN", {
      headers: { "User-Agent": "Mozilla/5.0" },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return require('./trend-signals').parseSearchTrends(xml);
  } catch {
    return [];
  }
}

/* -------------------------------------------------------------------- AI --- */

/* Last line of defence against fabricated proof. Prompts get ignored; this does
   not. If generated copy claims a client outcome we have never published, the
   post is rejected and the run falls back to the curated (honest) topic bank.
   Illustrative scenarios are fine — invented results are not. */
const FABRICATED_PROOF = [
  /\b(one|a|our|this|another)\s+(client|customer|brand|business|company)\s+(saw|got|had|went|grew|gained|achieved|reported|reduced|cut|dropped|increased|boosted)/i,
  /\bwe\s+(helped|grew|scaled|took|boosted|doubled|tripled)\b/i,
  /\bclients?\s+(saw|see|report|average|typically|achieved)\b/i,
  /\b\d[\d,.]*\s*(x|%)\s*(more|increase|growth|roi|roas|lift|drop|reduction|fewer|less|higher|lower)/i,
  /\b(increase|growth|roi|roas|lift|drop|reduction)\s+of\s+\d/i,
  /\bfrom\s+\d[\d,.]*\s*(hours?|hrs?|days?|minutes?|mins?|%|x)?\s+to\s+\d/i,
  /\btestimonial\b/i,
];

function claimsFabricatedProof(obj) {
  const text = [obj.headline, obj.subtext, obj.hook, obj.facebook, obj.instagram, obj.caption,
    obj.instagramBrief ? JSON.stringify(obj.instagramBrief) : '']
    .filter(Boolean).join("  ");
  return FABRICATED_PROOF.find((re) => re.test(text)) || null;
}

async function generateWithAI(trends, pillar, avoid = [], perf = null) {
  if (!GEMINI_KEY && !AI_KEY) return null;   // no provider configured → use the bank
  const today = new Date().toISOString().slice(0, 10);
  const trendLine = trends.length ? `Search-interest suggestions from an RSS feed (not verified Instagram trends): ${trends.join(", ")}.` : "No verified current trend signal; use a useful evergreen topic.";
  const avoidLine = avoid.length
    ? `Do NOT repeat these recent posts (pick a different angle/headline): ${avoid.slice(0, 12).map((h) => `"${h}"`).join(", ")}.\n\n`
    : "";

  // Closed loop: what actually earned engagement feeds back into how today's
  // post is written. Deliberately silent unless the gate in history.js passed —
  // handing the model 0-vs-1 scores from an audience of nobody would invent a
  // pattern out of noise, which is worse than no signal at all.
  let perfLine = "";
  if (perf && perf.confident && Array.isArray(perf.pillars) && perf.pillars.length) {
    const ranked = perf.pillars
      .map((p) => `${p.pillar} (avg ${p.avg.toFixed(1)} over ${p.posts})`)
      .join(", ");
    const best = perf.pillars[0];
    perfLine =
      `MEASURED PERFORMANCE (our own posts, real engagement): ${ranked}. ` +
      `"${best.pillar}" is currently our strongest. Write today's post with the depth and ` +
      `specificity that made that pillar work — do NOT change the assigned pillar below.` +
      (perf.topHeadlines?.length
        ? ` Our best-performing headlines so far: ${perf.topHeadlines.map((h) => `"${h}"`).join(", ")}.`
        : "") +
      "\n\n";
  }

  const system =
    "You are the senior social-media strategist and copywriter for this business. You write " +
    "posts that sound like a sharp practitioner — build authority, teach something real, and " +
    "never sound AI-generated.\n\n" +
    brandBrief() + "\n\n" +
    "HARD RULES — NON-NEGOTIABLE: Never invent client names, testimonials, quotes, case studies, " +
    "or ANY client result. Do not write things like 'one client saw X', 'we helped a brand grow " +
    "Y%', 'our clients average Z' — we have NOT published those numbers and stating them is a " +
    "legal and trust risk. Teach from principle and industry knowledge instead of claimed results. " +
    "The ONLY facts about this business you may state are the proof listed above. " +
    "Ban these clichés and anything like them: 'in today's " +
    "fast-paced world', 'game-changer', 'unlock', 'unleash', 'elevate', 'dive in', 'leverage', " +
    "'supercharge', 'revolutionize', 'in the digital age'. No clickbait, no hype, no emoji spam. " +
    "Write plain, specific, human English an Indian SMB owner would actually read.";

  const user =
    `Today is ${today}. ${trendLine}\n\n` +
    `TODAY'S CONTENT PILLAR: ${pillar.label}. ${pillar.directive}\n\n` +
    avoidLine +
    perfLine +
    "Build the post around a specific, useful angle from the business's services. Only tie to " +
    "the trending terms if there's a genuine marketing link.\n\n" +
    "Structure every caption as: a scroll-stopping HOOK (first line) → a short value-driven BODY " +
    "(concrete, plain, storytelling if it fits) → ONE clear CTA. Illustrative scenarios are fine " +
    "('a lead arrives at 11 PM'), but never present them as a real client outcome.\n\n" +
    "Return STRICT JSON (no markdown), keys:\n" +
    '  "category":  1-3 word pill label (e.g. "Local SEO", "AI Agents")\n' +
    '  "headline":  <= 46 chars, Title Case, NO emoji (this goes on the image)\n' +
    '  "subtext":   <= 58 chars, one supporting line, NO emoji\n' +
    '  "hook":      the scroll-stopping first line (<= 90 chars)\n' +
    '  "points":    EXACTLY 3 short takeaways for the image, each <= 38 chars, no emoji, no ' +
    'trailing period, concrete and skimmable (e.g. "Reply in minutes, not days")\n' +
    '  "facebook":  full Facebook caption (hook + body + CTA), 150-320 chars, 2-3 emoji, NO hashtags\n' +
    '  "instagram": full Instagram caption (hook + body + CTA), 150-400 chars, 2-4 emoji, NO hashtags\n' +
    '  "hashtags":  { "primary": [3-4 broad niche tags], "niche": [4-6 specific tags], "local": [2-3 Delhi/India tags] }, each starting with #\n' +
    '  "seo_keywords": [3-6 search phrases this post targets]' +
    (process.env.INSTAGRAM_CREATIVE_V2 === '1' ? require('./instagram-plan').generationInstructions() : '');

  try {
    let raw = null;

    if (GEMINI_KEY) {
      // Google AI Studio free tier — preferred, see the note by GEMINI_KEY.
      //
      // Retried, because on this deployment Gemini is the ONLY provider: the
      // server env has no OPENROUTER_API_KEY, so a single failure drops us
      // straight to the curated bank and the day's post stops being written
      // for today's brief. 503 ("high demand ... try again later") is
      // explicitly transient and hit twice in one day on 14 Aug, so giving up
      // after one attempt threw away posts that a short wait would have saved.
      const RETRYABLE = new Set([429, 500, 502, 503, 504]);
      for (let attempt = 1; attempt <= 3; attempt++) {
        let res;
        try {
          res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_KEY}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                systemInstruction: { parts: [{ text: system }] },
                contents: [{ parts: [{ text: user }] }],
                generationConfig: {
                  temperature: 0.9,
                  // gemini-flash-latest is a thinking model: reasoning tokens are
                  // billed against the output budget, so a 1200 cap truncated the
                  // JSON mid-string. Give generous headroom instead.
                  // (thinkingConfig is rejected as INVALID_ARGUMENT here.)
                  maxOutputTokens: 4000,
                  responseMimeType: "application/json",
                },
              }),
            }
          );
        } catch (netErr) {
          console.warn(`Gemini attempt ${attempt}/3 network error:`, netErr.message);
          if (attempt < 3) { await new Promise((r) => setTimeout(r, attempt * 4000)); continue; }
          break;
        }

        if (res.ok) {
          const data = await res.json();
          raw = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || null;
          if (raw) break;
          console.warn(`Gemini attempt ${attempt}/3 returned an empty completion`);
        } else {
          const body = (await res.text()).slice(0, 160);
          console.warn(`Gemini attempt ${attempt}/3 failed: ${res.status} ${body}`);
          // A bad key or malformed request will never succeed — don't burn time.
          if (!RETRYABLE.has(res.status)) break;
        }
        if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 4000));
      }
    }

    if (!raw && AI_KEY) {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${AI_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://techgeekstudio.com",
          "X-Title": "TechGeekStudio Social Autopilot",
        },
        body: JSON.stringify({
          model: AI_MODEL,
          // Cap the reply. Without this OpenRouter reserves the model's full
          // context (64k) and rejects the call with 402 "requires more credits"
          // even when the actual answer is a few hundred tokens.
          max_tokens: 900,
          temperature: 0.9,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
        }),
      });
      if (!res.ok) {
        console.warn("AI call failed:", res.status, (await res.text()).slice(0, 200));
        return null;
      }
      const data = await res.json();
      raw = data?.choices?.[0]?.message?.content;
    }

    if (!raw) return null;
    // Models often ignore response_format and wrap the JSON in ```json fences,
    // or add a line of prose around it. Strip fences and take the outermost
    // object so a cosmetic wrapper never costs us the whole day's post.
    const cleaned = String(raw).replace(/^\s*```(?:json)?\s*/i, "").replace(/\s*```\s*$/, "").trim();
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    const jsonText = start !== -1 && end > start ? cleaned.slice(start, end + 1) : cleaned;
    const obj = JSON.parse(jsonText);
    if (!obj.headline || !(obj.facebook || obj.caption)) return null;
    const bad = claimsFabricatedProof(obj);
    if (bad) {
      console.warn("AI post rejected — claims an unpublished client result:", String(bad));
      return null; // fall back to the curated bank rather than publish invented proof
    }
    obj.category = obj.category || pillar.label || "Digital Marketing";
    obj.subtext = obj.subtext || "";
    obj._source = "ai";
    obj._pillar = pillar.label;
    if (obj.instagramBrief) {
      try {
        // Model-provided sources are not editorial verification. Do not trust them as news.
        obj.instagramBrief.source = { kind: 'evergreen' };
        obj.instagramBrief = require('./instagram-plan').validateBrief(obj.instagramBrief);
      } catch (error) {
        console.warn('Instagram storyboard rejected; keeping the static post:', error.message);
        delete obj.instagramBrief;
      }
    }
    return obj;
  } catch (e) {
    console.warn("AI generation error:", e.message);
    return null;
  }
}

/* ------------------------------------------------------------ fallback ----- */

const BANK = [
  {
    category: "AI Marketing",
    headline: "Google's AI Overviews Are Rewriting Search",
    subtext: "If you're not optimizing for AI, you're invisible.",
    caption:
      "🔎 Google now answers with AI before showing links — and most business sites aren't built for it. If your pages don't clearly answer real questions, AI skips you.\n\n🎁 Want to know where you stand? Get a FREE website + SEO audit — we'll show you exactly what to fix.",
    hashtags: ["#SEO", "#AISearch", "#DigitalMarketing", "#GoogleSEO", "#SmallBusinessIndia", "#DelhiBusiness"],
  },
  {
    category: "Local SEO",
    headline: "90% of Buyers Check Google Before They Call",
    subtext: "Is your business the one they find first?",
    caption:
      "📍 Before anyone calls you, they Google you. If a competitor ranks above you locally, that lead is theirs — not yours.\n\nWe fix local visibility so you show up when it matters. 🎁 Grab a FREE audit and see your local ranking gaps.",
    hashtags: ["#LocalSEO", "#GoogleMyBusiness", "#SmallBusiness", "#LeadGeneration", "#DelhiNCR", "#Marketing"],
  },
  {
    category: "Google Ads",
    headline: "Your Ad Budget Is Leaking. Here's Where.",
    subtext: "Most SMBs waste 40% of ad spend on the wrong clicks.",
    caption:
      "💸 Running Google Ads but not seeing leads? You're likely paying for clicks that never convert — wrong keywords, no negatives, weak landing pages.\n\nWe plug the leaks so every rupee works harder. 🎁 Free audit of your current ads — no obligation.",
    hashtags: ["#GoogleAds", "#PPC", "#DigitalMarketing", "#ROI", "#LeadGen", "#SmallBusinessIndia"],
  },
  {
    category: "Web Design",
    headline: "A Slow Website Is a Silent Salesperson Quitting",
    subtext: "53% of visitors leave if a page takes over 3 seconds.",
    caption:
      "⚡ Every extra second your site takes to load costs you customers — and Google ranks you lower for it.\n\nFast, modern, mobile-first sites convert more. 🎁 Get a FREE speed + design audit and see what's costing you leads.",
    hashtags: ["#WebDesign", "#WebsiteSpeed", "#UX", "#ConversionRate", "#DigitalMarketing", "#DelhiBusiness"],
  },
  {
    category: "AI Agents",
    headline: "Your Business Can Reply to Leads at 2 AM",
    subtext: "AI agents that qualify and book — while you sleep.",
    caption:
      "🤖 Missed enquiries = missed revenue. An AI agent answers instantly, qualifies the lead, and books the meeting — 24/7, no extra staff.\n\nWe build them for Indian SMBs. 🎁 Want one for your business? Start with a free consult.",
    hashtags: ["#AIAgents", "#Automation", "#LeadGeneration", "#AIforBusiness", "#SmallBusiness", "#Delhi"],
  },
  {
    category: "Content",
    headline: "One Good Blog Can Outrank a Year of Ads",
    subtext: "Content compounds. Ads stop the moment you do.",
    caption:
      "📝 Ads bring traffic while you pay. Great content brings traffic for years — for free. The businesses winning on Google are the ones answering their customers' questions first.\n\n🎁 Not sure what to write? Our free audit maps your top content gaps.",
    hashtags: ["#ContentMarketing", "#SEO", "#BloggingTips", "#InboundMarketing", "#DigitalMarketing", "#India"],
  },
  {
    category: "Social Media",
    headline: "Posting Daily but Getting No Leads?",
    subtext: "Reach means nothing without a path to a sale.",
    caption:
      "📲 Likes feel good, but they don't pay bills. If your social posts don't guide people toward an enquiry, you're building an audience you can't sell to.\n\nWe turn feeds into funnels. 🎁 Free audit of your current social + website flow.",
    hashtags: ["#SocialMediaMarketing", "#SMM", "#LeadGeneration", "#Branding", "#DigitalMarketing", "#DelhiBusiness"],
  },
  {
    category: "Conversion",
    headline: "Traffic Isn't the Problem. Your Page Is.",
    subtext: "Turning 2% of visitors into 4% doubles your sales.",
    caption:
      "📈 Getting visitors but no calls? The leak is usually the landing page — unclear offer, weak CTA, no trust signals.\n\nSmall fixes, big lift. 🎁 Get a FREE conversion audit and see exactly what to change first.",
    hashtags: ["#CRO", "#ConversionOptimization", "#WebDesign", "#Marketing", "#LeadGen", "#SmallBusinessIndia"],
  },
  {
    category: "Reputation",
    headline: "Reviews Are the New Storefront Window",
    subtext: "88% trust online reviews as much as a friend.",
    caption:
      "⭐ Before buying, people read your reviews. A handful of great ones can outsell the fanciest ad. No reviews (or bad ones) quietly kills conversions.\n\nWe help you earn and showcase them. 🎁 Free audit of your online reputation.",
    hashtags: ["#OnlineReviews", "#Reputation", "#LocalSEO", "#Trust", "#DigitalMarketing", "#DelhiNCR"],
  },
  {
    category: "AI Marketing",
    headline: "Do More With the Same Team Using AI",
    subtext: "Automate the busywork. Keep the human touch.",
    caption:
      "🚀 AI won't replace your team — but a competitor using AI might. Automate follow-ups, content, and reporting so your people focus on customers.\n\nWe set it up end-to-end. 🎁 Book a free strategy call to see what's automatable.",
    hashtags: ["#AI", "#MarketingAutomation", "#Productivity", "#AIforBusiness", "#SmallBusiness", "#India"],
  },
  {
    category: "Mobile",
    headline: "Most of Your Customers Are on a Phone",
    subtext: "If your site breaks on mobile, so does your revenue.",
    caption:
      "📱 Over 70% of Indian web traffic is mobile. If your site is hard to use on a phone — tiny text, broken buttons — you're losing buyers before they even read your offer.\n\n🎁 Free mobile + speed audit. See what your customers actually see.",
    hashtags: ["#MobileFirst", "#WebDesign", "#UX", "#SEO", "#DigitalMarketing", "#DelhiBusiness"],
  },
  {
    category: "Email",
    headline: "Your Old Leads Are Worth More Than New Ones",
    subtext: "Email still returns ₹36 for every ₹1 spent.",
    caption:
      "📧 Chasing only new leads while ignoring the ones who already know you? A simple email sequence revives dormant enquiries and repeat buyers.\n\nWe automate it for you. 🎁 Free audit of your lead follow-up gaps.",
    hashtags: ["#EmailMarketing", "#MarketingAutomation", "#LeadNurturing", "#ROI", "#SmallBusiness", "#India"],
  },
  {
    category: "Branding",
    headline: "People Buy From Brands They Recognize",
    subtext: "Consistency beats cleverness, every single time.",
    caption:
      "🎨 A random logo here, different colors there — inconsistent branding makes even a great business look small. Recognition builds trust, and trust closes sales.\n\n🎁 Get a free brand + website audit and see where you're losing consistency.",
    hashtags: ["#Branding", "#BrandStrategy", "#WebDesign", "#Marketing", "#SmallBusinessIndia", "#Delhi"],
  },
  {
    category: "Analytics",
    headline: "If You Can't Measure It, You're Guessing",
    subtext: "Most businesses can't tell which lead came from where.",
    caption:
      "📊 Spending on ads and SEO but can't say what's working? Without tracking, you're flying blind — and cutting the wrong budget.\n\nWe set up proper analytics so every rupee is accountable. 🎁 Free tracking audit to start.",
    hashtags: ["#Analytics", "#DataDriven", "#GoogleAnalytics", "#Marketing", "#ROI", "#DelhiBusiness"],
  },
  {
    category: "WhatsApp",
    headline: "Your Customers Are on WhatsApp. Are You?",
    subtext: "98% of messages get read — most within minutes.",
    caption:
      "💬 Email gets ignored. WhatsApp gets read. Indian buyers expect to chat before they buy — and the businesses that reply fast on WhatsApp win the sale.\n\nWe set up WhatsApp automation that qualifies and books leads for you. 🎁 Free audit of your enquiry flow.",
    hashtags: ["#WhatsAppMarketing", "#WhatsAppBusiness", "#LeadGeneration", "#Automation", "#SmallBusinessIndia", "#Delhi"],
  },
  {
    category: "Video",
    headline: "Reels Reach 5x More People Than Photos",
    subtext: "Short video is the cheapest reach you're not using.",
    caption:
      "🎬 The algorithm is pushing short video hard — and businesses posting Reels are getting reach that photos simply can't touch anymore.\n\nYou don't need a studio, just a system. 🎁 Free audit of your content mix and what to post next.",
    hashtags: ["#Reels", "#VideoMarketing", "#InstagramReels", "#SocialMediaMarketing", "#ContentStrategy", "#India"],
  },
  {
    category: "Lead Gen",
    headline: "Reply in 5 Minutes or Lose the Lead",
    subtext: "Waiting an hour can cut conversion by 10x.",
    caption:
      "⏱️ A lead who fills your form is hot for minutes, not hours. Reply in 5 minutes and you're far more likely to close. Most businesses take a day — and lose them to whoever answered first.\n\nWe automate instant replies. 🎁 Free audit of your response speed.",
    hashtags: ["#LeadGeneration", "#SalesTips", "#Automation", "#SmallBusiness", "#DigitalMarketing", "#DelhiNCR"],
  },
  {
    category: "Google Maps",
    headline: "Show Up on Google Maps or Stay Invisible",
    subtext: "'Near me' searches bring ready-to-buy customers.",
    caption:
      "🗺️ When someone searches your service 'near me', Google shows a map — not websites. No Google Business Profile means you're invisible for the searches most likely to buy.\n\nWe set it up and optimize it. 🎁 Free local visibility audit.",
    hashtags: ["#GoogleMaps", "#LocalSEO", "#GoogleBusinessProfile", "#NearMe", "#SmallBusinessIndia", "#Delhi"],
  },
  {
    category: "Trust",
    headline: "Customers Judge You by Your Website",
    subtext: "75% decide your credibility from design alone.",
    caption:
      "🧐 Before they ever call, buyers judge you by your website — and most decide if you're credible from the design alone. An outdated site quietly sends customers to competitors.\n\n🎁 Free design + trust audit. See the first impression you're making.",
    hashtags: ["#WebDesign", "#BrandTrust", "#WebDevelopment", "#UX", "#DigitalMarketing", "#DelhiBusiness"],
  },
  {
    category: "Ads",
    headline: "97% Leave Without Buying. Bring Them Back.",
    subtext: "Retargeting turns 'just looking' into customers.",
    caption:
      "🔁 Almost everyone leaves your site without buying the first time — that's normal. What costs you is never following up. Retargeting ads gently bring them back until they're ready.\n\nWe set it up right. 🎁 Free audit of your ad funnel.",
    hashtags: ["#Retargeting", "#MetaAds", "#GoogleAds", "#ConversionRate", "#DigitalMarketing", "#India"],
  },
  {
    category: "Seasonal",
    headline: "Festive Sales Are Won Weeks in Advance",
    subtext: "The brands that plan early own the season.",
    caption:
      "🪔 Indian buyers spend big around festivals — but the businesses that win started their campaigns weeks earlier. Last-minute ads cost more and convert less.\n\nWe build festive campaigns that are ready before the rush. 🎁 Free campaign planning session.",
    hashtags: ["#FestiveMarketing", "#DiwaliMarketing", "#SeasonalCampaign", "#DigitalMarketing", "#SmallBusinessIndia", "#Delhi"],
  },
  {
    category: "Social Proof",
    headline: "Nobody Wants to Be Your First Customer",
    subtext: "Proof from others sells better than any pitch.",
    caption:
      "🙌 People trust other customers more than they trust your ad. A few real testimonials, case studies and reviews can lift conversions more than doubling your ad spend.\n\nWe help you collect and show them. 🎁 Free proof + trust audit.",
    hashtags: ["#SocialProof", "#Testimonials", "#Marketing", "#ConversionRate", "#SmallBusiness", "#DelhiNCR"],
  },
  {
    category: "SEO",
    headline: "Rank for What Customers Actually Type",
    subtext: "Specific searches bring buyers, not browsers.",
    caption:
      "🔑 Chasing the one big keyword everyone competes for? The money is in specific searches — 'affordable X in Delhi' — where the buyer already knows what they want.\n\nWe find and target them. 🎁 Free keyword + ranking audit for your business.",
    hashtags: ["#SEO", "#KeywordResearch", "#LocalSEO", "#GoogleSEO", "#DigitalMarketing", "#India"],
  },
  {
    category: "Strategy",
    headline: "Stop Splitting Your Budget Evenly",
    subtext: "One channel usually drives most of your leads.",
    caption:
      "🎯 Spreading a small budget thin across every platform is why it feels like nothing works. Usually one or two channels drive most of your leads — pour your budget there.\n\nWe find your winners with data. 🎁 Free marketing audit to see what's actually working.",
    hashtags: ["#MarketingStrategy", "#ROI", "#DigitalMarketing", "#SmallBusiness", "#Delhi", "#Growth"],
  },
  {
    category: "Automation",
    headline: "A Website That Answers While You Work",
    subtext: "An AI chatbot never misses a midnight enquiry.",
    caption:
      "🤖 Visitors have questions at all hours — and a silent website loses them. An AI chatbot answers instantly, captures the lead and books the call, even at 2 AM.\n\nWe build them for Indian businesses. 🎁 Free audit of your website's enquiry flow.",
    hashtags: ["#Chatbot", "#AIforBusiness", "#Automation", "#LeadGeneration", "#WebDesign", "#DelhiBusiness"],
  },
  {
    category: "SEO",
    headline: "Your Competitor Is Outranking You Right Now",
    subtext: "Know exactly why — then take the traffic.",
    caption:
      "🔍 If a competitor ranks above you on Google, it isn't luck — it's specific things they've done that you can do better. Once you see the gaps, you can close them.\n\nWe map it out for you. 🎁 Free competitor + SEO gap audit.",
    hashtags: ["#SEO", "#CompetitorAnalysis", "#DigitalMarketing", "#GoogleRanking", "#SmallBusinessIndia", "#Delhi"],
  },
  {
    category: "Personal Brand",
    headline: "People Follow Founders, Not Logos",
    subtext: "Your face builds trust a company page can't.",
    caption:
      "👤 The fastest-growing Indian brands have a founder who shows up online. People connect with a person, not a logo — and that trust turns into customers.\n\nWe help founders build a magnetic presence. 🎁 Free personal-brand + content audit.",
    hashtags: ["#PersonalBranding", "#FounderBrand", "#LinkedInMarketing", "#ContentStrategy", "#India", "#Entrepreneur"],
  },
  {
    category: "AI Marketing",
    headline: "AI Can Write. It Can't Strategize.",
    subtext: "Tools are cheap. Knowing what to post is the edge.",
    caption:
      "✍️ Everyone has ChatGPT now — so generic AI content is everywhere and it all sounds the same. The businesses winning use AI for speed but keep a human strategy that actually converts.\n\nWe blend both. 🎁 Free content + strategy audit.",
    hashtags: ["#AIMarketing", "#ContentStrategy", "#DigitalMarketing", "#AIforBusiness", "#SmallBusiness", "#DelhiNCR"],
  },
];

function fromBank() {
  const day = Math.floor(Date.now() / 86400000); // days since epoch
  const t = { ...BANK[day % BANK.length], _source: "bank" };
  return t;
}

/* ------------------------------------------------------------ assemble ----- */

/** Unify the AI shape (facebook/instagram/hashtags{tiers}) and the bank shape
 *  (caption/hashtags[]) into one structure. */
function normalize(t) {
  const fbText = String(t.facebook || t.caption || "").trim();
  const igText = String(t.instagram || t.caption || fbText).trim();
  let primary = [], niche = [], local = [];
  if (Array.isArray(t.hashtags)) {
    primary = t.hashtags;
  } else if (t.hashtags && typeof t.hashtags === "object") {
    primary = t.hashtags.primary || [];
    niche = t.hashtags.niche || [];
    local = t.hashtags.local || [];
  }
  const clean = (a) => [...new Set(a.filter(Boolean).map((s) => (String(s).startsWith("#") ? s : "#" + s)))];
  return { fbText, igText, primary: clean(primary), niche: clean(niche), local: clean(local) };
}

// Matches a link in every shape the model actually emits: full URL, bare
// domain with no scheme, or a wa.me handle. The scheme-less form matters —
// "techgeekstudio.com/free-audit" is still an outbound link to Facebook.
const LINK_RE = /(https?:\/\/\S+|\bwa\.me\/\S+|\b[a-z0-9-]+\.(?:com|in|co|io|net|org)\/\S*)/i;

/**
 * Remove links from caption copy.
 *
 * Deletes the whole SENTENCE (or line) containing the link rather than just
 * the URL: excising it in place leaves dangling prepositions — "Get a free
 * audit at today", "Ping us on anytime" — which reads worse than the link we
 * were trying to remove.
 */
function stripLinks(text) {
  const MASK = " LINK ";          // no dots, so sentence splitting is safe
  const linkRe = new RegExp(LINK_RE.source, "gi");
  const kept = [];

  for (const rawLine of String(text || "").split("\n")) {
    // Mask links BEFORE splitting sentences — the dots inside a URL are not
    // sentence boundaries, and splitting on them shreds the URL into fragments
    // like "me/919354223369" that then survive the filter.
    const masked = rawLine.replace(linkRe, MASK);
    if (!masked.includes(MASK)) { kept.push(rawLine); continue; }

    // A line that is essentially just a CTA + link goes entirely.
    const withoutLink = masked.split(MASK).join(" ");
    if (withoutLink.replace(/[^A-Za-z]/g, "").length < 12) continue;

    // Otherwise drop only the sentence that carried the link.
    const sentences = masked.match(/[^.!?]+[.!?]*\s*/g) || [masked];
    const clean = sentences.filter((s) => !s.includes(MASK)).join("").trim();
    if (clean) kept.push(clean);
  }

  return kept.join("\n").replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

/**
 * Per-platform captions.
 *
 * Facebook: NO link in the body. Facebook demotes posts that push people off
 * platform, so the URL moves to the first comment (see publish.js). Hashtags
 * are kept to a tight set — they do little for reach on FB and a wall of them
 * reads as spam.
 *
 * Instagram: URLs in captions are not clickable at all, so printing one is
 * dead weight that looks like spam. Point at the bio link instead. IG is where
 * hashtags still do discovery work, so it gets the full tiered set.
 */
function buildCaptions(t) {
  const n = normalize(t);
  const fbTags = [...n.primary, ...n.local].slice(0, 4).join(" ");
  const igTags = [...n.primary, ...n.niche, ...n.local].slice(0, 15).join(" ");

  const fbBody = stripLinks(n.fbText);
  const igBody = stripLinks(n.igText);

  return {
    facebook: `${fbBody}\n\n💬 Free website + SEO audit — link in the first comment.` +
      (fbTags ? `\n\n${fbTags}` : ""),
    facebookComment: `Free website & SEO audit (24-hour turnaround) 👉 ${AUDIT}\nPrefer WhatsApp? ${WA}`,
    instagram: `${igBody}\n\n👉 Free website + SEO audit — link in bio.` +
      (igTags ? `\n\n${igTags}` : ""),
  };
}

/**
 * @param {string[]} avoid  recent headlines to steer the AI away from (dedup).
 * @param {object}   [perf] gated performance signal from history.pillarPerformance().
 *   Only used when `perf.confident` — see the gate in history.js for why acting
 *   on thin engagement data is worse than not acting at all. The pillar mix
 *   itself is never distorted; this only informs HOW the post is written.
 */
async function getTodayTopic(avoid = [], perf = null) {
  const pillar = pillarForToday();
  const trends = await fetchIndiaTrends();
  const ai = await generateWithAI(trends, pillar, avoid, perf);
  const t = ai || fromBank();
  t.pillar = pillar.label;
  t.trends = trends;
  t.captions = buildCaptions(t);
  if (process.env.INSTAGRAM_CREATIVE_V2 === '1' && t.instagramBrief) {
    t.captions.instagram = require('./instagram-plan').captionFor(t.instagramBrief);
  }
  t.fullCaption = t.captions.facebook; // backwards-compatible default
  return t;
}

module.exports = { getTodayTopic, fetchIndiaTrends, fromBank };

if (require.main === module) {
  getTodayTopic().then((t) => {
    console.log("source:", t._source, "| pillar:", t.pillar);
    console.log("trends:", t.trends);
    console.log(JSON.stringify({ category: t.category, headline: t.headline, subtext: t.subtext }, null, 2));
    console.log("\n--- FACEBOOK ---\n" + t.captions.facebook);
    console.log("\n--- INSTAGRAM ---\n" + t.captions.instagram);
  });
}
