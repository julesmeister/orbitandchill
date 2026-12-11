/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from 'react';
import { RiArrowRightLine, RiCalendarEventLine, RiTimeLine } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { Chip, type ChipColor } from '@/components/base/badges/chip';
import { RARITY_BADGES } from '@/utils/astrological/eventData';
import type { AstrologicalEvent } from '@/utils/astrologicalEventDetection';
import { hasEventInterpretation } from '@/utils/astrological/eventInterpretations';
import { formatDurationBetweenDates } from '@/utils/dateFormatting';
import EventModal from './EventModal';

interface EventCardProps {
  event: AstrologicalEvent;
  showCountdown?: boolean;
  countdown?: string;
}

const rarityColors: Record<AstrologicalEvent['rarity'], ChipColor> = {
  common: 'neutral',
  uncommon: 'blue',
  rare: 'purple',
  veryRare: 'rose',
};

export default function EventCard({ event, showCountdown = false, countdown }: EventCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const hasInterpretation = hasEventInterpretation(event.type, event.name);
  const date = (event.type === 'planetInSign' || event.type === 'retrograde') && event.startDate
    ? event.startDate : event.date;
  const dateLabel = date.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  });
  const typeLabel = event.type.replace(/([A-Z])/g, ' $1').replace(/^./, letter => letter.toUpperCase());

  return (
    <>
      <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
        <div className="flex items-start justify-between gap-3 p-5 pb-0">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-status-blue-background text-title-2-medium text-status-blue-text" aria-hidden>
            {event.emoji}
          </div>
          <Chip variant="caption" color={rarityColors[event.rarity]}>{RARITY_BADGES[event.rarity].text}</Chip>
        </div>
        <div className="flex flex-1 flex-col gap-4 p-5">
          <div className="space-y-1">
            <p className="text-caption-1-semibold text-text-tertiary">{typeLabel}</p>
            <h3 className="break-words text-title-3-semibold text-text-primary">{event.name}</h3>
            <p className="flex items-center gap-1.5 text-body-2-regular text-text-secondary">
              <RiCalendarEventLine className="size-4 shrink-0 text-foreground-icon-tertiary" aria-hidden />
              <time dateTime={date.toISOString()}>{dateLabel}</time>
            </p>
          </div>
          <p className="text-body-regular text-text-secondary">{event.description}</p>
          <div className="rounded-xl bg-background-secondary-default p-3">
            <p className="text-caption-1-semibold text-text-tertiary">Impact</p>
            <p className="mt-1 text-body-2-regular text-text-secondary">{event.impact}</p>
          </div>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-separator-border pt-4">
            <div className="min-w-0 text-body-2-regular text-text-secondary">
              {showCountdown && countdown && event.type !== 'planetInSign' && (
                <span className="flex items-center gap-1.5">
                  <RiTimeLine className="size-4 shrink-0 text-foreground-icon-tertiary" aria-hidden />
                  {countdown.includes('ago') || countdown === 'Now' ? countdown : `In ${countdown}`}
                </span>
              )}
              {event.startDate && event.endDate && (
                <span className="block">
                  {formatDurationBetweenDates(event.startDate, event.endDate)}
                  {event.duration?.isOngoing && ' (ongoing)'}
                </span>
              )}
              {event.endDate && (
                <span className="block">Ends {event.endDate.toLocaleDateString('en-US', {
                  month: 'short', day: 'numeric',
                  ...(event.endDate.getUTCFullYear() !== new Date().getUTCFullYear() ? { year: 'numeric' as const } : {}),
                  timeZone: 'UTC',
                })}</span>
              )}
            </div>
            {hasInterpretation && (
              <Button variant="secondary" size="small" trailingIcon={RiArrowRightLine} onClick={() => setIsModalOpen(true)}>
                View details
              </Button>
            )}
          </div>
        </div>
      </article>
      {isModalOpen && <EventModal event={event} isOpen onClose={() => setIsModalOpen(false)} />}
    </>
  );
}
