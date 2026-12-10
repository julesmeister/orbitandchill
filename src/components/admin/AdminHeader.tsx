/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo } from "react";
import { RiNotification3Line, RiRefreshLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Counter } from "@/components/base/badges/counter";
import { StatusDot } from "@/components/base/badges/status-dot";
import { cx } from "@/utils/cx";
import type { HealthMetrics } from "@/store/admin/types";
import type { AdminTabMeta } from "./adminTabs";

interface AdminHeaderProps {
  adminName: string;
  tab: AdminTabMeta;
  health?: HealthMetrics | null;
  unreadNotifications?: number;
  onRefresh?: () => void;
  onOpenNotifications?: () => void;
  isLoading?: boolean;
}

function HealthPill({ health }: { health?: HealthMetrics | null }) {
  const status = health?.status;
  const label =
    status === "healthy" ? "All systems normal" : status === "degraded" ? "Degraded performance" : status === "down" ? "System down" : "Checking status";

  return (
    <div
      role="status"
      className="flex h-9 items-center gap-2 rounded-full border border-border-button-default bg-background-primary-default px-3"
      title={health?.lastChecked ? `Last checked ${new Date(health.lastChecked).toLocaleTimeString()}` : undefined}
    >
      {status === "down" ? (
        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-foreground-icon-error" />
      ) : (
        <StatusDot color={status === "healthy" ? "green" : status === "degraded" ? "yellow" : "indigo"} />
      )}
      <span className={cx("text-caption-1-medium", status === "down" ? "text-text-error-primary" : "text-text-secondary")}>
        {label}
      </span>
    </div>
  );
}

function AdminHeader({
  adminName,
  tab,
  health,
  unreadNotifications = 0,
  onRefresh,
  onOpenNotifications,
  isLoading,
}: AdminHeaderProps) {
  const Icon = tab.icon;

  return (
    <header className="flex flex-col gap-4 border-b border-separator-border px-4 py-5 md:flex-row md:items-center md:justify-between md:px-8 md:py-6">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border-button-default bg-background-secondary-default">
          <Icon aria-hidden className="size-5 text-foreground-icon-primary" />
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-title-3-semibold text-text-primary">{tab.label}</h1>
          <p className="truncate text-body-regular text-text-secondary">
            {tab.description}
            <span className="hidden xl:inline">
              <span aria-hidden className="mx-2 text-text-tertiary">·</span>
              Signed in as <span className="text-text-primary">{adminName}</span>
            </span>
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <HealthPill health={health} />
        {onOpenNotifications && (
          <div className="relative">
            <Button
              variant="secondary"
              iconOnly
              leadingIcon={RiNotification3Line}
              aria-label={unreadNotifications > 0 ? `${unreadNotifications} unread notifications` : "Notifications"}
              onClick={onOpenNotifications}
            />
            {unreadNotifications > 0 && (
              <Counter color="primary" className="pointer-events-none absolute -end-1.5 -top-1.5">
                {unreadNotifications > 99 ? "99+" : unreadNotifications}
              </Counter>
            )}
          </div>
        )}
        {onRefresh && (
          <Button variant="primary" leadingIcon={RiRefreshLine} onClick={onRefresh} disabled={isLoading}>
            {isLoading ? "Refreshing" : "Refresh"}
          </Button>
        )}
      </div>
    </header>
  );
}

export default memo(AdminHeader);
