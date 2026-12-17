/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { Skeleton } from '@/components/base/skeleton/skeleton';
import { AdminPanel, StatRow } from './overview/AdminPanel';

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

function RowsSkeleton({ rows }: { rows: number }) {
  return (
    <div aria-busy="true" className="flex flex-col gap-2">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-11 w-full" />
      ))}
      <span className="sr-only">Loading...</span>
    </div>
  );
}

export default function EventTypesBreakdown({ analytics }: EventTypesBreakdownProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
      <AdminPanel title="Event Types">
        {analytics ? (
          <div className="flex flex-col gap-2">
            <StatRow label="Benefic Events" value={analytics.eventsByType.benefic} dotClassName="bg-chart-2-active" />
            <StatRow label="Challenging Events" value={analytics.eventsByType.challenging} dotClassName="bg-notification-error-foreground" />
            <StatRow label="Neutral Events" value={analytics.eventsByType.neutral} dotClassName="bg-chart-4-active" />
          </div>
        ) : (
          <RowsSkeleton rows={3} />
        )}
      </AdminPanel>

      <AdminPanel title="Generation & Engagement">
        {analytics ? (
          <div className="flex flex-col gap-2">
            <StatRow label="Generated Events" value={analytics.generationStats.generated} dotClassName="bg-chart-8-active" />
            <StatRow label="Manual Events" value={analytics.generationStats.manual} dotClassName="bg-chart-3-active" />
            <StatRow label="Bookmarked Events" value={analytics.engagementStats.bookmarked} dotClassName="bg-chart-4-active" />
            <StatRow label="Events per User" value={analytics.usageStats.eventsPerUser} dotClassName="bg-chart-2-active" />
          </div>
        ) : (
          <RowsSkeleton rows={4} />
        )}
      </AdminPanel>
    </div>
  );
}
