import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

function loadModule(path, modules, globals) {
  const filename = new URL(path, import.meta.url);
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
    fileName: filename.pathname,
  });
  const compiledModule = { exports: {} };
  runInNewContext(outputText, { ...globals, module: compiledModule, exports: compiledModule.exports,
    require(name) { assert.ok(Object.hasOwn(modules, name), `Unexpected import: ${name}`); return modules[name]; },
  }, { filename: filename.pathname });
  return compiledModule.exports;
}

const flush = () => new Promise((resolve) => setImmediate(resolve));
function deferred() { let resolve; const promise = new Promise((done) => { resolve = done; }); return { promise, resolve }; }
function nodes(node) {
  if (Array.isArray(node)) return node.flatMap(nodes);
  if (!node || typeof node !== 'object') return [];
  return [node, ...nodes(node.props?.children)];
}
const text = (node) => Array.isArray(node) ? node.map(text).join('')
  : node && typeof node === 'object' ? text(node.props?.children) : String(node ?? '');

async function mount({ failure, waitForRead, waitForMove, waitForInbox, waitForDraft } = {}) {
  const slots = []; const effects = []; const calls = [];
  let cursor = 0; let dirty = true;
  const message = { uid: 23, subject: 'Recovery fixture', from: 'sender@example.com', to: 'owner@example.com', seen: true, body: 'Fixture body' };
  const mail = { INBOX: [message], 'INBOX.Trash': [], 'INBOX.Archive': [] };
  const folders = [{ mailbox: 'INBOX', name: 'Inbox' }, { mailbox: 'INBOX.Trash', name: 'Trash' }, { mailbox: 'INBOX.Archive', name: 'Archive' }];
  const globals = {
    Error, FormData, URLSearchParams, process: { env: {} }, window: { location: { hostname: 'dashboard.example.com' } },
    async fetch(url, options) {
      calls.push({ url, options });
      const u = new URL(url, 'https://dashboard.example.com');
      const folder = u.searchParams.get('folder') || 'INBOX';
      const json = (payload, status = 200) => Response.json(payload, { status });
      if (u.pathname.endsWith('/mail/accounts')) return json({ accounts: [
        { id: 7, name: 'Owner', address: 'owner@example.com', status: 'ready' },
        { id: 8, name: 'Other', address: 'other@example.com', status: 'ready' },
      ] });
      if (u.pathname.endsWith('/folders')) return json({ folders });
      if (u.pathname.endsWith('/messages')) {
        const snapshot = mail[folder].map((row) => ({ ...row, body: undefined }));
        if (folder === 'INBOX' && waitForInbox) await waitForInbox;
        return json({ messages: snapshot });
      }
      if (u.pathname.endsWith('/reply-draft')) {
        if (waitForDraft) await waitForDraft;
        return json({ draft: { id: 11, to: ['sender@example.com'], subject: 'Re: Recovery fixture', text_body: 'A reply for human review.' },
          triage: { category: 'general', priority: 'normal', confidence: 80 }, message: 'Ready for review.' });
      }
      if (options.method === 'DELETE') {
        if (waitForMove) await waitForMove;
        if (failure) return json({ message: failure }, 503);
        mail['INBOX.Trash'] = [{ ...message, uid: 57 }]; mail.INBOX = [];
        return json({ message: 'Message moved to Trash.', destination: 'INBOX.Trash' });
      }
      if (u.pathname.endsWith('/move')) {
        if (waitForMove) await waitForMove;
        if (failure) return json({ message: failure }, 503);
        const data = JSON.parse(options.body);
        mail[data.destination] = [{ ...message, uid: 101 }]; mail[data.folder] = [];
        return json({ message: 'Message moved.' });
      }
      if (/\/messages\/\d+$/.test(u.pathname)) {
        const row = { ...(mail[folder][0] || message) };
        if (waitForRead) await waitForRead;
        return json({ message: row });
      }
      throw new Error(`Unexpected request: ${options.method} ${url}`);
    },
  };
  const api = loadModule('../lib/api.ts', { '@/lib/backend': { getBackendUrl: () => '' } }, globals);
  const same = (left, right) => left && right && left.length === right.length && left.every((item, index) => Object.is(item, right[index]));
  const jsx = (type, props) => ({ type, props });
  const { default: Page } = loadModule('../app/dashboard/mailbox/page.tsx', {
    react: {
      useState(initial) {
        const index = cursor++;
        if (!slots[index]) {
          slots[index] = { value: initial, set(value) { slots[index].value = typeof value === 'function' ? value(slots[index].value) : value; dirty = true; } };
        }
        return [slots[index].value, slots[index].set];
      },
      useRef(initial) { const index = cursor++; slots[index] ||= { current: initial }; return slots[index]; },
      useCallback(callback, deps) { const index = cursor++; if (!same(slots[index]?.deps, deps)) slots[index] = { deps, callback }; return slots[index].callback; },
      useEffect(effect, deps) {
        const index = cursor++;
        if (!same(slots[index]?.deps, deps)) {
          slots[index]?.cleanup?.(); slots[index] = { deps }; effects.push(() => { slots[index].cleanup = effect(); });
        }
      },
    },
    'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: Symbol('Fragment') },
    '@/contexts/AuthContext': { useAuth: () => ({ token: 'test-token' }) }, '@/lib/api': api,
  }, globals);
  let tree;
  function render() { cursor = 0; dirty = false; tree = nodes(Page()); effects.splice(0).forEach((effect) => effect()); }
  async function settle() { for (let round = 0; round < 8; round++) { if (dirty || !tree) render(); await flush(); } if (dirty) render(); }
  const button = (name) => tree.find((node) => node.type === 'button' && (typeof name === 'string' ? text(node) === name : name.test(text(node))));
  const select = (label) => tree.find((node) => node.type === 'select' && node.props['aria-label'] === label);
  const click = async (name) => { const control = button(name); assert.ok(control, `Missing button: ${name}`); assert.ok(!control.props.disabled, `Disabled button: ${name}`); control.props.onClick(); await settle(); };
  const status = () => text(tree.find((node) => node.props?.role === 'status'));
  const error = () => text(tree.find((node) => node.props?.role === 'alert'));
  await settle();
  return { calls, mail, button, select, click, settle, status, error, tree: () => tree, message };
}

