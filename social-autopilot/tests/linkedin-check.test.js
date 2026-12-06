const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { check, linkedinVersion } = require("../linkedin-check");

const env = { LINKEDIN_TOKEN: "synthetic-token", LINKEDIN_ORG_ID: "12345" };
const author = "urn:li:organization:12345";

test("checks only the configured Page with one no-redirect GET and reports no Page data", async () => {
  let requests = 0;
  const result = await check(env, async (input, options) => {
    requests++;
    const url = new URL(input);
    assert.equal(url.origin + url.pathname, "https://api.linkedin.com/rest/posts");
    assert.equal(url.searchParams.get("author"), author);
    assert.equal(url.searchParams.get("q"), "author");
    assert.equal(url.searchParams.get("count"), "1");
    assert.equal(options.method, "GET");
    assert.equal(options.redirect, "error");
    assert.equal(options.headers.Authorization, "Bearer synthetic-token");
    assert.equal(options.headers["LinkedIn-Version"], linkedinVersion({}));
    return Response.json({ elements: [{ author, commentary: "never displayed", id: "private-id" }] });
  });
  assert.equal(requests, 1);
  assert.deepEqual(result, { ok: true, status: "page_posts_read_verified", version: "202608" });
});

test("does not make calls for missing token, malformed organization or malformed API version", async () => {
  for (const [overrides, expected] of [
    [{ LINKEDIN_TOKEN: "" }, "configuration_missing"],
    [{ LINKEDIN_ORG_ID: "not-reviewed" }, "configuration_missing"],
    [{ LINKEDIN_VERSION: "202699" }, "invalid_version"],
  ]) {
    assert.equal((await check({ ...env, ...overrides }, () => assert.fail("external call"))).status, expected);
  }
});

test("publishing authorization is not inferred from an empty or readable list", async () => {
  const result = await check({ ...env, LINKEDIN_VERSION: "202609" }, async () => Response.json({ elements: [] }));
  assert.equal(result.version, "202609");
  assert.equal(result.status, "page_posts_read_verified");
  assert.equal(result.write, undefined);
});

test("classifies API rejections without showing response bodies or secret error text", async () => {
  for (const [status, label] of [[401, "token_rejected"], [403, "read_not_authorized"], [426, "version_not_supported"], [429, "rate_limited"], [500, "http_error"]]) {
    const result = await check(env, async () => new Response("should not be read", { status }));
    assert.deepEqual(result, { ok: false, status: label, http: status, version: "202608" });
  }
  const failed = await check(env, async () => { throw new Error("synthetic-token"); });
  assert.deepEqual(failed, { ok: false, status: "transport_error", version: "202608" });
});

test("does not verify invalid JSON or another Page", async () => {
  for (const response of [new Response("not JSON"), Response.json({ elements: [{ author: "urn:li:organization:54321" }] })]) {
    const result = await check(env, async () => response);
    assert.equal(result.ok, false);
    assert.equal(result.status, "unexpected_response");
  }
});

test("manual lookup disables publishing and only its own check receives LinkedIn inputs", () => {
  const workflow = fs.readFileSync(path.join(__dirname, "../../.github/workflows/daily-social.yml"), "utf8");
  assert.match(workflow, /Check LinkedIn Page \(read-only\)\n\s+if: .*inputs.check_linkedin/);
  assert.match(workflow, /run: node linkedin-check.js/);
  assert.match(workflow, /Publish daily post\n\s+if: .* !inputs.check_meta && !inputs.check_linkedin/);
  assert.match(workflow, /Install paramiko[^\n]+\n\s+if: .* !inputs.check_linkedin/);
});
