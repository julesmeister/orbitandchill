/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';

interface EventTypesBreakdownProps {
  analytics: {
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
    };
    usageStats: {
      eventsPerUser: number;
    };
  } | null;
}

export default function EventTypesBreakdown({ analytics }: EventTypesBreakdownProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-background-primary-default border border-separator-border p-8 rounded-2xl">
        <h3 className=" text-lg font-bold text-text-primary mb-6">Event Types</h3>
        {analytics ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-separator-border rounded-2xl" style={{ backgroundColor: 'var(--color-brand-green)' }}>
              <span className=" text-sm font-medium text-text-primary">Benefic Events</span>
              <span className=" text-sm font-bold text-text-primary">{analytics.eventsByType.benefic}</span>
            </div>
            <div className="flex items-center justify-between p-4 border border-separator-border rounded-2xl" style={{ backgroundColor: '#ff6b6b' }}>
              <span className=" text-sm font-medium text-text-primary">Challenging Events</span>
              <span className=" text-sm font-bold text-text-primary">{analytics.eventsByType.challenging}</span>
            </div>
            <div className="flex items-center justify-between p-4 border border-separator-border rounded-2xl" style={{ backgroundColor: 'var(--color-brand-sky)' }}>
              <span className=" text-sm font-medium text-text-primary">Neutral Events</span>
              <span className=" text-sm font-bold text-text-primary">{analytics.eventsByType.neutral}</span>
            </div>
          </div>
        ) : (
          <div className="p-4 border border-separator-border bg-background-secondary-default rounded-2xl">
            <p className=" text-sm text-text-tertiary">Loading...</p>
          </div>
        )}
      </div>

      <div className="bg-background-primary-default border border-separator-border p-8 rounded-2xl">
        <h3 className=" text-lg font-bold text-text-primary mb-6">Generation & Engagement</h3>
        {analytics ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-separator-border rounded-2xl" style={{ backgroundColor: 'var(--color-brand-yellow)' }}>
              <span className=" text-sm font-medium text-text-primary">Generated Events</span>
              <span className=" text-sm font-bold text-text-primary">{analytics.generationStats.generated}</span>
            </div>
            <div className="flex items-center justify-between p-4 border border-separator-border rounded-2xl" style={{ backgroundColor: 'var(--color-brand-pink)' }}>
              <span className=" text-sm font-medium text-text-primary">Manual Events</span>
              <span className=" text-sm font-bold text-text-primary">{analytics.generationStats.manual}</span>
            </div>
            <div className="flex items-center justify-between p-4 border border-separator-border rounded-2xl" style={{ backgroundColor: 'var(--color-brand-sky)' }}>
              <span className=" text-sm font-medium text-text-primary">Bookmarked Events</span>
              <span className=" text-sm font-bold text-text-primary">{analytics.engagementStats.bookmarked}</span>
            </div>
            <div className="flex items-center justify-between p-4 border border-separator-border rounded-2xl" style={{ backgroundColor: 'var(--color-brand-green)' }}>
              <span className=" text-sm font-medium text-text-primary">Events per User</span>
              <span className=" text-sm font-bold text-text-primary">{analytics.usageStats.eventsPerUser}</span>
            </div>
          </div>
        ) : (
          <div className="p-4 border border-separator-border bg-background-secondary-default rounded-2xl">
            <p className=" text-sm text-text-tertiary">Loading...</p>
          </div>
        )}
      </div>
    </div>
  );
}