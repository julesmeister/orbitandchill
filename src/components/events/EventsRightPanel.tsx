/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import React from 'react';
import dynamic from "next/dynamic";
import { RiSparklingLine } from "@remixicon/react";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import { AstrologicalEvent } from '../../store/eventsStore';
import { FilterCounts } from './utils/calendarUtils';
import EventsTable from './EventsTable';

const EventsCalendar = dynamic(() => import("./EventsCalendar"), {
  loading: () => <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-6"><Skeleton className="h-8 w-48" /><Skeleton className="mt-6 h-64 w-full" /></div>,
});

interface EventsRightPanelProps {
  // View mode
  viewMode: 'calendar' | 'list';
  
  // Events data
  events: AstrologicalEvent[];
  filteredEvents: AstrologicalEvent[];
  
  // Calendar props
  currentDate: Date;
  hideChallengingDates: boolean;
  showCombosOnly: boolean;
  showAspects: boolean;
  showHousesOnly: boolean;
  showAspectsOnly: boolean;
  showElectionalOnly: boolean;
  challengingEventsCount: number;
  comboEventsCount: number;
  filterCounts: FilterCounts;
  
  // Calendar handlers
  setCurrentDate: (date: Date) => void;
  setHideChallengingDates: (hide: boolean) => void;
  setShowCombosOnly: (show: boolean) => void;
  setShowAspects: (show: boolean) => void;
  setShowHousesOnly: (show: boolean) => void;
  setShowAspectsOnly: (show: boolean) => void;
  setShowElectionalOnly: (show: boolean) => void;
  handleEventClick: (event: AstrologicalEvent) => void;
  handleToggleBookmark: (eventId: string) => void;
  handleClearAllEvents: () => void;
  handleMonthChange: (month: number, year: number) => void;
  
  // Table props
  selectedTab: string;
  selectedType: string;
  setSelectedTab: (tab: 'all' | 'bookmarked' | 'manual' | 'generated') => void;
  setSelectedType: (type: 'all' | 'benefic' | 'challenging' | 'neutral') => void;
  handleDeleteEvent: (id: string) => void;
  handleRenameEvent: (id: string, newTitle: string) => void;
  setShowTimingOptions: (show: boolean) => void;
  
  // User data
  userId?: string;
}

export default function EventsRightPanel({
  viewMode,
  events,
  filteredEvents,
  currentDate,
  hideChallengingDates,
  showCombosOnly,
  showAspects,
  showHousesOnly,
  showAspectsOnly,
  showElectionalOnly,
  challengingEventsCount,
  comboEventsCount,
  filterCounts,
  setCurrentDate,
  setHideChallengingDates,
  setShowCombosOnly,
  setShowAspects,
  setShowHousesOnly,
  setShowAspectsOnly,
  setShowElectionalOnly,
  handleEventClick,
  handleToggleBookmark,
  handleClearAllEvents,
  handleMonthChange,
  selectedTab,
  selectedType,
  setSelectedTab,
  setSelectedType,
  handleDeleteEvent,
  handleRenameEvent,
  setShowTimingOptions,
  userId
}: EventsRightPanelProps) {
  return (
    <div className="xl:col-span-3">
      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <div data-calendar>
          <EventsCalendar
            showCalendar={true}
            currentDate={currentDate}
            events={filteredEvents}
            hideChallengingDates={hideChallengingDates}
            showCombosOnly={showCombosOnly}
            showAspects={showAspects}
            showHousesOnly={showHousesOnly}
            showAspectsOnly={showAspectsOnly}
            showElectionalOnly={showElectionalOnly}
            challengingEventsCount={challengingEventsCount}
            comboEventsCount={comboEventsCount}
            filterCounts={filterCounts}
            setCurrentDate={setCurrentDate}
            setHideChallengingDates={setHideChallengingDates}
            setShowCombosOnly={setShowCombosOnly}
            setShowAspects={setShowAspects}
            setShowHousesOnly={setShowHousesOnly}
            setShowAspectsOnly={setShowAspectsOnly}
            setShowElectionalOnly={setShowElectionalOnly}
            handleEventClick={handleEventClick}
            toggleBookmark={handleToggleBookmark}
            onClearAllEvents={handleClearAllEvents}
            userId={userId}
            onMonthChange={handleMonthChange}
          />
        </div>
      )}

      {/* List View - Default */}
      {viewMode === 'list' && (
        <div data-events-table>
          <EventsTable
            filteredEvents={filteredEvents}
            selectedTab={selectedTab}
            selectedType={selectedType}
            hideChallengingDates={hideChallengingDates}
            showCombosOnly={showCombosOnly}
            events={events}
            currentUserId={userId}
            setSelectedTab={setSelectedTab}
            setSelectedType={setSelectedType}
            toggleBookmark={handleToggleBookmark}
            deleteEvent={handleDeleteEvent}
            renameEvent={handleRenameEvent}
            handleEventClick={handleEventClick}
          />
        </div>
      )}

      {/* Empty State for Generated Events */}
      {events.filter(e => e.isGenerated).length === 0 && viewMode === 'list' && (
        <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-8 text-center shadow-xs">
          <div className="max-w-md mx-auto">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-background-secondary-default"><RiSparklingLine aria-hidden="true" className="size-6 text-foreground-icon-secondary" /></div>
            <h3 className="mb-2 text-title-3-semibold text-text-primary">
              No Generated Events Yet
            </h3>
            <p className="mb-6 text-body-regular text-text-secondary">
              Click "Generate Optimal Times" in the left panel to create astrological recommendations based on your priorities.
            </p>
            <Button
              variant="primary"
              onClick={() => setShowTimingOptions(true)}
            >
              Generate Recommendations
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}