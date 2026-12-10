/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { RiBarChartBoxLine, RiCalendarLine, RiGroupLine, RiStarLine, type RemixiconComponentType } from '@remixicon/react';
import { cx } from '@/utils/cx';
import { PANEL_CLASS } from './overview/AdminPanel';

interface EventStatsCardsProps {
  analytics: {
    totalEvents: number;
    eventsThisMonth: number;
    usageStats: {
      activeUsers: number;
    };
    engagementStats: {
      averageScore: number;
    };
  } | null;
}

type Analytics = NonNullable<EventStatsCardsProps['analytics']>;

const CARDS: ReadonlyArray<{
  label: string;
  icon: RemixiconComponentType;
  tone: string;
  getValue: (analytics: Analytics | null) => string | number;
}> = [
  { label: 'Total Events', icon: RiCalendarLine, tone: 'text-chart-4-active', getValue: (a) => a?.totalEvents || 0 },
  { label: 'This Month', icon: RiBarChartBoxLine, tone: 'text-chart-2-active', getValue: (a) => a?.eventsThisMonth || 0 },
  { label: 'Active Users', icon: RiGroupLine, tone: 'text-chart-5-active', getValue: (a) => a?.usageStats.activeUsers || 0 },
  { label: 'Average Score', icon: RiStarLine, tone: 'text-chart-8-active', getValue: (a) => `${a?.engagementStats.averageScore || 0}/10` },
];

export default function EventStatsCards({ analytics }: EventStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-4">
      {CARDS.map(({ label, icon: Icon, tone, getValue }) => (
        <section key={label} className={cx(PANEL_CLASS, 'flex items-center justify-between gap-4 p-5')}>
          <dl className="flex min-w-0 flex-col gap-0.5">
            <dt className="truncate text-body-medium text-text-secondary">{label}</dt>
            <dd className="text-title-1-medium text-text-primary tabular-nums">{getValue(analytics)}</dd>
          </dl>
          <span className={cx('flex size-10 shrink-0 items-center justify-center rounded-xl bg-background-secondary-default', tone)}>
            <Icon aria-hidden className="size-5" />
          </span>
        </section>
      ))}
    </div>
  );
}
