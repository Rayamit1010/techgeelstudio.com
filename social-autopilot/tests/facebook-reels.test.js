const test = require("node:test"), assert = require("node:assert/strict");
const { postFacebookReel } = require("../facebook-reels");
function fixture(overrides = {}) {
  const calls = [];
  const deps = {
    graph: async (path, params, method = "GET") => {
      calls.push({ path, params, method });
      if (params.upload_phase === "start") return { video_id: "456", upload_url: "https://rupload.facebook.com/video-upload/v21.0/456" };
      if (params.upload_phase === "finish") return { success: true };
      return { status: { publishing_phase: { status: "complete", publish_status: "published" } } };
    },
    fetchImpl: async (url, options) => { calls.push({ url, options }); return Response.json({ success: true }); },
    wait: async () => {}, onVideoId: async id => calls.push({ saved: id }), ...overrides,
  };
  return { calls, deps, run: () => postFacebookReel({ pageId: "123", pageToken: "fake" }, "https://example.org/reel.mp4", "Clinic SEO", deps) };
}
test("Facebook reel persists ID before upload and confirms public publication", async () => {
  const f = fixture(); assert.equal(await f.run(), "456");
  assert.equal(f.calls[1].saved, "456");
  assert.equal(f.calls[2].options.headers.file_url, "https://example.org/reel.mp4");
  assert.equal(f.calls[2].options.redirect, "error");
  assert.equal(f.calls[3].params.video_state, "PUBLISHED");
  assert.equal(f.calls[3].params.description, "Clinic SEO");
});
test("refuses token-bearing upload to an unexpected host, path or query", async () => {
  for (const url of ["https://evil.example/456", "https://rupload.facebook.com@evil.example/456", "https://rupload.facebook.com/video-upload/v21.0/789", "https://rupload.facebook.com/video-upload/v21.0/456?redirect=evil", "http://rupload.facebook.com/video-upload/v21.0/456"]) {
    const f = fixture({ graph: async () => ({ video_id: "456", upload_url: url }), fetchImpl: async () => assert.fail("must not upload") });
    await assert.rejects(f.run(), /destination/);
  }
});
test("a failed ID persistence stops before upload or publish", async () => {
  const f = fixture({ onVideoId: async () => { throw new Error("storage unavailable"); } });
  await assert.rejects(f.run(), /storage/); assert.equal(f.calls.length, 1);
});
test("lost upload confirmation is never automatically retried or finished", async () => {
  let uploads = 0;
  const f = fixture({ fetchImpl: async () => { uploads++; throw new Error("lost response"); } });
  await assert.rejects(f.run(), /lost response/); assert.equal(uploads, 1);
  assert.equal(f.calls.filter(c => c.params?.upload_phase === "finish").length, 0);
});
test("upload success without explicit confirmation does not publish", async () => {
  const f = fixture({ fetchImpl: async () => Response.json({}) });
  await assert.rejects(f.run(), /upload was not confirmed/);
});
test("processing failure never masquerades as a published video", async () => {
  const f = fixture(); const graph = f.deps.graph;
  f.deps.graph = async (p, params, method) => params.fields ? { status: { processing_phase: { status: "error" } } } : graph(p, params, method);
  await assert.rejects(f.run(), /processing or publication failed/);
});
test("ready or scheduled video alone does not count as publicly published", async () => {
  const f = fixture(); const graph = f.deps.graph; let reads = 0;
  f.deps.graph = async (p, params, method) => {
    if (!params.fields) return graph(p, params, method);
    reads++; return { status: { video_status: "ready", publishing_phase: { status: "complete", publish_status: "scheduled" } } };
  };
  await assert.rejects(f.run(), /unconfirmed/); assert.equal(reads, 60);
  assert.equal(f.calls.filter(c => c.params?.upload_phase === "finish").length, 1);
});
