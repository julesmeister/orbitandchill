/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { Cell, Pie, PieChart } from 'recharts';
import { Chip } from '@/components/base/badges/chip';
import { Skeleton } from '@/components/base/skeleton/skeleton';
import { AdminPanel } from '../overview/AdminPanel';
import { memoryTone, statusTone, TONE_CHIP, TONE_FILL } from '../overview/healthTone';

interface SystemHealthChartProps {
  healthMetrics?: {
    status: 'healthy' | 'degraded' | 'down';
    memory: {
      percentage: number;
    };
    database: {
      status: 'connected' | 'disconnected' | 'error';
      responseTime?: number;
    };
    api: {
      status: 'operational' | 'slow' | 'error';
      responseTime?: number;
    };
  };
  isLoading?: boolean;
}

const DONUT_SIZE = 128;

function StatusLine({ label, status }: { label: string; status: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-background-secondary-default px-4 py-3">
      <span className="text-body-medium text-text-secondary">{label}</span>
      <Chip variant="caption" color={TONE_CHIP[statusTone(status)]} className="capitalize">
        {status}
      </Chip>
    </div>
  );
}

export default function SystemHealthChart({ healthMetrics, isLoading }: SystemHealthChartProps) {
  if (isLoading) {
    return (
      <AdminPanel title="System Health">
        <div aria-busy="true" className="grid grid-cols-1 items-center gap-6 sm:grid-cols-2">
          <Skeleton shape="circle" className="mx-auto size-32" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        </div>
      </AdminPanel>
    );
  }

  // Default values if no health metrics
  const memoryUsage = healthMetrics?.memory.percentage || 45;
  const dbStatus = healthMetrics?.database.status || 'connected';
  const apiStatus = healthMetrics?.api.status || 'operational';
  const overallStatus = healthMetrics?.status || 'healthy';

  const clamped = Math.min(100, Math.max(0, memoryUsage));
  const donutData = [
    { name: 'used', value: clamped },
    { name: 'free', value: 100 - clamped },
  ];

  return (
    <AdminPanel title="System Health">
      <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-2">
        <div className="relative mx-auto size-32">
          <PieChart width={DONUT_SIZE} height={DONUT_SIZE}>
            <Pie
              data={donutData}
              dataKey="value"
              innerRadius={48}
              outerRadius={60}
              startAngle={90}
              endAngle={-270}
              stroke="none"
              cornerRadius={6}
              isAnimationActive
              animationDuration={500}
            >
              <Cell fill={TONE_FILL[memoryTone(memoryUsage)]} />
              <Cell fill="var(--color-chart-track)" />
            </Pie>
          </PieChart>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-headline-medium text-text-primary tabular-nums">{memoryUsage.toFixed(1)}%</span>
            <span className="text-caption-1-medium text-text-tertiary">Memory</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <StatusLine label="System" status={overallStatus} />
          <StatusLine label="Database" status={dbStatus} />
          <StatusLine label="API" status={apiStatus} />
        </div>
      </div>

      {healthMetrics && (healthMetrics.database.responseTime || healthMetrics.api.responseTime) ? (
        <dl className="grid grid-cols-2 gap-4 border-t border-separator-border pt-4 text-center">
          {healthMetrics.database.responseTime ? (
            <div className="flex flex-col-reverse gap-0.5">
              <dt className="text-caption-1-medium text-text-tertiary">DB Response</dt>
              <dd className="text-body-semibold text-text-primary tabular-nums">{healthMetrics.database.responseTime}ms</dd>
            </div>
          ) : null}
          {healthMetrics.api.responseTime ? (
            <div className="flex flex-col-reverse gap-0.5">
              <dt className="text-caption-1-medium text-text-tertiary">API Response</dt>
              <dd className="text-body-semibold text-text-primary tabular-nums">{healthMetrics.api.responseTime}ms</dd>
            </div>
          ) : null}
        </dl>
      ) : null}
    </AdminPanel>
  );
}
