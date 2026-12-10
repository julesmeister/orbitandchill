 
/**
 * CalendarEventItem Component
 * 
 * Compact event display component for calendar view
 */

import * as React from 'react';
import { useState } from 'react';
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
        className={`flex items-center gap-3 rounded-2xl p-3 border border-border-button-default bg-background-secondary-default transition-colors duration-200 ${
          hasInterpretation ? 'cursor-pointer hover:bg-background-secondary-hover' : ''
        }`}
        onClick={hasInterpretation ? () => setIsModalOpen(true) : undefined}
      >
        <span className="text-2xl">{event.emoji}</span>
        <div className="flex-1">
          <p className="text-body-2-medium text-text-primary">
            {event.name}
          </p>
          <p className="text-caption-1-regular text-text-tertiary">
            {RARITY_BADGES[event.rarity].text}
            {event.startDate && event.endDate && (
              <span>
                {' · '}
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