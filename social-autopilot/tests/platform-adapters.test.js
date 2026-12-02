const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { configuredPlatforms, publishPending, postX, postYouTube, pendingPlatforms } = require("../platform-adapters");
test("new platforms require explicit opt-in and honor existing platform IDs", () => {
  assert.deepEqual(configuredPlatforms({ YOUTUBE_ACCESS_TOKEN: "secret", X_USER_ACCESS_TOKEN: "secret" }), []);
  assert.deepEqual(configuredPlatforms({ X_ENABLED: "1", YOUTUBE_ENABLED: "1" }), ["twitter", "youtube"]);
  assert.deepEqual(pendingPlatforms({ fbId: "fb", platformResults: { youtube: { status: "unknown" } } }, ["facebook", "instagram", "youtube"]), ["instagram"]);
});
test("partial failure preserves success, retries only failed platform and checkpoints before requests", async () => {
  const record = { date: "2026-11-04" }, calls = [], snapshots = [];
  const adapters = { facebook: async () => { calls.push("fb"); return "fb1"; }, instagram: async () => { calls.push("ig"); throw new Error("rejected"); } };
  const persist = async r => snapshots.push(JSON.parse(JSON.stringify(r)));
  await publishPending(record, ["facebook", "instagram"], adapters, persist);
  assert.equal(record.fbId, "fb1"); assert.equal(record.platformResults.instagram.status, "failed");
  assert.equal(snapshots[0].platformResults.facebook.status, "publishing");
  adapters.instagram = async () => { calls.push("ig"); return "ig1"; };
  await publishPending(record, ["facebook", "instagram"], adapters, persist);
  assert.deepEqual(calls, ["fb", "ig", "ig"]); assert.equal(record.igId, "ig1");
});
test("unknown network outcomes hold the platform instead of creating duplicate posts", async () => {
  const record = {}, env = { X_USER_ACCESS_TOKEN: "secret" }; let attempts = 0;
  const adapter = () => postX("Test", { env, fetchImpl: async () => { attempts++; throw new Error("socket"); } });
  await publishPending(record, ["twitter"], { twitter: adapter });
  await publishPending(record, ["twitter"], { twitter: adapter });
  assert.equal(attempts, 1); assert.equal(record.platformResults.twitter.status, "unknown");
  assert.doesNotMatch(JSON.stringify(record), /secret/);
});
test("checkpoint failure prevents a publishing request", async () => {
  let calls = 0;
  await assert.rejects(publishPending({}, ["twitter"], { twitter: async () => { calls++; } }, async () => { throw new Error("disk full"); }), /disk full/);
  assert.equal(calls, 0);
});
test("YouTube uses a private resumable upload by default and requires a returned ID", async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "youtube-test-")); t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, "clip.mp4"); fs.writeFileSync(file, "test-video");
  const calls = [], env = { YOUTUBE_ACCESS_TOKEN: "secret" }, topic = { headline: "A useful lesson", captions: { youtube: "Description" } };
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    return calls.length === 1 ? new Response("", { headers: { location: "https://www.googleapis.com/upload/youtube/v3/videos?upload_id=1" } }) : Response.json({ id: "video1" });
  };
  assert.equal(await postYouTube(file, topic, { env, fetchImpl }), "video1");
  assert.equal(JSON.parse(calls[0].options.body).status.privacyStatus, "private");
  assert.equal(calls[1].options.method, "PUT"); assert.equal(calls[1].options.body.toString(), "test-video");
  await assert.rejects(postYouTube(file, topic, { env, fetchImpl: async () => new Response("", { headers: { location: "https://example.org/steal" } }) }), /Unexpected YouTube upload host/);
});
