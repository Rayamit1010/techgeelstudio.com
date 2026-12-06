// Run against the local static build only. The browser aborts all external requests.
// Set PLAYWRIGHT_MODULE to a locally installed Playwright or Playwright Core module.
import assert from "node:assert/strict";
import fs from "node:fs";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.AUDIT_BASE_URL || "http://127.0.0.1:8765";
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/, "Browser fixtures must target loopback only");
const audits = [
  ["property-management", "Owner Lead Audit"],
  ["property-maintenance", "Quote & Contract Pipeline Audit"],
];

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN, headless: true });
  const accepted = [];
  try {
    for (const width of [390, 1440]) {
      for (const [topic, audit] of audits) {
        if (process.env.AUDIT_CASE && process.env.AUDIT_CASE !== `${width}:${topic}`) continue;
        const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
        let first = true;
        const isTest = topic === "property-maintenance" && width === 390;
        const isReplay = topic === "property-management" && width === 390;
        await context.route("**/*", async (route) => {
          const url = new URL(route.request().url());
          if (url.hostname === "challenges.cloudflare.com") {
            return route.fulfill({ contentType: "application/javascript", body: "window.turnstile={render:(el, opts)=>{opts.callback('LOCAL-QA-ONLY');return 'qa'}, remove:()=>{}};" });
          }
          if (url.origin !== base) return route.abort();
          if (url.pathname === "/api/leads" && route.request().method() === "POST") {
            const payload = route.request().postDataJSON();
            if (first) {
              first = false;
              return route.fulfill({ status: 503, json: { message: "Local retry test" } });
            }
            accepted.push({ audit, payload });
            return route.fulfill({ status: 201, json: { lead_id: 24, details_token: "fixture", is_test: isTest, replayed: isReplay } });
          }
          if (route.request().method() !== "GET" && route.request().method() !== "HEAD") return route.abort();
          return route.continue();
        });
        const page = await context.newPage();
        await page.goto(base + "/industries/" + topic + "/?utm_source=qa&utm_medium=test&utm_campaign=audit_handoff&utm_content=variant");
        const links = page.getByRole("link", { name: new RegExp("Request .*" + audit.replace("&", "[&]")) });
        assert.equal(await links.count(), 3);
        const quote = await page.getByRole("link", { name: "Request a scoped quote in USD" }).getAttribute("href");
        assert.match(quote, /request=usd-quote$/);
        await links.first().click();
        await page.waitForURL("**/contact/?topic=us-" + topic + "&request=industry-audit#strategy-call");
        await page.getByRole("heading", { name: "Request the " + audit }).waitFor();
        const form = page.locator("#strategy-call .contact-form");
        await form.getByLabel("Your Name").fill("Local QA");
        await form.getByLabel("Email Address").fill("local-audit@example.com");
        await form.locator("#contact-goal").selectOption({ index: 1 });
        await form.locator("#contact-time-zone").selectOption("ct");
        await form.getByRole("button", { name: "Send My Audit Request" }).click();
        await form.getByRole("alert").filter({ hasText: "Local retry test" }).waitFor();
        assert.equal(await form.getByLabel("Your Name").inputValue(), "Local QA");
        const conversions = () => page.evaluate(() => (window.dataLayer || [])
          .map(entry => Array.from(entry))
          .filter(entry => entry[0] === "event" && entry[1] === "generate_lead"));
        assert.deepEqual(await conversions(), []);
        await form.getByRole("button", { name: "Send My Audit Request" }).click();
        await page.getByText("We received your " + audit + " request.", { exact: true }).waitFor({ state: "attached" });
        const { payload } = accepted.at(-1);
        assert.ok(payload.message.split("\n").includes("Audit requested: " + audit));
        assert.ok(payload.message.includes("Preferred U.S. time zone: Central (CT)"));
        assert.equal(payload.quote_currency, undefined);
        assert.equal(payload.source_type, "contact_form");
        assert.equal(payload.turnstile_token, "LOCAL-QA-ONLY");
        assert.equal(payload.utm_source, "qa");
        assert.equal(payload.utm_content, "variant");
        assert.equal(payload.landing_page, "/industries/" + topic + "/");
        const ga = await conversions();
        assert.equal(ga.length, isTest || isReplay ? 0 : 1);
        if (ga.length) {
          assert.equal(ga[0][2].lead_offer, topic === "property-management" ? "us_owner_lead_audit" : "us_maintenance_pipeline_audit");
          assert.equal(ga[0][2].event_label, "contact_page:us-" + topic);
          assert.doesNotMatch(JSON.stringify(ga), /Local QA|local-audit@example.com|lead_id|utm_|client_id|details_token/i);
        }
        if (process.env.AUDIT_EVENTS_ONLY === "1") {
          await context.close();
          console.log(`PASS ${width}px: ${audit}; retry, CRM attribution and GA4 receipt/offer`);
          continue;
        }
        await page.getByText("We received your " + audit + " request.", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Skip", exact: true }).click();
        await page.getByRole("heading", { name: "We received your " + audit + " request." }).waitFor();
        await page.goto(base + quote);
        await page.getByRole("heading", { name: "Request a USD Quote" }).waitFor();
        await page.goto(base + "/contact/?topic=us-property-management");
        await page.getByRole("heading", { name: "Request Your Strategy Call" }).waitFor();
        await page.getByLabel("Preferred U.S. time zone").waitFor();
        await page.goto(base + "/contact/?topic=constructor&request=industry-audit");
        await page.getByRole("heading", { name: "Request Your Strategy Call" }).waitFor();
        assert.equal(await page.getByRole("heading", { name: /Request the .*Audit/ }).count(), 0);
        await page.getByText("What can Monica, TechGeekStudio's website assistant, do?", { exact: true }).waitFor();
        assert.equal(await page.getByText("What is Alex", { exact: false }).count(), 0);
        await context.close();
        console.log(`PASS ${width}px: ${audit}; retry, CRM attribution, GA4 receipt and offer, quote and generic flows, FAQ`);
      }
    }
    assert.ok(accepted.length > 0, "No matching audit case");
    if (process.env.AUDIT_CAPTURE) fs.writeFileSync(process.env.AUDIT_CAPTURE, JSON.stringify(accepted));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
