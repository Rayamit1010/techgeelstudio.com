#!/usr/bin/env node
/** Offline, render-only entrypoint. Never loads tokens, providers or publishers. */
const fs = require('node:fs');
const { renderBundle } = require('./instagram-render');
if (require.main === module) {
  const [input, output, ...flags] = process.argv.slice(2);
  if (!input || !output || flags.some(flag => !['--stills-only', '--allow-stale-preview'].includes(flag))) {
    console.error('Usage: node instagram-studio.js brief.json NEW_OUTPUT_DIRECTORY [--stills-only] [--allow-stale-preview]');
    process.exitCode = 2;
  } else {
    Promise.resolve().then(() => renderBundle(JSON.parse(fs.readFileSync(input, 'utf8')), output, { stillsOnly: flags.includes('--stills-only'), allowStale: flags.includes('--allow-stale-preview') }))
      .then(manifest => console.log(JSON.stringify({ output, ...manifest }, null, 2)))
      .catch(error => { console.error(error.message); process.exitCode = 1; });
  }
}
