/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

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
            <button
              key={method.key}
              onClick={() => handleTimingMethodClick(method.key)}
              className={`px-3 py-1 text-xs font-medium transition-all duration-200 rounded ${
                isActive
                  ? 'bg-text-primary text-text-white'
                  : 'bg-background-primary-default text-text-primary hover:bg-background-secondary-hover border border-border-button-default'
              }`}
            >
              {method.label}
            </button>
          );
        })}
      </div>
    </Tooltip>
  );
}