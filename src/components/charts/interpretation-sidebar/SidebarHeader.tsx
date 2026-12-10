/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React from "react";
import { RiArrowDownSLine, RiArrowUpSLine, RiCheckLine, RiRestartLine, RiSettings3Line, RiSparkling2Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";

interface SidebarHeaderProps {
  isReorderMode: boolean;
  onReorderToggle: () => void;
  onReset: () => void;
  onToggleSidebar: () => void;
  isCollapsed: boolean;
}

export const SidebarHeader: React.FC<SidebarHeaderProps> = ({
  isReorderMode,
  onReorderToggle,
  onReset,
  onToggleSidebar,
  isCollapsed,
}) => {
  return (
    <div className="flex flex-col gap-4 border-b border-separator-border bg-background-primary-default p-5">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background-secondary-default text-foreground-icon-primary">
          <RiSparkling2Line aria-hidden="true" className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-title-3-semibold text-text-primary">Your reading</h3>
          <p className="text-body-2-regular text-text-secondary">Explore your chart, your way.</p>
        </div>
        <Button
          variant="secondary"
          size="small"
          iconOnly
          leadingIcon={isCollapsed ? RiArrowDownSLine : RiArrowUpSLine}
          aria-expanded={!isCollapsed}
          aria-label={isCollapsed ? "Expand sections" : "Collapse sections"}
          title={isCollapsed ? "Expand sections" : "Collapse sections"}
          onClick={onToggleSidebar}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={isReorderMode ? "primary" : "secondary"}
          size="small"
          leadingIcon={isReorderMode ? RiCheckLine : RiSettings3Line}
          aria-pressed={isReorderMode}
          onClick={onReorderToggle}
        >
          {isReorderMode ? "Done" : "Customize"}
        </Button>
        {isReorderMode && (
          <Button variant="secondary" size="small" leadingIcon={RiRestartLine} onClick={onReset}>
            Reset
          </Button>
        )}
      </div>
      {isReorderMode && (
        <p className="text-body-2-regular text-text-secondary">Drag to reorder, or use the eye to show or hide a section.</p>
      )}
    </div>
  );
};
