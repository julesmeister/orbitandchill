import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { resolveChartSubject, chartSubjectKey, hasCompleteBirthData } from './subject';

const ownerBirth = { dateOfBirth: '1995-05-05', timeOfBirth: '08:00', locationOfBirth: 'Manila', coordinates: { lat: '14.5995', lon: '120.9842' } };
const otherBirth = { dateOfBirth: '1990-01-01', timeOfBirth: '23:15', locationOfBirth: 'Cebu', coordinates: { lat: '10.3157', lon: '123.8854' } };
const owner = { id: 'user-1', username: 'Jules', birthData: ownerBirth };
const now = new Date();
const selfPerson: any = { id: 'p-self', userId: 'user-1', name: 'Jules', relationship: 'self', isDefault: true, birthData: ownerBirth, createdAt: now, updatedAt: now };
const friend: any = { id: 'p-friend', userId: 'user-1', name: 'Ana', relationship: 'other', isDefault: false, birthData: otherBirth, createdAt: now, updatedAt: now };

test('a selected non-owner person is the chart subject', () => {
  const s = resolveChartSubject({ owner, selected: friend, defaultPerson: selfPerson });
  assert.ok(s);
  assert.equal(s.kind, 'person');
  assert.equal(s.personId, 'p-friend');
  assert.equal(s.name, 'Ana');
  assert.equal(s.birthData.dateOfBirth, '1990-01-01');
});

test('with no selection the owner is the subject', () => {
  const s = resolveChartSubject({ owner, selected: null, defaultPerson: selfPerson });
  assert.ok(s);
  assert.equal(s.kind, 'owner');
  assert.equal(s.birthData.dateOfBirth, '1995-05-05');
});

test('a selected person with incomplete data never falls back to the owner', () => {
  const broken = { ...friend, birthData: { ...otherBirth, timeOfBirth: '' } };
  assert.equal(resolveChartSubject({ owner, selected: broken, defaultPerson: selfPerson }), null);
});

test('different people produce different keys, even with identical birth data', () => {
  const twin = { ...friend, id: 'p-twin', name: 'Ben' };
  const a = resolveChartSubject({ owner, selected: friend, defaultPerson: null });
  const b = resolveChartSubject({ owner, selected: twin, defaultPerson: null });
  assert.ok(a && b);
  assert.notEqual(chartSubjectKey('user-1', a), chartSubjectKey('user-1', b));
});

test('coordinate formatting does not change the key', () => {
  const a = resolveChartSubject({ owner, selected: friend, defaultPerson: null });
  const reformatted = { ...friend, birthData: { ...otherBirth, coordinates: { lat: '10.315700', lon: '123.88540' } } };
  const b = resolveChartSubject({ owner, selected: reformatted, defaultPerson: null });
  assert.ok(a && b);
  assert.equal(chartSubjectKey('user-1', a), chartSubjectKey('user-1', b));
});

test('no owner means no subject', () => {
  assert.equal(resolveChartSubject({ owner: null, selected: friend, defaultPerson: null }), null);
  assert.equal(hasCompleteBirthData(null), false);
});
