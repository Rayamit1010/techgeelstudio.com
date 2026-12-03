const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { run } = require("../index");
const { fallbackTopic } = require("../content-quality");
function metaFixture() {
  const f = fixture();
  f.deps.resolveTargets = async () => ({ pageId: "123", pageToken: "fake", igUserId: "789" });
  f.deps.uploadImage = async (file, name) => "https://example.org/" + name;
  f.deps.postFacebook = async () => { f.calls.push("facebook-image"); return "fb-image"; };
  f.deps.postInstagramReel = async () => { f.calls.push("instagram-reel"); return "ig-reel"; };
  f.deps.postFacebookReel = async (targets, url, caption, saveId) => {
    await saveId("456"); assert.equal(f.hist[0].facebookReelId, "456");
    f.calls.push("facebook-reel"); return "456";
  };
  return f;
}
test("enabled Facebook reels reuse the Instagram video and preserve duplicate guards", async () => {
  const f = metaFixture(), env = { FB_TOKEN: "fake", FACEBOOK_REELS_ENABLED: "1" }, now = new Date("2026-11-04T05:30:00Z");
  const result = await run({ env, now, deps: f.deps });
  assert.equal(result.fbId, "456"); assert.equal(result.igId, "ig-reel");
  assert.deepEqual(f.calls, ["cover", "facebook-reel", "instagram-reel"]);
  await run({ env, now, deps: f.deps }); assert.equal(f.calls.length, 3);
});
test("Facebook-only runs can render and publish a reel without Instagram", async () => {
  const f = metaFixture();
  const result = await run({ env: { FB_TOKEN: "fake", FACEBOOK_REELS_ENABLED: "1", SKIP_INSTAGRAM: "1" }, now: new Date("2026-11-04T05:30:00Z"), deps: f.deps });
  assert.equal(result.fbId, "456"); assert.deepEqual(f.calls, ["cover", "facebook-reel"]);
});
test("uncertain Facebook reel does not create a fallback photo or republish successful Instagram", async () => {
  const f = metaFixture(), env = { FB_TOKEN: "fake", FACEBOOK_REELS_ENABLED: "1" }, now = new Date("2026-11-04T05:30:00Z");
  f.deps.postFacebookReel = async (t, u, c, saveId) => { await saveId("456"); f.calls.push("facebook-attempt"); throw new Error("lost confirmation"); };
  await assert.rejects(run({ env, now, deps: f.deps }), /Some platforms/);
  assert.equal(f.hist[0].facebookReelId, "456"); assert.equal(f.hist[0].platformResults.facebook.status, "unknown");
  assert.equal(f.hist[0].igId, "ig-reel");
  await assert.rejects(run({ env, now, deps: f.deps }), /Unconfirmed publishing attempt/);
  assert.deepEqual(f.calls, ["cover", "facebook-attempt", "instagram-reel"]);
});
test("disabled Facebook reels retain the existing Facebook photo path", async () => {
  const f = metaFixture();
  await run({ env: { FB_TOKEN: "fake" }, now: new Date("2026-11-04T05:30:00Z"), deps: f.deps });
  assert.deepEqual(f.calls, ["cover", "facebook-image", "instagram-reel"]);
});
function fixture() {
  const hist = [], calls = [];
  const deps = {
    history: { acquireLock: () => () => {}, load: () => hist, save: () => true, pillarPerformance: () => ({ reason: "thin evidence", confident: false }), recentHeadlines: () => [] },
    collectContext: async () => ({ date: "2026-11-04", timezone: "Asia/Kolkata", trends: [], events: [], feeds: [] }),
    pillarForToday: () => ({ key: "authority" }), dayNumber: () => 1,
    getTodayTopic: async () => fallbackTopic(), renderPost: async (topic, file) => { calls.push("cover"); fs.writeFileSync(file, "cover"); },
    renderCarousel: async () => [], renderReelScenes: async () => ["scene1", "scene2"],
    video: { buildReel: async (scenes, file) => fs.writeFileSync(file, "video"), reelDuration: () => 40 },
    postLinkedIn: async file => { assert.ok(fs.existsSync(file)); calls.push("linkedin"); return "li1"; },
    postYouTube: async file => { assert.ok(fs.existsSync(file)); calls.push("youtube"); return "yt1"; },
    dashboard: { record: async () => {} },
  };
  return { deps, hist, calls };
}
test("final caption failure stops before rendering, hosting or a publishing request", async () => {
  const f = fixture();
  f.hist.push({ date: "2026-11-04", topicPayload: { ...fallbackTopic(), captions: { facebook: "[Insert client result]" } } });
  await assert.rejects(run({ env: { FB_TOKEN: "fake", SKIP_INSTAGRAM: "1" }, now: new Date("2026-11-04T05:30:00Z"), deps: f.deps }), /unfinished placeholder/);
  assert.deepEqual(f.calls, []);
});
test("blog promotion cannot bypass proof checks; an unsafe article selects another brief", async () => {
  const f = fixture();
  f.deps.pillarForToday = () => ({ key: "educational" }); f.deps.dayNumber = () => 2;
  f.deps.fetchPromotableBlog = async () => ({ slug: "unapproved-proof" });
  f.deps.topicFromBlog = () => ({ ...fallbackTopic(), _source: "blog", caption: "20+ projects delivered" });
  const r = await run({ env: { LINKEDIN_TOKEN: "fake", LINKEDIN_ORG_ID: "123" }, now: new Date("2026-11-04T05:30:00Z"), deps: f.deps });
  assert.equal(r.source, "bank"); assert.equal(r.contentChecks.policy, "content-v5");
});
test("LinkedIn and YouTube run independently of Meta and use existing local media", async () => {
  const f = fixture();
  const r = await run({ env: { LINKEDIN_TOKEN: "li", LINKEDIN_ORG_ID: "123", YOUTUBE_ENABLED: "1" }, now: new Date("2026-11-04T05:30:00Z"), deps: f.deps });
  assert.equal(r.creativeVersion, "studio-v4.5");
  assert.equal(r.linkedinId, "li1"); assert.equal(r.youtubeId, "yt1"); assert.equal(f.hist.length, 1);
  assert.deepEqual(f.calls, ["cover", "linkedin", "youtube"]);
  await run({ env: { LINKEDIN_TOKEN: "li", LINKEDIN_ORG_ID: "123", YOUTUBE_ENABLED: "1" }, now: new Date("2026-11-04T05:30:00Z"), deps: f.deps });
  assert.equal(f.calls.length, 3);
});
test("dry-run renders a preview without account lookup, hosting, uploading or history mutation", async t => {
  const f = fixture(); let writes = 0;
  f.deps.history.save = () => { writes++; return true; };
  const output = await run({ env: { DRY_RUN: "1", YOUTUBE_ENABLED: "1" }, now: new Date("2026-11-04T05:30:00Z"), deps: f.deps });
  t.after(() => fs.rmSync(require("node:path").dirname(output.media.image), { recursive: true, force: true }));
  assert.equal(writes, 0); assert.equal(f.hist.length, 0); assert.deepEqual(f.calls, ["cover"]);
});

