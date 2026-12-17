import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { resolveChartSubject, chartSubjectKey } from './subject';
import { mergeFetchedPeople, reconcileSelection } from './peopleSync';
import { chartSessionReducer as r, initialChartSession, visibleChart } from './sessionMachine';
import type { ChartSessionState } from './sessionMachine';
import { ownerPersonId } from './ownerSelection';
import { chartMainView, showChartSidebar } from './chartView';
import { shouldPublishOwnerChart } from './ownerChart';

/**
 * Whole-flow regression tests: people sync -> subject -> session -> view,
 * chained exactly the way useChartPage wires them.
 */

const now = new Date();
const meBirth = { dateOfBirth: '1995-05-05', timeOfBirth: '08:00', locationOfBirth: 'Manila', coordinates: { lat: '14.5995', lon: '120.9842' } };
const anaBirth = { dateOfBirth: '1990-01-01', timeOfBirth: '23:15', locationOfBirth: 'Cebu', coordinates: { lat: '10.3157', lon: '123.8854' } };
const owner = { id: 'user-1', username: 'Jules', birthData: meBirth };
const self: any = { id: 'p-self', userId: 'user-1', name: 'Jules', relationship: 'self', isDefault: true, birthData: meBirth, createdAt: now, updatedAt: now };
const ana: any = { id: 'p-ana', userId: 'user-1', name: 'Ana', relationship: 'other', isDefault: false, birthData: anaBirth, createdAt: now, updatedAt: now };

type C = { name: string };

function keyFor(selectedId: string | null, people: any[]): string | null {
  const selected = selectedId ? people.find(p => p.id === selectedId) || null : null;
  const defaultPerson = people.find(p => p.isDefault) || null;
  const subject = resolveChartSubject({ owner, selected, defaultPerson });
  return subject ? chartSubjectKey(owner.id, subject) : null;
}

test('someone-else: new person survives a stale fetch and becomes the chart subject', () => {
  const people = mergeFetchedPeople([self], [self, ana], { created: new Set(['p-ana']), deleted: new Set<string>() });
  const selectedId = reconcileSelection('p-ana', people);
  assert.equal(selectedId, 'p-ana');
  assert.notEqual(keyFor(selectedId, people), keyFor(null, people));
  assert.ok((keyFor(selectedId, people) || '').includes('Ana'));
});

test('switching Ana -> me while Ana is still generating shows only my chart', () => {
  const people = [self, ana];
  const kAna = keyFor('p-ana', people) as string;
  const kMe = keyFor(ownerPersonId(people), people) as string;
  let s: ChartSessionState<C> = initialChartSession<C>();
  s = r(s, { type: 'SUBJECT_CHANGED', subjectKey: kAna });
  s = r(s, { type: 'GENERATE', subjectKey: kAna, requestId: 1 });
  s = r(s, { type: 'SUBJECT_CHANGED', subjectKey: kMe });
  s = r(s, { type: 'GENERATE', subjectKey: kMe, requestId: 2 });
  s = r(s, { type: 'RESOLVED', requestId: 1, chart: { name: 'Ana' } });
  assert.equal(visibleChart(s), null);
  assert.equal(showChartSidebar(chartMainView({ hasUser: true, hasChart: false, hasError: false, isLoading: true, isGenerating: true })), true);
  s = r(s, { type: 'RESOLVED', requestId: 2, chart: { name: 'Jules' } });
  assert.deepEqual(visibleChart(s), { name: 'Jules' });
});

test('Me form without a saved self entry clears a friend and charts the owner', () => {
  const people = [ana];
  const selectedId = ownerPersonId(people);
  assert.equal(selectedId, null);
  const subject = resolveChartSubject({ owner, selected: null, defaultPerson: null });
  assert.ok(subject);
  assert.equal(subject.kind, 'owner');
  assert.equal(shouldPublishOwnerChart(subject.kind === 'owner', owner.birthData, subject.birthData), true);
});

test("a friend's chart is never published as the owner's chart", () => {
  const subject = resolveChartSubject({ owner, selected: ana, defaultPerson: self });
  assert.ok(subject);
  assert.equal(shouldPublishOwnerChart(subject.kind === 'owner', owner.birthData, subject.birthData), false);
});
