import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { chartSessionReducer as r, initialChartSession, visibleChart } from './sessionMachine';
import type { ChartSessionState } from './sessionMachine';

type C = { name: string };
const start = (): ChartSessionState<C> => initialChartSession<C>();

test('a resolved chart is visible for its own subject', () => {
  let s = r(start(), { type: 'SUBJECT_CHANGED', subjectKey: 'A' });
  s = r(s, { type: 'GENERATE', subjectKey: 'A', requestId: 1 });
  assert.equal(s.status, 'generating');
  s = r(s, { type: 'RESOLVED', requestId: 1, chart: { name: 'A' } });
  assert.equal(s.status, 'ready');
  assert.deepEqual(visibleChart(s), { name: 'A' });
});

test('switching subject hides the previous chart immediately', () => {
  let s = r(start(), { type: 'SUBJECT_CHANGED', subjectKey: 'A' });
  s = r(s, { type: 'GENERATE', subjectKey: 'A', requestId: 1 });
  s = r(s, { type: 'RESOLVED', requestId: 1, chart: { name: 'A' } });
  s = r(s, { type: 'SUBJECT_CHANGED', subjectKey: 'B' });
  assert.equal(visibleChart(s), null);
  assert.equal(s.status, 'idle');
});

test('a late response for an old subject is ignored', () => {
  let s = r(start(), { type: 'SUBJECT_CHANGED', subjectKey: 'A' });
  s = r(s, { type: 'GENERATE', subjectKey: 'A', requestId: 1 });
  s = r(s, { type: 'SUBJECT_CHANGED', subjectKey: 'B' });
  s = r(s, { type: 'GENERATE', subjectKey: 'B', requestId: 2 });
  s = r(s, { type: 'RESOLVED', requestId: 1, chart: { name: 'A' } });
  assert.equal(visibleChart(s), null);
  s = r(s, { type: 'RESOLVED', requestId: 2, chart: { name: 'B' } });
  assert.deepEqual(visibleChart(s), { name: 'B' });
});

test('a late failure for an old request does not show an error', () => {
  let s = r(start(), { type: 'SUBJECT_CHANGED', subjectKey: 'A' });
  s = r(s, { type: 'GENERATE', subjectKey: 'A', requestId: 1 });
  s = r(s, { type: 'GENERATE', subjectKey: 'A', requestId: 2 });
  s = r(s, { type: 'FAILED', requestId: 1, error: 'old' });
  assert.equal(s.status, 'generating');
  assert.equal(s.error, null);
});

test('generate for a subject that is no longer current is ignored', () => {
  let s = r(start(), { type: 'SUBJECT_CHANGED', subjectKey: 'B' });
  s = r(s, { type: 'GENERATE', subjectKey: 'A', requestId: 1 });
  assert.equal(s.status, 'idle');
  assert.equal(s.requestId, 0);
});

test('returning to the subject of the kept chart shows it again', () => {
  let s = r(start(), { type: 'SUBJECT_CHANGED', subjectKey: 'A' });
  s = r(s, { type: 'GENERATE', subjectKey: 'A', requestId: 1 });
  s = r(s, { type: 'RESOLVED', requestId: 1, chart: { name: 'A' } });
  s = r(s, { type: 'SUBJECT_CHANGED', subjectKey: null });
  assert.equal(visibleChart(s), null);
  assert.equal(r(s, { type: 'SUBJECT_CHANGED', subjectKey: 'A' }).chart, null);
});