test("Meta setup failure cannot suppress an independently configured YouTube upload", async () => {
  const f = fixture();
  f.deps.resolveTargets = async () => { throw new Error("Meta unavailable"); };
  await assert.rejects(run({ env: { FB_TOKEN: "meta", YOUTUBE_ENABLED: "1" }, now: new Date("2026-11-04T05:30:00Z"), deps: f.deps }), /Some platforms/);
  assert.equal(f.hist[0].youtubeId, "yt1");
  assert.equal(f.hist[0].platformResults.facebook.status, "failed");
  assert.match(f.hist[0].platformResults.facebook.error, /invalid_response/);
});

test("a media hosting failure is distinguished from account lookup and never calls Meta publishing", async () => {
  const f = metaFixture();
  f.deps.uploadImage = async () => { throw new Error("fixture-secret"); };
  await assert.rejects(run({ env: { FB_TOKEN: "fake" }, now: new Date("2026-11-04T05:30:00Z"), deps: f.deps }), /Some platforms/);
  assert.equal(f.hist[0].platformResults.facebook.error, "Media hosting failed before publishing");
  assert.equal(f.hist[0].platformResults.instagram.error, "Media hosting failed before publishing");
  assert.deepEqual(f.calls, ["cover"]);
});

test("legacy records never have their old content silently replaced when adding a platform", async () => {
  const f = fixture();
  f.hist.push({ date: "2026-11-04", fbId: "old-post", headline: "The original post" });
  await assert.rejects(run({ env: { LINKEDIN_TOKEN: "li", LINKEDIN_ORG_ID: "123" }, now: new Date("2026-11-04T05:30:00Z"), deps: f.deps }), /Legacy record/);
  assert.equal(f.hist[0].headline, "The original post"); assert.deepEqual(f.calls, []);
});

