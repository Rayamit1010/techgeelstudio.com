import test from "node:test";
import assert from "node:assert/strict";
import { allowMetaQuery, metaPublicPath, createMetaPageViewTracker, metaMeasurementPayload, writeMetaConsent } from "../lib/meta-measurement.ts";

test("only public acquisition routes produce PageView", () => {
  for (const path of ["/", "/us/", "/industries/property-management/", "/industries/property-maintenance/", "/blog/a-post", "/contact/", "/free-website-audit", "/services/seo", "/tools/website-cost-calculator"]) {
    assert.ok(metaPublicPath(path), path);
  }
  for (const path of ["/dashboard/leads/1", "/portal", "/login/", "/checkout", "/api/leads", "/privacy-policy", "/contact?email=private", "//other.com", "/blog/%2Fauth"]) {
    assert.equal(metaPublicPath(path), null, path);
  }
});

test("client navigation emits only on consented changes and ignores duplicate runs", () => {
  const seen = [], send = (p) => seen.push(p), next = createMetaPageViewTracker();
  next("/us/", false, send);
  next("/us", true, send);
  next("/us/", true, send);
  next("/industries/property-management/", true, send);
  next("/dashboard", true, send);
  next("/contact", false, send);
  next("/contact", true, send);
  assert.deepEqual(seen, ["/us", "/industries/property-management", "/contact"]);
});

test("lead data can be shared only while measurement is allowed", () => {
  const state = new Map();
  globalThis.window = {localStorage: { getItem: (k) => state.get(k), setItem: (k,v) => state.set(k,v) },location:{pathname:"/contact/"}};
  try {
    assert.deepEqual(metaMeasurementPayload(), {});
    writeMetaConsent("yes");
    assert.deepEqual(metaMeasurementPayload(), {meta_consent:true,meta_path:"/contact"});
    window.location.pathname="/checkout/";
    assert.deepEqual(metaMeasurementPayload(), {meta_consent:true,meta_path:"/checkout"});
    window.location.pathname="/portal/abc";
    assert.deepEqual(metaMeasurementPayload(), {});
    writeMetaConsent("no");
    window.location.pathname="/contact";
    assert.deepEqual(metaMeasurementPayload(), {});
  } finally { delete globalThis.window; }
});

test("SDK will not be enabled on URLs with arbitrary query values", () => {
  assert.ok(allowMetaQuery("?utm_source=meta&utm_content=proof&fbclid=click_123"));
  assert.ok(allowMetaQuery("?topic=us-property-management&request=usd-quote"));
  assert.equal(allowMetaQuery("?email=private"), false);
  assert.equal(allowMetaQuery("?utm_content=personal%40example.com"), false);
});

test("matching cookies are only used for opted-in lead submissions", () => {
  const state = new Map();
  globalThis.window = {localStorage: { getItem: (k) => state.get(k), setItem: (k,v) => state.set(k,v) },location:{pathname:"/contact"}};
  globalThis.document = {cookie: "_fbc=fb.1.1764936000000.click_a; _fbp=arbitrary@email.example"};
  try {
    assert.deepEqual(metaMeasurementPayload(true), {});
    writeMetaConsent("yes");
    assert.deepEqual(metaMeasurementPayload(), {meta_consent:true,meta_path:"/contact"});
    assert.deepEqual(metaMeasurementPayload(true), {meta_consent:true,meta_path:"/contact",meta_fbc:"fb.1.1764936000000.click_a"});
  } finally { delete globalThis.window; delete globalThis.document; }
});
