/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import { Chip } from '@/components/base/badges/chip';
import SystemHealthChart from '../charts/SystemHealthChart';
import { AdminPanel, StatRow } from './AdminPanel';
import { memoryTone, statusTone, TONE_CHIP, uptimeTone, type HealthTone } from './healthTone';

interface HealthMetrics {
  status: 'healthy' | 'degraded' | 'down';
  uptime: number;
  uptimePercentage: string;
  lastChecked: string;
  database: {
    status: 'connected' | 'disconnected' | 'error';
    responseTime?: number;
  };
  api: {
    status: 'operational' | 'slow' | 'error';
    responseTime?: number;
  };
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
}

interface PerformanceSectionProps {
  healthMetrics: HealthMetrics | null;
  activeUsers: number;
  isLoading: boolean;
}

const TONE_LABEL: Record<HealthTone, string> = {
  success: 'Good',
  warning: 'Warning',
  error: 'Critical',
  neutral: 'Unknown',
};

function HealthTile({ label, value, tone }: { label: string; value: React.ReactNode; tone: HealthTone }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-background-secondary-default p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-caption-1-medium text-text-tertiary">{label}</span>
        <Chip variant="caption" color={TONE_CHIP[tone]}>
          {TONE_LABEL[tone]}
        </Chip>
      </div>
      <span className="text-title-3-semibold text-text-primary tabular-nums">{value}</span>
    </div>
  );
}

export default function PerformanceSection({ healthMetrics, activeUsers, isLoading }: PerformanceSectionProps) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        <SystemHealthChart healthMetrics={healthMetrics || undefined} isLoading={isLoading} />

        <AdminPanel title="Performance Overview">
          <div className="flex flex-col gap-2">
            <StatRow
              label="Avg. Response Time"
              value={healthMetrics?.api.responseTime ? `${healthMetrics.api.responseTime}ms` : '< 100ms'}
            />
            <StatRow
              label="Database Queries"
              value={healthMetrics?.database.responseTime ? `${healthMetrics.database.responseTime}ms` : '< 50ms'}
            />
            <StatRow
              label="Memory Usage"
              value={healthMetrics?.memory ? `${healthMetrics.memory.percentage.toFixed(1)}%` : '45.2%'}
            />
            <StatRow label="Active Connections" value={activeUsers || 0} />
          </div>
        </AdminPanel>
      </div>

      {healthMetrics && (
        <AdminPanel
          title="System Health"
          description={`Last checked: ${new Date(healthMetrics.lastChecked).toLocaleString()}`}
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            <HealthTile
              label="System Status"
              value={healthMetrics.status.toUpperCase()}
              tone={statusTone(healthMetrics.status)}
            />
            <HealthTile
              label={`Database${healthMetrics.database.responseTime ? ` (${healthMetrics.database.responseTime}ms)` : ''}`}
              value={healthMetrics.database.status.toUpperCase()}
              tone={healthMetrics.database.status === 'connected' ? 'success' : 'error'}
            />
            <HealthTile
              label="Memory Usage"
              value={`${healthMetrics.memory.percentage.toFixed(1)}%`}
              tone={memoryTone(healthMetrics.memory.percentage)}
            />
            <HealthTile
              label="Uptime"
              value={`${healthMetrics.uptimePercentage}%`}
              tone={uptimeTone(parseFloat(healthMetrics.uptimePercentage))}
            />
          </div>
        </AdminPanel>
      )}
    </>
  );
}
