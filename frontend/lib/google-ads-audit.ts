/**
 * Google Ads self-audit scorecard (/free-google-ads-audit/).
 *
 * Checks are standard account hygiene an owner can answer without logging in
 * to a tool. Weight = how much the check usually matters for lead campaigns:
 * 3 = tracking or targeting problems that distort everything else,
 * 2 = common sources of wasted spend, 1 = improvements once the basics work.
 * The score is a guide to where to look first, not a measurement of the account.
 */

export type Answer = "yes" | "unsure" | "no";

export interface AuditCheck {
  id: string;
  question: string;
  why: string;
  fix: string;
  weight: 1 | 2 | 3;
}

export interface AuditSection {
  title: string;
  checks: AuditCheck[];
}

export const AUDIT_SECTIONS: AuditSection[] = [
  {
    title: "Conversion tracking",
    checks: [
      {
        id: "conv-leads",
        weight: 3,
        question: "Are form submissions, calls and WhatsApp clicks tracked as conversions in Google Ads?",
        why: "Without real conversions, Google's bidding optimises for clicks, and you can't tell good campaigns from bad ones.",
        fix: "Create conversion actions for form submissions, calls from ads, calls from the website and WhatsApp clicks. Test each one by completing it yourself and checking it appears in Google Ads.",
      },
      {
        id: "conv-primary",
        weight: 3,
        question: "Do only genuine leads count as primary conversions (not page views or scrolls)?",
        why: "Counting page views or time on site as conversions tells Smart Bidding to find more of the wrong people.",
        fix: "In Goals → Conversions, set page views, scrolls and other micro-actions to Secondary so they're reported but not used for bidding.",
      },
      {
        id: "conv-ga4",
        weight: 2,
        question: "Is Google Ads linked to Google Analytics 4 with auto-tagging on?",
        why: "Linking lets you see what ad visitors do on the site and import GA4 key events; auto-tagging keeps click data accurate.",
        fix: "Link the accounts under Tools → Data manager, and turn on auto-tagging in Account settings.",
      },
    ],
  },
  {
    title: "Targeting and structure",
    checks: [
      {
        id: "geo-presence",
        weight: 3,
        question: "Is location targeting set to people in or regularly in your area (not \"presence or interest\")?",
        why: "\"Presence or interest\" can show ads to people outside your service area who have only searched about it.",
        fix: "In each campaign's Location options, choose \"Presence: People in or regularly in your included locations\".",
      },
      {
        id: "networks",
        weight: 2,
        question: "Are Search Partners and the Display Network switched off in your Search campaigns (unless you tested them)?",
        why: "Display placements in a Search campaign often bring cheap, low-intent clicks that rarely become leads.",
        fix: "In campaign Settings → Networks, untick the Display Network. Keep Search Partners only if its conversions and cost per lead are acceptable.",
      },
      {
        id: "structure",
        weight: 2,
        question: "Are campaigns or ad groups split by service, with budgets set per service?",
        why: "Mixing services in one ad group means generic ads, mixed landing pages and one budget that the cheapest service uses up.",
        fix: "Group keywords by service, give each group its own ads and landing page, and give your most profitable services their own campaign and budget.",
      },
    ],
  },
  {
    title: "Keywords and search terms",
    checks: [
      {
        id: "search-terms",
        weight: 3,
        question: "Do you review the search terms report at least every two weeks?",
        why: "The search terms report shows what people actually typed. Irrelevant searches are one of the most common sources of wasted spend.",
        fix: "Open Insights and reports → Search terms, sort by cost, add irrelevant searches as negative keywords and promising ones as keywords.",
      },
      {
        id: "negatives",
        weight: 2,
        question: "Do you have a negative keyword list for jobs, free, courses, DIY and other searches you never want?",
        why: "Searches like \"SEO jobs\" or \"free website builder\" match service keywords but never become customers.",
        fix: "Create a shared negative keyword list under Tools → Shared library and apply it to every Search campaign.",
      },
      {
        id: "broad-match",
        weight: 2,
        question: "If you use broad match keywords, do those campaigns use Smart Bidding with reliable conversion tracking?",
        why: "Broad match relies on Smart Bidding and conversion signals to stay relevant; without them it can match loosely related searches.",
        fix: "Use phrase and exact match while conversion data is thin, and move to broad match only with conversion-based bidding and regular search term reviews.",
      },
    ],
  },
  {
    title: "Ads and landing pages",
    checks: [
      {
        id: "landing-page",
        weight: 3,
        question: "Do ads send people to a page about that specific service (not your home page)?",
        why: "Visitors who searched for one service and land on a general home page often leave before finding what they wanted.",
        fix: "Point each ad group to the most relevant service or landing page, repeating the promise from the ad in the page headline.",
      },
      {
        id: "mobile-page",
        weight: 2,
        question: "Do those landing pages load quickly on a phone and have a short form or tap-to-call button?",
        why: "Most search clicks come from mobile. Slow pages and long forms lose people who were ready to enquire.",
        fix: "Test the page on your phone and with PageSpeed Insights, compress images, and cut the form to the fields you need at the first step.",
      },
      {
        id: "ads-assets",
        weight: 1,
        question: "Does each ad group have a responsive search ad with specific headlines, plus sitelinks, callouts and a call asset?",
        why: "Specific headlines and assets make ads larger and more relevant, which usually improves click-through rate.",
        fix: "Write headlines that name the service, location and a reason to choose you, and add sitelinks, callouts and a call asset at account level.",
      },
    ],
  },
  {
    title: "Budget, bidding and results",
    checks: [
      {
        id: "bidding",
        weight: 2,
        question: "Does your bid strategy match your data (conversion-based bidding only once conversions are tracked reliably)?",
        why: "Maximise conversions or target CPA without trustworthy conversion data optimises towards noise.",
        fix: "Start with Maximise clicks or manual CPC and a sensible cap while tracking is new, then switch to conversion-based bidding once conversions are reliable.",
      },
      {
        id: "budget-limited",
        weight: 1,
        question: "Have you checked whether your best campaigns are \"Limited by budget\" while weaker ones spend freely?",
        why: "Budget spread evenly across campaigns starves the ones producing leads at the lowest cost.",
        fix: "Compare cost per lead by campaign and move budget from the weakest to the best performers that show \"Limited by budget\".",
      },
      {
        id: "cpl-known",
        weight: 3,
        question: "Do you know your cost per lead, and how many of those leads became customers?",
        why: "Without cost per lead and close rate, you can't tell whether Google Ads is profitable or how much you can afford to spend.",
        fix: "Record the source of every lead, mark which ones become customers, and compare cost per customer with what a customer is worth.",
      },
      {
        id: "account-owner",
        weight: 1,
        question: "Is the Google Ads account owned by your business, with admin access you control?",
        why: "If an agency or freelancer owns the account, you can lose the history and data if you change supplier.",
        fix: "Make sure a business email has admin access. Agencies should be given access through a manager account, never by owning the account.",
      },
    ],
  },
];

