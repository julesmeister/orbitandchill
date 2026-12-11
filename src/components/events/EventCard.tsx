/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from 'react';
import { RiArrowRightLine, RiCalendarEventLine, RiTimeLine } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { Chip, CHIP_COLORS, type ChipColor } from '@/components/base/badges/chip';
import { cx } from '@/utils/cx';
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

const rarityBars: Record<AstrologicalEvent['rarity'], string> = {
  common: 'bg-border-button-hover',
  uncommon: 'bg-status-blue-text',
  rare: 'bg-status-purple-text',
  veryRare: 'bg-status-rose-text',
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
  const showTimer = showCountdown && countdown && event.type !== 'planetInSign';

  return (
    <>
      <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default transition-shadow duration-200 hover:shadow-md">
        <span aria-hidden className={cx('h-1 w-full', rarityBars[event.rarity])} />
        <div className="flex flex-1 flex-col gap-4 p-5">
          <div className="flex items-start gap-3">
            <span
              aria-hidden
              className={cx('flex size-11 shrink-0 items-center justify-center rounded-2xl text-title-3-semibold', CHIP_COLORS[rarityColors[event.rarity]])}
            >
              {event.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-caption-1-semibold text-text-tertiary">{typeLabel}</p>
              <h3 className="break-words text-headline-semibold text-text-primary">{event.name}</h3>
              <p className="mt-0.5 flex items-center gap-1.5 text-body-2-regular text-text-secondary">
                <RiCalendarEventLine className="size-4 shrink-0 text-foreground-icon-tertiary" aria-hidden />
                <time dateTime={date.toISOString()}>{dateLabel}</time>
              </p>
            </div>
            <Chip variant="caption" color={rarityColors[event.rarity]}>{RARITY_BADGES[event.rarity].text}</Chip>
          </div>

          <p className="line-clamp-3 text-body-regular text-text-secondary">{event.description}</p>

          <div className="rounded-xl bg-background-secondary-default p-3">
            <p className="text-caption-1-semibold text-text-tertiary">Impact</p>
            <p className="mt-1 text-body-2-regular text-text-secondary">{event.impact}</p>
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-separator-border pt-4">
            <div className="flex min-w-0 flex-col gap-1 text-body-2-regular text-text-secondary">
              {showTimer && (
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-background-secondary-default px-2.5 py-1 text-body-2-medium text-text-primary">
                  <RiTimeLine className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />
                  {countdown!.includes('ago') || countdown === 'Now' ? countdown : `In ${countdown}`}
                </span>
              )}
              {event.startDate && event.endDate && (
                <span>
                  {formatDurationBetweenDates(event.startDate, event.endDate)}
                  {event.duration?.isOngoing && ' (ongoing)'}
                </span>
              )}
              {event.endDate && (
                <span>Ends {event.endDate.toLocaleDateString('en-US', {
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