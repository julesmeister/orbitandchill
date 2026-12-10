/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React from "react";
import { RiArrowRightLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";

interface SidebarFooterProps {
  visibleCount: number;
  totalCount: number;
  lockedCount: number;
  userIsPremium: boolean;
  features: any[];
  onCustomize: () => void;
}

export const SidebarFooter: React.FC<SidebarFooterProps> = ({
  visibleCount,
  totalCount,
  lockedCount,
  userIsPremium,
  features,
  onCustomize,
}) => {
  return (
    <div className="border-t border-separator-border bg-background-secondary-default p-4">
      <p className="mb-2 text-caption-1-regular text-text-tertiary">
        {visibleCount} of {totalCount} sections visible
        {!userIsPremium && features.length > 0 && lockedCount > 0 && (
          <span className="text-text-primary"> ({lockedCount} premium)</span>
        )}
      </p>
      <Button variant="ghost" size="xs" trailingIcon={RiArrowRightLine} onClick={onCustomize}>
        Customize section order
      </Button>
    </div>
  );
};
