"use strict";

// Reuse the existing marketing pipeline's curated campaigns and proof rules.
// This entry point deliberately does not load topics.js, index.js or a publisher.
const { brandBrief } = require("../../social-autopilot/brand");
const { serviceTopic, campaignFor } = require("../../social-autopilot/service-campaigns");
const { qualityIssues } = require("../../social-autopilot/content-quality");

const [, , service, audience] = process.argv;
try {
  const topic = serviceTopic(service, audience);
  const campaign = campaignFor(topic);
  const issues = qualityIssues(topic);
  if (!campaign || !topic.captions?.linkedin) issues.push("Missing campaign draft");
  const title = campaign?.service;
  const buyer = campaign?.industry;
  const gain = topic.points[0];
  if (!title || !buyer || !gain) issues.push("Missing buyer, service or specific takeaway");
  process.stdout.write(JSON.stringify({
    service, audience, buyer, headline: topic.headline, information_gain: gain,
    distribution: "shareable",
    evidence: { type: "illustrative", verified_claims: 0 },
    linkedin_draft: topic.captions?.linkedin,
    brand_brief: brandBrief(),
    quality_issues: issues,
  }));
} catch {
  console.error("Could not prepare the selected TechGeekStudio campaign.");
  process.exitCode = 1;
}
