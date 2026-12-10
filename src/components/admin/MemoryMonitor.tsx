/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { RiFlashlightLine, RiPulseLine, RiRefreshLine } from "@remixicon/react";
import { useState, useEffect } from 'react';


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
      <div className="bg-background-primary-default rounded-lg border border-separator-border p-6">
        <div className="flex items-center space-x-2 mb-4">
          <RiPulseLine className="h-5 w-5 text-accent-600" />
          <h3 className="text-lg font-semibold text-text-primary">Memory Monitor</h3>
        </div>
        <div className="text-center text-text-tertiary">Loading memory statistics...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-background-primary-default rounded-lg border border-border-error-default p-6">
        <div className="flex items-center space-x-2 mb-4">
          <RiPulseLine className="h-5 w-5 text-text-error-primary" />
          <h3 className="text-lg font-semibold text-text-primary">Memory Monitor</h3>
        </div>
        <div className="text-text-error-primary text-center">{error}</div>
        <button
          onClick={fetchMemoryStats}
          className="mt-4 w-full bg-red-600 text-text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="bg-background-primary-default rounded-lg border border-separator-border p-6">
        <div className="flex items-center space-x-2 mb-4">
          <RiPulseLine className="h-5 w-5 text-text-secondary" />
          <h3 className="text-lg font-semibold text-text-primary">Memory Monitor</h3>
        </div>
        <div className="text-center text-text-tertiary">Memory monitoring not available</div>
      </div>
    );
  }

  const heapUsagePercent = ((stats.current.heapUsed / stats.current.heapTotal) * 100).toFixed(1);
  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'increasing': return 'text-text-error-primary';
      case 'decreasing': return 'text-state-success-text';
      default: return 'text-accent-600';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing': return '↗️';
      case 'decreasing': return '↘️';
      default: return '➡️';
    }
  };

  return (
    <div className="bg-background-primary-default rounded-lg border border-separator-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <RiPulseLine className="h-5 w-5 text-accent-600" />
          <h3 className="text-lg font-semibold text-text-primary">Memory Monitor</h3>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={fetchMemoryStats}
            disabled={isRefreshing}
            className="flex items-center space-x-1 px-3 py-1 bg-accent-100 text-accent-700 rounded-md hover:bg-blue-200 transition-colors disabled:opacity-50"
          >
            <RiRefreshLine className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={forceGarbageCollection}
            disabled={isRefreshing}
            className="flex items-center space-x-1 px-3 py-1 bg-[var(--color-brand-green)] text-state-success-text rounded-md hover:bg-[var(--color-brand-green-strong)] transition-colors disabled:opacity-50"
          >
            <RiFlashlightLine className="h-4 w-4" />
            <span>Force GC</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Current Memory Usage */}
        <div className="space-y-3">
          <h4 className="font-medium text-text-primary">Current Usage</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-text-secondary">Heap Used:</span>
              <span className="text-sm font-medium">{stats.formatted.currentHeapUsed}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-text-secondary">Heap Total:</span>
              <span className="text-sm font-medium">{stats.formatted.currentHeapTotal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-text-secondary">RSS:</span>
              <span className="text-sm font-medium">{stats.formatted.currentRSS}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-text-secondary">Usage:</span>
              <span className={`text-sm font-medium ${heapUsagePercent > '85' ? 'text-text-error-primary' : 'text-state-success-text'}`}>
                {heapUsagePercent}%
              </span>
            </div>
          </div>
        </div>

        {/* Peak Usage */}
        <div className="space-y-3">
          <h4 className="font-medium text-text-primary">Peak Usage</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-text-secondary">Peak Heap:</span>
              <span className="text-sm font-medium">{stats.formatted.peakHeapUsed}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-text-secondary">Time:</span>
              <span className="text-sm font-medium">
                {new Date(stats.peak.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>
        </div>

        {/* Trends */}
        <div className="space-y-3">
          <h4 className="font-medium text-text-primary">Trends</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-text-secondary">Trend:</span>
              <span className={`text-sm font-medium ${getTrendColor(stats.trend)}`}>
                {getTrendIcon(stats.trend)} {stats.trend}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-text-secondary">Avg Heap:</span>
              <span className="text-sm font-medium">{stats.formatted.averageHeapUsed}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-text-secondary">Snapshots:</span>
              <span className="text-sm font-medium">{stats.snapshotCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Memory Usage Bar */}
      <div className="mt-6">
        <div className="flex justify-between text-sm text-text-secondary mb-2">
          <span>Heap Usage</span>
          <span>{heapUsagePercent}%</span>
        </div>
        <div className="w-full bg-background-tertiary-default rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${
              parseFloat(heapUsagePercent) > 85
                ? 'bg-red-500'
                : parseFloat(heapUsagePercent) > 70
                ? 'bg-yellow-500'
                : 'bg-green-500'
            }`}
            style={{ width: `${heapUsagePercent}%` }}
          />
        </div>
      </div>

      <div className="mt-4 text-xs text-text-tertiary text-center">
        Last updated: {new Date(stats.current.timestamp).toLocaleString()}
      </div>
    </div>
  );
}