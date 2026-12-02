import test from 'node:test';
import assert from 'node:assert/strict';
import { probe, runSmoke } from './production-smoke.mjs';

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
  const result = await runSmoke({ ...base, fetchImpl: async url => response(url.endsWith('sitemap.xml') ? 503 : 200, '{"status":"ok"}') });
  assert.equal(result.healthy, false); assert.equal(result.results.length, 4);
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
