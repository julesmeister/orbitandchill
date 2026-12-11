/* eslint-disable @typescript-eslint/no-unused-vars */
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { deduplicateEvents } from './eventScan';
import type { AstrologicalEvent } from '@/utils/astrologicalEventDetection';

const event = (id: string, type: AstrologicalEvent['type'], name: string, day: number): AstrologicalEvent => ({
  id, type, name, date: new Date(Date.UTC(2026, 0, day)), description: '', emoji: '',
  rarity: 'common', impact: '',
});

test('progressive snapshots deduplicate without mutating scan input', () => {
  const first = event('first', 'conjunction', 'Conjunction', 1);
  const duplicate = event('second', 'conjunction', 'Conjunction', 10);
  const later = event('third', 'conjunction', 'Conjunction', 31);
  const events = [first, duplicate, later];
  assert.deepEqual(deduplicateEvents(events).map(item => item.id), ['first', 'third']);
  assert.deepEqual(events, [first, duplicate, later]);
});

test('final snapshots retain distinct yearly retrogrades and first duplicate', () => {
  const events = [
    event('r1', 'retrograde', 'Mercury Retrograde', 1),
    event('r2', 'retrograde', 'Mercury Retrograde', 8),
    event('r3', 'retrograde', 'Mercury Retrograde', 31),
    event('m1', 'moonPhase', 'New Moon', 2),
  ];
  assert.deepEqual(deduplicateEvents(events).map(item => item.id), ['r1', 'm1', 'r3']);
});
