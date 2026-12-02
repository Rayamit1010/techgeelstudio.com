"use client";
import AuditScorecard, { type ScorecardConfig } from "@/components/tools/AuditScorecard";
import { BUSINESS_TYPES, LOCAL_SEO_BANDS, LOCAL_SEO_SECTIONS, LOCATION_COUNTS } from "@/lib/local-seo-audit";

const CONFIG: ScorecardConfig = {
  eyebrow: "Free Local SEO Audit",
  title: "Free Local SEO Audit Scorecard",
  intro:
    "Answer 16 quick questions about your Google Business Profile, reviews, listings, website and tracking, and see why nearby customers might be choosing a competitor, with a clear fix for each gap. It takes about three minutes, needs no login, and your answers stay on this page unless you ask for a review.",
  sections: LOCAL_SEO_SECTIONS,
  bands: LOCAL_SEO_BANDS,
  lead: {
    sourceType: "local_seo_audit",
    serviceInterest: "Local SEO",
    goal: "More leads",
    messageIntro: "Local SEO audit request from the self-audit scorecard.",
    websiteRequired: false,
    text: [{ id: "city", label: "City or area", placeholder: "e.g. Noida Sector 62", required: true }],
    selects: [
      { id: "businessType", label: "Type of business", required: true, options: BUSINESS_TYPES },
      { id: "locations", label: "Number of locations", required: false, options: LOCATION_COUNTS },
    ],
  },
  cta: {
    eyebrow: "Free expert review",
    title: "Want us to review your local presence?",
    body: "Send your details and we'll look at your Google Business Profile, reviews, listings and website the way a nearby customer would, then send you the problems we find and what we'd fix first. We reply within one business day. You never need to share a password.",
    aside: { prefix: "Serving several cities? See our", href: "/services/local-seo/", label: "local SEO service" },
  },
  success: {
    body: "We'll email you within one business day with the next steps for your local SEO review.",
    linkPrefix: "Meanwhile, see how we help",
    href: "/industries/local-businesses/",
    label: "local businesses",
  },
  submitLabel: "Request my free local SEO review →",
  doneText: "Everything you answered is in place. Keep asking for reviews, adding fresh photos and building pages for more services or areas.",
};

export default function LocalSeoAuditClient() {
  return <AuditScorecard config={CONFIG} />;
}
