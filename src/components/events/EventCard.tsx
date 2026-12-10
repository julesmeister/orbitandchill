 
/**
 * EventCard Component
 * 
 * Reusable component for displaying individual astrological events
 * with consistent styling and countdown functionality.
 */

import * as React from 'react';
import { useState } from 'react';
import { format } from 'date-fns';
import { EVENT_TYPE_COLORS, RARITY_BADGES } from '../../utils/astrological/eventData';
import { AstrologicalEvent } from '../../utils/astrologicalEventDetection';
import { hasEventInterpretation } from '../../utils/astrological/eventInterpretations';
import EventModal from './EventModal';
import { formatDurationBetweenDates } from '../../utils/dateFormatting';

interface EventCardProps {
  event: AstrologicalEvent;
  showCountdown?: boolean;
  countdown?: string;
}

export default function EventCard({ event, showCountdown = false, countdown }: EventCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Check if event is in the past (but not for ongoing transits)
  const now = new Date();
  const isPastEvent = event.type !== 'planetInSign' && 
                     event.date < now && 
                     Math.abs(event.date.getTime() - now.getTime()) > 60000; // More than 1 minute ago
  
  // Check if this event has detailed interpretations
  const hasInterpretation = hasEventInterpretation(event.type, event.name);
  
  return (
    <div className="relative">
      <div
        className={`rounded-3xl border border-border-button-default bg-background-primary-default transition-all duration-300 overflow-hidden ${
          hasInterpretation ? 'cursor-pointer hover:border-border-button-hover' : ''
        }`}
        onClick={hasInterpretation ? () => setIsModalOpen(true) : undefined}
      >
        <div 
          className="h-2" 
          style={{ backgroundColor: isPastEvent ? '#6b7280' : EVENT_TYPE_COLORS[event.type] }}
        />
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{event.emoji}</span>
              <div>
                <h3 className="text-headline-medium text-text-primary">
                  {event.name}
                </h3>
                <p className="text-body-2-regular text-text-tertiary">
                  {(event.type === 'planetInSign' || event.type === 'retrograde') && event.startDate 
                    ? event.startDate.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric',
                        timeZone: 'UTC'
                      })
                    : event.date.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric',
                        timeZone: 'UTC'
                      })
                  }
                </p>
              </div>
            </div>
            <span 
              className="rounded-full px-3 py-1 text-caption-1-semibold text-text-white"
              style={{ backgroundColor: RARITY_BADGES[event.rarity].color }}
            >
              {RARITY_BADGES[event.rarity].text}
            </span>
          </div>
          
          <p className="mb-4 text-body-regular text-text-secondary">
            {event.description}
          </p>
          
          <div className="space-y-2">
            <p className="text-body-2-regular text-text-tertiary">
              <strong>Impact:</strong> {event.impact}
            </p>
            
            {showCountdown && countdown && (
              <div className="space-y-2 pt-2 border-t border-separator-border">
                {/* Only show countdown for non-ongoing events */}
                {event.type !== 'planetInSign' && (
                  <div className="flex items-center justify-between">
                    <span className="text-body-2-regular text-text-tertiary">Time until event:</span>
                    <span className="text-body-semibold text-text-primary">
                      {countdown}
                    </span>
                  </div>
                )}
                
                {/* Show duration information */}
                {event.startDate && event.endDate && (
                  <div className="flex items-center justify-between">
                    <span className="text-body-2-regular text-text-tertiary">Duration:</span>
                    <span className="text-body-2-medium text-text-secondary">
                      {formatDurationBetweenDates(event.startDate, event.endDate)}
                      {event.duration?.isOngoing && ' (ongoing)'}
                    </span>
                  </div>
                )}
                
                {/* Show end date if available */}
                {event.endDate && (
                  <div className="flex items-center justify-between">
                    <span className="text-body-2-regular text-text-tertiary">Ends:</span>
                    <span className="text-body-2-regular text-text-secondary">
                      {(() => {
                        const currentYear = new Date().getFullYear();
                        const endYear = event.endDate.getFullYear();
                        
                        // If end date is this year, don't show year
                        if (endYear === currentYear) {
                          return event.endDate.toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            timeZone: 'UTC'
                          });
                        }
                        // If end date is next year, show year
                        else {
                          return event.endDate.toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            timeZone: 'UTC'
                          });
                        }
                      })()}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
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