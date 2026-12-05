import type { LEAD_SERVICES } from "./cta";
import { LEAD_TIMELINES } from "./chat-qualify";

type Service = (typeof LEAD_SERVICES)[number];
type Timeline = (typeof LEAD_TIMELINES)[number];
type Link = { label: string; href: string };
type Path = {
  service: Service; title: string; next: string; measure: string;
  links: readonly Link[];
};
const fiveStar = { label: "See the 5 Star Property Management case study", href: "/portfolio/5-star-property-management-el-paso/" } as const;
export const PROJECT_GOALS = [
  {
    id: "discover", label: "Get found in search", icon: "01",
    question: "What’s getting in the way?",
    options: [
      { id: "maps", label: "We don't appear in local searches", service: "Local SEO", title: "Start with local search visibility",
        next: "Pick your most important service area and check whether Google shows a matching service page and business profile. Fix any gaps before expanding to more locations.",
        measure: "Calls and enquiry forms from local search, not rankings alone.",
        links: [{ label: "Explore Local SEO services", href: "/services/local-seo/" }, { label: "Try the website audit", href: "/free-website-audit/" }] },
      { id: "poor-leads", label: "We get traffic, but few good enquiries", service: "Lead Generation", title: "Find where qualified leads drop off",
        next: "Start with your highest-traffic service page. Check who lands there, who reaches the enquiry form, and whether those enquiries match the customers you want.",
        measure: "Qualified enquiries by landing page and source.",
        links: [{ label: "Explore lead generation", href: "/services/lead-generation/" }, { label: "See conversion tracking services", href: "/services/conversion-tracking/" }] },
    ],
  },
  {
    id: "ads", label: "Make ads work harder", icon: "02",
    question: "What worries you most about ads?",
    options: [
      { id: "measurement", label: "I’m not sure what ads are driving", service: "Google Ads / PPC", title: "Check the tracking before buying more traffic",
        next: "Trace a real enquiry from the ad click to the CRM. Confirm forms and calls are counted once, then compare campaigns by the quality of their enquiries.",
        measure: "Cost per qualified enquiry by campaign.",
        links: [{ label: "Explore conversion tracking", href: "/services/conversion-tracking/" }, { label: "See the Google Ads audit", href: "/free-google-ads-audit/" }] },
      { id: "launch", label: "We need to launch or rebuild campaigns", service: "Google Ads / PPC", title: "Run one focused campaign first",
        next: "Choose one high-intent offer and one dedicated landing page. Exclude searches from people who want a different service and agree how leads will be judged before launch.",
        measure: "Qualified enquiries and spend per qualified enquiry, rather than clicks alone.",
        links: [{ label: "Explore Google Ads services", href: "/services/google-ads/" }] },
    ],
  },
  {
    id: "website", label: "Improve a website or store", icon: "03",
    question: "What should the site do better?",
    options: [
      { id: "website-flow", label: "Turn more visits into enquiries", service: "Website Design & Development", title: "Improve the page that should generate enquiries",
        next: "Review the main offer, proof and contact path on mobile before committing to a full redesign. Test whether a visitor can understand the offer and contact you quickly.",
        measure: "Completed enquiries per visit to the main service page.",
        links: [{ label: "Explore website development", href: "/services/web-development/" }, { label: "Try the website audit", href: "/free-website-audit/" }] },
      { id: "store", label: "Make it easier to buy online", service: "Shopify / Ecommerce", title: "Fix the biggest friction point in the buying journey",
        next: "Follow the most-used product page through to checkout on mobile. Check where shoppers leave before choosing a redesign or rebuild.",
        measure: "Completed purchases and drop-off from product page to checkout.",
        links: [{ label: "Explore Shopify development", href: "/services/shopify/" }, { label: "Browse selected e-commerce work", href: "/portfolio/" }] },
    ],
  },
  {
    id: "operations", label: "Automate manual work", icon: "04",
    question: "Which job causes the most friction?",
    options: [
      { id: "followup", label: "Leads get missed or followed up late", service: "AI Automation & Chatbots", title: "Automate lead handoff, not the entire sales process",
        next: "Map one path from website enquiry to the person who owns follow-up. Define what should trigger a reminder and what should stay with a human.",
        measure: "Time to first follow-up and the share of enquiries with an owner.",
        links: [{ label: "Explore workflow automation", href: "/services/ai-automation/" }] },
      { id: "crm", label: "Our team tracks work across spreadsheets", service: "CRM Development", title: "Design a small shared pipeline first",
        next: "List the stages, owners and fields the team actually needs. Pilot one pipeline before building dashboards or replacing every spreadsheet.",
        measure: "Unassigned records, missed follow-ups and time spent on manual updates.",
        links: [{ label: "Explore custom CRM development", href: "/services/crm/" }, { label: "Explore dashboard development", href: "/services/dashboard-development/" }] },
    ],
  },
] as const satisfies readonly { id: string; label: string; icon: string; question: string; options: readonly (Path & { id: string; label: string })[] }[];

export type ProjectPlan = {
  goal: string; blocker: string; timeline: Timeline; service: Service; title: string; next: string; measure: string;
  links: readonly Link[];
};

export function buildMonicaProjectPlan(goal: string, blocker: string, timeline: string, pathname: string): ProjectPlan | null {
  const track = PROJECT_GOALS.find(x => x.id === goal);
  const option = track?.options.find(x => x.id === blocker);
  const when = LEAD_TIMELINES.find(x => x === timeline);
  if (!track || !option || !when) return null;
  const property = /\/industries\/property-management(?:\/|$)/.test(pathname);
  const maintenance = /\/industries\/property-maintenance(?:\/|$)/.test(pathname);
  const acquisition = goal === "discover" || goal === "ads";
  return {
    goal: track.label, blocker: option.label, timeline: when, title: option.title, service: option.service,
    next: property && acquisition ? "Separate property-owner enquiries from tenant requests on your website. " + option.next
      : maintenance && acquisition ? "Create a clear path for commercial maintenance quotes, separate from service requests. " + option.next : option.next,
    measure: property && acquisition ? "Qualified property-owner enquiries, tracked separately from tenant contacts."
      : maintenance && acquisition ? "Qualified commercial maintenance enquiries, tracked separately from tenant service requests." : option.measure,
    links: property && acquisition ? [...option.links, fiveStar]
      : maintenance && acquisition ? [...option.links, { label: "See property maintenance marketing services", href: "/industries/property-maintenance/" }] : option.links,
  };
}

export function monicaProjectSummary(plan: ProjectPlan): string {
  return [
    "Goal: " + plan.goal,
    "Main obstacle: " + plan.blocker,
    "Timing: " + plan.timeline,
    "Recommended service: " + plan.service,
    "First step: " + plan.next,
    "Track: " + plan.measure,
  ].join("\n");
}
