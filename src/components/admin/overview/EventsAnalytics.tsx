/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { AdminPanel, EmptyPanelState, StatRow } from './AdminPanel';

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
    <AdminPanel title="Events Analytics">
      {events ? (
        <div className="flex flex-col gap-2">
          <StatRow label="Events This Month" value={events.eventsThisMonth} dotClassName="bg-chart-4-active" />
          <StatRow label="Benefic Events" value={events.eventsByType.benefic} dotClassName="bg-chart-2-active" />
          <StatRow
            label="Generated vs Manual"
            value={`${events.generationStats.generated}/${events.generationStats.manual}`}
            dotClassName="bg-chart-3-active"
          />
          <StatRow label="Average Score" value={`${events.engagementStats.averageScore}/10`} dotClassName="bg-chart-8-active" />
        </div>
      ) : (
        <EmptyPanelState>No events data available</EmptyPanelState>
      )}
    </AdminPanel>
  );
}
