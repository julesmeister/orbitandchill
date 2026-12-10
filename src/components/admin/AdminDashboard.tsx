/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useShallow } from "zustand/react/shallow";
import { useAdminStore } from "@/store/adminStore";
import { Skeleton, SkeletonText } from "@/components/base/skeleton/skeleton";
import AdminHeader from "./AdminHeader";
import AdminNavigation from "./AdminNavigation";
import AdminLogin from "./AdminLogin";
import { ADMIN_TAB_LOADERS, ADMIN_TABS, isAdminTabId, type AdminTabId } from "./adminTabs";

function TabSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading section" className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
            <Skeleton shape="text" className="h-3.5 w-24" />
            <Skeleton shape="text" className="h-7 w-16" />
          </div>
        ))}
      </div>
      <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-6">
        <SkeletonText lines={6} />
      </div>
    </div>
  );
}

// Each tab ships as its own chunk; only the visited ones are downloaded.
const loading = () => <TabSkeleton />;
const OverviewTab = dynamic(() => import("./OverviewTab"), { ssr: false, loading });
const UsersTab = dynamic(() => import("./UsersTab"), { ssr: false, loading });
const PostsTab = dynamic(() => import("./PostsTab"), { ssr: false, loading });
const EventsTab = dynamic(() => import("./EventsTab"), { ssr: false, loading });
const SEOTab = dynamic(() => import("./SEOTab"), { ssr: false, loading });
const PremiumTab = dynamic(() => import("./PremiumTab"), { ssr: false, loading });
const SettingsTab = dynamic(() => import("./SettingsTab"), { ssr: false, loading });
const SeedingTab = dynamic(() => import("./SeedingTab"), { ssr: false, loading });
const AuditLogsTab = dynamic(() => import("./AuditLogsTab"), { ssr: false, loading });

export default function AdminDashboard() {
  const {
    isAuthenticated,
    adminUser,
    siteMetrics,
    totalThreads,
    healthMetrics,
    notifications,
    isLoading,
  } = useAdminStore(
    useShallow((s) => ({
      isAuthenticated: s.isAuthenticated,
      adminUser: s.adminUser,
      siteMetrics: s.siteMetrics,
      totalThreads: s.totalThreads,
      healthMetrics: s.healthMetrics,
      notifications: s.notifications,
      isLoading: s.isLoading,
    })),
  );

  const searchParams = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const activeTab: AdminTabId = isAdminTabId(requestedTab) ? requestedTab : "overview";
  const activeMeta = ADMIN_TABS.find((tab) => tab.id === activeTab) ?? ADMIN_TABS[0];

  useEffect(() => {
    useAdminStore.getState().initializeAuth();
  }, []);

  const loadDashboardData = useCallback(() => {
    const { refreshMetrics, loadThreadCounts, loadHealthMetrics, loadNotifications } = useAdminStore.getState();
    return Promise.all([refreshMetrics(), loadThreadCounts(), loadHealthMetrics(), loadNotifications()]);
  }, []);

  useEffect(() => {
    if (isAuthenticated) loadDashboardData();
  }, [isAuthenticated, loadDashboardData]);

  // Warm the active tab's chunk as soon as possible, before auth resolves.
  useEffect(() => {
    ADMIN_TAB_LOADERS[activeTab]().catch(() => {});
  }, [activeTab]);

  const handleRefresh = useCallback(async () => {
    try {
      await loadDashboardData();
    } catch (error) {
      console.error("Error during admin data refresh:", error);
    }
  }, [loadDashboardData]);

  // Shallow URL update keeps the tab across reloads and shares without a server round-trip.
  const handleTabChange = useCallback((tabId: AdminTabId) => {
    const params = new URLSearchParams(window.location.search);
    if (tabId === "overview") params.delete("tab");
    else params.set("tab", tabId);
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
    window.scrollTo({ top: 0 });
  }, []);

  const openNotifications = useCallback(() => handleTabChange("overview"), [handleTabChange]);

  const counts = useMemo<Partial<Record<AdminTabId, number>>>(
    () => ({
      overview: notifications?.unread || 0,
      posts: totalThreads || 0,
      events: siteMetrics.events?.totalEvents ?? 0,
    }),
    [notifications?.unread, totalThreads, siteMetrics.events?.totalEvents],
  );
  const alerts = useMemo(() => ({ overview: !!notifications?.hasHigh }), [notifications?.hasHigh]);

  if (!isAuthenticated) {
    return <AdminLogin />;
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case "users":
        return <UsersTab />;
      case "posts":
        return <PostsTab isLoading={isLoading} />;
      case "events":
        return <EventsTab isLoading={isLoading} />;
      case "seo":
        return <SEOTab isLoading={isLoading} />;
      case "premium":
        return <PremiumTab isLoading={isLoading} />;
      case "seeding":
        return <SeedingTab isLoading={isLoading} />;
      case "settings":
        return <SettingsTab isLoading={isLoading} />;
      case "audit":
        return <AuditLogsTab isLoading={isLoading} />;
      default:
        return (
          <OverviewTab
            siteMetrics={siteMetrics}
            healthMetrics={healthMetrics}
            notifications={notifications}
            isLoading={isLoading}
          />
        );
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background-full lg:flex-row">
      <AdminNavigation activeTab={activeTab} onTabChange={handleTabChange} counts={counts} alerts={alerts} />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          adminName={adminUser?.username || "Admin"}
          tab={activeMeta}
          health={healthMetrics}
          unreadNotifications={notifications?.unread || 0}
          onOpenNotifications={activeTab === "overview" ? undefined : openNotifications}
          onRefresh={handleRefresh}
          isLoading={isLoading}
        />

        <section
          id={`admin-panel-${activeTab}`}
          aria-label={activeMeta.label}
          className="flex-1 px-4 py-6 md:px-8 md:py-8"
        >
          {renderTabContent()}
        </section>
      </div>
    </div>
  );
}
