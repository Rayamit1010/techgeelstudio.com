const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const sample = require('../examples/instagram/ai-brief.json');

// Exercise the actual topic-generation entrypoint, with provider/network calls mocked.
async function generate(brief, enabled = true) {
  const requests = [];
  const mod = { exports: {} };
  const filename = path.join(__dirname, '..', 'topics.js');
  const payload = { category: 'AI Marketing', headline: 'Give Your AI Better Context', subtext: 'Start with an approved brief.', facebook: 'Give AI the task, audience and approved facts. Save this useful checklist.', instagram: 'Give AI better context. Save the checklist.', hashtags: { primary: ['#AIForBusiness'], niche: [], local: [] }, instagramBrief: brief };
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), {
    module: mod, exports: mod.exports, require: createRequire(filename),
    process: { env: { GEMINI_API_KEY: 'test-not-a-real-key', INSTAGRAM_CREATIVE_V2: enabled ? '1' : '0' } },
    console: { log() {}, warn() {} }, Date, setTimeout, AbortSignal,
    fetch: async (url, options) => {
      if (String(url).includes('trends.google.com')) return { ok: true, text: async () => '<rss><channel><title>Daily Search Trends</title></channel></rss>' };
      requests.push(JSON.parse(options.body));
      return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }] }) };
    },
  }, { filename });
  const topic = await mod.exports.getTodayTopic();
  return { topic, requests };
}

test('V2 generator requests timed scenes and returns a single-CTA Instagram caption', async () => {
  const { topic, requests } = await generate(structuredClone(sample));
  assert.equal(topic.instagramBrief.seconds, 45);
  assert.equal(topic.instagramBrief.source.kind, 'evergreen');
  assert.match(requests[0].contents[0].parts[0].text, /totalling 45 seconds/);
  assert.ok(topic.captions.instagram.startsWith(sample.caption));
  assert.doesNotMatch(topic.captions.instagram, /link in bio/);
});
test('invalid generated scripts fall back to the static topic', async () => {
  const bad = structuredClone(sample); bad.scenes[0].seconds = 20;
  const { topic } = await generate(bad);
  assert.equal(topic.instagramBrief, undefined);
  assert.equal(topic.headline, 'Give Your AI Better Context');
});
test('legacy generation remains opt-out and does not request a Reel script', async () => {
  const { topic, requests } = await generate(undefined, false);
  assert.doesNotMatch(requests[0].contents[0].parts[0].text, /totalling 45 seconds/);
  assert.match(topic.captions.instagram, /link in bio/);
});
test('fabricated results in nested narration are rejected too', async () => {
  const bad = structuredClone(sample); bad.scenes[1].narration = 'Our client saw a huge increase.';
  const { topic } = await generate(bad);
  assert.notEqual(topic._source, 'ai');
  assert.equal(topic.instagramBrief, undefined);
});

async function dryRun({ failRender = false, noReel = false } = {}) {
  const calls = { publishers: 0, native: 0, fallback: 0, options: null };
  const processStub = { env: { DRY_RUN: '1', INSTAGRAM_CREATIVE_V2: '1', FB_TOKEN: 'test-only', NO_REEL: noReel ? '1' : '0' } };
  const fakeFs = { mkdtempSync: () => '/tmp/mock-ig-review', mkdirSync() {}, statSync: () => ({ size: 1000 }) };
  const fakePublish = new Proxy({}, { get: () => async () => { calls.publishers++; return {}; } });
  const mocks = {
    fs: fakeFs,
    './topics': { getTodayTopic: async () => ({ headline: sample.title, category: sample.category, points: ['one', 'two', 'three'], fullCaption: sample.caption, instagramBrief: { ...sample, seconds: 45 } }) },
    './render': { renderPost: async () => { calls.fallback++; }, renderCarousel: async () => { calls.fallback++; return ['/tmp/mock-slide.jpg']; } },
    './publish': fakePublish,
    './history': { load: () => [], recentHeadlines: () => [], pillarPerformance: () => ({ confident: false, reason: 'no data' }) },
    './strategy': { pillarForToday: () => ({ key: 'authority' }), dayNumber: () => 1 },
    './blog': {}, './insights': {}, './dashboard': {}, './video': {},
    './instagram-render': { renderBundle: async (_input, _output, options) => {
      calls.native++; calls.options = options;
      if (failRender) throw new Error('invalid layout');
      return { duration: 45, carousel: ['carousel-1.jpg'], reel: noReel ? null : 'reel.mp4' };
    } },
  };
  await vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'index.js'), 'utf8'), {
    require: name => name in mocks ? mocks[name] : require(name), process: processStub,
    console: { log() {}, error() {} }, Date,
  });
  assert.equal(processStub.exitCode, undefined);
  assert.equal(calls.publishers, 0, 'dry run must never upload, resolve targets or publish');
  return calls;
}
test('V2 dry run renders native media before returning without publishing', async () => {
  const calls = await dryRun(); assert.equal(calls.native, 1); assert.equal(calls.fallback, 0);
});
test('V2 failed rendering retains a static fallback and remains non-publishing', async () => {
  const calls = await dryRun({ failRender: true }); assert.equal(calls.fallback, 1);
});
test('NO_REEL is respected by native dry-run rendering', async () => {
  const calls = await dryRun({ noReel: true }); assert.equal(calls.options.stillsOnly, true);
});
