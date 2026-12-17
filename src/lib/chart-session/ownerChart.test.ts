import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { birthFingerprint, ownerChartFor, shouldPublishOwnerChart } from './ownerChart';

const me = { dateOfBirth: '1995-05-05', timeOfBirth: '08:00', coordinates: { lat: '14.5995', lon: '120.9842' } };
const friend = { dateOfBirth: '1990-01-01', timeOfBirth: '23:15', coordinates: { lat: '10.3157', lon: '123.8854' } };

test('only an owner-subject chart with the owner birth data is published', () => {
  assert.equal(shouldPublishOwnerChart(true, me, me), true);
  assert.equal(shouldPublishOwnerChart(false, me, me), false);
  assert.equal(shouldPublishOwnerChart(true, me, friend), false);
  assert.equal(shouldPublishOwnerChart(true, null, me), false);
});

test('the owner chart disappears when birth data is edited', () => {
  const entry = { userId: 'u1', fingerprint: birthFingerprint(me) as string, chart: 'ME' };
  assert.equal(ownerChartFor(entry, 'u1', me), 'ME');
  assert.equal(ownerChartFor(entry, 'u1', { ...me, timeOfBirth: '08:01' }), null);
});

test('the owner chart is never shown to another account', () => {
  const entry = { userId: 'u1', fingerprint: birthFingerprint(me) as string, chart: 'ME' };
  assert.equal(ownerChartFor(entry, 'u2', me), null);
  assert.equal(ownerChartFor(entry, null, me), null);
  assert.equal(ownerChartFor(null, 'u1', me), null);
});

test('coordinate formatting does not matter, incomplete data never matches', () => {
  assert.equal(birthFingerprint(me), birthFingerprint({ ...me, coordinates: { lat: '14.599500', lon: '120.98420' } }));
  assert.equal(birthFingerprint({ ...me, coordinates: { lat: '', lon: '' } }), null);
  assert.equal(birthFingerprint({ ...me, timeOfBirth: '' }), null);
});
