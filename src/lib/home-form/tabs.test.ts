import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { savedPersonTabs, personTabKey, personIdFromTab, NEW_TAB, ME_TAB } from './tabs';

const at = (day: number) => new Date(2026, 0, day);

test('saved people become first-name tabs, oldest first, owner excluded', () => {
  const tabs = savedPersonTabs([
    { id: 'b', name: 'Dymphna Cruz', relationship: 'friend', createdAt: at(3) },
    { id: 'me', name: 'Jules Lee', relationship: 'self', createdAt: at(1) },
    { id: 'a', name: 'Ana Reyes', relationship: 'other', createdAt: at(2) },
  ]);
  assert.deepEqual(tabs.map(t => t.label), ['Ana', 'Dymphna']);
  assert.equal(tabs[1].fullName, 'Dymphna Cruz');
  assert.equal(tabs[1].key, 'person:b');
});

test('shared first names add a last initial', () => {
  const tabs = savedPersonTabs([
    { id: '1', name: 'Ana Reyes', relationship: 'other', createdAt: at(1) },
    { id: '2', name: 'ana santos', relationship: 'other', createdAt: at(2) },
  ]);
  assert.deepEqual(tabs.map(t => t.label), ['Ana R.', 'ana S.']);
});

test('identical names stay distinguishable', () => {
  const tabs = savedPersonTabs([
    { id: '1', name: 'Ana', relationship: 'other', createdAt: at(1) },
    { id: '2', name: 'Ana', relationship: 'other', createdAt: at(2) },
  ]);
  assert.deepEqual(tabs.map(t => t.label), ['Ana', 'Ana 2']);
});

test('empty and very long names are handled', () => {
  const tabs = savedPersonTabs([
    { id: '1', name: '   ', relationship: 'other' },
    { id: '2', name: 'Maximiliansebastianus Cruz', relationship: 'other' },
  ]);
  assert.equal(tabs[0].label, 'Unnamed');
  assert.equal(tabs[1].label.length, 18);
  assert.ok(tabs[1].label.endsWith('\u2026'));
});

test('tab keys round-trip and fixed tabs are not people', () => {
  assert.equal(personIdFromTab(personTabKey('abc')), 'abc');
  assert.equal(personIdFromTab(NEW_TAB), null);
  assert.equal(personIdFromTab(ME_TAB), null);
  assert.equal(personIdFromTab('person:'), null);
  assert.equal(personIdFromTab(null), null);
});
