import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { mergeFetchedPeople, reconcileSelection, settledIds } from './peopleSync';

const none = { created: new Set<string>(), deleted: new Set<string>() };

test('a stale fetch does not drop a person created meanwhile', () => {
  const current = [{ id: 'a' }, { id: 'new' }];
  const fetched = [{ id: 'a' }];
  const merged = mergeFetchedPeople(fetched, current, { created: new Set(['new']), deleted: new Set<string>() });
  assert.deepEqual(merged.map(p => p.id), ['a', 'new']);
  assert.equal(reconcileSelection('new', merged), 'new');
});

test('a stale fetch does not resurrect a deleted person', () => {
  const merged = mergeFetchedPeople([{ id: 'a' }, { id: 'gone' }], [{ id: 'a' }], { created: new Set<string>(), deleted: new Set(['gone']) });
  assert.deepEqual(merged.map(p => p.id), ['a']);
});

test('without pending changes the server list wins', () => {
  const merged = mergeFetchedPeople([{ id: 'b' }], [{ id: 'a' }], none);
  assert.deepEqual(merged.map(p => p.id), ['b']);
  assert.equal(reconcileSelection('a', merged), null);
  assert.equal(reconcileSelection('shared_x', merged), 'shared_x');
});

test('settled ids are released once the server confirms them', () => {
  const s = settledIds([{ id: 'new' }], { created: new Set(['new', 'later']), deleted: new Set(['gone']) });
  assert.deepEqual(s.created, ['new']);
  assert.deepEqual(s.deleted, ['gone']);
});
