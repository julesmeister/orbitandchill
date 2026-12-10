/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import React from 'react';
import { RiAlertLine, RiLinksLine, RiSparklingLine } from "@remixicon/react";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { QUICK_FILTERS } from './config/filterConfigs';

interface QuickFiltersProps {
  getQuickFilterState: (key: string) => boolean;
  getQuickFilterHandler: (key: string) => (value: boolean) => void;
  getQuickFilterLabel: (key: string, isActive: boolean) => string;
}

export default function QuickFilters({
  getQuickFilterState,
  getQuickFilterHandler,
  getQuickFilterLabel
}: QuickFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {QUICK_FILTERS.map((filter) => {
        const isActive = getQuickFilterState(filter.key);
        const handler = getQuickFilterHandler(filter.key);
        const displayLabel = getQuickFilterLabel(filter.key, isActive);
        
        return (
          <TooltipTrigger key={filter.key} delay={300}>
            <Button
              variant={isActive ? "primary" : "secondary"}
              size="small"
              aria-pressed={isActive}
              leadingIcon={filter.key === "hideChallengingDates" ? RiAlertLine : filter.key === "showCombosOnly" ? RiLinksLine : RiSparklingLine}
              onClick={() => {
                handler(!isActive);
              }}
            >
              {filter.key === "showCombosOnly" ? displayLabel : `${displayLabel} ${filter.label.split(' ').slice(-1)[0]}`}
            </Button>
            <Tooltip>{filter.tooltip}</Tooltip>
          </TooltipTrigger>
        );
      })}
    </div>
  );
}