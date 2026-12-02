const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const sharp = require('sharp');
const { validateBrief, sourceStatus, subtitles } = require('../instagram-plan');
const { frameLayers, renderBundle } = require('../instagram-render');
const sample = require('../examples/instagram/ai-brief.json');
const ads = require('../examples/instagram/ad-angles.json');
const now = new Date('2026-10-28T12:00:00Z');
const fresh = () => structuredClone(sample);
test('authored examples are exactly 45 and 30 seconds with contiguous frame timing', () => {
  for (const [input, seconds] of [[sample, 45], [ads, 30]]) {
    const plan = validateBrief(input, { now });
    assert.equal(plan.seconds, seconds);
    assert.equal(plan.frames, seconds * 30);
    assert.equal(plan.scenes.at(-1).endFrame, plan.frames);
    for (let i = 1; i < plan.scenes.length; i++) assert.equal(plan.scenes[i].startFrame, plan.scenes[i - 1].endFrame);
  }
});
test('allows an authored 60-second version, not a stretched slideshow', () => {
  const input = fresh();
  input.scenes.splice(-2, 0, ...structuredClone(input.scenes.slice(1, 4)));
  assert.equal(validateBrief(input, { now }).seconds, 60);
});
test('runtime is bounded at 30–60 seconds', () => {
  const short = structuredClone(ads); short.scenes[1].seconds = 4;
  assert.throws(() => validateBrief(short, { now }), /30–60/);
  const long = fresh(); long.scenes.splice(-2, 0, ...structuredClone(long.scenes.slice(1, 5)));
  assert.throws(() => validateBrief(long, { now }), /30–60/);
});
test('rejects slow hooks, missing payoff, duplicate CTAs and unsupported layouts', () => {
  for (const mutate of [x => { x.scenes[0].seconds = 4; }, x => { x.scenes[8].role = 'context'; }, x => { x.scenes[4].role = 'cta'; }, x => { x.scenes[1].visual.kind = 'unknown'; }]) {
    const input = fresh(); mutate(input); assert.throws(() => validateBrief(input, { now }));
  }
});
test('rejects unrenderable copy and rushed narration', () => {
  const input = fresh(); input.scenes[0].narration = 'word '.repeat(20).trim();
  assert.throws(() => validateBrief(input, { now }), /narration/);
  const huge = fresh(); huge.scenes[0].headline = 'W'.repeat(50);
  assert.throws(() => frameLayers(validateBrief(huge, { now }), 0), /does not fit/);
});
test('freshness distinguishes news context from evidence of popularity', () => {
  assert.equal(sourceStatus(sample.source, now), 'timely');
  assert.equal(sourceStatus({ kind: 'evergreen' }, now), 'evergreen');
  assert.equal(sourceStatus(sample.source, new Date('2026-11-10')), 'stale');
  assert.throws(() => validateBrief(sample, { now: new Date('2026-11-10') }), /stale/);
  assert.equal(validateBrief(sample, { now: new Date('2026-11-10'), allowStale: true }).freshness, 'stale');
});
test('rejects future dates, invalid URLs and fabricated source types', () => {
  for (const source of [{ ...sample.source, verifiedAt: '2030-01-01' }, { ...sample.source, publishedAt: 'bad' }, { ...sample.source, url: 'file:///etc/passwd' }, { ...sample.source, kind: 'viral' }]) assert.throws(() => sourceStatus(source, now));
});
test('source checks never mutate supplied data', () => {
  const before = JSON.stringify(sample); validateBrief(sample, { now }); assert.equal(JSON.stringify(sample), before);
});
test('SRT follows exact scene boundaries and contains the whole script', () => {
  const plan = validateBrief(sample, { now }), srt = subtitles(plan);
  assert.match(srt, /00:00:00,000 --> 00:00:03,000/);
  assert.match(srt, /00:00:42,000 --> 00:00:45,000/);
  assert.ok(srt.includes(plan.scenes.at(-1).narration));
});
test('validates all sample layouts, including native carousel geometry', () => {
  for (const input of [sample, ads]) {
    const plan = validateBrief(input, { now });
    plan.scenes.forEach((_, index) => {
      for (const format of ['reel', 'carousel']) assert.ok(frameLayers(plan, index, format).foreground.includes('<path'));
    });
  }
});
test('render-only export creates portable assets and never overwrites a bundle', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tgs-ig-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const out = path.join(root, 'preview');
  const manifest = await renderBundle(sample, out, { now, stillsOnly: true });
  assert.equal(manifest.published, false); assert.equal(manifest.reel, null);
  assert.equal(manifest.carousel.length, 6);
  for (const [file, dimensions] of [[manifest.cover, [1080, 1920]], [manifest.carousel[0], [1080, 1350]]]) {
    const metadata = await sharp(path.join(out, file)).metadata();
    assert.deepEqual([metadata.width, metadata.height], dimensions);
    assert.equal(metadata.format, 'jpeg');
  }
  await assert.rejects(renderBundle(sample, out, { now, stillsOnly: true }), /EEXIST/);
});
