/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { cx } from '@/utils/cx';
import { AdminPanel, StatRow } from './AdminPanel';

interface QuickStatsProps {
  avgChartsPerUser?: string;
  totalPageViews: number;
  conversionRate?: string;
  peakActivityTime?: string;
  topLocation?: string;
  avgSessionDuration?: string;
}

export default function QuickStats({
  avgChartsPerUser,
  totalPageViews,
  conversionRate,
  peakActivityTime,
  topLocation,
  avgSessionDuration
}: QuickStatsProps) {
  const stats = [
    avgChartsPerUser && { label: 'Average Charts per User', value: avgChartsPerUser, dot: 'bg-chart-4-active' },
    peakActivityTime && { label: 'Peak Activity Time', value: peakActivityTime, dot: 'bg-chart-2-active' },
    topLocation && { label: 'Top Location', value: topLocation, dot: 'bg-chart-3-active' },
    avgSessionDuration && { label: 'Avg. Session Duration', value: avgSessionDuration, dot: 'bg-chart-8-active' }
  ].filter(Boolean) as { label: string; value: string; dot: string }[];

  return (
    <AdminPanel title="Quick Stats">
      {stats.length > 0 && (
        <div className="flex flex-col gap-2">
          {stats.map((stat) => (
            <StatRow key={stat.label} label={stat.label} value={stat.value} dotClassName={stat.dot} />
          ))}
        </div>
      )}

      {(totalPageViews > 0 || conversionRate) && (
        <dl
          className={cx(
            'grid gap-3 border-t border-separator-border pt-4 text-center',
            totalPageViews > 0 && conversionRate ? 'grid-cols-2' : 'grid-cols-1'
          )}
        >
          {totalPageViews > 0 && (
            <div className="flex flex-col-reverse gap-0.5">
              <dt className="text-caption-1-medium text-text-tertiary">Page Views</dt>
              <dd className="text-title-3-semibold text-text-primary tabular-nums">{totalPageViews.toLocaleString()}</dd>
            </div>
          )}
          {conversionRate && (
            <div className="flex flex-col-reverse gap-0.5">
              <dt className="text-caption-1-medium text-text-tertiary">Chart Conversion</dt>
              <dd className="text-title-3-semibold text-text-primary tabular-nums">{conversionRate}</dd>
            </div>
          )}
        </dl>
      )}
    </AdminPanel>
  );
}
