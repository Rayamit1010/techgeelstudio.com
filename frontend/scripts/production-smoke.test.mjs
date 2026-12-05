import test from 'node:test';
import assert from 'node:assert/strict';
import { paths, probe, runSmoke } from './production-smoke.mjs';

const base = { baseUrl: 'https://example.invalid', maxMs: 5000, pause: async () => {} };
const response = (status, body = '') => ({ status, text: async () => body });

test('health JSON accepts ordinary formatting', async () => {
  assert.equal((await probe('/api/health', { ...base, fetchImpl: async () => response(200, '{ "status": "ok" }') })).ok, true);
});
test('200 with broken or non-health payload fails', async () => {
  for (const body of ['<html>error</html>', '{}', '{"status":"error"}']) {
    assert.equal((await probe('/api/health', { ...base, fetchImpl: async () => response(200, body) })).reason, 'invalid_health_payload');
  }
});
test('transient server errors retry once', async () => {
  let calls = 0;
  const result = await probe('/', { ...base, fetchImpl: async () => response(++calls === 1 ? 503 : 200) });
  assert.equal(result.ok, true); assert.equal(result.attempts, 2);
});
test('404 and redirects do not become success or retry', async () => {
  for (const status of [404, 302]) {
    let calls = 0;
    const result = await probe('/', { ...base, fetchImpl: async () => { calls++; return response(status); } });
    assert.equal(result.ok, false); assert.equal(calls, 1);
  }
});
test('transport errors retry with bounded count and no exception details', async () => {
  const result = await probe('/', { ...base, fetchImpl: async () => { throw new Error('private network detail'); } });
  assert.equal(result.attempts, 2); assert.equal(result.reason, 'network_error');
  assert.equal(JSON.stringify(result).includes('private'), false);
});
test('requests receive an actual timeout signal', async () => {
  const result = await probe('/', { ...base, fetchImpl: async (_url, options) => {
    assert.ok(options.signal instanceof AbortSignal);
    assert.equal(options.redirect, 'manual');
    return response(200);
  }});
  assert.equal(result.ok, true);
});
test('a stalled request is aborted rather than hanging the monitor', async () => {
  const result = await probe('/', { ...base, maxMs: 5, fetchImpl: async (_url, { signal }) => new Promise((_, reject) => {
    const fallback = setTimeout(() => reject(new Error('timeout signal did not fire')), 1000);
    signal.addEventListener('abort', () => { clearTimeout(fallback); reject(signal.reason); }, { once: true });
  }) });
  assert.equal(result.reason, 'deadline_exceeded'); assert.equal(result.attempts, 2);
});
test('whole monitor fails if any required endpoint fails', async () => {
  const result = await runSmoke({ ...base, fetchImpl: async url => {
    const path = new URL(url).pathname;
    if (path === '/sitemap.xml') return response(503);
    if (path === '/api/health') return response(200, '{"status":"ok"}');
    return response(200, `<title>Live page</title><link rel="canonical" href="${url}"/><h1>Live page</h1><section id="market-services"></section><h2 id="contact-form-title">Contact</h2>`);
  } });
  assert.equal(result.healthy, false);
  assert.equal(result.results.length, paths.length);
  assert.deepEqual(result.results.filter(r => !r.ok).map(r => r.path), ['/sitemap.xml']);
});
test('unsafe or unbounded configuration fails before requests', async () => {
  for (const options of [{ maxMs: NaN }, { maxMs: 0 }, { maxMs: 45001 }, { baseUrl: 'https://user:pass@example.invalid' }]) {
    await assert.rejects(runSmoke({ ...base, ...options, fetchImpl: async () => { throw new Error('must not request'); } }));
  }
});

test('smoke URL must be an origin, not a path prefix', async () => {
  let calls = 0;
  await assert.rejects(runSmoke({ ...base, baseUrl: 'https://example.invalid/prefix', fetchImpl: async () => { calls++; return response(200); } }), /Invalid smoke origin/);
  assert.equal(calls, 0);
});

test('market routes require real content and the correct canonical, not an unrelated 200', async () => {
  const body = path => `<title>Property marketing</title><link rel="canonical" href="${base.baseUrl}${path}"/><h1>Property marketing</h1><section id="market-services"></section>`;
  for (const path of ['/us/', '/industries/property-management/', '/industries/property-maintenance/']) {
    assert.equal((await probe(path, { ...base, fetchImpl: async () => response(200, body(path)) })).ok, true);
    assert.equal((await probe(path, { ...base, fetchImpl: async () => response(200, '<title>404 — Page Not Found</title>') })).reason, 'missing_page_content');
  }
  assert.equal((await probe('/us/', { ...base, fetchImpl: async () => response(200, body('/industries/property-management/')) })).reason, 'wrong_page_canonical');
});

test('sitemap must list all three market pages and contact must serve the real form', async () => {
  const sitemap = '<urlset>' + ['/us/', '/industries/property-management/', '/industries/property-maintenance/'].map(p => '<url><loc>' + base.baseUrl + p + '</loc></url>').join('') + '</urlset>';
  assert.equal((await probe('/sitemap.xml', { ...base, fetchImpl: async () => response(200, sitemap) })).ok, true);
  assert.equal((await probe('/sitemap.xml', { ...base, fetchImpl: async () => response(200, '<urlset></urlset>') })).reason, 'missing_market_sitemap_entries');
  assert.equal((await probe('/contact/', { ...base, fetchImpl: async () => response(200, '<h1>Contact</h1><h2 id="contact-form-title">Contact us</h2>') })).ok, true);
});

test('heartbeat requires the explicit signal and rejects stale or degraded passes', async () => {
  const { heartbeatPath } = await import('./production-smoke.mjs');
  const payload = status => JSON.stringify({ signal: 'scheduled_agent_pass', status });
  assert.equal((await probe(heartbeatPath, { ...base, fetchImpl: async () => response(200, payload('ok')) })).ok, true);
  assert.equal((await probe(heartbeatPath, { ...base, fetchImpl: async () => response(200, '{"status":"ok"}') })).reason, 'invalid_heartbeat_payload');
  for (const state of ['missing', 'stale', 'degraded', 'unavailable']) {
    const report = await probe(heartbeatPath, { ...base, fetchImpl: async () => response(503, payload(state)) });
    assert.equal(report.ok, false);
    assert.equal(report.attempts, 2);
    assert.equal(report.reason, 'heartbeat_' + state);
  }
});

test('external smoke includes heartbeat only when enabled for the live deployment', async () => {
  const { heartbeatPath } = await import('./production-smoke.mjs');
  const fetchImpl = async url => {
    const p = new URL(url).pathname;
    if (p === heartbeatPath) return response(503, '{"signal":"scheduled_agent_pass","status":"stale"}');
    if (p === '/api/health') return response(200, '{"status":"ok"}');
    if (p === '/sitemap.xml') return response(200, '<urlset>' + ['/us/', '/industries/property-management/', '/industries/property-maintenance/'].map(path => '<loc>' + base.baseUrl + path + '</loc>').join('') + '</urlset>');
    return response(200, '<h1>Live</h1><meta content="safe"><link rel="canonical" href="' + url + '"><main id="market-services"></main><div id="contact-form-title"></div>');
  };
  assert.equal((await runSmoke({ ...base, fetchImpl })).healthy, true);
  const result = await runSmoke({ ...base, fetchImpl, includeAgentHeartbeat: true });
  assert.equal(result.healthy, false);
  assert.deepEqual(result.results.filter(x => !x.ok).map(x => x.path), [heartbeatPath]);
});
