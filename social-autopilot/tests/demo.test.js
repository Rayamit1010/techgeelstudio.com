const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const { demo, demoTopic, demoHistory } = require("../demo");
const { qualityIssues } = require("../content-quality");

test("demo content is clearly labelled and satisfies the creative gate", () => {
  assert.deepEqual(qualityIssues(demoTopic()), []);
  assert.match(demoTopic().caption, /^DEMO POST/);
  assert.match(demoTopic().headline, /^DEMO:/);
});
test("demo requires specific approval before loading runtime or publishing", async () => {
  await assert.rejects(demo({ env: {} }), /approved demo ID/);
});
test("private demo journal never rewrites daily state or retries a successful post", async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "social-demo-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  let published = 0, mirrored = 0;
  const uploadNames = [];
  const deps = {
    history: { acquireLock: () => () => {}, load: () => { throw Error("daily history must not be read"); }, save: () => { throw Error("daily history must not be changed"); }, pillarPerformance: () => ({ reason: "demo" }), recentHeadlines: () => [] },
    dayNumber: () => 1,
    renderPost: async (_, file) => fs.writeFileSync(file, "cover"), renderCarousel: async () => [],
    resolveTargets: async () => ({ pageId: "page", igUserId: null }),
    uploadImage: async (_, name) => { uploadNames.push(name); return "https://example.org/" + name; },
    postFacebook: async (_, __, caption) => { assert.match(caption, /^DEMO POST/); published++; return "fb-demo"; },
    dashboard: { record: async () => { mirrored++; } },
  };
  const options = { env: { SOCIAL_DEMO_APPROVED: "1", SOCIAL_DEMO_ID: "test-demo", SOCIAL_DEMO_DATE: "2026-11-04", LOCAL_SOCIAL_DIR: dir, FB_TOKEN: "fake", SKIP_INSTAGRAM: "1", NO_REEL: "1" }, deps, stateDir: dir };
  const first = await demo(options);
  assert.equal(first.ids.facebook, "fb-demo");
  await demo(options);
  assert.equal(published, 1); assert.equal(mirrored, 0);
  assert.ok(uploadNames.every(name => name.startsWith("demo-test-demo-")));
  assert.equal(fs.existsSync(path.join(dir, "history.json")), false);
  const history = demoHistory(path.join(dir, "test-demo.json"), {});
  assert.equal(history.load()[0].fbId, "fb-demo");
});
