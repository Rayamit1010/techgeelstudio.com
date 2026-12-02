/** Provider-independent, editable Instagram brief. No network or publishing. */
const FPS = 30;
const ROLES = new Set(['hook', 'context', 'step', 'example', 'payoff', 'cta']);
const VISUALS = new Set(['flow', 'cards', 'compare']);
const words = value => String(value).trim().split(/\s+/).filter(Boolean).length;

function copy(value, field, maxChars, maxWords) {
  if (typeof value !== 'string' || !value.trim() || value.length > maxChars || words(value) > maxWords || /[\r\n\x00-\x1f]/.test(value)) {
    throw new Error(`${field}: needs concise, single-line text (max ${maxChars} characters / ${maxWords} words)`);
  }
  return value.trim();
}

function sourceStatus(source, now = new Date()) {
  if (!source || source.kind === 'evergreen') return 'evergreen';
  if (!['industry-news', 'format-trend'].includes(source.kind)) throw new Error('unsupported source kind');
  let url;
  try { url = new URL(source.url); } catch { throw new Error('source needs an HTTPS URL'); }
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('source needs an HTTPS URL');
  const published = Date.parse(source.publishedAt);
  const verified = Date.parse(source.verifiedAt);
  const time = new Date(now).getTime();
  if (![published, verified, time].every(Number.isFinite) || published > verified || verified > time) throw new Error('invalid or future source dates');
  // Freshness is not proof of popularity. Recorded dates require editorial verification.
  return time - published <= 30 * 86400000 && time - verified <= 7 * 86400000 ? 'timely' : 'stale';
}

function validateBrief(input, { now = new Date(), allowStale = false } = {}) {
  if (!input || input.version !== 1) throw new Error('brief version must be 1');
  const id = copy(input.id, 'id', 80, 1);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error('id must be a lowercase slug');
  const title = copy(input.title, 'title', 75, 14);
  const category = copy(input.category, 'category', 26, 4);
  const caption = copy(input.caption, 'caption', 1500, 240);
  const freshness = sourceStatus(input.source, now);
  if (freshness === 'stale' && !allowStale) throw new Error('source is stale: re-check the source or create a separately reviewed evergreen brief');
  if (!Array.isArray(input.scenes) || input.scenes.length < 7 || input.scenes.length > 20) throw new Error('brief needs 7–20 scenes');
  let frame = 0;
  const scenes = input.scenes.map((scene, index) => {
    if (!ROLES.has(scene.role)) throw new Error(`scene ${index + 1}: invalid role`);
    if (typeof scene.seconds !== 'number' || !Number.isFinite(scene.seconds) || scene.seconds < 2 || scene.seconds > 6) throw new Error('each scene must last 2–6 seconds');
    const frames = Math.round(scene.seconds * FPS);
    const seconds = frames / FPS;
    const headline = copy(scene.headline, 'scene headline', 60, 10);
    const detail = copy(scene.detail, 'scene detail', 100, 18);
    const narration = copy(scene.narration, 'narration', 240, Math.floor(seconds * 2.8));
    if (words(headline) + words(detail) > seconds * 5) throw new Error('too much on-screen copy for scene duration');
    if (!scene.visual || !VISUALS.has(scene.visual.kind) || !Array.isArray(scene.visual.items) || scene.visual.items.length < 2 || scene.visual.items.length > 3) throw new Error('scene needs 2–3 visual items and a supported layout');
    const visual = { kind: scene.visual.kind, items: scene.visual.items.map(item => copy(item, 'visual item', 28, 5)) };
    const normalized = { role: scene.role, headline, detail, narration, visual, seconds, frames, startFrame: frame, endFrame: frame + frames };
    frame += frames;
    return normalized;
  });
  if (scenes[0].role !== 'hook' || scenes[0].seconds > 3) throw new Error('open with a hook lasting no more than 3 seconds');
  if (scenes.at(-1).role !== 'cta' || scenes.filter(s => s.role === 'cta').length !== 1) throw new Error('end with exactly one CTA scene');
  if (!scenes.some(s => s.role === 'example') || !scenes.some(s => s.role === 'payoff')) throw new Error('include a concrete example and payoff');
  if (frame < 30 * FPS || frame > 60 * FPS) throw new Error('Reel must last 30–60 seconds');
  const hashtags = input.hashtags || [];
  if (!Array.isArray(hashtags) || hashtags.length > 5 || hashtags.some(tag => !/^#[A-Za-z][A-Za-z0-9_]{1,40}$/.test(tag))) throw new Error('use at most five relevant hashtags');
  return { version: 1, id, title, category, caption, hashtags: [...new Set(hashtags)], source: input.source || { kind: 'evergreen' }, freshness, scenes, frames: frame, seconds: frame / FPS, fps: FPS };
}

function timestamp(frame) {
  const ms = Math.round(frame * 1000 / FPS);
  return `${String(Math.floor(ms / 3600000)).padStart(2, '0')}:${String(Math.floor(ms / 60000) % 60).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
}
function subtitles(plan) {
  // Suggested narration cues; final recorded voice should be aligned after recording.
  return plan.scenes.map((scene, index) => `${index + 1}\n${timestamp(scene.startFrame)} --> ${timestamp(scene.endFrame)}\n${scene.narration}\n`).join('\n');
}
function captionFor(plan) { return `${plan.caption}\n\n${plan.hashtags.join(' ')}`.trim(); }
function generationInstructions() {
  return '\nAlso return instagramBrief for the SAME topic, using this exact schema: ' +
    '{version:1,id:lowercase-hyphen-slug,title:<=75 chars/14 words,category:<=26 chars/4 words,' +
    'caption:one-line useful caption ending with ONE relevant CTA,hashtags:0-5 relevant tags,' +
    'source:{kind:"evergreen"},scenes:[{role,seconds,headline,detail,narration,visual:{kind,items}}]}. ' +
    'Create 10 scenes with seconds [3,5,5,5,5,5,5,5,4,3], totalling 45 seconds. ' +
    'First role hook, last role cta, exactly one cta. Other roles: context, step, example, payoff. ' +
    'Include THREE step scenes, a concrete example explicitly labelled fictional when applicable, and a payoff. ' +
    'Each headline <=60 chars/10 words, detail <=100 chars/18 words; combined headline+detail <=5 words per second. ' +
    'Narration <=2.8 words per second, single-line plain English. Visual kind flow/cards/compare, ' +
    '2-3 items, each <=28 chars/5 words. NO emoji in rendered text. ' +
    'Use a specific problem, contrast or useful demonstration as the hook. No guaranteed growth, ' +
    'invented statistics, unverified product releases, fake customer results or engagement bait. ' +
    'Search-interest keywords are inspiration, NOT proof of Instagram popularity or current product facts. ' +
    'Keep this automatically generated brief evergreen; only editorially verified briefs may cite dated news. ' +
    'Aim for useful saves, shares or a follow for a named series; choose ONE CTA, not all three.';
}
module.exports = { validateBrief, sourceStatus, subtitles, captionFor, generationInstructions, FPS };
