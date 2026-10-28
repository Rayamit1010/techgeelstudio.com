/** Native 9:16 motion design + 4:5 carousel. Existing fonts, Sharp and FFmpeg only. */
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { promisify } = require('node:util');
const execFile = promisify(require('node:child_process').execFile);
const sharp = require('sharp');
const { typography: { tp, measure, wrapByWidth } } = require('./render');
const { validateBrief, subtitles, captionFor, FPS } = require('./instagram-plan');
const C = { ink: '#101B35', accent: '#5146FF', soft: '#EEEDFF', paper: '#F8FAFF', gray: '#52617B', line: '#DCE3F0', white: '#FFFFFF' };
const rect = (x, y, w, h, fill, radius = 24) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}"/>`;
const svg = (height, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${height}" viewBox="0 0 1080 ${height}">${body}</svg>`;

function textBlock(value, key, size, x, y, width, maxLines, color) {
  const lines = wrapByWidth(value, key, size, 0, width);
  if (lines.length > maxLines || lines.some(line => measure(key, line, size) > width)) throw new Error(`copy does not fit: ${value}`);
  return lines.map((line, i) => tp(key, line, x, y + i * size * 1.23, size, color)).join('');
}

function frameLayers(plan, index, format = 'reel') {
  const s = plan.scenes[index], reel = format === 'reel';
  const height = reel ? 1920 : 1350;
  // Conservative working safe area; review against the actual Instagram UI before publishing.
  const top = reel ? 270 : 105, bottom = reel ? 1500 : 1240;
  const dark = s.role === 'hook' || s.role === 'cta';
  const ink = dark ? C.white : C.ink, muted = dark ? '#C5CCE6' : C.gray;
  let background = rect(0, 0, 1080, height, dark ? C.ink : C.paper, 0);
  background += `<circle cx="1020" cy="${top + 100}" r="370" fill="${dark ? '#232C62' : '#EEEDFF'}"/>`;
  background += `<circle cx="-80" cy="${height - 100}" r="340" fill="${dark ? '#171F43' : '#EFF4FC'}"/>`;
  background += tp('sb', '< TechGeek / >', 80, top, 36, ink) + tp('md', 'Studio', 400, top, 32, dark ? '#B5B0FF' : C.accent);
  background += tp('md', `${String(index + 1).padStart(2, '0')} / ${String(plan.scenes.length).padStart(2, '0')}`, 910, top, 25, muted, { anchor: 'end' });
  background += rect(80, top + 48, 830, 2, dark ? '#394363' : C.line, 0);
  background += tp('sb', plan.category.toUpperCase(), 80, top + 108, 27, dark ? '#B5B0FF' : C.accent);
  const label = s.role === 'hook' ? 'THE PLAYBOOK' : s.role === 'cta' ? 'YOUR NEXT MOVE' : s.role.toUpperCase();
  background += tp('sb', label, 80, bottom - 44, 22, muted);
  background += tp('md', 'techgeekstudio.com', 80, bottom, 25, muted);
  const segmentWidth = 830 / plan.scenes.length;
  for (let i = 0; i < plan.scenes.length; i++) background += rect(80 + i * segmentWidth, bottom + 35, segmentWidth - 8, 6, i <= index ? (dark ? '#ABA5FF' : C.accent) : (dark ? '#394363' : C.line), 3);

  let foreground = textBlock(s.headline, 'xb', reel ? 83 : 78, 80, top + 235, 830, 3, ink);
  foreground += textBlock(s.detail, 'md', 35, 80, top + (reel ? 555 : 520), 800, 3, muted);
  const visualY = top + (reel ? 745 : 665), gap = reel ? 110 : 95;
  s.visual.items.forEach((item, i) => {
    const y = visualY + i * gap;
    const fill = dark ? '#2B3455' : (i === 0 ? C.soft : C.white);
    foreground += rect(80, y, 830, gap - 14, fill, 18);
    foreground += rect(100, y + 17, 54, 54, C.accent, 14);
    foreground += tp('sb', String(i + 1).padStart(2, '0'), 127, y + 53, 25, C.white, { anchor: 'middle' });
    foreground += textBlock(item, 'sb', 32, 180, y + 55, 690, 1, ink);
    // A visual connector encodes process; comparison cards use contrast instead.
    if (s.visual.kind === 'flow' && i < s.visual.items.length - 1) foreground += rect(123, y + gap - 14, 7, 14, C.accent, 0);
    if (s.visual.kind === 'compare') foreground += rect(895, y + 14, 5, gap - 42, i === 0 ? '#F5A524' : '#20B7A3', 2);
  });
  return { height, background: svg(height, background), foreground: svg(height, foreground) };
}

async function renderStill(plan, index, output, format = 'reel') {
  const layers = frameLayers(plan, index, format);
  await sharp(Buffer.from(layers.background)).composite([{ input: Buffer.from(layers.foreground) }]).jpeg({ quality: 94 }).toFile(output);
  return output;
}

async function renderBundle(input, outputDir, { now = new Date(), allowStale = false, stillsOnly = false } = {}) {
  const plan = validateBrief(input, { now, allowStale });
  // Exclusive directory creation prevents accidentally overwriting an earlier approved export.
  fs.mkdirSync(outputDir, { recursive: false });
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'tgs-instagram-'));
  const sceneFiles = [], carousel = [];
  try {
    for (let i = 0; i < plan.scenes.length; i++) {
      const cover = `scene-${String(i + 1).padStart(2, '0')}.jpg`;
      await renderStill(plan, i, path.join(outputDir, cover));
      sceneFiles.push(cover);
    }
    // Six-slide carousel: hook, three teaching steps, example, CTA. Native 4:5.
    const indices = [...new Set([0, ...plan.scenes.map((s, i) => s.role === 'step' ? i : -1).filter(i => i >= 0).slice(0, 3), plan.scenes.findIndex(s => s.role === 'example'), plan.scenes.length - 1])];
    for (let i = 0; i < indices.length; i++) {
      const file = `carousel-${i + 1}.jpg`;
      // Carousel page numbers refer to the actual slide sequence, not the Reel timeline.
      const carouselPlan = { ...plan, scenes: indices.map(index => plan.scenes[index]) };
      await renderStill(carouselPlan, i, path.join(outputDir, file), 'carousel');
      carousel.push(file);
    }
    const mp4 = 'reel.mp4';
    if (!stillsOnly) {
      const ffmpeg = process.env.FFMPEG_BIN || require('ffmpeg-static');
      for (let i = 0; i < plan.scenes.length; i++) {
        const layers = frameLayers(plan, i), seconds = plan.scenes[i].seconds;
        const bg = path.join(temp, `bg-${i}.png`), fg = path.join(temp, `fg-${i}.png`);
        await sharp(Buffer.from(layers.background)).png().toFile(bg);
        await sharp(Buffer.from(layers.foreground)).png().toFile(fg);
        // Move only the content layer: type remains crisp, no padded-square zoom.
        // Global filtering and encoding are single-threaded for the existing host.
        const filters = `[1:v]format=rgba,fade=t=in:st=0:d=0.22:alpha=1[fg];[0:v][fg]overlay=x=0:y='44*exp(-7*t)':eval=frame,format=yuv420p[out]`;
        await execFile(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-filter_threads', '1', '-filter_complex_threads', '1', '-loop', '1', '-framerate', String(FPS), '-i', bg, '-loop', '1', '-framerate', String(FPS), '-i', fg, '-filter_complex', filters, '-map', '[out]', '-an', '-c:v', 'libx264', '-threads', '1', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-frames:v', String(plan.scenes[i].frames), '-t', String(seconds), '-movflags', '+faststart', path.join(temp, `clip-${i}.mp4`)], { timeout: 120000, maxBuffer: 2 * 1024 * 1024 });
      }
      const list = path.join(temp, 'concat.txt');
      fs.writeFileSync(list, plan.scenes.map((_, i) => `file 'clip-${i}.mp4'`).join('\n'));
      await execFile(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '1', '-i', list, '-c', 'copy', '-movflags', '+faststart', path.join(outputDir, mp4)], { timeout: 120000, maxBuffer: 2 * 1024 * 1024 });
    }
    fs.writeFileSync(path.join(outputDir, 'timeline.json'), JSON.stringify(plan, null, 2));
    fs.writeFileSync(path.join(outputDir, 'narration-draft.srt'), subtitles(plan));
    fs.writeFileSync(path.join(outputDir, 'caption.txt'), captionFor(plan) + '\n');
    const manifest = { version: 1, status: 'review-only', published: false, title: plan.title, source: plan.source, freshness: plan.freshness, duration: plan.seconds, dimensions: [1080, 1920], carouselDimensions: [1080, 1350], fps: FPS, audio: 'silent; narration script supplied, no music licensed or included', renderer: 'Sharp + FFmpeg; bundled Poppins outlines; no generative-video calls', reel: stillsOnly ? null : mp4, cover: sceneFiles[0], scenes: sceneFiles, carousel, timeline: 'timeline.json', narration: 'narration-draft.srt', caption: 'caption.txt' };
    fs.writeFileSync(path.join(outputDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
    return manifest;
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}
module.exports = { frameLayers, renderStill, renderBundle };
