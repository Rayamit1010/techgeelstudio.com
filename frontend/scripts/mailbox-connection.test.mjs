import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

// Exercise the real page callbacks and API client without adding a DOM/test
// framework. Hooks retain state across renders; JSX remains an inspectable tree.
function loadModule(path, modules, globals) {
  const filename = new URL(path, import.meta.url);
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: filename.pathname,
  });
  const compiledModule = { exports: {} };
  runInNewContext(outputText, {
    ...globals, module: compiledModule, exports: compiledModule.exports,
    require(name) {
      assert.ok(Object.hasOwn(modules, name), `Unexpected import: ${name}`);
      return modules[name];
    },
  }, { filename: filename.pathname });
  return compiledModule.exports;
}

const flush = () => new Promise((resolve) => setImmediate(resolve));

async function mount({ succeeds = false, refreshFailure, waitForRefresh, waitForInitial, rejection } = {}) {
  const states = [];
  const effects = [];
  const calls = [];
  const alerts = [];
  let cursor = 0;
  let stateUpdates = 0;
  let mounted = false;
  let status = succeeds ? 'error' : 'ready';
  let agentReads = 0;
  let accountReads = 0;
  const json = (payload, status = 200) => Response.json(payload, { status });
  const globals = {
    Error, FormData, URLSearchParams,
    process: { env: {} },
    window: { location: { hostname: 'dashboard.example.com' }, alert: (message) => alerts.push(message) },
    async fetch(url, options) {
      calls.push({ url, options });
      if (url.endsWith('/agents/email_accounts')) {
        agentReads++;
        if (agentReads === 2 && refreshFailure === 'agent') return json({ message: 'Agent refresh failed.' }, 500);
        return json({ data: { enabled: true, autonomy: '1', capabilities: [] } });
      }
      if (url.endsWith('/accounts/7/test')) {
        if (rejection !== undefined) throw rejection;
        status = succeeds ? 'ready' : 'error';
        return succeeds
          ? json({ result: { status, message: 'IMAP connection verified.', folders: 3 } })
          : json({ message: 'Mailbox test failed: IMAP authentication failed.' }, 503);
      }
      assert.ok(url.endsWith('/mail/accounts'), `Unexpected request: ${url}`);
      accountReads++;
      if (accountReads === 1 && waitForInitial) await waitForInitial;
      if (accountReads > 1) {
        if (waitForRefresh) await waitForRefresh;
        if (accountReads === 2 && refreshFailure === 'accounts') return json({ message: 'Account refresh failed.' }, 500);
      }
      return json({ accounts: [{ id: 7, name: 'Support', address: 'support@example.com', status }] });
    },
  };
  const api = loadModule('../lib/api.ts', { '@/lib/backend': { getBackendUrl: () => '' } }, globals);
  const jsx = (type, props) => ({ type, props });
  const { default: Page } = loadModule('../app/dashboard/email-accounts/page.tsx', {
    react: {
      useState(initial) {
        const index = cursor++;
        if (!(index in states)) states[index] = initial;
        return [states[index], (value) => { stateUpdates++; states[index] = value; }];
      },
      useCallback: (callback) => callback,
      useEffect: (effect) => { if (!mounted) effects.push(effect); },
    },
    'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: Symbol('Fragment') },
    '@/contexts/AuthContext': { useAuth: () => ({ token: 'test-token' }) },
    '@/lib/api': api,
  }, globals);
  function nodes(node) {
    if (Array.isArray(node)) return node.flatMap(nodes);
    if (!node || typeof node !== 'object') return [];
    return [node, ...nodes(node.props?.children)];
  }
  const text = (node) => Array.isArray(node) ? node.map(text).join('')
    : node && typeof node === 'object' ? text(node.props?.children) : String(node ?? '');
  function view() {
    cursor = 0;
    const tree = nodes(Page());
    return {
      button: tree.find((node) => node.type === 'button' && /Test connection|Testing…/.test(text(node))),
      refreshButton: tree.find((node) => node.type === 'button' && text(node) === 'Refresh status'),
      row: text(tree.find((node) => node.props?.className === 'mail-agent-mailbox')),
      error: text(tree.find((node) => node.props?.role === 'alert')),
    };
  }
  view();
  mounted = true;
  const cleanups = effects.map((effect) => effect());
  await flush();
  return {
    view, calls, alerts, accountReads: () => accountReads,
    stateUpdates: () => stateUpdates,
    unmount: () => cleanups.forEach((cleanup) => cleanup?.()),
  };
}

