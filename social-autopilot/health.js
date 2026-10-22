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

const result = { ok: checks.every((c) => c.ok), checks, checked_at: new Date().toISOString() };
console.log(JSON.stringify(result, null, 2));
if (!result.ok) process.exitCode = 1;