test('Move to Trash uses DELETE and refreshes the source without permanent-delete UI', async () => {
  const page = await mount();
  await page.click(/Recovery fixture/);
  await page.click('Move to Trash');
  const requests = page.calls.filter(({ options }) => options.method === 'DELETE');
  assert.equal(requests.length, 1);
  assert.match(requests[0].url, /accounts\/7\/messages\/23\?folder=INBOX$/);
  assert.match(page.status(), /moved to Trash/);
  assert.equal(page.button(/Recovery fixture/), undefined);
  assert.equal(page.button('Delete'), undefined);
});

test('Trash offers restore using its new UID and the INBOX provider path', async () => {
  const page = await mount(); page.mail['INBOX.Trash'] = [{ ...page.message, uid: 57 }];
  await page.click(/⌫ Trash/); await page.click(/Recovery fixture/);
  assert.equal(page.button('Move to Trash'), undefined);
  await page.click('Restore to Inbox');
  const request = page.calls.find(({ url }) => url.endsWith('/messages/57/move'));
  assert.deepEqual(JSON.parse(request.options.body), { folder: 'INBOX.Trash', destination: 'INBOX' });
  assert.match(page.status(), /restored to Inbox/);
});

test('Move menu submits the provider path rather than the display label', async () => {
  const page = await mount(); await page.click(/Recovery fixture/);
  const menu = page.select('Move message');
  const options = nodes(menu).filter((node) => node.type === 'option');
  assert.equal(options.find((node) => text(node) === 'Archive').props.value, 'INBOX.Archive');
  assert.equal(options.some((node) => node.props.value === 'INBOX'), false);
  menu.props.onChange({ target: { value: 'INBOX.Archive' } }); await page.settle();
  const request = page.calls.find(({ url }) => url.endsWith('/move'));
  assert.equal(JSON.parse(request.options.body).destination, 'INBOX.Archive');
});

test('a missing Trash error preserves the message and does not report success', async () => {
  const page = await mount({ failure: 'Could not identify a unique Trash folder.' });
  await page.click(/Recovery fixture/); await page.click('Move to Trash');
  assert.equal(page.error(), 'Could not identify a unique Trash folder.Dismiss');
  assert.equal(page.status(), ''); assert.ok(page.button(/Recovery fixture/));
  assert.equal(page.button('Move to Trash').props.disabled, false);
});

