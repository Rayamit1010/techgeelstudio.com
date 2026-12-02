const test = require("node:test");
const assert = require("node:assert/strict");

test("bounded Gemini attempts and exhausted OpenRouter credits keep the curated fallback", async (t) => {
  const settings = ["GEMINI_API_KEY", "OPENROUTER_API_KEY"];
  const previous = settings.map((name) => process.env[name]);
  settings.forEach((name) => { process.env[name] = "fixture-key"; });
  t.after(() => settings.forEach((name, index) => {
    if (previous[index] === undefined) delete process.env[name];
    else process.env[name] = previous[index];
  }));
  const logs = [], calls = [];
  t.mock.method(console, "warn", (...args) => logs.push(args.join(" ")));
  t.mock.method(global, "setTimeout", (callback) => { callback(); });
  t.mock.method(global, "fetch", async (url, init) => {
    const host = new URL(url).hostname;
    calls.push(host);
    assert.ok(init.signal instanceof AbortSignal);
    assert.equal(init.redirect, "error");
    if (calls.length === 2) return {
      ok: true, json: async () => { throw new DOMException("fixture-sensitive-body", "TimeoutError"); },
    };
    return new Response("fixture-sensitive-body", { status: calls.length === 4 ? 402 : 503 });
  });
  const { getTodayTopic } = require("../topics");
  const date = new Date("2026-12-02T05:30:00Z");
  const context = { date: "2026-12-02", timezone: "Asia/Kolkata", trends: [], events: [], feeds: [] };
  const draft = await getTodayTopic([], null, { date, context });
  assert.equal(draft._source, "bank");
  assert.deepEqual(calls, [
    "generativelanguage.googleapis.com", "generativelanguage.googleapis.com",
    "generativelanguage.googleapis.com", "openrouter.ai",
  ]);
  assert.ok(logs.some((line) => line.includes("timed out")));
  assert.ok(logs.some((line) => line.includes("402")));
  assert.ok(logs.every((line) => !line.includes("fixture-sensitive-body")));
});
