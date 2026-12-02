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
const { pillarForToday, creativeStyleForToday } = require("./strategy");
const { collectContext, researchBrief } = require("./editorial");
const { qualityIssues, calendarIssues, fallbackTopic, platformCaptions } = require("./content-quality");

/* ---------------------------------------------------------------- trends --- */

async function fetchIndiaTrends() {
  return (await collectContext()).trends.map(item => item.title);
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
  const text = [obj.headline, obj.subtext, obj.hook, obj.facebook, obj.instagram, obj.caption]
    .filter(Boolean).join("  ");
  return FABRICATED_PROOF.find((re) => re.test(text)) || null;
}

async function generateWithAI(trends, pillar, avoid = [], perf = null, context = null) {
  if (!GEMINI_KEY && !AI_KEY) return null;   // no provider configured → use the bank
  const today = context?.date || new Date().toISOString().slice(0, 10);
  const creativeStyle = creativeStyleForToday();
  const trendLine = trends.length ? `Trending in India today: ${trends.join(", ")}.` : "";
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
    "Use only the business identity and services in the brief. Client proof has been set aside: " +
    "do not name clients or publish statistics, testimonials, contract terms or response-time promises. " +
    "Ban these clichés and anything like them: 'in today's " +
    "fast-paced world', 'game-changer', 'unlock', 'unleash', 'elevate', 'dive in', 'leverage', " +
    "'supercharge', 'revolutionize', 'in the digital age'. No clickbait, no hype, no emoji spam. " +
    "Write plain, specific, human English an Indian SMB owner would actually read.";

  const user =
    `Today is ${today}. ${trendLine}\n\n` +
    (context ? researchBrief(context) + "\n\n" : "") +
    `TODAY'S CONTENT PILLAR: ${pillar.label}. ${pillar.directive}\n` +
    `CREATIVE STYLE FOR TODAY: ${creativeStyle}. Make the first line usable as a spoken Reel hook and as on-screen text.\n\n` +
    avoidLine +
    perfLine +
    "Build the post around a specific, useful angle from the business's services. Only tie to " +
    "the trending terms if there's a genuine marketing link.\n\n" +
    "Structure every caption as: a scroll-stopping HOOK (first line) → a short value-driven BODY " +
    "(concrete, plain, storytelling if it fits) → ONE clear CTA. Illustrative scenarios are fine " +
    "('a lead arrives at 11 PM'), but never present them as a real client outcome.\n\n" +
    "Return STRICT JSON (no markdown), keys:\n" +
    '  "event_name": exact verified calendar event name if used, otherwise null\n' +
    '  "event_date": exact verified event date if used, otherwise null\n' +
    '  "category":  1-3 word pill label (e.g. "Local SEO", "AI Agents")\n' +
    '  "headline":  <= 64 chars, sentence case, NO emoji (this goes on the image)\n' +
    '  "subtext":   <= 58 chars, one supporting line, NO emoji\n' +
    '  "hook":      the scroll-stopping first line (<= 90 chars)\n' +
    '  "points":    EXACTLY 3 short takeaways for the image, each <= 52 chars, no emoji, no ' +
    'trailing period, concrete and skimmable (e.g. "Reply in minutes, not days")\n' +
    '  "facebook":  full Facebook caption (hook + body + CTA), 150-450 chars, no emoji, NO hashtags\n' +
    '  "instagram": full Instagram caption (hook + body + CTA), 150-550 chars, no emoji, NO hashtags\n' +
    '  "hashtags":  { "primary": [3-4 broad niche tags], "niche": [4-6 specific tags], "local": [2-3 Delhi/India tags] }, each starting with #\n' +
    '  "seo_keywords": [3-6 search phrases this post targets]';
    // Keep output compact and machine-safe; the renderer supplies the visual
    // structure while the model supplies the idea and hook.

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
              signal: AbortSignal.timeout(30_000),
              redirect: "error",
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
          if (res.ok) {
            const data = await res.json();
            raw = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || null;
            if (raw) break;
            console.warn(`Gemini attempt ${attempt}/3 returned an empty completion`);
          } else {
            console.warn(`Gemini attempt ${attempt}/3 failed: HTTP ${res.status}`);
            // Never log provider payloads: they can contain credential-bearing URLs.
            try { await res.body?.cancel(); } catch { /* discarded response */ }
            if (!RETRYABLE.has(res.status)) break;
          }
        } catch (error) {
          console.warn(`Gemini attempt ${attempt}/3 ${error.name === "TimeoutError" ? "timed out" : "request or response failed"}`);
        }
        if (attempt < 3) await new Promise((r) => setTimeout(r, attempt * 4000));
      }
    }

    if (!raw && AI_KEY) {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        signal: AbortSignal.timeout(30_000),
        redirect: "error",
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
        console.warn("OpenRouter generation failed: HTTP", res.status);
        try { await res.body?.cancel(); } catch { /* discarded response */ }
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
    const issues = [...qualityIssues(obj), ...(context ? calendarIssues(obj, context) : [])];
    if (issues.length) { console.warn("AI quality gate rejected:", issues.join("; ")); return null; }
    obj._source = "ai";
    if (obj.event_name) {
      const event = context.events.find(e => e.name === obj.event_name && e.date === obj.event_date);
      obj._event = { name: event.name, date: event.date, source: event.source };
    }
    obj._pillar = pillar.label;
    return obj;
  } catch (e) {
    console.warn(e.name === "TimeoutError" ? "OpenRouter generation timed out" : "AI generation or response parsing failed");
    return null;
  }
}

/* ------------------------------------------------------------ fallback ----- */

function fromBank(avoid = [], context = null) {
  const event = context?.events?.find(e => e.daysAway <= 7);
  const date = context ? new Date(context.date + "T12:00:00Z") : new Date();
  const candidate = fallbackTopic(avoid, { date, event });
  return avoid.some(h => String(h).toLowerCase() === candidate.headline.toLowerCase()) ? fallbackTopic(avoid, { date }) : candidate;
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
  const MASK = "\x00LINK\x00";          // no dots, so sentence splitting is safe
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
async function getTodayTopic(avoid = [], perf = null, options = {}) {
  const context = options.context || await collectContext(options);
  const date = options.date || new Date();
  const pillar = pillarForToday(date);
  const ai = await generateWithAI(context.trends.map(t => t.title), pillar, avoid, perf, context);
  const t = ai || fromBank(avoid, context);
  t.pillar = pillar.label;
  t.creativeStyle = creativeStyleForToday(date);
  t.research = context;
  t.captions = platformCaptions(t, date);
  t.fullCaption = t.captions.facebook;
  return t;
}

module.exports = { getTodayTopic, fetchIndiaTrends, fromBank };

if (require.main === module) {
  getTodayTopic().then((t) => {
    console.log("source:", t._source, "| pillar:", t.pillar);
    console.log("research:", t.research);
    console.log(JSON.stringify({ category: t.category, headline: t.headline, subtext: t.subtext }, null, 2));
    console.log("\n--- FACEBOOK ---\n" + t.captions.facebook);
    console.log("\n--- INSTAGRAM ---\n" + t.captions.instagram);
  });
}


