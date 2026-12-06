import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";

// Next resolves extensionless TS imports; mirror that one import for Node's test runner.
const hook = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "./audit-lead-receipt" && context.parentURL?.endsWith("/lib/analytics.ts")) {
      return next("./audit-lead-receipt.ts", context);
    }
    return next(specifier, context);
  },
});
const {
  trackLeadFormSubmit, trackCheckoutStart, trackChatbotLead, trackAuditRequest,
} = await import("../lib/analytics.ts");
hook.deregister();

let emitted = [];
globalThis.window = { gtag: (...args) => emitted.push(args) };
const lead = id => ({ lead_id: id, is_test: false, replayed: false });
const leadEvents = () => emitted.filter(args => args[1] === "generate_lead");

test("failed, invalid, unknown, test and replay receipts do not count", () => {
  emitted = [];
  for (const receipt of [
    null, {}, { ...lead(1), lead_id: "0" }, { ...lead(1), lead_id: "1abc" },
    { lead_id: 1 }, { ...lead(1), is_test: true }, { ...lead(1), replayed: true },
  ]) assert.equal(trackLeadFormSubmit(receipt, "contact_page"), false);
  assert.deepEqual(emitted, []);
});

test("one confirmed receipt sends one lead event with a distinct offer and no customer fields", () => {
  emitted = [];
  const receipt = { ...lead(2), details_token: "secret", email: "lead@example.com", utm_campaign: "source" };
  assert.equal(trackLeadFormSubmit(receipt, "contact_page:us-property-management", "SEO", undefined, "audit_request", "us_owner_lead_audit"), true);
  assert.equal(trackLeadFormSubmit({ ...receipt, lead_id: "2" }, "contact_page"), false);
  assert.equal(leadEvents().length, 1);
  assert.equal(leadEvents()[0][2].lead_offer, "us_owner_lead_audit");
  assert.deepEqual(emitted.map(args => args[1]), ["generate_lead", "form_submit", "audit_request"]);
  assert.doesNotMatch(JSON.stringify(emitted), /lead_id|secret|lead@example.com|utm_campaign/);
});

test("chatbot and audit use the same receipt guard; checkout stays separate", () => {
  emitted = [];
  trackCheckoutStart();
  trackChatbotLead({ ...lead(3), is_test: true }, true);
  trackAuditRequest({ ...lead(4), replayed: true }, "website_audit");
  assert.deepEqual(emitted.map(args => args[1]), ["begin_checkout"]);
  trackChatbotLead(lead(3), true);
  trackAuditRequest(lead(4), "website_audit");
  assert.equal(leadEvents().length, 2);
  assert.equal(emitted.filter(args => args[1] === "ai_qualified_lead").length, 1);
});

test("configured ad events still require a valid non-test receipt", () => {
  emitted = [];
  const adsKey = "NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL";
  const before = process.env[adsKey];
  process.env[adsKey] = "AW-FIXTURE/mock-label";
  try {
    trackLeadFormSubmit({ ...lead(6), is_test: true }, "contact_page");
    assert.deepEqual(emitted, []);
    trackLeadFormSubmit(lead(6), "contact_page");
    assert.equal(leadEvents().length, 1);
    assert.equal(emitted.filter(args => args[1] === "conversion").length, 1);
  } finally {
    if (before === undefined) delete process.env[adsKey];
    else process.env[adsKey] = before;
  }
});

test("a broken analytics vendor never throws into a successful form", () => {
  window.gtag = () => { throw new Error("vendor unavailable"); };
  assert.doesNotThrow(() => trackLeadFormSubmit(lead(5), "contact_page"));
});