test('HTTP 503 refreshes a ready row to error and preserves the test error', async () => {
  let finishRefresh;
  const waitForRefresh = new Promise((resolve) => { finishRefresh = resolve; });
  const page = await mount({ waitForRefresh });
  assert.match(page.view().row, /support@example.com · ready/);
  page.view().button.props.onClick();
  await flush();
  assert.equal(page.accountReads(), 2);
  assert.equal(page.view().button.props.disabled, true, 'Remain busy until the refresh completes');
  finishRefresh();
  await flush();
  assert.match(page.view().row, /support@example.com · error/);
  assert.equal(page.view().error, 'Mailbox test failed: IMAP authentication failed.');
  assert.equal(page.view().button.props.disabled, false);
  assert.equal(page.alerts.length, 0);
  const request = page.calls.find(({ url }) => url.endsWith('/accounts/7/test'));
  assert.equal(request.options.method, 'POST');
  assert.equal(request.options.headers.Authorization, 'Bearer test-token');
});

for (const refreshFailure of ['agent', 'accounts']) {
  test(`a failed ${refreshFailure} refresh cannot replace the original test error`, async () => {
    const page = await mount({ refreshFailure });
    page.view().button.props.onClick();
    await flush();
    assert.equal(page.view().error, `Mailbox test failed: IMAP authentication failed. ${refreshFailure === 'agent' ? 'Agent' : 'Account'} refresh failed.`);
    assert.equal(page.view().button.props.disabled, false);
    assert.equal(page.alerts.length, 0);
    assert.equal(page.accountReads(), 2, 'Agent failure must not prevent the accounts refresh');
    assert.match(page.view().row, refreshFailure === 'agent'
      ? /support@example.com · error/
      : /support@example.com · Status unavailable — refresh required/);
    assert.doesNotMatch(page.view().row, /· ready/);
  });
}

test('a non-Error rejection still refreshes and displays the fallback error', async () => {
  const page = await mount({ rejection: 'offline' });
  page.view().button.props.onClick();
  await flush();
  assert.equal(page.accountReads(), 2);
  assert.equal(page.view().error, 'Mailbox connection test failed.');
  assert.equal(page.view().button.props.disabled, false);
});

test('a successful test still refreshes the row and shows the folder count', async () => {
  const page = await mount({ succeeds: true });
  assert.match(page.view().row, /support@example.com · error/);
  page.view().button.props.onClick();
  await flush();
  assert.equal(page.accountReads(), 2);
  assert.match(page.view().row, /support@example.com · ready/);
  assert.equal(page.view().error, '');
  assert.equal(page.view().button.props.disabled, false);
  assert.deepEqual(page.alerts, ['IMAP connection verified. 3 folders available.']);
});

for (const refreshFailure of ['agent', 'accounts']) {
  test(`a successful connection test retains a failed ${refreshFailure} refresh warning`, async () => {
    const page = await mount({ succeeds: true, refreshFailure });
    page.view().button.props.onClick();
    await flush();
    assert.equal(page.accountReads(), 2);
    assert.equal(page.view().error, `${refreshFailure === 'agent' ? 'Agent' : 'Account'} refresh failed.`);
    assert.equal(page.view().button.props.disabled, false);
    assert.equal(page.alerts.length, 0, 'Do not show an unqualified success alert after refresh failure');
    assert.match(page.view().row, refreshFailure === 'agent'
      ? /support@example.com · ready/
      : /support@example.com · Status unavailable — refresh required/);
    assert.doesNotMatch(page.view().row, /· error/);
  });
}

test('manual refresh replaces unavailable status with the persisted status after recovery', async () => {
  const page = await mount({ refreshFailure: 'accounts' });
  page.view().button.props.onClick();
  await flush();
  assert.match(page.view().row, /Status unavailable — refresh required/);
  page.view().refreshButton.props.onClick();
  await flush();
  assert.equal(page.accountReads(), 3);
  assert.match(page.view().row, /support@example.com · error/);
  assert.doesNotMatch(page.view().row, /Status unavailable/);
  assert.equal(page.view().error, '');
  assert.equal(page.calls.filter(({ url }) => url.endsWith('/accounts/7/test')).length, 1);
});

test('a late initial refresh cannot update state after unmount', async () => {
  let finishInitial;
  const waitForInitial = new Promise((resolve) => { finishInitial = resolve; });
  const page = await mount({ waitForInitial });
  page.unmount();
  const before = page.stateUpdates();
  finishInitial();
  await flush();
  assert.equal(page.stateUpdates(), before);
  assert.equal(page.view().row, '');
});
