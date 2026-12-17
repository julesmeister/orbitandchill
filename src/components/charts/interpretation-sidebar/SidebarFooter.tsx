/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import { RiEyeLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";

interface SidebarFooterProps {
  visibleCount: number;
  totalCount: number;
  lockedCount: number;
  userIsPremium: boolean;
  features: any[];
}

export const SidebarFooter: React.FC<SidebarFooterProps> = ({
  visibleCount,
  totalCount,
  lockedCount,
  userIsPremium,
  features,
}) => {
  return (
    <div className="border-t border-separator-border bg-background-primary-default px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-body-2-regular text-text-secondary">
          <RiEyeLine aria-hidden="true" className="size-4 text-foreground-icon-secondary" />
          {visibleCount} of {totalCount} sections visible
        </p>
        {!userIsPremium && features.length > 0 && lockedCount > 0 && (
          <Chip color="purple" variant="caption">{lockedCount} premium</Chip>
        )}
      </div>
    </div>
  );
};
