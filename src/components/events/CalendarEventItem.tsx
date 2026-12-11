 
/**
 * CalendarEventItem Component
 * 
 * Compact event display component for calendar view
 */

import * as React from 'react';
import { useState } from 'react';
import { cx } from '@/utils/cx';
import { RARITY_BADGES } from '../../utils/astrological/eventData';
import { AstrologicalEvent } from '../../utils/astrologicalEventDetection';
import { hasEventInterpretation } from '../../utils/astrological/eventInterpretations';
import EventModal from './EventModal';
import { formatDurationBetweenDates } from '../../utils/dateFormatting';

interface CalendarEventItemProps {
  event: AstrologicalEvent;
}

export default function CalendarEventItem({ event }: CalendarEventItemProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Check if this event has detailed interpretations
  const hasInterpretation = hasEventInterpretation(event.type, event.name);
  
  return (
    <div className="relative">
      <div
        className={cx(
          'flex min-w-0 flex-wrap items-center gap-3 rounded-2xl p-3 border border-border-button-default bg-background-secondary-default transition-colors duration-200',
          hasInterpretation && 'cursor-pointer hover:bg-background-secondary-hover outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring'
        )}
        onClick={hasInterpretation ? () => setIsModalOpen(true) : undefined}
        role={hasInterpretation ? 'button' : undefined}
        tabIndex={hasInterpretation ? 0 : undefined}
        onKeyDown={hasInterpretation ? (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setIsModalOpen(true);
          }
        } : undefined}
      >
        <span className="text-title-3-semibold" aria-hidden>{event.emoji}</span>
        <div className="min-w-0 flex-1">
          <p className="break-words text-body-2-medium text-text-primary">
            {event.name}
          </p>
          <p className="text-caption-1-regular text-text-tertiary">
            {RARITY_BADGES[event.rarity].text}
            {event.startDate && event.endDate && (
              <span>
                {' \u2022 '}
                {formatDurationBetweenDates(event.startDate, event.endDate)}
                {event.duration?.isOngoing && ' ongoing'}
              </span>
            )}
          </p>
        </div>
        {event.duration?.isOngoing && (
          <>
            {/* Show "Ends" badge if this is the end date */}
            {event.endDate && 
             new Date(event.endDate).toDateString() === new Date(event.date).toDateString() && (
              <span className="rounded-full px-2 py-1 text-caption-1-semibold bg-background-tertiary-error text-text-error-primary">
                Ends Today
              </span>
            )}
            
            {/* Show "Started" badge if this is an ongoing event (not ending today) */}
            {event.startDate && 
             new Date(event.startDate).toDateString() !== new Date(event.date).toDateString() &&
             !(event.endDate && new Date(event.endDate).toDateString() === new Date(event.date).toDateString()) && (
              <span className="rounded-full px-2 py-1 text-caption-1-semibold bg-background-tertiary-default text-text-secondary">
                Started {new Date(event.startDate).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric',
                  timeZone: 'UTC'
                })}
              </span>
            )}
          </>
        )}
      </div>
      
      {/* Event Modal */}
      {isModalOpen && (
        <EventModal
          event={event}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}