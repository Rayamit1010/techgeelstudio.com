// Wrapper to start Next.js frontend from workspace root
const path = require('path');
const frontendDir = path.join(__dirname, 'frontend');
process.chdir(frontendDir);
// Use the main repo's node_modules if worktree doesn't have its own
const mainFrontendModules = path.join('B:\\Techgeekstudio\\frontend\\node_modules');
process.argv = ['node', 'next', 'dev', '--port', '3001'];
try {
  require(path.join(frontendDir, 'node_modules', 'next', 'dist', 'bin', 'next'));
} catch (e) {
  require(path.join(mainFrontendModules, 'next', 'dist', 'bin', 'next'));
}