export const ALL_CHECKS: AuditCheck[] = AUDIT_SECTIONS.flatMap((s) => s.checks);

const POINTS: Record<Answer, number> = { yes: 1, unsure: 0.5, no: 0 };

export interface AuditResult {
  answered: number;
  total: number;
  score: number; // 0-100 across answered checks
  band: "attention" | "gains" | "solid";
  fixes: AuditCheck[]; // "no" first, then "unsure", heaviest first
}

export function scoreAudit(answers: Record<string, Answer | undefined>): AuditResult {
  let got = 0;
  let possible = 0;
  const no: AuditCheck[] = [];
  const unsure: AuditCheck[] = [];
  for (const check of ALL_CHECKS) {
    const a = answers[check.id];
    if (!a) continue;
    possible += check.weight;
    got += check.weight * POINTS[a];
    if (a === "no") no.push(check);
    if (a === "unsure") unsure.push(check);
  }
  const byWeight = (x: AuditCheck, y: AuditCheck) => y.weight - x.weight;
  const score = possible ? Math.round((got / possible) * 100) : 0;
  return {
    answered: Object.values(answers).filter(Boolean).length,
    total: ALL_CHECKS.length,
    score,
    band: score >= 80 ? "solid" : score >= 50 ? "gains" : "attention",
    fixes: [...no.sort(byWeight), ...unsure.sort(byWeight)],
  };
}

export const BAND_COPY: Record<AuditResult["band"], { title: string; text: string }> = {
  attention: {
    title: "Needs attention",
    text: "Several basics are missing or unknown. Fixing tracking and targeting first usually matters more than any bid or ad change.",
  },
  gains: {
    title: "Solid base, clear gains",
    text: "The foundations are partly there. The fixes below are where to look first for wasted spend.",
  },
  solid: {
    title: "Well set up",
    text: "The basics look covered. Gains from here come from testing ads and landing pages and moving budget to what converts.",
  },
};

export const AD_SPEND_OPTIONS = [
  "Not running ads yet",
  "Under ₹25,000 / month",
  "₹25,000 – ₹1 lakh / month",
  "₹1 lakh – ₹5 lakh / month",
  "₹5 lakh+ / month",
] as const;

export const ACCOUNT_MANAGERS = ["I manage it myself", "An agency or freelancer", "Someone in my team", "Not running ads yet"] as const;
