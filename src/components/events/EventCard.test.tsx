/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import EventCard from './EventCard';
import CalendarEventItem from './CalendarEventItem';
import type { AstrologicalEvent } from '@/utils/astrologicalEventDetection';

Object.assign(globalThis, { React });

const event: AstrologicalEvent = {
  id: 'new-moon', type: 'moonPhase', name: 'New Moon in Aries',
  date: new Date('2026-03-19T12:00:00Z'), rarity: 'common',
  emoji: '🌑', description: 'A new moon', impact: 'New beginnings',
  startDate: new Date('2026-03-19T12:00:00Z'),
  endDate: new Date('2026-03-20T12:00:00Z'),
  duration: { days: 1, isOngoing: true },
};

test('upcoming card retains event details and countdown in a semantic card', () => {
  const html = renderToStaticMarkup(<EventCard event={event} showCountdown countdown="2d" />);
  assert.match(html, /<article/);
  assert.match(html, /New Moon in Aries/);
  assert.match(html, /New beginnings/);
  assert.match(html, /In 2d/);
  assert.match(html, /Ends Mar 20/);
});

test('upcoming card places the unboxed symbol beside the event title', () => {
  const html = renderToStaticMarkup(<EventCard event={{ ...event, type: 'grandTrine', name: 'Grand Fire Trine', emoji: '🔺' }} />);
  assert.match(html, /Grand Trine/);
  assert.match(html, /Grand Fire Trine<\/h3><span[^>]*>🔺<\/span>/);
  assert.doesNotMatch(html, /bg-status-blue-background/);
});

test('calendar item keeps long names and duration available', () => {
  const html = renderToStaticMarkup(<CalendarEventItem event={{ ...event, name: 'An exceptionally long celestial event name' }} />);
  assert.match(html, /An exceptionally long celestial event name/);
  assert.match(html, /ongoing/);
});
