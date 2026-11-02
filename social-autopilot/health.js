const fs = require('fs');
const path = require('path');

const checks = [];
function check(name, ok, detail) { checks.push({ name, ok, detail }); }

check('node_version', Number(process.versions.node.split('.')[0]) >= 18, process.version);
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

const result = { ok: checks.every((c) => c.ok), checks, checked_at: new Date().toISOString() };
console.log(JSON.stringify(result, null, 2));
if (!result.ok) process.exitCode = 1;

