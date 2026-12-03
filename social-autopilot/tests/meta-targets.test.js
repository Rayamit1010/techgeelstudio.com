const test = require("node:test"), assert = require("node:assert/strict");
const { resolveTargets, describeMetaError, formatMetaDiagnostic } = require("../meta-targets");
const { check } = require("../meta-check");

const page = { id: "123", name: "Tech Geek Studio", access_token: "PAGE_SECRET" };
function fixture(responses) {
  const calls = [];
  const fetchImpl = async (raw, opts) => {
    const url = new URL(raw);
    assert.equal(url.origin, "https://graph.facebook.com");
    assert.equal(url.searchParams.has("access_token"), false);
    assert.equal(opts.method, "GET");
    assert.equal(opts.redirect, "error");
    calls.push({ path: url.pathname.replace("/v21.0", ""), url, authorization: opts.headers.Authorization });
    if (!responses.length) throw new Error("Unexpected request");
    const [body, status] = responses.shift();
    return Response.json(body, { status: status || 200 });
  };
  const options = { fetchImpl, delay: async () => {} };
  return { calls, options, run: opts => resolveTargets("USER_SECRET", "techgeekstudio", { ...options, ...opts }) };
}
const ig = [{ id: "123", instagram_business_account: { id: "321" } }];
test("verified Page and Instagram selected; credentials only in authorization headers", async () => {
  const f = fixture([[{ data: [page] }], ig]);
  assert.deepEqual(await f.run(), { pageId: "123", pageName: "Tech Geek Studio", pageToken: "PAGE_SECRET", igUserId: "321", instagramIssue: null });
  assert.deepEqual(f.calls.map(c => [c.path, c.authorization]), [["/me/accounts", "Bearer USER_SECRET"], ["/123", "Bearer PAGE_SECRET"]]);
});
test("one unrelated Page never becomes the publishing target", async () => {
  const wrong = { ...page, name: "Other Page" };
  const f = fixture([[{ data: [wrong] }], [{ ...wrong, metadata: { type: "page" } }]]);
  await assert.rejects(f.run(), e => e.metaDiagnostic.reason === "page_not_found");
});
test("exact Page ID disambiguates matching names and stops pagination safely", async () => {
  const f = fixture([[{ data: [{ ...page, id: "456" }, page], paging: { next: "https://other.example/" } }]]);
  assert.equal((await f.run({ pageId: "123", includeInstagram: false })).pageId, "123");
  assert.equal(f.calls.length, 1);
});
test("account pagination uses a cursor on Meta, not the returned next URL", async () => {
  const f = fixture([[{ data: [], paging: { next: "https://other.example/", cursors: { after: "CURSOR123" } } }], [{ data: [page] }], ig]);
  assert.equal((await f.run()).igUserId, "321");
  assert.equal(f.calls[1].url.searchParams.get("after"), "CURSOR123");
});
test("multiple name matches fail closed even across pages", async () => {
  const f = fixture([[{ data: [page], paging: { next: "anything", cursors: { after: "abc" } } }], [{ data: [{ ...page, id: "456" }] }]]);
  await assert.rejects(f.run(), e => e.metaDiagnostic.reason === "page_ambiguous");
});
test("a Page access token works through verified /me, not an unrelated user or public node", async () => {
  const unavailable = [{ error: { code: 100, message: "accounts edge not supported" } }, 400];
  let f = fixture([unavailable, [{ id: "123", name: page.name, metadata: { type: "page" } }], ig]);
  assert.equal((await f.run({ pageId: "123" })).pageToken, "USER_SECRET");
  f = fixture([unavailable, [{ id: "123", name: page.name, metadata: { type: "user" } }]]);
  await assert.rejects(f.run({ pageId: "123" }), e => e.metaDiagnostic.reason === "request_rejected");
});
test("missing or invalid configuration does not contact Meta", async () => {
  const f = fixture([]);
  await assert.rejects(resolveTargets("", "Tech Geek Studio", f.options), e => e.metaDiagnostic.reason === "missing_token");
  await assert.rejects(f.run({ pageId: "not-a-page-id" }), e => e.metaDiagnostic.reason === "invalid_page_id");
  assert.equal(f.calls.length, 0);
});
test("expired tokens fail once and diagnostics redact arbitrary provider text", async () => {
  const f = fixture([[{ error: { code: 190, error_subcode: 463, message: "USER_SECRET https://private.example/" } }, 400]]);
  await assert.rejects(f.run(), e => {
    const d = describeMetaError(e);
    assert.equal(d.reason, "token_rejected");
    assert.match(formatMetaDiagnostic(d), /HTTP 400, code 190, subcode 463/);
    assert.doesNotMatch(JSON.stringify(e) + formatMetaDiagnostic(d), /USER_SECRET|private.example/);
    return true;
  });
  assert.equal(f.calls.length, 1);
});
test("transient Meta reads retry but never make writes", async () => {
  const f = fixture([[{ error: { code: 4 } }, 400], [{ data: [page] }], ig]);
  assert.equal((await f.run()).igUserId, "321");
  assert.equal(f.calls.length, 3);
});
test("Instagram permission errors remain diagnosable and Facebook Page remains usable", async () => {
  const denied = [{ error: { code: 200, message: "PAGE_SECRET" } }, 400];
  const f = fixture([[{ data: [page] }], denied, denied]);
  const resolved = await f.run();
  assert.equal(resolved.pageId, "123");
  assert.equal(resolved.igUserId, null);
  assert.equal(resolved.instagramIssue.reason, "permission_denied");
  assert.equal(f.calls[2].authorization, "Bearer USER_SECRET");
  const report = await check({}, async () => resolved);
  assert.equal(report.ok, false);
  assert.match(report.instagram, /code 200/);
  assert.doesNotMatch(JSON.stringify(report), /PAGE_SECRET|USER_SECRET|"123"/);
});
test("missing link differs from a provider failure; Facebook-only probe never checks Instagram", async () => {
  let f = fixture([[{ data: [page] }], [{ id: "123" }]]);
  assert.equal((await f.run()).instagramIssue.reason, "instagram_unlinked");
  f = fixture([[{ data: [page] }]]);
  const report = await check({ SKIP_INSTAGRAM: "1" }, (_token, _name, opts) => f.run(opts));
  assert.deepEqual(report, { facebook: "Page verified for lookup", instagram: "Not requested", ok: true });
  assert.equal(f.calls.length, 1);
});
