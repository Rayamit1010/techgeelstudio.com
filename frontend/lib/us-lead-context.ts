const topics = {
  "us-business": "U.S. business services",
  "us-property-management": "U.S. property management marketing",
  "us-property-maintenance": "U.S. property maintenance marketing",
} as const;

export type USLeadTopic = keyof typeof topics;

export const US_INDUSTRY_AUDITS = {
  "us-property-management": "Owner Lead Audit",
  "us-property-maintenance": "Quote & Contract Pipeline Audit",
} as const satisfies Partial<Record<USLeadTopic, string>>;

export const US_INDUSTRY_AUDIT_REQUEST = "industry-audit";

export function usIndustryAudit(topic: string | null, request: string | null): string {
  if (request !== US_INDUSTRY_AUDIT_REQUEST || !topic || !Object.hasOwn(US_INDUSTRY_AUDITS, topic)) return "";
  return US_INDUSTRY_AUDITS[topic as keyof typeof US_INDUSTRY_AUDITS];
}

// This describes the page a prospect came from, not their verified country.
// Keep it separate from campaign attribution; don't use UTMs for internal links.
export function usLeadContext(value: string | null): string {
  if (!value || !Object.hasOwn(topics, value)) return "";
  return topics[value as USLeadTopic];
}

const timeZones = {
  et: "Eastern (ET)",
  ct: "Central (CT)",
  mt: "Mountain (MT)",
  pt: "Pacific (PT)",
  ak: "Alaska (AKT)",
  hi: "Hawaii (HST)",
} as const;
export const US_TIME_ZONES = Object.entries(timeZones);
export function usLeadTimeZone(value: string): string {
  return Object.hasOwn(timeZones, value) ? timeZones[value as keyof typeof timeZones] : "";
}
export function isUsdQuoteRequest(value: string | null): boolean {
  return value === "usd-quote";
}
