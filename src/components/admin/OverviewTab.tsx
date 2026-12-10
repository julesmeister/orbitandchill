/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useMemo, useState } from 'react';
import { useAdminStore } from '@/store/adminStore';
import { PANEL_CLASS } from './overview/AdminPanel';
import { cx } from '@/utils/cx';
import MetricsGrid from './overview/MetricsGrid';
import QuickStats from './overview/QuickStats';
import EventsAnalyticsCard from './overview/EventsAnalytics';
import PerformanceSection from './overview/PerformanceSection';
import GrowthChart from './charts/GrowthChart';
import ActivityTimelineChart from './charts/ActivityTimelineChart';

interface EventsAnalytics {
  totalEvents: number;
  eventsThisMonth: number;
  eventsByType: {
    benefic: number;
    challenging: number;
    neutral: number;
  };
  generationStats: {
    generated: number;
    manual: number;
  };
  engagementStats: {
    bookmarked: number;
    averageScore: number;
  };
}

interface SiteMetrics {
  totalUsers: number;
  activeUsers: number;
  chartsGenerated: number;
  forumPosts: number;
  dailyVisitors: number;
  monthlyGrowth: number;
  events?: EventsAnalytics | null;
}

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

interface NotificationSummary {
  total: number;
  unread: number;
  hasHigh: boolean;
  recent: Array<{
    id: string;
    type: 'new_user' | 'new_discussion' | 'system_alert' | 'high_activity' | 'error';
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
    priority: 'low' | 'medium' | 'high';
    actionUrl?: string;
  }>;
}

interface OverviewTabProps {
  siteMetrics: SiteMetrics;
  healthMetrics: HealthMetrics | null;
  notifications: NotificationSummary | null;
  isLoading: boolean;
}

const ENHANCED_METRICS_URL = '/api/admin/enhanced-metrics?period=30d';
const ENHANCED_METRICS_TTL_MS = 60_000;

// Module-level cache so switching admin tabs reuses recent results instead of refetching.
let enhancedMetricsCache: { data: any; fetchedAt: number } | null = null;
let enhancedMetricsRequest: Promise<any> | null = null;

function getFreshCachedMetrics() {
  if (enhancedMetricsCache && Date.now() - enhancedMetricsCache.fetchedAt < ENHANCED_METRICS_TTL_MS) {
    return enhancedMetricsCache.data;
  }
  return null;
}

function loadEnhancedMetrics(): Promise<any> {
  if (!enhancedMetricsRequest) {
    enhancedMetricsRequest = (async () => {
      try {
        const response = await fetch(ENHANCED_METRICS_URL);
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            enhancedMetricsCache = { data: result.data, fetchedAt: Date.now() };
            return result.data;
          }
        }
      } catch (error) {
        console.warn('Failed to fetch enhanced metrics:', error);
      } finally {
        enhancedMetricsRequest = null;
      }
      return null;
    })();
  }
  return enhancedMetricsRequest;
}

export default function OverviewTab({ siteMetrics, healthMetrics, notifications, isLoading }: OverviewTabProps) {
  const totalThreads = useAdminStore((state) => state.totalThreads);
  const [enhancedMetrics, setEnhancedMetrics] = useState<any>(getFreshCachedMetrics);

  useEffect(() => {
    if (getFreshCachedMetrics()) return;
    let isActive = true;
    loadEnhancedMetrics().then((data) => {
      if (isActive && data) setEnhancedMetrics(data);
    });
    return () => {
      isActive = false;
    };
  }, []);

  // Use enhanced metrics if available, otherwise fall back to siteMetrics
  const realMetrics = useMemo(
    () =>
      enhancedMetrics || {
        totalUsers: siteMetrics.totalUsers || 0,
        activeUsers: siteMetrics.activeUsers || 0,
        chartsGenerated: siteMetrics.chartsGenerated || 0,
        forumPosts: siteMetrics.forumPosts || totalThreads || 0,
        dailyVisitors: siteMetrics.dailyVisitors || 0,
        monthlyGrowth: siteMetrics.monthlyGrowth || 0,
        newUsersThisMonth: 0,
        avgChartsPerUser: '0.0',
        totalPageViews: 0,
        conversionRate: '0%'
      },
    [enhancedMetrics, siteMetrics, totalThreads]
  );

  const trends = useMemo(
    () => ({
      newUsers: realMetrics.newUsersThisMonth || 0,
      activeUsers: realMetrics.activeUsers || 0,
      charts: realMetrics.chartsGenerated || 0,
      posts: realMetrics.forumPosts || 0,
      visitors: realMetrics.dailyVisitors || 0,
      growth: realMetrics.monthlyGrowth || 0
    }),
    [realMetrics]
  );

  const activities = useMemo(
    () =>
      notifications?.recent.map((notification) => ({
        id: notification.id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        timestamp: notification.timestamp,
        priority: notification.priority
      })),
    [notifications]
  );

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <MetricsGrid
        totalUsers={realMetrics.totalUsers}
        chartsGenerated={realMetrics.chartsGenerated}
        forumPosts={realMetrics.forumPosts}
        dailyVisitors={realMetrics.dailyVisitors}
        activeUsers={realMetrics.activeUsers}
        monthlyGrowth={realMetrics.monthlyGrowth}
        eventsCount={siteMetrics.events?.totalEvents}
        trends={trends}
        isLoading={isLoading}
      />

      <div className={cx(PANEL_CLASS, 'p-5 sm:p-6')}>
        <GrowthChart isLoading={isLoading} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
        <EventsAnalyticsCard events={siteMetrics.events} />
        <QuickStats
          avgChartsPerUser={realMetrics.avgChartsPerUser}
          totalPageViews={realMetrics.totalPageViews}
          conversionRate={realMetrics.conversionRate}
        />
      </div>

      <PerformanceSection
        healthMetrics={healthMetrics}
        activeUsers={realMetrics.activeUsers}
        isLoading={isLoading}
      />

      <ActivityTimelineChart activities={activities} isLoading={isLoading} />
    </div>
  );
}