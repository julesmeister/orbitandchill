/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';

interface EventsAnalytics {
  totalEvents: number;
  eventsThisMonth: number;
  eventsByType: {
    benefic: number;
    challenging: number;
    neutral: number;
  };
  generationStats: {
    generated: number;
    manual: number;
  };
  engagementStats: {
    bookmarked: number;
    averageScore: number;
  };
}

interface EventsAnalyticsProps {
  events: EventsAnalytics | null | undefined;
}

export default function EventsAnalyticsCard({ events }: EventsAnalyticsProps) {
  return (
    <div className="bg-background-primary-default border border-separator-border p-4 sm:p-6 lg:p-8 rounded-2xl">
      <h3 className=" text-base sm:text-lg font-bold text-text-primary mb-4 sm:mb-6">Events Analytics</h3>
      {events ? (
        <div className="space-y-3 sm:space-y-4">
          <div className="flex items-center justify-between p-3 sm:p-4 border border-separator-border rounded-xl" style={{ backgroundColor: 'var(--color-brand-sky)' }}>
            <span className=" text-xs sm:text-sm font-medium text-text-primary">Events This Month</span>
            <span className=" text-xs sm:text-sm font-bold text-text-primary">{events.eventsThisMonth}</span>
          </div>
          <div className="flex items-center justify-between p-3 sm:p-4 border border-separator-border rounded-xl" style={{ backgroundColor: 'var(--color-brand-green)' }}>
            <span className=" text-xs sm:text-sm font-medium text-text-primary">Benefic Events</span>
            <span className=" text-xs sm:text-sm font-bold text-text-primary">{events.eventsByType.benefic}</span>
          </div>
          <div className="flex items-center justify-between p-3 sm:p-4 border border-separator-border rounded-xl" style={{ backgroundColor: 'var(--color-brand-pink)' }}>
            <span className=" text-xs sm:text-sm font-medium text-text-primary">Generated vs Manual</span>
            <span className=" text-xs sm:text-sm font-bold text-text-primary">{events.generationStats.generated}/{events.generationStats.manual}</span>
          </div>
          <div className="flex items-center justify-between p-3 sm:p-4 border border-separator-border rounded-xl" style={{ backgroundColor: 'var(--color-brand-yellow)' }}>
            <span className=" text-xs sm:text-sm font-medium text-text-primary">Average Score</span>
            <span className=" text-xs sm:text-sm font-bold text-text-primary">{events.engagementStats.averageScore}/10</span>
          </div>
        </div>
      ) : (
        <div className="p-3 sm:p-4 border border-separator-border bg-background-secondary-default rounded-xl">
          <p className=" text-xs sm:text-sm text-text-tertiary">No events data available</p>
        </div>
      )}
    </div>
  );
}