const test = require("node:test"), assert = require("node:assert/strict");
const { postFacebook, postThreads } = require("../publish");

test("Meta writes never retry after losing the provider confirmation", async t => {
  let calls = 0;
  t.mock.method(global, "fetch", async () => { calls++; throw new Error("connection lost"); });
  await assert.rejects(postFacebook({ pageId: "test", pageToken: "fake" }, "https://example.org/cover.jpg", "demo"), /network/);
  assert.equal(calls, 1);
});
test("Meta and Threads write failures are held for reconciliation instead of auto-retried", async t => {
  let calls = 0;
  t.mock.method(global, "fetch", async () => { calls++; return Response.json({ error: { code: 2, message: "unavailable" } }, { status: 503 }); });
  await assert.rejects(postFacebook({ pageId: "test", pageToken: "fake" }, "https://example.org/cover.jpg", "demo"), /503/);
  assert.equal(calls, 1);
  const oldToken = process.env.THREADS_TOKEN, oldId = process.env.THREADS_USER_ID;
  process.env.THREADS_TOKEN = "fake"; process.env.THREADS_USER_ID = "test";
  t.after(() => {
    for (const [key, previous] of [["THREADS_TOKEN", oldToken], ["THREADS_USER_ID", oldId]]) {
      if (previous === undefined) delete process.env[key]; else process.env[key] = previous;
    }
  });
  await assert.rejects(postThreads("https://example.org/cover.jpg", "demo"), /503/);
  assert.equal(calls, 2);
});
