/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import { RiEditLine, RiGlobalLine, RiShareForwardLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";

interface ChartActionsGridProps {
  onEditData: () => void;
  onShareChart: () => void;
  onAstrocartography: () => void;
  canShare: boolean;
  hasPersonData: boolean;
}

export default function ChartActionsGrid({
  onEditData,
  onShareChart,
  onAstrocartography,
  canShare,
  hasPersonData,
}: ChartActionsGridProps) {
  return (
    <div className="grid grid-cols-3 gap-2 border-b border-separator-border p-3">
      <Button variant="secondary" leadingIcon={RiEditLine} className="h-auto min-w-0 flex-col gap-2 whitespace-normal py-3" onClick={onEditData}>
        <span className="flex flex-col gap-1">
          <span className="text-caption-1-semibold">Edit Data</span>
          <span className="text-caption-1-regular text-text-secondary">Update info</span>
        </span>
      </Button>
      <Button variant="secondary" leadingIcon={RiShareForwardLine} className="h-auto min-w-0 flex-col gap-2 whitespace-normal py-3" onClick={onShareChart} disabled={!canShare}>
        <span className="flex flex-col gap-1">
          <span className="text-caption-1-semibold">Share Chart</span>
          <span className="text-caption-1-regular text-text-secondary">Copy link</span>
        </span>
      </Button>
      <Button variant="secondary" leadingIcon={RiGlobalLine} className="h-auto min-w-0 flex-col gap-2 whitespace-normal py-3" onClick={onAstrocartography} disabled={!hasPersonData}>
        <span className="flex flex-col gap-1">
          <span className="text-caption-1-semibold">Astrocartography</span>
          <span className="text-caption-1-regular text-text-secondary">Explore locations</span>
        </span>
      </Button>
    </div>
  );
}
