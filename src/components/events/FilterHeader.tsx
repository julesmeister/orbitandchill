/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';

interface FilterHeaderProps {
  activeFiltersCount: number;
  onResetAllFilters: () => void;
}

export default function FilterHeader({ activeFiltersCount, onResetAllFilters }: FilterHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 bg-text-primary flex items-center justify-center">
          <svg className="w-4 h-4 text-text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.707A1 1 0 013 7V4z" />
          </svg>
        </div>
        <div>
          <h3 className=" text-lg font-bold text-text-primary">
            Calendar Filters
          </h3>
          <div className="w-12 h-0.5 bg-text-primary mt-1"></div>
        </div>
      </div>

      {/* Active Filters Indicator & Reset Button */}
      <div className="flex items-center gap-3">
        {activeFiltersCount > 0 && (
          <div className="px-3 py-2 bg-background-primary-default border border-separator-border text-text-primary text-xs font-medium rounded-xl">
            🔍 {activeFiltersCount} filter{activeFiltersCount > 1 ? 's' : ''} active
          </div>
        )}
        
        <button
          onClick={onResetAllFilters}
          className="px-4 py-2 bg-transparent text-text-primary border border-separator-border hover:bg-accent-600 hover:text-text-white transition-all duration-300 text-xs font-medium rounded-xl"
        >
          🔄 Reset All
        </button>
      </div>
    </div>
  );
}