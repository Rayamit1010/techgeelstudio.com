import test from 'node:test';
import assert from 'node:assert/strict';
import { runSmoke, paths } from './production-smoke.mjs';

function response(path, health = '{ "status": "ok", "db": "connected" }') {
  return { status: 200, text: async () => path === '/api/health' ? health : 'public content' };
}
function options(overrides = {}) {
  return { fetchImpl: async url => response(url.pathname), log: () => {}, ...overrides };
}
test('all original public endpoints are checked', async () => {
  const result = await runSmoke(options());
  assert.equal(result.ok, true);
  assert.deepEqual(result.results.map(r => r.path), paths);
});
test('formatted health JSON is valid', async () => {
  assert.equal((await runSmoke(options())).ok, true);
});
test('embedded status text is not a valid health object', async () => {
  const result = await runSmoke(options({ fetchImpl: async url => response(url.pathname, '<p>"status":"ok"</p>') }));
  assert.equal(result.ok, false);
});
test('unhealthy, array, and null health payloads fail', async () => {
  for (const health of ['{"status":"error"}', '[]', 'null']) {
    assert.equal((await runSmoke(options({ fetchImpl: async url => response(url.pathname, health) }))).ok, false);
  }
});
test('HTTP errors and redirects fail', async () => {
  for (const status of [301, 403, 500]) {
    const result = await runSmoke(options({ fetchImpl: async url => ({ ...response(url.pathname), status }) }));
    assert.equal(result.ok, false);
  }
});
test('network errors do not skip remaining endpoints or leak details', async () => {
  const messages = [];
  let calls = 0;
  const result = await runSmoke(options({
    fetchImpl: async () => { calls++; throw new Error('private-token'); },
    log: message => messages.push(message),
  }));
  assert.equal(calls, paths.length);
  assert.equal(result.ok, false);
  assert.equal(messages.join('').includes('private-token'), false);
});
test('timeout signal and redirect policy are supplied', async () => {
  await runSmoke(options({ fetchImpl: async (url, init) => {
    assert.ok(init.signal instanceof AbortSignal);
    assert.equal(init.redirect, 'manual');
    return response(url.pathname);
  }}));
});
test('aborted response bodies fail', async () => {
  const result = await runSmoke(options({ fetchImpl: async () => ({
    status: 200, text: async () => { throw new Error('AbortError'); },
  }) }));
  assert.equal(result.ok, false);
});
test('body download time is included in latency threshold', async () => {
  let clock = 0;
  const result = await runSmoke(options({
    maxMs: 10, now: () => clock,
    fetchImpl: async url => ({ status: 200, text: async () => {
      clock += 20; return url.pathname === '/api/health' ? '{"status":"ok"}' : 'content';
    }}),
  }));
  assert.equal(result.ok, false);
  assert.equal(result.results[0].elapsed, 20);
});
test('invalid timeout prevents all network requests', async () => {
  for (const maxMs of [0, -1, NaN, Infinity, 1.5, 60001]) {
    await assert.rejects(runSmoke(options({ maxMs })), /SMOKE_MAX_MS/);
  }
});
test('URLs with secrets, query strings or non-HTTP schemes fail', async () => {
  for (const baseUrl of ['https://user:pass@example.com', 'file:///tmp/file', 'https://example.com/?token=x', 'https://example.com/private', 'https://example.com/#x']) {
    await assert.rejects(runSmoke(options({ baseUrl })), /SMOKE_BASE_URL/);
  }
});
test('site origin override works without changing paths', async () => {
  await runSmoke(options({ baseUrl: 'https://example.com/', fetchImpl: async url => {
    assert.equal(url.origin, 'https://example.com'); return response(url.pathname);
  }}));
});
