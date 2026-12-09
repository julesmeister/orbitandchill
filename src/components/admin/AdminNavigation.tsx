"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiLayoutGridLine,
  RiListUnordered,
  RiMore2Line,
  RiQuestionLine,
  RiSearchLine,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Counter } from "@/components/base/badges/counter";
import { cx } from "@/utils/cx";

interface Tab {
  id: string;
  label: string;
  icon: React.ReactNode;
  count?: number;
  alert?: boolean;
}

interface AdminNavigationProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
  tabs: Tab[];
}

function measure(el: HTMLDivElement | null) {
  if (!el) return { left: false, right: false };
  return {
    left: el.scrollLeft > 0,
    right: el.scrollLeft < el.scrollWidth - el.clientWidth - 1,
  };
}

function TabButton({ tab, isActive, onClick }: { tab: Tab; isActive: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={onClick}
      title={tab.label}
      className={cx(
        "relative inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-body-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring",
        isActive
          ? "bg-background-secondary-default text-text-primary"
          : "text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary"
      )}
    >
      <span className="flex items-center justify-center">{tab.icon}</span>
      <span className="hidden lg:block">{tab.label}</span>
      {tab.count !== undefined && tab.count > 0 && (
        <Counter color={isActive ? "primary" : "neutral"}>{tab.count > 99 ? "99+" : tab.count}</Counter>
      )}
      {tab.alert && (
        <span aria-label="Alert" className="absolute end-1 top-1 size-2 rounded-full bg-foreground-icon-error" />
      )}
    </button>
  );
}

export default function AdminNavigation({ activeTab, onTabChange, tabs }: AdminNavigationProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const sync = useCallback(() => {
    setEdges(measure(listRef.current));
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [sync, tabs.length]);

  const scrollTabs = (direction: "left" | "right") => {
    listRef.current?.scrollBy({ left: direction === "left" ? -200 : 200, behavior: "smooth" });
  };

  return (
    <nav
      aria-label="Admin sections"
      className="w-full border-b border-separator-border bg-background-full px-4 py-3 md:px-6 lg:px-8"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative min-w-0 flex-1">
          {edges.left && (
            <div className="absolute start-0 top-1/2 z-10 -translate-y-1/2">
              <Button variant="secondary" size="small" iconOnly leadingIcon={RiArrowLeftSLine} aria-label="Scroll tabs left" onClick={() => scrollTabs("left")} />
            </div>
          )}
          <div
            ref={listRef}
            role="tablist"
            aria-label="Admin tabs"
            onScroll={sync}
            style={{ scrollbarWidth: "none" }}
            className="flex gap-1 overflow-x-auto"
          >
            {tabs.map((tab) => (
              <TabButton key={tab.id} tab={tab} isActive={activeTab === tab.id} onClick={() => onTabChange(tab.id)} />
            ))}
          </div>
          {edges.right && (
            <div className="absolute end-0 top-1/2 z-10 -translate-y-1/2">
              <Button variant="secondary" size="small" iconOnly leadingIcon={RiArrowRightSLine} aria-label="Scroll tabs right" onClick={() => scrollTabs("right")} />
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="relative flex-1 md:flex-none">
            <RiSearchLine
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-foreground-icon-secondary"
            />
            <input
              type="text"
              aria-label="Search admin"
              placeholder="Search..."
              className="h-9 w-full rounded-lg border border-border-button-default bg-background-primary-default pe-3 ps-9 text-body-regular text-text-primary shadow-xs outline-none placeholder:text-text-placeholder focus-visible:border-border-focus-ring focus-visible:ring-2 focus-visible:ring-border-focus-ring md:w-44 xl:w-64"
            />
          </div>
          <div className="hidden items-center gap-1 lg:flex">
            <Button variant="secondary" size="medium" iconOnly leadingIcon={RiLayoutGridLine} aria-label="Grid view" />
            <Button variant="secondary" size="medium" iconOnly leadingIcon={RiListUnordered} aria-label="List view" />
          </div>
          <Button variant="secondary" size="medium" iconOnly leadingIcon={RiMore2Line} aria-label="More options" />
          <div className="hidden xl:block">
            <Button variant="secondary" size="medium" iconOnly leadingIcon={RiQuestionLine} aria-label="Help" />
          </div>
        </div>
      </div>
    </nav>
  );
}
