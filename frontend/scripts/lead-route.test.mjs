import assert from 'node:assert/strict';
import test from 'node:test';
import { leadIdFromPath } from '../lib/lead-route.ts';

test('a real lead URL survives the static template ID', () => {
  assert.equal(leadIdFromPath('/dashboard/leads/50/'), '50');
  assert.equal(leadIdFromPath('/dashboard/leads/53'), '53');
});

test('template, malformed and unrelated routes never select a CRM record', () => {
  for (const path of ['', '/dashboard/leads/0/', '/dashboard/leads/-1/',
    '/dashboard/leads/50/edit/', '/dashboard/leads/50evil/', '/other/50/']) {
    assert.equal(leadIdFromPath(path), null, path);
  }
});
