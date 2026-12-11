 
"use client";

import { Button } from "@/components/base/buttons/button";
import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import { Spinner } from "@/components/base/spinner/spinner";
import { Pagination } from "@/components/base/pagination/pagination";
import { RiMapPinLine } from '@remixicon/react';
import React, { useState } from 'react';
import { addDays } from 'date-fns';
import { useAstrologicalEvents } from '../hooks/useAstrologicalEvents';
import { useCountdownTimer } from '../hooks/useCountdownTimer';
import { useSharedLocation } from '../hooks/useSharedLocation';
import { cx } from '@/utils/cx';
import EventCard from './events/EventCard';
import CalendarEventItem from './events/CalendarEventItem';
import LocationRequestToast from './reusable/LocationRequestToast';
import StatusToast from './reusable/StatusToast';
import PlanetaryHours from './PlanetaryHours';

// AstrologicalEvent interface is now imported from utils

// Use centralized dictionaries and all event detection functions are now in separate modules

export default function AstrologicalEvents() {
  // Component state
  const [activeTab, setActiveTab] = useState<'upcoming' | 'calendar' | 'planetaryHours'>('upcoming');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  // Location management hooks
  const {
    isLocationToastVisible,
    showLocationToast,
    hideLocationToast,
    requestLocationPermission,
    setLocation,
    locationDisplay
  } = useSharedLocation();

  // Status toast state
  const [toast, setToast] = useState({
    title: '',
    message: '',
    status: 'info' as 'success' | 'error' | 'info' | 'loading',
    isVisible: false
  });

  // Toast helper functions
  const showToast = (title: string, message: string, status: 'success' | 'error' | 'info' | 'loading') => {
    setToast({ title, message, status, isVisible: true });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  // Location setting with feedback
  const handleLocationSetWithFeedback = (location: { name: string; coordinates: { lat: string; lon: string }; timezone?: string }) => {
    void setLocation(location);
    showToast(
      'Location Updated',
      `Using ${location.name} for precise astronomical timing`,
      'success'
    );
    hideLocationToast();
  };

  // Use custom hooks for data management with location coordinates
  const locationCoordinates = locationDisplay?.coordinates ? {
    latitude: parseFloat(locationDisplay.coordinates.lat),
    longitude: parseFloat(locationDisplay.coordinates.lon)
  } : undefined;

  const {
    isLoading,
    isUpdating,
    error,
    refreshEvents,
    upcomingEvents,
    eventsByType,
    totalEventCount,
    mostCommonEventType,
    nextMajorEvent
  } = useAstrologicalEvents({ location: locationCoordinates });

  // Use countdown timer hook
  const { countdowns } = useCountdownTimer(upcomingEvents, 60000);

  return (
    <section id="astrological-events-section" className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] scroll-mt-20 px-[5%] py-16 lg:py-20">
      <div className="max-w-none mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="mb-4 text-title-2-medium text-text-primary lg:text-title-1-medium">
            Celestial Events
          </h2>
          <p className="mx-auto mb-6 max-w-3xl text-body-regular text-text-secondary">
            Track upcoming astrological phenomena, from eclipses and retrogrades to rare planetary alignments.
            Never miss a cosmic moment.
          </p>

          {/* Location Display */}
          <div className="flex items-center justify-center gap-2 text-body-2-regular text-text-tertiary">
            <RiMapPinLine className="size-4 text-foreground-icon-tertiary" aria-hidden />
            <span>
              {locationDisplay ? (
                <>Times shown for <strong>{locationDisplay.name}</strong></>
              ) : (
                <>
                  Using default location -
                  <Button
                    variant="ghost"
                    className="ms-1"
                    onClick={showLocationToast}
                  >
                    set your location
                  </Button> for precise timing
                </>
              )}
            </span>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-error-default bg-background-tertiary-error p-4">
            <p className="text-body-regular text-text-error-primary">{error}</p>
            <Button variant="secondary" size="small" onClick={refreshEvents}>Try again</Button>
          </div>
        )}

        {isUpdating && !isLoading && activeTab !== 'planetaryHours' && (
          <div role="status" className="mb-4 flex items-center gap-2 text-body-2-regular text-text-secondary">
            <Spinner size="sm" aria-hidden />
            More events are being calculated.
          </div>
        )}

        {/* Navigation tabs */}
        <div className="mb-6 overflow-x-auto">
          <SegmentedControl
            aria-label="Astrological events views"
            selectedKeys={[activeTab]}
            onSelectionChange={(keys) => {
              const selected = Array.from(keys)[0];
              if (selected === 'upcoming' || selected === 'calendar' || selected === 'planetaryHours') setActiveTab(selected);
            }}
          >
            <SegmentedControlItem id="upcoming">Upcoming Events</SegmentedControlItem>
            <SegmentedControlItem id="calendar">Calendar View</SegmentedControlItem>
            <SegmentedControlItem id="planetaryHours">Planetary Hours</SegmentedControlItem>
          </SegmentedControl>
        </div>

        {/* Secondary Type Filter Tabs */}
        {!isLoading && activeTab !== 'planetaryHours' && Object.keys(eventsByType).length > 0 && (
          <div className="mb-8">
            <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="h-1.5 w-1.5 rounded-full bg-accent-600"></div>
                <span className="text-body-2-medium text-text-primary">Filter by Event Type</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedType === null ? "primary" : "ghost"}
                  size="small"
                  aria-pressed={selectedType === null}
                  className={cx(selectedType !== null && "bg-transparent text-text-primary hover:bg-background-secondary-hover active:bg-background-tertiary-default")}
                  onClick={() => { setSelectedType(null); setPage(1); }}
                >
                  All Types
                </Button>
                {Object.keys(eventsByType).map((type) => (
                  <Button
                    variant={selectedType === type ? "primary" : "ghost"}
                    size="small"
                    aria-pressed={selectedType === type}
                    className={cx(selectedType !== type && "bg-transparent text-text-primary hover:bg-background-secondary-hover active:bg-background-tertiary-default")}
                    key={type}
                    onClick={() => { setSelectedType(type); setPage(1); }}
                  >
                    {(() => {
                    // Handle special cases and convert camelCase to readable text
                    let readable;
                    if (type === 'planetarySigns') {
                    readable = 'Planetary Signs';
                    } else {
                    readable = type
                    .replace(/([A-Z])/g, ' $1') // Add space before capital letters
                    .replace(/^./, str => str.toUpperCase()) // Capitalize first letter
                    .trim();
                    }
                    return `${readable} (${eventsByType[type]?.length || 0})`;
                    })()}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab Content */}
        <div className="min-h-[400px]">
          {/* Loading State */}
          {isLoading && activeTab !== 'planetaryHours' && (
            <div className="text-center py-20">
              <div className="mb-4 flex justify-center">
                <Spinner aria-label="Calculating events" />
              </div>
              <h2 className="mb-2 text-title-3-semibold text-text-primary">
                Calculating Events
              </h2>
              <p className="text-body-regular text-text-secondary">
                Scanning 90 days of astronomical data for rare celestial phenomena...
              </p>
            </div>
          )}

          {/* Upcoming Events Tab */}
          {!isLoading && (!error || upcomingEvents.length > 0) && activeTab === 'upcoming' && (
            <div className="space-y-6">
              {/* Filter events based on selectedType */}
              {(() => {
                const eventsToShow = selectedType
                  ? selectedType === 'planetarySigns'
                    ? upcomingEvents.filter(event => event.type === 'planetInSign' || event.type === 'planetSignChange')
                    : upcomingEvents.filter(event => event.type === selectedType)
                  : upcomingEvents;

                const totalPages = Math.ceil(eventsToShow.length / 12);
                const currentPage = Math.min(page, Math.max(totalPages, 1));
                return eventsToShow.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {eventsToShow.slice((currentPage - 1) * 12, currentPage * 12).map(event => (
                    <EventCard
                      key={event.id}
                      event={event}
                      showCountdown={true}
                      countdown={countdowns[event.id]}
                    />
                      ))}
                    </div>
                    <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} aria-label="Upcoming events pages" />
                  </>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-body-regular text-text-tertiary">
                      {isUpdating ? 'Looking for upcoming events...' : selectedType
                        ? `No ${selectedType} events detected in the next 90 days.`
                        : 'No rare astronomical events detected in the next 90 days.'
                      }
                    </p>
                    <p className="mt-2 text-body-2-regular text-text-tertiary">{isUpdating ? 'More events are still being calculated.' : 'This indicates a relatively stable cosmic period.'}</p>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Calendar View Tab */}
          {!isLoading && (!error || upcomingEvents.length > 0) && activeTab === 'calendar' && (
            <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-4 sm:p-8">
              <div className="space-y-6">
                <h3 className="mb-6 text-title-3-semibold text-text-primary">
                  Next 30 Days
                </h3>

                {/* Timeline */}
                <div className="space-y-4">
                  {(() => {
                    const eventsToShow = selectedType
                      ? selectedType === 'planetarySigns'
                        ? upcomingEvents.filter(event => event.type === 'planetInSign' || event.type === 'planetSignChange')
                        : upcomingEvents.filter(event => event.type === selectedType)
                      : upcomingEvents;

                    const days = Array.from({ length: 30 }, (_, i) => {
                        const date = addDays(new Date(), i);
                        const dayEvents = eventsToShow.filter(event => {
                          const eventDateUTC = event.date.toISOString().split('T')[0];
                          const targetDateUTC = date.toISOString().split('T')[0];
                          
                          // For exact date matches
                          if (eventDateUTC === targetDateUTC) {
                            return true;
                          }
                          
                          // For ongoing events (retrogrades, stelliums, conjunctions), show them on current day if active
                          if (event.duration?.isOngoing && event.startDate && event.endDate) {
                            const startDateUTC = event.startDate.toISOString().split('T')[0];
                            const endDateUTC = event.endDate.toISOString().split('T')[0];
                            const today = new Date().toISOString().split('T')[0];
                            
                            // Show ongoing events on today's date (not every day in their range)
                            if (targetDateUTC === today && targetDateUTC >= startDateUTC && targetDateUTC <= endDateUTC) {
                              return true;
                            }
                            
                            // Also show when ongoing events end
                            if (targetDateUTC === endDateUTC) {
                              return true;
                            }
                          }
                          
                          return false;
                        });

                        if (dayEvents.length === 0) return null;

                        return (
                          <div key={i} className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
                            <div className="flex shrink-0 items-baseline gap-2 text-start sm:w-32 sm:flex-col sm:items-end sm:gap-0 sm:text-end">
                              <p className="text-body-semibold text-text-primary">
                                {date.toLocaleDateString('en-US', { 
                                  month: 'short', 
                                  day: 'numeric',
                                  timeZone: 'UTC'
                                })}
                              </p>
                              <p className="text-body-2-regular text-text-tertiary">
                                {date.toLocaleDateString('en-US', { 
                                  weekday: 'long',
                                  timeZone: 'UTC'
                                })}
                              </p>
                            </div>
                            <div className="w-full min-w-0 flex-1 space-y-2">
                              {dayEvents.map(event => (
                                <CalendarEventItem
                                  key={event.id}
                                  event={event}
                                />
                              ))}
                            </div>
                          </div>
                        );
                      }).filter(day => day !== null);

                    return days.length > 0 ? days : (
                      <div className="text-center py-12">
                        <p className="text-body-regular text-text-tertiary">
                          {isUpdating ? 'Looking for events in the next 30 days...' : selectedType
                            ? `No ${selectedType} events detected in the next 30 days.`
                            : 'No astronomical events detected in the next 30 days.'
                          }
                        </p>
                        <p className="mt-2 text-body-2-regular text-text-tertiary">{isUpdating ? 'More events are still being calculated.' : 'This indicates a stable cosmic period with gentle planetary movements.'}</p>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* Planetary Hours Tab */}
          {activeTab === 'planetaryHours' && (
            <PlanetaryHours location={locationDisplay} />
          )}
        </div>

        {/* Real-Time Cosmic Weather Report */}
        {!isUpdating && !error && (
          <div className="mt-12 rounded-3xl border border-border-button-default bg-background-secondary-default p-6 sm:p-8">
            <h3 className="mb-4 text-title-3-semibold text-text-primary">
              Real-Time Cosmic Weather
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="mb-2 text-body-semibold text-text-primary">Event Count</h4>
                <p className="text-body-regular text-text-secondary">
                  {totalEventCount} astronomical events detected in the next 90 days.
                </p>
              </div>
              <div>
                <h4 className="mb-2 text-body-semibold text-text-primary">Most Common Event</h4>
                <p className="text-body-regular text-text-secondary">
                  {mostCommonEventType
                    ? `${mostCommonEventType === 'planetarySigns' 
                        ? 'Planetary Signs' 
                        : mostCommonEventType
                          .replace(/([A-Z])/g, ' $1')
                          .replace(/^./, str => str.toUpperCase())
                          .trim()
                      } events`
                    : 'Stable planetary period'
                  }
                </p>
              </div>
              <div>
                <h4 className="mb-2 text-body-semibold text-text-primary">Next Major Event</h4>
                <p className="text-body-regular text-text-secondary">
                  {nextMajorEvent
                    ? `${nextMajorEvent.name} on ${nextMajorEvent.date.toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric',
                        timeZone: 'UTC'
                      })}`
                    : 'No major events approaching'
                  }
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Location Request Toast */}
        <LocationRequestToast
          isVisible={isLocationToastVisible}
          onHide={hideLocationToast}
          onLocationSet={handleLocationSetWithFeedback}
          onRequestPermission={async () => {
            try {
              await requestLocationPermission();
              showToast(
                'Location Detected',
                'Using your current location for precise astronomical timing',
                'success'
              );
            } catch (error) {
              showToast(
                'Location Error',
                'Unable to get your current location. Please search for your city instead.',
                'error'
              );
            }
          }}
        />

        {/* Status Toast */}
        <StatusToast
          title={toast.title}
          message={toast.message}
          status={toast.status}
          isVisible={toast.isVisible}
          onHide={hideToast}
          duration={toast.status === 'success' ? 3000 : toast.status === 'error' ? 5000 : 0}
        />
      </div>
    </section>
  );
}