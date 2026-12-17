import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { ownerPersonId } from './ownerSelection';

test('the default self entry wins', () => {
  assert.equal(ownerPersonId([
    { id: 'friend', relationship: 'other' },
    { id: 'self-old', relationship: 'self' },
    { id: 'self-main', relationship: 'self', isDefault: true },
  ]), 'self-main');
});

test('any self entry is used when none is default', () => {
  assert.equal(ownerPersonId([{ id: 'friend', relationship: 'friend', isDefault: true }, { id: 'me', relationship: 'self' }]), 'me');
});

test('no self entry means null, so a selected friend is cleared', () => {
  assert.equal(ownerPersonId([{ id: 'friend', relationship: 'other', isDefault: true }]), null);
  assert.equal(ownerPersonId([]), null);
});
