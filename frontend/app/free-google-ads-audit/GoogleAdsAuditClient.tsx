"use client";
import AuditScorecard, { type ScorecardConfig } from "@/components/tools/AuditScorecard";
import { ACCOUNT_MANAGERS, AD_SPEND_OPTIONS, AUDIT_SECTIONS, BAND_COPY } from "@/lib/google-ads-audit";

const CONFIG: ScorecardConfig = {
  eyebrow: "Free Google Ads Audit",
  title: "Free Google Ads Audit Scorecard",
  intro:
    "Answer 16 quick questions about your Google Ads account and see where money is most likely being wasted, with a clear fix for each gap. It takes about three minutes, needs no login, and your answers stay on this page unless you ask us to review your account.",
  sections: AUDIT_SECTIONS,
  bands: BAND_COPY,
  lead: {
    sourceType: "google_ads_audit",
    serviceInterest: "Google Ads / PPC",
    goal: "Google Ads",
    messageIntro: "Google Ads audit request from the self-audit scorecard.",
    websiteRequired: true,
    selects: [
      { id: "spend", label: "Monthly Google Ads spend", required: true, options: AD_SPEND_OPTIONS },
      { id: "manager", label: "Who manages the account?", required: false, options: ACCOUNT_MANAGERS },
    ],
  },
  cta: {
    eyebrow: "Free expert review",
    title: "Want us to check the account itself?",
    body: "Send your details and we'll review your Google Ads account for tracking, targeting, search terms and landing pages, then send you the problems we find and what we'd fix first. We reply within one business day to arrange read-only access. You never need to share your password.",
    aside: { prefix: "Prefer to plan a budget first? Try the", href: "/free-ppc-budget-template/", label: "free PPC budget calculator" },
  },
  success: {
    body: "We'll email you within one business day to arrange read-only access to your account.",
    linkPrefix: "Meanwhile, see how we run",
    href: "/services/google-ads/",
    label: "Google Ads management",
  },
  submitLabel: "Request my free Google Ads audit →",
  doneText: "Everything you answered is in place. Keep reviewing search terms and moving budget to what converts.",
};

export default function GoogleAdsAuditClient() {
  return <AuditScorecard config={CONFIG} />;
}
