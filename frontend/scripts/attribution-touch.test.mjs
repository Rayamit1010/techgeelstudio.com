import assert from "node:assert/strict";
import test from "node:test";
import { createAttributionTracker } from "../lib/attribution-touch.ts";
const host = "https://techgeekstudio.com";
function driver({ noStorage = false } = {}) {
  const scopes = { localStorage: new Map(), sessionStorage: new Map() };
  const input = {href: host + "/industries/property-management/?utm_source=meta&utm_medium=paid_social&utm_campaign=tx_pm_ab&utm_content=proof&fbclid=click_a&personal=ignored",referrer: "https://l.facebook.com/redirect?private=yes",storage(name) {
    if (noStorage) throw new Error("unavailable");
    return {getItem: (k) => scopes[name].get(k) ?? null,setItem:(k,v)=>scopes[name].set(k,v)};
  }};
  return {input, freshDoc: () => createAttributionTracker(() => input)};
}

test("external document referrer does not overwrite a Meta ad touch at the quote form", () => {
  const {input, freshDoc} = driver(), tr = freshDoc();
  tr.capture();
  input.href = host + "/contact/?topic=us-property-management&request=usd-quote";
  tr.capture();
  const lead = tr.report();
  assert.equal(lead.utm_content, "proof");
  assert.equal(lead.fbclid, "click_a");
  assert.equal(lead.landing_page, "/industries/property-management/");
  assert.equal(lead.referrer, "https://l.facebook.com");
});

test("same-site hard navigation preserves campaign; subsequent variant only updates latest", () => {
  const {input, freshDoc} = driver();
  freshDoc().capture();
  input.href = host + "/contact/";
  input.referrer = host + "/industries/property-management/";
  assert.equal(freshDoc().report().utm_content, "proof");
  input.href = host + "/us/?utm_source=meta&utm_medium=paid_social&utm_campaign=tx_pm_ab&utm_content=audit";
  input.referrer = "https://instagram.com/";
  const lead = freshDoc().report();
  assert.equal(lead.utm_content, "audit");
  assert.equal(lead.first_landing_page, "/industries/property-management/");
  assert.equal(lead.fbclid, undefined);
});

test("blocked storage preserves the touch in memory for client navigation", () => {
  const {input,freshDoc} = driver({noStorage:true}), tr = freshDoc();
  tr.capture();
  input.href = host + "/contact/";
  assert.equal(tr.report().utm_campaign, "tx_pm_ab");
});
