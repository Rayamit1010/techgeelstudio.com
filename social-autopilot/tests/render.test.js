const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const sharp = require('sharp');
const { renderPost, renderCarousel, renderReelScenes } = require('../render');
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
  assert.equal(reelDuration(5), 40);
});

test('carousel creates its output directory and all five slides', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tgs-carousel-native-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const files = await renderCarousel({
    category: 'Campaign Planning', headline: 'Prepare Your Business for Diwali',
    points: ['Confirm your opening hours', 'Test the customer journey', 'Tag your campaign links'],
  }, path.join(dir, 'not-created-yet'));
  assert.equal(files.length, 5);
  for (const file of files) {
    const meta = await sharp(file).metadata();
    assert.equal(meta.width, 1080); assert.equal(meta.height, 1350);
  }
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
  let details = "";
  try {
    require("node:child_process").execFileSync(process.env.FFMPEG_BIN || require("ffmpeg-static"), ["-i", out], { encoding: "utf8", stdio: "pipe" });
  } catch (error) { details = String(error.stderr); }
  // Check encoded timing, not just the intended duration: a 25fps image input
  // followed by a 30fps zoom filter previously shortened a 40s project to 33s.
  const timing = details.match(/Duration: (\d+):(\d+):([\d.]+)/);
  assert.ok(timing, "encoded video exposes duration");
  const seconds = Number(timing[1]) * 3600 + Number(timing[2]) * 60 + Number(timing[3]);
  assert.ok(seconds >= 39.9 && seconds <= 40.1, "five scenes encode to 40 seconds");
  assert.match(details, /Audio: aac/);
});



