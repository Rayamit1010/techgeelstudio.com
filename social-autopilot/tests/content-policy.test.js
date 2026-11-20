const test = require("node:test"), assert = require("node:assert/strict");
const { qualityIssues, captionIssues, platformCaptions, fallbackTopic } = require("../content-quality");
const { cleanSocialCopy, offerForTopic } = require("../content-policy");
const { brandBrief, BRAND } = require("../brand");
test("AI brief excludes seeded client proof, metrics and unapproved promises", () => {
  const brief = brandBrief();
  assert.deepEqual(BRAND.proof, {});
  assert.doesNotMatch(brief, /Opulent Echoes|Monk|20\+ projects|16 cities|24.hour response|90.day roadmap|no lock.in/);
  assert.match(brief, /no client names/);
});
test("proof checks apply to creative rows and final captions, not only the main body", () => {
  const t = fallbackTopic();
  assert.ok(qualityIssues({ ...t, points: ["20+ projects delivered", ...t.points.slice(1)] }).includes("business statistic requires approved evidence"));
  assert.ok(captionIssues({ ...t, captions: { facebook: "Our clients saw better leads from Opulent Echoes." } }, ["facebook"]).length);
  assert.ok(qualityIssues({ ...t, caption: "Our service includes no lock-in contracts." }).length);
  assert.ok(captionIssues({ ...t, captions: { instagram: "Guaranteed leads with 99% growth" } }, ["instagram"]).length);
  assert.deepEqual(captionIssues({ ...t, captions: { facebook: "Read the guide: https://example.org/2026%20guide" } }, ["facebook"]), []);
});
test("malformed content returns actionable issues instead of crashing the gate", () => {
  for (const topic of [null, [], "draft", { headline: 123, points: {} }, { points: "one two three" }]) assert.ok(qualityIssues(topic).length);
});
test("offers match the service and never assume a verified Instagram bio link", () => {
  for (const [category, key, label] of [["Google Ads", "ads", "advertising"], ["AI Automation", "automation", "workflow"], ["Landing Pages", "web", "website"], ["Local SEO", "seo", "SEO"], ["Email Delivery", "email", "email"], ["Short Video", "content", "content"]]) {
    const t = { ...fallbackTopic(), category, headline: category };
    assert.equal(offerForTopic(t).key, key);
    const c = platformCaptions(t);
    assert.match(c.facebookComment, new RegExp(label));
    assert.match(c.facebookComment, /\/contact\/\?utm_source=facebook/);
    assert.doesNotMatch(c.instagram, /link in bio|free audit|24.hour/);
  }
});
test("removing an imported URL drops its sentence instead of leaving a broken CTA", () => {
  assert.equal(cleanSocialCopy("Check your form. Get an audit at https://example.com.\nTrack the next reply."), "Check your form. \nTrack the next reply.");
  assert.equal(cleanSocialCopy("Contact us at techgeekstudio.com/contact/"), "");
});
test("final payload checks enforce actual platform length, missing captions and placeholders", () => {
  const t = fallbackTopic();
  assert.ok(captionIssues({ ...t, captions: { instagram: "x".repeat(2201) } }, ["instagram"]).some(x => x.includes("limit")));
  assert.ok(captionIssues({ ...t, captions: { facebook: "[Insert client result]" } }, ["facebook"]).some(x => x.includes("placeholder")));
  assert.ok(captionIssues({ ...t, captions: {} }, ["instagram"]).some(x => x.includes("missing")));
  assert.ok(captionIssues({ ...t, captions: { facebook: "Get an audit at" } }, ["facebook"]).some(x => x.includes("incomplete")));
});
test("X captions reserve room for their full tracking URL and do not break long hooks", () => {
  const c = platformCaptions({ ...fallbackTopic(), hook: "A useful hook with several words ".repeat(15), _blogSlug: "long-guide-".repeat(9) });
  assert.ok([...c.twitter].length <= 280);
  assert.match(c.twitter, /utm_source=twitter/);
});
test("every curated fallback passes the final per-platform caption gate", () => {
  const platforms = ["facebook", "instagram", "linkedin", "threads", "twitter", "youtube"];
  for (let day = 1; day <= 28; day++) {
    const t = fallbackTopic([], { date: new Date(`2026-02-${String(day).padStart(2,"0")}T12:00:00Z`) });
    t.captions = platformCaptions(t);
    assert.deepEqual(captionIssues(t, platforms), [], t.headline);
  }
});
test("Facebook Reel copy puts the destination in its caption without a false first-comment CTA", () => {
  const c = platformCaptions({ ...fallbackTopic(), category: "Local SEO", headline: "Local SEO" });
  assert.doesNotMatch(c.facebookReel, /first comment/);
  assert.match(c.facebookReel, /Discuss your SEO goals: https:\/\/techgeekstudio.com\/contact\//);
  assert.match(c.facebook, /first comment/);
  assert.ok(captionIssues({ captions: { facebook: "Useful post", facebookComment: "[Insert link]" } }, ["facebook"]).some(x=>x.includes("placeholder")));
});
