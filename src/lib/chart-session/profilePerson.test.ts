import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { pickActivePerson, isOwnerProfileId, ownerProfilePerson } from './profilePerson';

const now = new Date();
const meBirth = { dateOfBirth: '1995-05-05', timeOfBirth: '08:00', locationOfBirth: 'Manila', coordinates: { lat: '14.5995', lon: '120.9842' } };
const oldBirth = { ...meBirth, timeOfBirth: '07:00' };
const anaBirth = { dateOfBirth: '1990-01-01', timeOfBirth: '23:15', locationOfBirth: 'Cebu', coordinates: { lat: '10.3157', lon: '123.8854' } };
const owner = { id: 'user-1', username: 'Jules', birthData: meBirth };
const self: any = { id: 'p-self', userId: 'user-1', name: 'Jules', relationship: 'self', isDefault: true, birthData: oldBirth, createdAt: now, updatedAt: now };
const anaDefault: any = { id: 'p-ana', userId: 'user-1', name: 'Ana', relationship: 'other', isDefault: true, birthData: anaBirth, createdAt: now, updatedAt: now };

test('the chart person and then the selection win', () => {
  assert.equal(pickActivePerson({ chartPerson: anaDefault, selected: self, people: [self], owner })?.id, 'p-ana');
  assert.equal(pickActivePerson({ selected: anaDefault, people: [self], owner })?.id, 'p-ana');
});

test('a friend marked default or listed first is never picked for the owner', () => {
  const p = pickActivePerson({ people: [anaDefault], owner });
  assert.ok(p);
  assert.equal(isOwnerProfileId(p.id), true);
  assert.equal(p.birthData.dateOfBirth, '1995-05-05');
});

test("the owner's entry uses the account birth data, like the chart", () => {
  const p = pickActivePerson({ people: [anaDefault, self], owner });
  assert.equal(p?.id, 'p-self');
  assert.equal(p?.birthData.timeOfBirth, '08:00');
});

test('no owner birth data and no owner entry means nothing to act on', () => {
  assert.equal(pickActivePerson({ people: [anaDefault], owner: { id: 'user-1', username: 'Jules', birthData: null } }), null);
  assert.equal(pickActivePerson({ people: [], owner: null }), null);
  assert.equal(ownerProfilePerson(null), null);
  assert.equal(isOwnerProfileId('p-self'), false);
});
