/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo } from "react";
import { Counter } from "@/components/base/badges/counter";
import { cx } from "@/utils/cx";
import {
  ADMIN_TAB_GROUPS,
  ADMIN_TABS,
  prefetchAdminTab,
  type AdminTabId,
  type AdminTabMeta,
} from "./adminTabs";

interface AdminNavigationProps {
  activeTab: AdminTabId;
  onTabChange: (tabId: AdminTabId) => void;
  counts?: Partial<Record<AdminTabId, number>>;
  alerts?: Partial<Record<AdminTabId, boolean>>;
}

const formatCount = (count: number) => (count > 99 ? "99+" : count);

interface NavRowProps {
  tab: AdminTabMeta;
  isActive: boolean;
  count?: number;
  alert?: boolean;
  compact?: boolean;
  onSelect: (id: AdminTabId) => void;
}

const NavRow = memo(function NavRow({ tab, isActive, count, alert, compact, onSelect }: NavRowProps) {
  const Icon = tab.icon;
  return (
    <button
      type="button"
      aria-current={isActive ? "page" : undefined}
      onClick={() => onSelect(tab.id)}
      onPointerEnter={() => prefetchAdminTab(tab.id)}
      onFocus={() => prefetchAdminTab(tab.id)}
      className={cx(
        "relative flex shrink-0 cursor-pointer items-center gap-2 rounded-2lg p-2 text-start outline-none transition-colors duration-150",
        "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring",
        compact ? "pe-3" : "w-full",
        isActive ? "bg-background-secondary-hover" : "hover:bg-background-secondary-hover",
      )}
    >
      <Icon
        aria-hidden
        className={cx("size-5 shrink-0", isActive ? "text-foreground-icon-primary" : "text-foreground-icon-secondary")}
      />
      <span
        className={cx(
          "min-w-0 truncate text-body-medium",
          !compact && "flex-1",
          isActive ? "text-text-primary" : "text-text-secondary",
        )}
      >
        {tab.label}
      </span>
      {count !== undefined && count > 0 && (
        <Counter color={isActive ? "primary" : "neutral"}>{formatCount(count)}</Counter>
      )}
      {alert && (
        <span className="absolute start-6 top-1.5 size-2 rounded-full bg-foreground-icon-error ring-2 ring-background-primary-default">
          <span className="sr-only">Needs attention</span>
        </span>
      )}
    </button>
  );
});

function AdminNavigation({ activeTab, onTabChange, counts = {}, alerts = {} }: AdminNavigationProps) {
  return (
    <>
      {/* Small screens: one scrollable row */}
      <nav
        aria-label="Admin sections"
        className="sticky top-0 z-20 border-b border-separator-border bg-background-primary-default lg:hidden"
      >
        <div style={{ scrollbarWidth: "none" }} className="flex gap-1 overflow-x-auto px-4 py-2">
          {ADMIN_TABS.map((tab) => (
            <NavRow
              key={tab.id}
              tab={tab}
              compact
              isActive={activeTab === tab.id}
              count={counts[tab.id]}
              alert={alerts[tab.id]}
              onSelect={onTabChange}
            />
          ))}
        </div>
      </nav>

      {/* Large screens: grouped sidebar */}
      <nav
        aria-label="Admin sections"
        className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 overflow-y-auto border-e border-separator-border bg-background-primary-default px-3 py-6 lg:flex"
      >
        {ADMIN_TAB_GROUPS.map((group) => (
          <div key={group} className="flex flex-col gap-0.5">
            <p className="px-2 pb-1 text-caption-1-medium text-text-tertiary">{group}</p>
            {ADMIN_TABS.filter((tab) => tab.group === group).map((tab) => (
              <NavRow
                key={tab.id}
                tab={tab}
                isActive={activeTab === tab.id}
                count={counts[tab.id]}
                alert={alerts[tab.id]}
                onSelect={onTabChange}
              />
            ))}
          </div>
        ))}
      </nav>
    </>
  );
}

export default memo(AdminNavigation);
