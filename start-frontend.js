// Wrapper to start Next.js frontend from workspace root
const path = require('path');
process.chdir(path.join(__dirname, 'frontend'));
process.argv = ['node', 'next', 'dev', '--port', '3001'];
require('./frontend/node_modules/next/dist/bin/next');
