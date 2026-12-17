/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import {
  RiBarChartBoxLine,
  RiChat3Line,
  RiEyeLine,
  RiFlashlightLine,
  RiGroupLine,
  RiLineChartLine,
} from '@remixicon/react';
import MetricsCard from '../MetricsCard';

type MetricColor = 'blue' | 'green' | 'purple' | 'yellow' | 'indigo';
type TrendKey = keyof MetricsGridProps['trends'];
type ValueKey = 'totalUsers' | 'chartsGenerated' | 'forumPosts' | 'dailyVisitors' | 'activeUsers' | 'monthlyGrowth';

interface MetricsGridProps {
  totalUsers: number;
  chartsGenerated: number;
  forumPosts: number;
  dailyVisitors: number;
  activeUsers: number;
  monthlyGrowth: number;
  eventsCount?: number;
  trends: {
    newUsers: number;
    activeUsers: number;
    charts: number;
    posts: number;
    visitors: number;
    growth: number;
  };
  isLoading: boolean;
}

// Static config (including icon elements) hoisted so memoized cards keep stable props.
const METRICS: ReadonlyArray<{
  title: string;
  valueKey: ValueKey;
  trendKey: TrendKey;
  color: MetricColor;
  icon: React.ReactNode;
  suffix?: string;
}> = [
  { title: 'Total Users', valueKey: 'totalUsers', trendKey: 'newUsers', color: 'blue', icon: <RiGroupLine aria-hidden /> },
  { title: 'Charts Generated', valueKey: 'chartsGenerated', trendKey: 'charts', color: 'green', icon: <RiBarChartBoxLine aria-hidden /> },
  { title: 'Forum Posts', valueKey: 'forumPosts', trendKey: 'posts', color: 'purple', icon: <RiChat3Line aria-hidden /> },
  { title: 'Daily Visitors', valueKey: 'dailyVisitors', trendKey: 'visitors', color: 'yellow', icon: <RiEyeLine aria-hidden /> },
  { title: 'Active Users', valueKey: 'activeUsers', trendKey: 'activeUsers', color: 'indigo', icon: <RiFlashlightLine aria-hidden /> },
  { title: 'Monthly Growth', valueKey: 'monthlyGrowth', trendKey: 'growth', color: 'green', icon: <RiLineChartLine aria-hidden />, suffix: '%' },
];

export default function MetricsGrid(props: MetricsGridProps) {
  const { trends, isLoading } = props;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-6">
      {METRICS.map((metric) => {
        const trendValue = trends[metric.trendKey];
        return (
          <MetricsCard
            key={metric.title}
            title={metric.title}
            value={metric.suffix ? `${props[metric.valueKey]}${metric.suffix}` : props[metric.valueKey]}
            icon={metric.icon}
            color={metric.color}
            trend={{ value: trendValue, isPositive: trendValue > 0 }}
            isLoading={isLoading}
          />
        );
      })}
    </div>
  );
}
