import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const paths = ['/', '/sitemap.xml', '/api/health', '/services/ai-search-visibility/'];

export async function runSmoke({
  baseUrl = process.env.SMOKE_BASE_URL || 'https://techgeekstudio.com',
  maxMs = Number(process.env.SMOKE_MAX_MS || 5000),
  fetchImpl = fetch,
  now = () => performance.now(),
  log = console.log,
} = {}) {
  if (!Number.isInteger(maxMs) || maxMs < 1 || maxMs > 60000) {
    throw new Error('SMOKE_MAX_MS must be an integer from 1 to 60000.');
  }
  const base = new URL(baseUrl);
  if (!['https:', 'http:'].includes(base.protocol) || base.username || base.password ||
      base.search || base.hash || base.pathname !== '/') {
    throw new Error('SMOKE_BASE_URL must be an HTTP(S) origin without credentials.');
  }
  const results = [];
  for (const path of paths) {
    const started = now();
    try {
      const response = await fetchImpl(new URL(path, base.origin), {
        headers: { 'user-agent': 'TechGeekStudio-production-smoke/1.1' },
        redirect: 'manual',
        // Covers the response body as well as waiting for response headers.
        signal: AbortSignal.timeout(maxMs),
      });
      const body = await response.text();
      const elapsed = Math.round(now() - started);
      let healthyBody = true;
      if (path === '/api/health') {
        try {
          const health = JSON.parse(body);
          healthyBody = health !== null && !Array.isArray(health) && health.status === 'ok';
        } catch {
          healthyBody = false;
        }
      }
      const ok = response.status === 200 && healthyBody && elapsed <= maxMs;
      results.push({ path, ok, status: response.status, elapsed });
      log(`${ok ? 'OK' : 'FAIL'} ${path} ${response.status} ${elapsed}ms`);
    } catch (error) {
      // Do not log response bodies, tokens, or arbitrary provider error text.
      results.push({ path, ok: false, status: null, elapsed: Math.round(now() - started) });
      log(`FAIL ${path} request failed or timed out`);
    }
  }
  return { ok: results.every(result => result.ok), results };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = await runSmoke();
    if (!result.ok) process.exitCode = 1;
  } catch (error) {
    console.error(`FAIL configuration: ${error.message}`);
    process.exitCode = 1;
  }
}
