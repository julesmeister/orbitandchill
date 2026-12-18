import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { savedChartMatches, chartShowsBirth, normalizeTime } from './chartMatch';

const anaReq = { subjectName: 'Ana', dateOfBirth: '1990-01-01', timeOfBirth: '23:15', latitude: 10.3157, longitude: 123.8854 };
const anaRow = { subjectName: 'Ana', dateOfBirth: '1990-01-01', timeOfBirth: '23:15', latitude: 10.3157, longitude: 123.8854 };
const meRow = { subjectName: 'Jules', dateOfBirth: '1995-05-05', timeOfBirth: '08:00', latitude: 14.5995, longitude: 120.9842 };

test("the owner's saved chart is never reused for another person's request", () => {
  assert.equal(savedChartMatches(meRow, anaReq), false);
});

test('the matching saved chart is reused', () => {
  assert.equal(savedChartMatches(anaRow, anaReq), true);
  assert.equal(savedChartMatches({ ...anaRow, subjectName: ' ana ', latitude: '10.31570' }, anaReq), true);
});

test('same birth details under a different name are not reused', () => {
  assert.equal(savedChartMatches({ ...anaRow, subjectName: 'Ben' }, anaReq), false);
  assert.equal(savedChartMatches(null, anaReq), false);
});

test('time formats are compared by hour and minute', () => {
  assert.equal(normalizeTime('8:5'), '08:05');
  assert.equal(normalizeTime('08:05:00'), '08:05');
  assert.equal(savedChartMatches({ ...anaRow, timeOfBirth: '23:15:00' }, anaReq), true);
});

test('the client rejects a chart drawn for different birth details', () => {
  const ana = { dateOfBirth: '1990-01-01', timeOfBirth: '23:15', coordinates: { lat: '10.3157', lon: '123.8854' } };
  const me = { dateOfBirth: '1995-05-05', timeOfBirth: '08:00', coordinates: { lat: '14.5995', lon: '120.9842' } };
  assert.equal(chartShowsBirth(ana, ana), true);
  assert.equal(chartShowsBirth(me, ana), false);
  assert.equal(chartShowsBirth({ ...ana, coordinates: { lat: '', lon: '' } }, ana), false);
  assert.equal(chartShowsBirth(undefined, ana), false);
});
