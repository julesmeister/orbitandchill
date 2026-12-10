/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import React from 'react';
import Tooltip from '../reusable/Tooltip';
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
          <Tooltip 
            key={filter.key}
            content={filter.tooltip}
            position="bottom"
            delay={300}
          >
            <Button
              variant={isActive ? "primary" : "ghost"}
              size="small"
              onClick={() => {
                console.log(`${filter.label} toggle clicked, current state:`, isActive);
                handler(!isActive);
              }}
            >
              <div className="flex items-center gap-2">
              {filter.icon}
              <span>{displayLabel} {filter.label.split(' ').slice(-1)[0]}</span>
              </div>
            </Button>
          </Tooltip>
        );
      })}
    </div>
  );
}