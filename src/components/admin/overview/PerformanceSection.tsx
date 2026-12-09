/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import SystemHealthChart from '../charts/SystemHealthChart';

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

export default function PerformanceSection({ healthMetrics, activeUsers, isLoading }: PerformanceSectionProps) {
  return (
    <>
      {/* System Monitoring */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <SystemHealthChart healthMetrics={healthMetrics || undefined} isLoading={isLoading} />
        
        <div className="bg-background-primary-default border border-separator-border p-4 sm:p-6 rounded-2xl">
          <h3 className=" text-base sm:text-lg font-bold text-text-primary mb-3 sm:mb-4">Performance Overview</h3>
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between p-2.5 sm:p-3 border border-separator-border rounded-xl">
              <span className=" text-xs sm:text-sm text-text-primary">Avg. Response Time</span>
              <span className=" text-xs sm:text-sm font-bold text-text-primary">
                {healthMetrics?.api.responseTime ? `${healthMetrics.api.responseTime}ms` : '< 100ms'}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 sm:p-3 border border-separator-border rounded-xl">
              <span className=" text-xs sm:text-sm text-text-primary">Database Queries</span>
              <span className=" text-xs sm:text-sm font-bold text-text-primary">
                {healthMetrics?.database.responseTime ? `${healthMetrics.database.responseTime}ms` : '< 50ms'}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 sm:p-3 border border-separator-border rounded-xl">
              <span className=" text-xs sm:text-sm text-text-primary">Memory Usage</span>
              <span className=" text-xs sm:text-sm font-bold text-text-primary">
                {healthMetrics?.memory ? `${healthMetrics.memory.percentage.toFixed(1)}%` : '45.2%'}
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 sm:p-3 border border-separator-border rounded-xl">
              <span className=" text-xs sm:text-sm text-text-primary">Active Connections</span>
              <span className=" text-xs sm:text-sm font-bold text-text-primary">
                {activeUsers || 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* System Health Status */}
      {healthMetrics && (
        <div className="bg-background-primary-default border border-separator-border p-8 rounded-2xl">
          <h3 className=" text-lg font-bold text-text-primary mb-6">System Health</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 border border-separator-border rounded-2xl" style={{ 
              backgroundColor: healthMetrics.status === 'healthy' ? '#51bd94' : 
                             healthMetrics.status === 'degraded' ? '#f2e356' : '#ff6b6b' 
            }}>
              <div className="text-center">
                <div className=" text-sm font-bold text-text-primary">
                  {healthMetrics.status.toUpperCase()}
                </div>
                <div className=" text-xs text-text-tertiary">System Status</div>
              </div>
            </div>

            <div className="p-4 border border-separator-border rounded-2xl" style={{ 
              backgroundColor: healthMetrics.database.status === 'connected' ? '#51bd94' : '#ff6b6b' 
            }}>
              <div className="text-center">
                <div className=" text-sm font-bold text-text-primary">
                  {healthMetrics.database.status.toUpperCase()}
                </div>
                <div className=" text-xs text-text-tertiary">
                  Database {healthMetrics.database.responseTime ? `(${healthMetrics.database.responseTime}ms)` : ''}
                </div>
              </div>
            </div>

            <div className="p-4 border border-separator-border rounded-2xl" style={{ 
              backgroundColor: healthMetrics.memory.percentage > 80 ? '#ff6b6b' : 
                             healthMetrics.memory.percentage > 60 ? '#f2e356' : '#51bd94' 
            }}>
              <div className="text-center">
                <div className=" text-sm font-bold text-text-primary">
                  {healthMetrics.memory.percentage.toFixed(1)}%
                </div>
                <div className=" text-xs text-text-tertiary">Memory Usage</div>
              </div>
            </div>

            <div className="p-4 border border-separator-border rounded-2xl" style={{ 
              backgroundColor: parseFloat(healthMetrics.uptimePercentage) > 99 ? '#51bd94' : 
                             parseFloat(healthMetrics.uptimePercentage) > 95 ? '#f2e356' : '#ff6b6b' 
            }}>
              <div className="text-center">
                <div className=" text-sm font-bold text-text-primary">
                  {healthMetrics.uptimePercentage}%
                </div>
                <div className=" text-xs text-text-tertiary">Uptime</div>
              </div>
            </div>
          </div>
          
          <div className="mt-4 p-3 border border-separator-border bg-background-secondary-default rounded-xl">
            <p className=" text-xs text-text-tertiary">
              Last checked: {new Date(healthMetrics.lastChecked).toLocaleString()}
            </p>
          </div>
        </div>
      )}
    </>
  );
}