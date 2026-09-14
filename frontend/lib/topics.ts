import topicRules from "@/lib/topic-rules.json";

/**
 * The service a blog post belongs to, from its title and target keyword.
 * Shared with the build-time generator so a post and its service page always
 * agree on the pairing.
 */
export function serviceSlugForPost(title: string, targetKeyword?: string | null): string | null {
  const text = ` ${`${title} ${targetKeyword ?? ""}`.toLowerCase()} `;
  const rule = topicRules.rules.find((r) => r.terms.some((t) => text.includes(t)));
  return rule ? rule.service : null;
}

/** Map service-page slugs that share one topic onto the rule's service. */
export const SERVICE_TOPIC_ALIASES: Record<string, string> = {
  ppc: "google-ads",
  "ai-agents": "ai-automation",
  "ai-marketing": "ai-automation",
  "cms-development": "web-development",
  "ui-ux": "web-design",
};
