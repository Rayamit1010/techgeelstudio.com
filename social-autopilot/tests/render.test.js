const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const sharp = require('sharp');
const { renderPost, renderReelScenes } = require('../render');
const { buildReel, reelDuration } = require('../video');

test('renderPost creates a valid Instagram square JPEG', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tgs-render-test-'));
  const output = path.join(dir, 'post.jpg');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  await renderPost({
    category: 'AI Marketing',
    headline: '3x Better Creative Decisions',
    subtext: 'Test ideas against business outcomes.',
    points: ['Use a clear hook', 'Keep brand consistency', 'Measure conversions'],
  }, output, 0);

  const metadata = await sharp(output).metadata();
  assert.equal(metadata.format, 'jpeg');
  assert.equal(metadata.width, 1080);
  assert.equal(metadata.height, 1080);
  assert.ok(fs.statSync(output).size > 20_000);
});

test('reel validation rejects missing or insufficient slides', async () => {
  await assert.rejects(buildReel([], '/tmp/unused.mp4'), /at least 2 slides/);
  await assert.rejects(buildReel(['/missing/a.jpg', '/missing/b.jpg'], '/tmp/unused.mp4'), /slide missing/);
  assert.equal(reelDuration(5), 15);
});

test('native reel scenes are vertical and can be encoded with audio track', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tgs-reel-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const scenes = await renderReelScenes({
    category: 'Local SEO',
    hook: 'Your Google listing is losing leads',
    headline: 'Your Google Listing Is Losing Leads',
    subtext: 'Fix the first visibility gap today.',
    points: ['Complete the profile', 'Add proof customers trust', 'Track calls and directions'],
  }, dir, 0);
  assert.equal(scenes.length, 5);
  const meta = await sharp(scenes[0]).metadata();
  assert.equal(meta.width, 1080);
  assert.equal(meta.height, 1920);
  const out = path.join(dir, 'reel.mp4');
  await buildReel(scenes, out);
  assert.ok(fs.statSync(out).size > 20_000);
});

