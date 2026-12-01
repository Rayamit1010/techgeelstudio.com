/**
 * strategy.js — the content calendar. Six pillars in a fixed 40/20/15/10/10/5
 * mix, spread across a 20-slot rotation so the mix holds and pillars never clump.
 * The daily pillar is deterministic (by day number) so the series stays balanced
 * even though each run is stateless.
 *
 * NB: the case-study and testimonial pillars are deliberately worded to FORBID
 * fabrication — the agent may only use the real proof in brand.js.
 */

const PILLARS = {
  educational: {
    label: "Educational",
    directive:
      "Teach ONE specific, actionable tactic an SMB owner can use this week. Give concrete " +
      "steps or a tight mini-framework — something they could act on today. No generic advice.",
  },
  authority: {
    label: "Authority",
    directive:
      "Take a clear point of view or bust a common myth in a way that shows deep expertise. " +
      "Make an argument and back it with reasoning — not hype. Earn credibility, don't claim it.",
  },
  case_study: {
    label: "Worked Example",
    directive:
      "Teach a clearly labelled hypothetical example or sample workflow for one service. " +
      "Show the steps and explain what to measure. Never name a client, imply this was paid " +
      "client work, or claim an observed result. Label examples as illustrative.",
  },
  testimonial: {
    label: "Buyer Decision Guide",
    directive:
      "Help an owner evaluate a service provider: scope, access, reporting and useful " +
      "questions before buying. Do not cite client names, testimonials, portfolio claims " +
      "or references available on request; that proof is not approved for reuse.",
  },
  bts: {
    label: "Behind the Scenes",
    directive:
      "Behind-the-scenes: how we actually work — our process, a principle we hold, or a " +
      "day-in-the-life of the team. Human and honest; it should build trust and relatability.",
  },
  promo: {
    label: "Promotional",
    directive:
      "A direct but low-pressure offer for the free audit or strategy call. Lead with the value " +
      "they get (what the audit reveals), not a hard sell. Keep it credible.",
  },
};

/* 20-slot rotation = exactly 8 educational, 4 authority, 3 case_study,
   2 testimonial, 2 bts, 1 promo (= 40/20/15/10/10/5%), interleaved so no pillar
   clumps and educational appears at least every other post. */
const ROTATION = [
  "educational", "authority", "educational", "case_study",
  "educational", "testimonial", "educational", "authority",
  "educational", "bts", "educational", "case_study",
  "educational", "authority", "educational", "testimonial",
  "authority", "case_study", "bts", "promo",
];

// Visual formats rotate independently from the pillar so the feed does not
// become a predictable sequence of identical cards.
const CREATIVE_STYLES = [
  "founder POV",
  "myth vs reality",
  "three-step teardown",
  "illustrative workflow comparison",
  "quick audit checklist",
  "question-led explainer",
];

/** Day number since epoch (UTC) — stable per calendar day. */
function dayNumber(d = new Date()) {
  return Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 86400000);
}

/** Today's content pillar (deterministic, mix-preserving). */
function pillarForToday(date = new Date()) {
  const key = ROTATION[dayNumber(date) % ROTATION.length];
  return { key, ...PILLARS[key] };
}

function creativeStyleForToday(date = new Date()) {
  return CREATIVE_STYLES[dayNumber(date) % CREATIVE_STYLES.length];
}

module.exports = { PILLARS, ROTATION, CREATIVE_STYLES, pillarForToday, creativeStyleForToday, dayNumber };