test('a restore failure remains visible and does not discard the source row', async () => {
  const page = await mount({ failure: 'Move could not be confirmed.' }); page.mail['INBOX.Trash'] = [{ ...page.message, uid: 57 }];
  await page.click(/⌫ Trash/); await page.click(/Recovery fixture/); await page.click('Restore to Inbox');
  assert.match(page.error(), /Move could not be confirmed/); assert.equal(page.status(), ''); assert.ok(page.button(/Recovery fixture/));
});

test('account switches discard a pending message read and cannot act on the old UID', async () => {
  const pending = deferred(); const page = await mount({ waitForRead: pending.promise });
  await page.click(/Recovery fixture/);
  assert.equal(page.button('Move to Trash').props.disabled, true);
  const account = page.tree().find((node) => node.props?.id === 'mail-account');
  account.props.onChange({ target: { value: '8' } }); await page.settle();
  pending.resolve(); await page.settle();
  assert.equal(page.tree().some((node) => node.type === 'h3' && text(node) === 'Recovery fixture'), false);
  assert.equal(page.button('Move to Trash'), undefined);
  assert.equal(page.calls.some(({ options }) => options.method === 'DELETE'), false);
});

test('folder switches discard pending reads even when another folder reuses the UID', async () => {
  const pending = deferred(); const page = await mount({ waitForRead: pending.promise });
  await page.click(/Recovery fixture/); await page.click(/⌫ Trash/);
  pending.resolve(); await page.settle();
  assert.equal(page.tree().some((node) => node.type === 'h3' && text(node) === 'Recovery fixture'), false);
  assert.equal(page.button('Move to Trash'), undefined); assert.equal(page.button('Restore to Inbox'), undefined);
});

test('clicking the current folder refreshes its messages instead of leaving an empty list', async () => {
  const page = await mount(); await page.click(/Recovery fixture/); await page.click(/▣ Inbox/);
  assert.ok(page.button(/Recovery fixture/));
  assert.equal(page.button('Move to Trash'), undefined);
});

test('a delayed source listing cannot replace the selected Trash folder listing', async () => {
  const pending = deferred(); const page = await mount({ waitForInbox: pending.promise });
  await page.click(/⌫ Trash/); pending.resolve(); await page.settle();
  assert.equal(page.button(/Recovery fixture/), undefined);
});

test('repeated clicks share one mutation and navigation is locked until it completes', async () => {
  const pending = deferred(); const page = await mount({ waitForMove: pending.promise });
  await page.click(/Recovery fixture/);
  const action = page.button('Move to Trash'); action.props.onClick(); action.props.onClick(); await page.settle();
  assert.equal(page.calls.filter(({ options }) => options.method === 'DELETE').length, 1);
  assert.equal(page.button(/⌫ Trash/).props.disabled, true);
  pending.resolve(); await page.settle();
  assert.equal(page.button(/⌫ Trash/).props.disabled, false); assert.match(page.status(), /moved to Trash/);
});

test('a reply draft shows plain-text content for review without sending', async () => {
  const page = await mount(); await page.click(/Recovery fixture/);
  const button = page.button('Create review draft');
  button.props.onClick(); button.props.onClick();
  await page.settle();
  const preview = page.tree().find(node => node.props?.['aria-label'] === 'Unsent reply preview');
  assert.ok(preview);
  assert.match(text(preview), /sender@example.com/);
  assert.match(text(preview), /A reply for human review/);
  assert.match(page.status(), /No email was sent/);
  assert.equal(page.calls.filter(({ url }) => url.includes('/reply-draft')).length, 1);
  assert.equal(page.calls.filter(({ url }) => url.endsWith('/send')).length, 0);
});

test('a late reply draft never appears on another account with the same message UID', async () => {
  const response = deferred();
  const page = await mount({ waitForDraft: response.promise });
  await page.click(/Recovery fixture/);
  page.button('Create review draft').props.onClick();
  const account = page.tree().find(node => node.props?.id === 'mail-account');
  account.props.onChange({ target: { value: '8' } });
  await page.settle(); await page.click(/Recovery fixture/);
  response.resolve(); await page.settle();
  assert.equal(page.tree().some(node => node.props?.['aria-label'] === 'Unsent reply preview'), false);
  assert.doesNotMatch(page.status(), /Reply draft/);
});
