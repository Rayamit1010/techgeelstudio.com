const topics = {
  "us-business": "U.S. business services",
  "us-property-management": "U.S. property management marketing",
  "us-property-maintenance": "U.S. property maintenance marketing",
} as const;

export type USLeadTopic = keyof typeof topics;

// This describes the page a prospect came from, not their verified country.
// Keep it separate from campaign attribution; don't use UTMs for internal links.
export function usLeadContext(value: string | null): string {
  if (!value || !Object.hasOwn(topics, value)) return "";
  return topics[value as USLeadTopic];
}
