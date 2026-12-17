/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { Button } from "@/components/base/buttons/button";
import React from 'react';
import Tooltip from '../reusable/Tooltip';
import { TIMING_METHODS } from './config/filterConfigs';

interface TimingMethodsFilterProps {
  getTimingMethodState: (method: string) => boolean;
  handleTimingMethodClick: (method: string) => void;
}

export default function TimingMethodsFilter({
  getTimingMethodState,
  handleTimingMethodClick
}: TimingMethodsFilterProps) {
  return (
    <Tooltip 
      content="Choose your timing approach: Houses (where planets live), Aspects (how planets talk), or Electional (ancient timing wisdom for new beginnings)" 
      position="bottom"
      delay={300}
    >
      <div className="flex gap-1 items-center bg-background-secondary-default p-2 border border-separator-border rounded">
        <span className="text-xs font-medium text-text-secondary px-2">Timing Methods:</span>
        
        {TIMING_METHODS.map((method) => {
          const isActive = getTimingMethodState(method.key);
          
          return (
            <Button
              variant={isActive ? "primary" : "secondary"}
              size="small"
              key={method.key}
              onClick={() => handleTimingMethodClick(method.key)}
            >
              {method.label}
            </Button>
          );
        })}
      </div>
    </Tooltip>
  );
}