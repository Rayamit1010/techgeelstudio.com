import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const pageMarkers = new Map([
  ['/us/', 'market-services'],
  ['/industries/property-management/', 'market-services'],
  ['/industries/property-maintenance/', 'market-services'],
  ['/contact/', 'contact-form-title'],
]);
export const paths = ['/', '/sitemap.xml', '/api/health', '/services/ai-search-visibility/', ...pageMarkers.keys()];
const marketPaths = [...pageMarkers.keys()].slice(0, 3);

function bodyProblem(path, body, baseUrl) {
  if (path === '/api/health') {
    try { return JSON.parse(body)?.status === 'ok' ? '' : 'invalid_health_payload'; }
    catch { return 'invalid_health_payload'; }
  }
  if (path === '/sitemap.xml') {
    return /<urlset\b/.test(body) && marketPaths.every(p => body.includes('<loc>' + baseUrl + p + '</loc>'))
      ? '' : 'missing_market_sitemap_entries';
  }
  const marker = pageMarkers.get(path);
  if (marker) {
    if (!/<h1\b/.test(body) || !body.includes('id="' + marker + '"')
        || /<title>[^<]*(?:404|Page Not Found)/i.test(body)) return 'missing_page_content';
    if (marketPaths.includes(path) && !body.includes('rel="canonical" href="' + baseUrl + path + '"')) {
      return 'wrong_page_canonical';
    }
  }
  return '';
}

export async function probe(path, { baseUrl, maxMs, fetchImpl = fetch, pause = ms => new Promise(r => setTimeout(r, ms)) }) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const started = performance.now();
    let result;
    let retry = false;
    try {
      const response = await fetchImpl(`${baseUrl}${path}`, {
        headers: { 'user-agent': 'TechGeekStudio-production-smoke/1.2', 'cache-control': 'no-cache' },
        redirect: 'manual',
        signal: AbortSignal.timeout(maxMs),
      });
      const body = await response.text();
      const elapsed = Math.round(performance.now() - started);
      const problem = response.status === 200 ? bodyProblem(path, body, baseUrl) : 'http_status';
      const ok = !problem && elapsed <= maxMs;
      result = { path, ok, status: response.status, elapsedMs: elapsed, attempts: attempt,
        reason: ok ? 'ok' : problem || 'deadline_exceeded' };
      retry = response.status === 429 || response.status >= 500;
    } catch (error) {
      result = { path, ok: false, attempts: attempt,
        reason: ['AbortError', 'TimeoutError'].includes(error?.name) ? 'deadline_exceeded' : 'network_error' };
      retry = true;
    }
    if (result.ok || !retry || attempt === 2) return result;
    await pause(1000);
  }
}

export async function runSmoke({ baseUrl = 'https://techgeekstudio.com', maxMs = 5000, ...options } = {}) {
  if (!Number.isInteger(maxMs) || maxMs < 1 || maxMs > 45000) throw new Error('SMOKE_MAX_MS must be 1..45000');
  const origin = new URL(baseUrl);
  if (!['https:', 'http:'].includes(origin.protocol) || origin.username || origin.password || origin.search || origin.hash || origin.pathname !== '/') {
    throw new Error('Invalid smoke origin');
  }
  const results = [];
  for (const path of paths) results.push(await probe(path, { baseUrl: origin.origin, maxMs, ...options }));
  return { healthy: results.every(r => r.ok), scope: 'public_http_liveness_only', results };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  try {
    const result = await runSmoke({ baseUrl: process.env.SMOKE_BASE_URL || 'https://techgeekstudio.com',
      maxMs: Number(process.env.SMOKE_MAX_MS || 5000) });
    console.log(JSON.stringify(result));
    if (!result.healthy) process.exitCode = 1;
  } catch {
    console.error('Production smoke configuration is invalid');
    process.exitCode = 2;
  }
}