test("an unlinked Instagram account stays failed and retryable without blocking Facebook", async () => {
  const f = fixture(); let uploads = 0;
  f.deps.resolveTargets = async () => ({ pageId: "page1", pageToken: "token", igUserId: null });
  f.deps.uploadImage = async () => "https://example.org/cover.jpg";
  f.deps.postFacebook = async () => "fb1";
  f.deps.postInstagram = async () => { uploads++; throw new Error("must not upload"); };
  const env = { FB_TOKEN: "meta" }, now = new Date("2026-11-04T05:30:00Z");
  await assert.rejects(run({ env, now, deps: f.deps }), /Some platforms/);
  const record = f.hist[0];
  assert.equal(record.fbId, "fb1");
  assert.equal(record.platformResults.instagram.status, "failed");
  assert.equal(uploads, 0);
  f.deps.resolveTargets = async () => ({ pageId: "page1", pageToken: "token", igUserId: "ig1" });
  f.deps.postFacebook = async () => { throw new Error("already published"); };
  f.deps.postInstagramReel = async () => "ig-post";
  const result = await run({ env, now, deps: f.deps });
  assert.equal(result.fbId, "fb1");
  assert.equal(result.igId, "ig-post");
  assert.equal(uploads, 0);
});

test("overlapping runs are excluded before history is read and release their lock after failure", async () => {
  const f = fixture(); let locked = false, reads = 0, releaseTopic;
  const gate = new Promise(resolve => { releaseTopic = resolve; });
  f.deps.history.acquireLock = () => {
    if (locked) throw new Error("another run may be active");
    locked = true; return () => { locked = false; };
  };
  f.deps.history.load = () => { reads++; return f.hist; };
  f.deps.getTodayTopic = async () => { await gate; throw new Error("generation unavailable"); };
  const options = { env: { LINKEDIN_TOKEN: "li", LINKEDIN_ORG_ID: "123" }, now: new Date("2026-11-04T05:30:00Z"), deps: f.deps };
  const first = run(options);
  await assert.rejects(run(options), /another run may be active/);
  assert.equal(reads, 1);
  releaseTopic();
  await assert.rejects(first, /generation unavailable/);
  assert.equal(locked, false);
  assert.deepEqual(f.calls, []);
});

test("dry previews neither acquire nor release a publishing lock", async t => {
  const f = fixture();
  f.deps.history.acquireLock = () => { throw new Error("must not acquire"); };
  const output = await run({ env: { DRY_RUN: "1" }, now: new Date("2026-11-04T05:30:00Z"), deps: f.deps });
  t.after(() => fs.rmSync(require("node:path").dirname(output.media.image), { recursive: true, force: true }));
  assert.deepEqual(f.calls, ["cover"]);
});

test("incomplete prior analytics are collected again instead of remaining a permanent zero", async () => {
  const f = fixture();
  f.hist.push({ date: "2026-11-03", fbId: "previous", metrics: { score: null, complete: false } });
  f.deps.resolveTargets = async () => ({ pageId: "page1", pageToken: "token", igUserId: null });
  f.deps.uploadImage = async () => "https://example.org/cover.jpg";
  f.deps.postFacebook = async () => "fb1";
  f.deps.insights = { collect: async (token, fbId) => {
    assert.equal(fbId, "previous"); return { complete: true, score: 0, status: "available" };
  } };
  await run({ env: { FB_TOKEN: "meta", SKIP_INSTAGRAM: "1" }, now: new Date("2026-11-04T05:30:00Z"), deps: f.deps });
  assert.equal(f.hist[0].metrics.complete, true);
  assert.equal(f.hist[0].metrics.score, 0);
});




test("existing editorial-v3 snapshot retains design on newly enabled platform", async () => {
  const f = fixture(); const now = new Date("2026-11-04T05:30:00Z");
  await run({ env: { LINKEDIN_TOKEN: "li", LINKEDIN_ORG_ID: "123" }, now, deps: f.deps });
  f.hist[0].creativeVersion = "editorial-v3";
  delete f.hist[0].topicPayload.designVersion;
  const r = await run({ env: { LINKEDIN_TOKEN: "li", LINKEDIN_ORG_ID: "123", YOUTUBE_ENABLED: "1" }, now, deps: f.deps });
  assert.equal(r.creativeVersion, "editorial-v3"); assert.equal(r.topicPayload.designVersion, "editorial-v3");
  assert.equal(r.contentChecks.policy, "content-v5"); assert.equal(r.youtubeId, "yt1");
});

test("Threads is not blocked by a Facebook account failure", async () => {
  const f = metaFixture();
  f.deps.resolveTargets = async () => { throw new Error("Meta Page lookup failed"); };
  f.deps.postThreads = async () => "thread-post";
  await assert.rejects(run({ env: { FB_TOKEN: "meta", THREADS_TOKEN: "threads" }, deps: f.deps }), /Some platforms/);
  assert.equal(f.hist[0].threadsId, "thread-post");
  assert.equal(f.hist[0].platformResults.facebook.status, "failed");
  assert.equal(f.hist[0].platformResults.instagram.status, "failed");
});
