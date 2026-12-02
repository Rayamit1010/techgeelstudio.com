// Internal release checklist, deliberately not imported into a public route.
// Existing gallery images do not establish approval for a new case study.
export interface CaseStudyEvidence {
  scopeEvidence: string;
  screenshotOwnerAndPermission: string;
  clientPublicationApproval: string;
  approvedScreenshot: string;
  evidenceDate: string;
  publishedOutcome?: { value: string; baseline: string; period: string; attribution: string };
}
export const candidateCaseStudies = [
  { slug: "opulent-echoes", publicGalleryScopeOnly: "Shopify storefront", state: "unapproved" },
  { slug: "monk-mei", publicGalleryScopeOnly: "Shopify storefront", state: "unapproved" },
] as const;
