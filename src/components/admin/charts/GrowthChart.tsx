/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { useId, useMemo } from 'react';
import { Area, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { RiErrorWarningLine } from '@remixicon/react';
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';
import { Skeleton } from '@/components/base/skeleton/skeleton';
import { useChartData, type ChartDataPoint } from '@/hooks/useChartData';

interface GrowthChartProps {
  data?: ChartDataPoint[];
  isLoading?: boolean;
}

type TimePeriod = 'daily' | 'monthly' | 'yearly';

const PERIODS: ReadonlyArray<{ id: TimePeriod; label: string }> = [
  { id: 'daily', label: 'Daily' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
];

const PERIOD_DESCRIPTION: Record<TimePeriod, string> = {
  daily: 'Last 7 days',
  monthly: 'Last 30 days',
  yearly: 'Last 12 months',
};

// recharts `interval` = number of ticks skipped between labels (matches the previous 1 / 5 / 2 spacing).
const TICK_INTERVAL: Record<TimePeriod, number> = { daily: 0, monthly: 4, yearly: 1 };

const AXIS_TICK = { fontSize: 12, fill: 'var(--color-text-tertiary)' };

function formatTick(value: string, period: TimePeriod) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  if (period === 'yearly') return date.toLocaleDateString('en-US', { month: 'short' });
  if (period === 'monthly') return date.getDate().toString();
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

interface TooltipEntry {
  dataKey?: string | number;
  value?: number;
}

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipEntry[]; label?: string }) {
  if (!active || !payload?.length) return null;
  const users = payload.find((entry) => entry.dataKey === 'users')?.value ?? 0;
  const charts = payload.find((entry) => entry.dataKey === 'charts')?.value ?? 0;
  const date = label ? new Date(label) : null;
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-border-button-default bg-background-primary-default px-3 py-2 shadow-xs">
      {date && !Number.isNaN(date.getTime()) && (
        <span className="text-caption-1-medium text-text-tertiary">{date.toLocaleDateString()}</span>
      )}
      <span className="flex items-center gap-2 text-body-2-medium text-text-primary">
        <span aria-hidden className="size-2 rounded-full bg-chart-4-active" />
        Users <span className="ms-auto tabular-nums">{users}</span>
      </span>
      <span className="flex items-center gap-2 text-body-2-medium text-text-primary">
        <span aria-hidden className="size-2 rounded-full bg-chart-2-active" />
        Charts <span className="ms-auto tabular-nums">{charts}</span>
      </span>
    </div>
  );
}

export default function GrowthChart({ data, isLoading }: GrowthChartProps) {
  const gradientId = useId();
  const {
    chartData,
    timePeriod,
    setTimePeriod,
    isLoading: hookLoading,
    error
  } = useChartData({
    data,
    isLoading,
    autoFetch: true,
    initialPeriod: 'daily'
  });

  const summary = useMemo(() => {
    if (chartData.length === 0) return { avgUsers: 0, avgCharts: 0, peakUsers: 0, peakCharts: 0, maxValue: 1 };
    let totalUsers = 0;
    let totalCharts = 0;
    let peakUsers = 0;
    let peakCharts = 0;
    for (const point of chartData) {
      const users = point.users || 0;
      const charts = point.charts || 0;
      totalUsers += users;
      totalCharts += charts;
      if (users > peakUsers) peakUsers = users;
      if (charts > peakCharts) peakCharts = charts;
    }
    return {
      avgUsers: Math.round(totalUsers / chartData.length),
      avgCharts: Math.round(totalCharts / chartData.length),
      peakUsers,
      peakCharts,
      maxValue: Math.max(peakUsers, peakCharts) || 1,
    };
  }, [chartData]);

  const header = (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
      <div className="flex flex-col gap-0.5">
        <h3 className="text-headline-medium text-text-primary">Growth Overview</h3>
        {error ? (
          <p className="text-body-2-regular text-text-error-primary">Failed to load chart data</p>
        ) : (
          <p className="text-body-2-regular text-text-tertiary">Performance trends - {PERIOD_DESCRIPTION[timePeriod]}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <dl className="flex items-center gap-4 text-body-2-medium text-text-secondary">
          <div className="flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full bg-chart-4-active" />
            <dt>Users</dt>
          </div>
          <div className="flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full bg-chart-2-active" />
            <dt>Charts</dt>
          </div>
        </dl>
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
      </div>
    </div>
  );

  if (isLoading || hookLoading) {
    return (
      <div aria-busy="true" className="flex w-full flex-col gap-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Skeleton shape="text" className="h-5 w-40" />
            <Skeleton shape="text" className="h-3.5 w-56" />
          </div>
          <Skeleton className="h-9 w-56" />
        </div>
        <Skeleton className="h-80 w-full" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex w-full flex-col gap-6">
        {header}
        <div className="flex h-80 flex-col items-center justify-center gap-2 rounded-2xl border border-border-error-default bg-background-secondary-default p-6 text-center">
          <RiErrorWarningLine aria-hidden className="size-6 text-foreground-icon-error" />
          <p className="text-headline-medium text-text-error-primary">Error Loading Data</p>
          <p className="text-body-2-regular text-text-error-primary">{error}</p>
        </div>
      </div>
    );
  }

  const footerStats = [
    { label: 'Avg Users', value: summary.avgUsers },
    { label: 'Avg Charts', value: summary.avgCharts },
    { label: 'Peak Users', value: summary.peakUsers },
    { label: 'Peak Charts', value: summary.peakCharts },
  ];

  return (
    <div className="flex w-full flex-col gap-6">
      {header}

      <div className="h-80 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-chart-4)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--color-chart-4)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <YAxis
              width={40}
              domain={[0, summary.maxValue]}
              tickCount={5}
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK}
            />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={12}
              interval={TICK_INTERVAL[timePeriod]}
              tickFormatter={(value: string) => formatTick(value, timePeriod)}
              tick={AXIS_TICK}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ stroke: 'var(--color-chart-cursor)', strokeWidth: 1, strokeDasharray: '4 4' }}
            />
            <Area
              type="monotone"
              dataKey="users"
              stroke="none"
              fill={`url(#${gradientId})`}
              isAnimationActive
              animationDuration={450}
            />
            <Line
              type="monotone"
              dataKey="charts"
              stroke="var(--color-chart-2-active)"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 4, fill: 'var(--color-chart-2-active)', stroke: 'var(--color-background-primary-default)', strokeWidth: 2 }}
              isAnimationActive
              animationDuration={450}
            />
            <Line
              type="monotone"
              dataKey="users"
              stroke="var(--color-chart-4-active)"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 4, fill: 'var(--color-chart-4-active)', stroke: 'var(--color-background-primary-default)', strokeWidth: 2 }}
              isAnimationActive
              animationDuration={450}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <dl className="grid grid-cols-2 gap-4 border-t border-separator-border pt-4 text-center md:grid-cols-4">
        {footerStats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse gap-0.5">
            <dt className="text-caption-1-medium text-text-tertiary">{stat.label}</dt>
            <dd className="text-title-3-semibold text-text-primary tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
