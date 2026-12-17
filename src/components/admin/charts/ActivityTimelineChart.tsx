/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { memo, useMemo, useState } from 'react';
import type { ComponentType } from 'react';
import {
  RiArrowRightLine,
  RiChat3Line,
  RiErrorWarningLine,
  RiInformationLine,
  RiPulseLine,
  RiSettings3Line,
  RiUserAddLine,
} from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { Chip } from '@/components/base/badges/chip';
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';
import { Skeleton } from '@/components/base/skeleton/skeleton';
import { cx } from '@/utils/cx';
import { AdminPanel, EmptyPanelState } from '../overview/AdminPanel';

interface ActivityItem {
  id: string;
  type: 'new_user' | 'new_discussion' | 'system_alert' | 'high_activity' | 'error';
  title: string;
  message: string;
  timestamp: string;
  priority: 'low' | 'medium' | 'high';
}

interface ActivityTimelineChartProps {
  activities?: ActivityItem[];
  isLoading?: boolean;
}

type TimePeriod = 'daily' | 'monthly' | 'yearly';

const DAY_MS = 24 * 60 * 60 * 1000;
const PERIOD_WINDOW_MS: Record<TimePeriod, number> = {
  daily: DAY_MS,
  monthly: 30 * DAY_MS,
  yearly: 365 * DAY_MS,
};
const PERIOD_LABEL: Record<TimePeriod, string> = {
  daily: '24 hours',
  monthly: '30 days',
  yearly: 'year',
};
const PERIODS: ReadonlyArray<{ id: TimePeriod; label: string }> = [
  { id: 'daily', label: 'Daily' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
];

type IconComponent = ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

const TYPE_STYLE: Record<string, { icon: IconComponent; tone: string; dot: string }> = {
  new_user: { icon: RiUserAddLine, tone: 'text-chart-4-active', dot: 'bg-chart-4-active' },
  new_discussion: { icon: RiChat3Line, tone: 'text-chart-2-active', dot: 'bg-chart-2-active' },
  system_alert: { icon: RiSettings3Line, tone: 'text-chart-8-active', dot: 'bg-chart-8-active' },
  high_activity: { icon: RiPulseLine, tone: 'text-chart-3-active', dot: 'bg-chart-3-active' },
  error: { icon: RiErrorWarningLine, tone: 'text-foreground-icon-error', dot: 'bg-notification-error-foreground' },
};
const DEFAULT_TYPE_STYLE = { icon: RiInformationLine, tone: 'text-foreground-icon-secondary', dot: 'bg-chart-neutral' };

function createMockActivities(): ActivityItem[] {
  const now = Date.now();
  return [
    {
      id: '1',
      type: 'new_user',
      title: 'New User Registration',
      message: 'StarGazer joined the platform',
      timestamp: new Date(now - 2 * 60 * 1000).toISOString(),
      priority: 'low'
    },
    {
      id: '2',
      type: 'new_discussion',
      title: 'New Discussion',
      message: 'Mercury Retrograde discussion posted',
      timestamp: new Date(now - 15 * 60 * 1000).toISOString(),
      priority: 'medium'
    },
    {
      id: '3',
      type: 'system_alert',
      title: 'System Update',
      message: 'Database optimization completed',
      timestamp: new Date(now - 45 * 60 * 1000).toISOString(),
      priority: 'low'
    },
    {
      id: '4',
      type: 'new_discussion',
      title: 'Popular Discussion',
      message: 'Mars placement guide gaining traction',
      timestamp: new Date(now - 90 * 60 * 1000).toISOString(),
      priority: 'medium'
    }
  ];
}

function getTimeAgo(timestamp: string) {
  const diffMinutes = Math.floor((Date.now() - new Date(timestamp).getTime()) / (1000 * 60));

  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  return `${Math.floor(diffHours / 24)}d ago`;
}

const TimelineEntry = memo(function TimelineEntry({ activity, isLast }: { activity: ActivityItem; isLast: boolean }) {
  const style = TYPE_STYLE[activity.type] ?? DEFAULT_TYPE_STYLE;
  const Icon = style.icon;
  return (
    <li className="flex items-stretch gap-4">
      <div className="flex flex-col items-center gap-2">
        <span className={cx('flex size-10 shrink-0 items-center justify-center rounded-xl bg-background-secondary-default', style.tone)}>
          <Icon aria-hidden className="size-5" />
        </span>
        {!isLast && <span aria-hidden className="w-px flex-1 bg-separator-border" />}
      </div>

      <div className={cx('min-w-0 flex-1', !isLast && 'pb-4')}>
        <div className="flex flex-col gap-3 rounded-2xl border border-separator-border bg-background-primary-default p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-1">
              <h4 className="text-body-semibold text-text-primary">{activity.title}</h4>
              <p className="text-body-regular text-text-secondary">{activity.message}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {activity.priority === 'high' && (
                <Chip variant="caption" color="rose">
                  High priority
                </Chip>
              )}
              <span className="whitespace-nowrap text-caption-1-medium text-text-tertiary">{getTimeAgo(activity.timestamp)}</span>
            </div>
          </div>

          <span className="flex items-center gap-2 text-caption-1-medium text-text-tertiary capitalize">
            <span aria-hidden className={cx('size-2 rounded-full', style.dot)} />
            {activity.type.replace('_', ' ')}
          </span>
        </div>
      </div>
    </li>
  );
});

export default function ActivityTimelineChart({ activities, isLoading }: ActivityTimelineChartProps) {
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('daily');
  const mockActivities = useMemo(() => (activities ? null : createMockActivities()), [activities]);

  const filteredActivities = useMemo(() => {
    const timelineData = activities || mockActivities || [];
    const now = Date.now();
    const windowMs = PERIOD_WINDOW_MS[timePeriod];
    return timelineData.filter((activity) => now - new Date(activity.timestamp).getTime() < windowMs);
  }, [activities, mockActivities, timePeriod]);

  if (isLoading) {
    return (
      <AdminPanel title="Activity Timeline">
        <div aria-busy="true" className="flex flex-col gap-4">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="flex items-start gap-4">
              <Skeleton className="size-10 shrink-0" />
              <Skeleton className="h-24 flex-1" />
            </div>
          ))}
        </div>
      </AdminPanel>
    );
  }

  return (
    <AdminPanel
      title="Activity Timeline"
      actions={
        <SegmentedControl
          aria-label="Time period"
          selectedKeys={[timePeriod]}
          onSelectionChange={(keys) => {
            const next = [...(keys as Set<TimePeriod>)][0];
            if (next) setTimePeriod(next);
          }}
        >
          {PERIODS.map(({ id, label }) => (
            <SegmentedControlItem key={id} id={id}>
              {label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      }
    >
      {filteredActivities.length === 0 ? (
        <EmptyPanelState>No activity in this time period</EmptyPanelState>
      ) : (
        <ol className="flex flex-col">
          {filteredActivities.map((activity, index) => (
            <TimelineEntry key={activity.id} activity={activity} isLast={index === filteredActivities.length - 1} />
          ))}
        </ol>
      )}

      <footer className="flex flex-col gap-3 border-t border-separator-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-body-2-regular text-text-tertiary">
          Showing {filteredActivities.length} activities in the last {PERIOD_LABEL[timePeriod]}
        </p>
        <Button variant="ghost" size="small" trailingIcon={RiArrowRightLine}>
          View all activity
        </Button>
      </footer>
    </AdminPanel>
  );
}
