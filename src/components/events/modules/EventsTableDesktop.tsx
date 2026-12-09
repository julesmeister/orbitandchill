/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import type { AstrologicalEvent } from '../../../types/events';
import ScoreTooltip from '../../reusable/ScoreTooltip';
import { getEventStyling, getEventIcon, getScoreBackgroundClass } from '../../../utils/events/eventStylingUtils';
import { formatEventDate, formatEventTime, getEventTypeDisplay } from '../../../utils/events/eventFormattingUtils';

export interface EventsTableDesktopProps {
  paginatedEvents: AstrologicalEvent[];
  selectedTab: string;
  currentUserId?: string;
  toggleBookmark: (eventId: string) => void;
  deleteEvent: (eventId: string) => void;
  handleRenameEvent: (eventId: string, currentTitle: string) => void;
  handleEventClick: (event: AstrologicalEvent) => void;
}

export function EventsTableDesktop({
  paginatedEvents,
  selectedTab,
  currentUserId,
  toggleBookmark,
  deleteEvent,
  handleRenameEvent,
  handleEventClick
}: EventsTableDesktopProps) {
  return (
    <div className="relative z-10 hidden md:block">
      <table className="min-w-full">
        <thead className="bg-background-primary-default border-b border-separator-border">
          <tr>
            <th className="px-6 py-4 text-left font-bold text-text-primary uppercase tracking-wide border-separator-border border-r w-2/5">Event</th>
            <th className="px-6 py-4 text-left font-bold text-text-primary uppercase tracking-wide border-separator-border border-r">Date & Time</th>
            <th className="px-6 py-4 text-left font-bold text-text-primary uppercase tracking-wide border-separator-border border-r">Type</th>
            <th className="px-6 py-4 text-left font-bold text-text-primary uppercase tracking-wide border-separator-border border-r">Score</th>
            <th className="px-6 py-4 text-right font-bold text-text-primary uppercase tracking-wide">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-separator-border">
          {paginatedEvents.map((event) => {
            const styling = getEventStyling(event);
            const typeDisplay = getEventTypeDisplay(event.type);

            return (
              <tr
                key={event.id}
                className="hover:bg-background-secondary-hover transition-all duration-200 cursor-pointer relative"
                onClick={() => handleEventClick(event)}
              >
                <td className="px-6 py-6 border-separator-border border-r">
                  <div className="max-w-md">
                    <div className="flex items-start space-x-3">
                      <div
                        className="w-10 h-10 flex items-center justify-center flex-shrink-0 border border-separator-border"
                        style={{ backgroundColor: styling.bgColor }}
                      >
                        <span className="text-base">
                          {getEventIcon(event.score)}
                        </span>
                      </div>
                      <div>
                        <div className=" text-sm font-semibold text-text-primary mb-1 flex items-center gap-2">
                          {event.title}
                          {event.isGenerated && event.userId !== currentUserId && (
                            <span
                              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-accent-100 text-accent-800 border border-accent-200"
                              title="Shared optimal timing from community"
                            >
                              🌐 Shared
                            </span>
                          )}
                        </div>
                        {event.description && (
                          <div className=" text-xs text-text-tertiary leading-relaxed line-clamp-2">
                            {event.description}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </td>

                <td className="px-6 py-6 border-separator-border border-r">
                  <div className="text-xs">
                    <div className=" font-semibold text-text-primary">
                      {formatEventDate(event.date)}
                    </div>
                    {event.time && (
                      <div className="mt-1 font-medium text-text-tertiary">
                        {formatEventTime(event.time)}
                      </div>
                    )}
                  </div>
                </td>

                <td className="px-6 py-6 border-separator-border border-r">
                  <div
                    className={`inline-flex items-center px-3 py-1.5 text-xs font-medium border border-separator-border ${styling.text} whitespace-nowrap`}
                    style={{ backgroundColor: styling.bgColor }}
                  >
                    {typeDisplay.icon} {typeDisplay.text}
                  </div>
                </td>

                <td className="px-6 py-6 border-separator-border border-r">
                  <div className="flex items-center space-x-2 relative">
                    <div className="relative z-[100]">
                      <ScoreTooltip event={event} position="left" onToggleBookmark={toggleBookmark}>
                        <div className={`w-8 h-8 flex items-center justify-center text-xs font-bold text-text-white cursor-help border border-separator-border ${getScoreBackgroundClass(event)}`}>
                          {event.score}
                        </div>
                      </ScoreTooltip>
                    </div>
                    <div className="text-xs text-text-tertiary font-medium">/10</div>
                  </div>
                </td>

                <td className="px-6 py-6">
                  <div className="flex items-center justify-end space-x-1">
                    {/* Only show bookmark button for non-manual events */}
                    {selectedTab !== 'manual' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBookmark(event.id);
                        }}
                        className={`inline-flex items-center justify-center w-8 h-8 transition-all duration-200 border border-separator-border ${
                          event.isBookmarked
                            ? 'bg-yellow-500 text-text-white hover:bg-yellow-600'
                            : 'bg-background-primary-default text-text-primary hover:bg-background-secondary-hover'
                        }`}
                        data-bookmarked={event.isBookmarked}
                        title={event.isBookmarked ? 'Remove bookmark' : 'Bookmark this event'}
                      >
                        <div className={`w-3 h-3 ${event.isBookmarked ? 'bg-background-primary-default' : 'bg-yellow-500'} border border-separator-border`}></div>
                      </button>
                    )}

                    {/* Show rename button for bookmarked and manual events */}
                    {(selectedTab === 'bookmarked' || selectedTab === 'manual') && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRenameEvent(event.id, event.title);
                        }}
                        className="inline-flex items-center justify-center w-8 h-8 bg-background-primary-default text-text-primary hover:bg-accent-500 hover:text-text-white transition-all duration-200 border border-separator-border"
                        title="Rename event"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteEvent(event.id);
                      }}
                      className="inline-flex items-center justify-center w-8 h-8 bg-background-primary-default text-text-primary hover:bg-red-500 hover:text-text-white transition-all duration-200 border border-separator-border"
                      title="Delete event"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}