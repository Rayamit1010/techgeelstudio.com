const fs = require('fs');
const path = require('path');

const checks = [];
function check(name, ok, detail) { checks.push({ name, ok, detail }); }

check('node_version', Number(process.versions.node.split('.')[0]) >= 18, process.version);
check('studio_layout', (() => { try { const studio = require('./studio-design'); return studio.VERSION === 'studio-v4.3' && typeof studio.compose === 'function'; } catch { return false; } })(), 'studio-v4.3');
check('renderer', fs.existsSync(path.join(__dirname, 'render.js')), 'render.js');
check('publisher', fs.existsSync(path.join(__dirname, 'publish.js')), 'publish.js');
check('history', fs.existsSync(path.join(__dirname, 'history.js')), 'history.js');
check('ffmpeg_dependency', (() => {
  try { require.resolve('ffmpeg-static'); return true; } catch (_) { return false; }
})(), 'ffmpeg-static');
check('linkedin_configuration', (() => {
  const token = process.env.LINKEDIN_TOKEN;
  const org = process.env.LINKEDIN_ORG_ID;
  if (!token && !org) return true; // optional integration
  return Boolean(token && /^\d{3,30}$/.test(String(org)));
})(), 'optional: LINKEDIN_TOKEN + numeric LINKEDIN_ORG_ID');

check('editorial_calendar', (() => {
  try { const entries = JSON.parse(fs.readFileSync(path.join(__dirname, 'editorial-calendar.json'), 'utf8')); return Array.isArray(entries) && entries.length > 0; } catch { return false; }
})(), 'source-backed dates');
check('x_configuration', process.env.X_ENABLED !== '1' || Boolean(process.env.X_USER_ACCESS_TOKEN), 'opt-in: X_ENABLED + X_USER_ACCESS_TOKEN');
check('youtube_configuration', process.env.YOUTUBE_ENABLED !== '1' || Boolean(process.env.YOUTUBE_ACCESS_TOKEN || (process.env.YOUTUBE_CLIENT_ID && process.env.YOUTUBE_CLIENT_SECRET && process.env.YOUTUBE_REFRESH_TOKEN)), 'opt-in: YouTube OAuth');
const result = { ok: checks.every((c) => c.ok), checks, checked_at: new Date().toISOString() };
console.log(JSON.stringify(result, null, 2));
if (!result.ok) process.exitCode = 1;



