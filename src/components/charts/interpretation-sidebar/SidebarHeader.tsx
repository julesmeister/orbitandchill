/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import React from "react";
import { RiArrowDownSLine, RiArrowUpSLine, RiRestartLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { ReorderToggleButton } from "@/components/ui/ReorderToggleButton";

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
    <div className="border-b border-separator-border bg-background-secondary-default p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-headline-medium text-text-primary">Your reading</h3>
          <p className="text-caption-1-regular text-text-secondary">Explore interpretation sections</p>
        </div>
        <div className="flex items-center gap-2">
          <ReorderToggleButton isReorderMode={isReorderMode} onToggle={onReorderToggle} />
          {isReorderMode && (
            <Button variant="secondary" size="small" leadingIcon={RiRestartLine} onClick={onReset}>
              Reset
            </Button>
          )}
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
      </div>
      {isReorderMode && (
        <p className="mt-2 text-caption-1-regular text-text-secondary">Drag sections to reorder them according to your preference</p>
      )}
    </div>
  );
};
