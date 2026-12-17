import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { ownedChart } from './chartOwner';

test('a chart owned by the requester is accepted', () => {
  const r = ownedChart({ id: 'c1', userId: 'user-1' }, 'user-1');
  assert.equal(r.issue, null);
  assert.equal(r.chart?.userId, 'user-1');
});

test('a saved chart without an owner field is stamped with the requester', () => {
  const r = ownedChart({ id: 'c1' } as { id: string; userId?: string }, 'user-1');
  assert.equal(r.issue, 'missing-owner');
  assert.equal(r.chart?.userId, 'user-1');
  assert.equal(r.chart?.id, 'c1');
});

test('snake_case and padded owner fields still match', () => {
  assert.equal(ownedChart({ id: 'c1', user_id: 'user-1' }, 'user-1').issue, null);
  assert.equal(ownedChart({ id: 'c1', userId: ' user-1 ' }, 'user-1').chart?.userId, 'user-1');
});

test("another user's chart is rejected, never returned", () => {
  const r = ownedChart({ id: 'c1', userId: 'user-2' }, 'user-1');
  assert.equal(r.issue, 'mismatch');
  assert.equal(r.chart, null);
  assert.equal(r.owner, 'user-2');
});

test('no chart means nothing to check', () => {
  assert.deepEqual(ownedChart(null, 'user-1'), { chart: null, issue: null, owner: null });
});
