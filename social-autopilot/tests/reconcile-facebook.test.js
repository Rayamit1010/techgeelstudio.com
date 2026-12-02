const test = require("node:test");
const assert = require("node:assert/strict");
const { audit, dates, makeProvider } = require("../reconcile-facebook");
const range = { from: "2026-11-21", to: "2026-11-26" };
const json = data => Response.json(data);
test("dates validate and cap report size", () => {
  assert.equal(dates(range.from, range.to).length, 6);
  for (const args of [["2026-02-30","2026-03-01"], ["2026-11-27","2026-11-21"], ["2026-01-01","2026-02-01"]]) assert.throws(() => dates(...args));
});
test("offline journal reports missing, duplicate, held and confirmed rows without mutation", async () => {
  const history = [
    { date: "2026-11-21", fbId: "123" },
    { date: "2026-11-22", facebookReelId: "456", platformResults: { facebook: { status: "unknown" } } },
    { date: "2026-11-23", platformResults: { facebook: { status: "publishing" } } },
    { date: "2026-11-24" }, { date: "2026-11-24" },
    { date: "2026-11-25", platformResults: { facebook: { status: "skipped" } } },
  ];
  const before = JSON.stringify(history);
  const report = await audit(history, range);
  assert.deepEqual(report.rows.map(r => r.outcome), ["journal_recorded_id","lookup_required","no_usable_reel_id_manual_review","duplicate_journal_date","journal_skipped","missing_journal_date"]);
  assert.equal(JSON.stringify(history), before);
});
test("provider reads only expected Page and matching video owner, never exposes credentials", async () => {
  const calls = [];
  const fetchImpl = async (url, opts) => {
    calls.push({ url, opts });
    return calls.length === 1 ? json({ data: [{ id: "11", access_token: "secret-page" }] }) :
      json({ id: "456", from: { id: "11" }, status: { publishing_phase: { status: "complete", publish_status: "published" } } });
  };
  const lookup = await makeProvider({ pageId: "11", token: "secret-user", fetchImpl });
  const report = await audit([{ date: range.from, facebookReelId: "456" }], { ...range, lookup });
  assert.equal(report.rows[0].outcome, "provider_reported_published");
  assert.equal(calls.length, 2);
  assert.ok(calls.every(c => c.opts.method === "GET" && c.opts.redirect === "error" && !c.url.includes("secret")));
  assert.ok(!JSON.stringify(report).includes("secret"));
});
test("wrong Page blocks lookup; wrong owner cannot confirm publication", async () => {
  await assert.rejects(makeProvider({ pageId: "11", token: "test", fetchImpl: async () => json({ data: [{ id: "22", access_token: "other" }] }) }), /not uniquely verified/);
  let n = 0;
  const lookup = await makeProvider({ pageId: "11", token: "test", fetchImpl: async () => ++n === 1 ? json({ data: [{ id: "11", access_token: "page" }] }) : json({ id: "456", from: { id: "22" }, status: { publishing_phase: { status: "complete", publish_status: "published" } } }) });
  assert.equal((await lookup("456")).outcome, "identity_unverified");
});
test("provider rejection and errors stay unresolved, no retry or leak", async () => {
  let n = 0;
  const lookup = await makeProvider({ pageId: "11", token: "test", fetchImpl: async () => ++n === 1 ? json({ data: [{ id: "11", access_token: "page" }] }) : Response.json({ error: { message: "secret" } }, { status: 403 }) });
  assert.deepEqual(await lookup("456"), { outcome: "provider_http_403" });
  assert.equal(n, 2);
  assert.deepEqual(await lookup("../me"), { outcome: "invalid_video_id" });
  assert.equal(n, 2);
});
test("processing and provider error never permit automatic replay", async () => {
  let n = 0;
  const lookup = await makeProvider({ pageId: "11", token: "test", fetchImpl: async () => {
    n++;
    if (n === 1) return json({ data: [{ id: "11", access_token: "page" }] });
    return json({ id: "456", from: { id: "11" }, status: n === 2 ? { processing_phase: { status: "in_progress" } } : { processing_phase: { status: "error" }, publishing_phase: { status: "complete", publish_status: "published" } } });
  } });
  assert.equal((await lookup("456")).outcome, "provider_unconfirmed");
  assert.equal((await lookup("456")).outcome, "provider_reported_error");
});
