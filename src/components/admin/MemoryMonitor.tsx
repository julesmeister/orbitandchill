/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { useEffect, useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import {
  RiArrowRightDownLine,
  RiArrowRightLine,
  RiArrowRightUpLine,
  RiFlashlightLine,
  RiPulseLine,
  RiRefreshLine,
} from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { Chip } from '@/components/base/badges/chip';
import { Meter } from '@/components/base/meter/meter';
import { Skeleton } from '@/components/base/skeleton/skeleton';
import { cx } from '@/utils/cx';
import { AdminPanel, EmptyPanelState } from './overview/AdminPanel';

interface MemoryStats {
  current: {
    heapUsed: number;
    heapTotal: number;
    external: number;
    rss: number;
    timestamp: string;
  };
  peak: {
    heapUsed: number;
    heapTotal: number;
    timestamp: string;
  };
  averages: {
    heapUsed: number;
    heapTotal: number;
    rss: number;
  };
  trend: 'increasing' | 'stable' | 'decreasing';
  snapshotCount: number;
  formatted: {
    currentHeapUsed: string;
    currentHeapTotal: string;
    currentRSS: string;
    peakHeapUsed: string;
    averageHeapUsed: string;
  };
}

interface MemoryMonitorProps {
  refreshInterval?: number;
}

function SpinningRefreshIcon({ className, ...props }: ComponentProps<typeof RiRefreshLine>) {
  return <RiRefreshLine {...props} className={cx(className, 'animate-spin')} />;
}

const TREND_STYLE = {
  increasing: { icon: RiArrowRightUpLine, color: 'rose' },
  decreasing: { icon: RiArrowRightDownLine, color: 'lime' },
  stable: { icon: RiArrowRightLine, color: 'blue' },
} as const;

const MonitorTitle = (
  <span className="flex items-center gap-2">
    <RiPulseLine aria-hidden className="size-5 text-foreground-icon-secondary" />
    Memory Monitor
  </span>
);

function MetricLine({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-body-2-regular text-text-secondary">{label}</dt>
      <dd className="text-body-2-semibold text-text-primary tabular-nums">{children}</dd>
    </div>
  );
}

function MetricGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-background-secondary-default p-4">
      <h4 className="text-body-semibold text-text-primary">{title}</h4>
      <dl className="flex flex-col gap-2">{children}</dl>
    </div>
  );
}

export default function MemoryMonitor({ refreshInterval = 30000 }: MemoryMonitorProps) {
  const [stats, setStats] = useState<MemoryStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchMemoryStats = async () => {
    try {
      setIsRefreshing(true);
      const response = await fetch('/api/monitoring/memory');
      const result = await response.json();

      if (result.success) {
        setStats(result.data);
        setError(null);
      } else {
        setError(result.message || 'Failed to fetch memory stats');
      }
    } catch (err) {
      setError('Error fetching memory statistics');
      console.error('Memory stats error:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const forceGarbageCollection = async () => {
    try {
      setIsRefreshing(true);
      const response = await fetch('/api/monitoring/memory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'gc' })
      });

      const result = await response.json();
      if (result.success) {
        // Refresh stats after GC
        setTimeout(fetchMemoryStats, 1000);
      } else {
        setError(result.message || 'Failed to force garbage collection');
      }
    } catch (err) {
      setError('Error forcing garbage collection');
      console.error('GC error:', err);
    }
  };

  useEffect(() => {
    fetchMemoryStats();

    const interval = setInterval(fetchMemoryStats, refreshInterval);
    return () => clearInterval(interval);
  }, [refreshInterval]);

  if (loading) {
    return (
      <AdminPanel title={MonitorTitle}>
        <div aria-busy="true" className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
        <span className="sr-only">Loading memory statistics...</span>
      </AdminPanel>
    );
  }

  if (error) {
    return (
      <AdminPanel title={MonitorTitle} className="border-border-error-default">
        <p className="text-center text-body-regular text-text-error-primary">{error}</p>
        <Button variant="danger" leadingIcon={RiRefreshLine} className="w-full" onClick={fetchMemoryStats}>
          Retry
        </Button>
      </AdminPanel>
    );
  }

  if (!stats) {
    return (
      <AdminPanel title={MonitorTitle}>
        <EmptyPanelState>Memory monitoring not available</EmptyPanelState>
      </AdminPanel>
    );
  }

  const heapUsage = (stats.current.heapUsed / stats.current.heapTotal) * 100;
  const heapUsagePercent = heapUsage.toFixed(1);
  const trendStyle = TREND_STYLE[stats.trend] ?? TREND_STYLE.stable;
  const TrendIcon = trendStyle.icon;

  return (
    <AdminPanel
      title={MonitorTitle}
      actions={
        <>
          <Button
            variant="secondary"
            size="small"
            leadingIcon={isRefreshing ? SpinningRefreshIcon : RiRefreshLine}
            onClick={fetchMemoryStats}
            disabled={isRefreshing}
          >
            Refresh
          </Button>
          <Button
            variant="secondary"
            size="small"
            leadingIcon={RiFlashlightLine}
            onClick={forceGarbageCollection}
            disabled={isRefreshing}
          >
            Force GC
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <MetricGroup title="Current Usage">
          <MetricLine label="Heap Used:">{stats.formatted.currentHeapUsed}</MetricLine>
          <MetricLine label="Heap Total:">{stats.formatted.currentHeapTotal}</MetricLine>
          <MetricLine label="RSS:">{stats.formatted.currentRSS}</MetricLine>
          <MetricLine label="Usage:">
            <Chip variant="caption" color={heapUsage > 85 ? 'rose' : 'lime'}>
              {heapUsagePercent}%
            </Chip>
          </MetricLine>
        </MetricGroup>

        <MetricGroup title="Peak Usage">
          <MetricLine label="Peak Heap:">{stats.formatted.peakHeapUsed}</MetricLine>
          <MetricLine label="Time:">{new Date(stats.peak.timestamp).toLocaleTimeString()}</MetricLine>
        </MetricGroup>

        <MetricGroup title="Trends">
          <MetricLine label="Trend:">
            <Chip variant="caption" color={trendStyle.color} className="gap-1 capitalize">
              <TrendIcon aria-hidden className="size-3.5" />
              {stats.trend}
            </Chip>
          </MetricLine>
          <MetricLine label="Avg Heap:">{stats.formatted.averageHeapUsed}</MetricLine>
          <MetricLine label="Snapshots:">{stats.snapshotCount}</MetricLine>
        </MetricGroup>
      </div>

      <Meter
        label="Heap Usage"
        value={heapUsage}
        formatOptions={{ style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }}
        tone={heapUsage > 85 ? 'error' : heapUsage > 70 ? 'warning' : 'success'}
      />

      <p className="text-center text-caption-1-regular text-text-tertiary">
        Last updated: {new Date(stats.current.timestamp).toLocaleString()}
      </p>
    </AdminPanel>
  );
}
