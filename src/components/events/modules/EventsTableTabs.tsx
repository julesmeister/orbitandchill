/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';
import type { AstrologicalEvent } from '../../../types/events';
import SynapsasDropdown from '../../reusable/SynapsasDropdown';
import { getTabCount } from '../../../utils/events/eventFormattingUtils';

export interface EventsTableTabsProps {
  selectedTab: string;
  events: AstrologicalEvent[];
  itemsPerPage: number;
  itemsPerPageOptions: Array<{ value: string; label: string }>;
  setSelectedTab: (tab: 'all' | 'bookmarked' | 'manual' | 'generated') => void;
  handleItemsPerPageChange: (newItemsPerPage: number) => void;
}

export function EventsTableTabs({
  selectedTab,
  events,
  itemsPerPage,
  itemsPerPageOptions,
  setSelectedTab,
  handleItemsPerPageChange
}: EventsTableTabsProps) {
  return (
    <div className="border-b border-separator-border">
      {/* Desktop Tabs */}
      <nav className="hidden md:flex items-stretch justify-between">
        <div className="flex">
          <button
            onClick={() => setSelectedTab('all')}
            className={`px-6 py-4 h-full flex items-center font-semibold transition-all duration-200 border-separator-border ${
              selectedTab === 'all'
                ? 'bg-text-primary text-text-white border-r'
                : 'text-text-primary hover:bg-background-secondary-hover border-r'
            }`}
          >
            All Events
            <span
              className={`ml-2 px-2 py-0.5 text-xs border border-separator-border ${
                selectedTab === 'all' ? 'bg-background-primary-default text-text-primary' : 'bg-text-primary text-text-white'
              }`}
              suppressHydrationWarning
            >
              {events.length}
            </span>
          </button>

          <button
            onClick={() => setSelectedTab('generated')}
            className={`px-6 py-4 h-full flex items-center font-semibold transition-all duration-200 border-separator-border ${
              selectedTab === 'generated'
                ? 'bg-text-primary text-text-white border-r'
                : 'text-text-primary hover:bg-background-secondary-hover border-r'
            }`}
          >
            <div className="w-3 h-3 bg-accent-500 border border-separator-border inline-block mr-2 -mt-0.5"></div>
            Generated Events
            <span
              className={`ml-2 px-2 py-0.5 text-xs border border-separator-border ${
                selectedTab === 'generated' ? 'bg-background-primary-default text-text-primary' : 'bg-text-primary text-text-white'
              }`}
              suppressHydrationWarning
            >
              {getTabCount(events, 'generated')}
            </span>
          </button>

          <button
            onClick={() => setSelectedTab('bookmarked')}
            className={`px-6 py-4 h-full flex items-center font-semibold transition-all duration-200 border-separator-border ${
              selectedTab === 'bookmarked'
                ? 'bg-text-primary text-text-white border-r'
                : 'text-text-primary hover:bg-background-secondary-hover border-r'
            }`}
          >
            <div className="w-3 h-3 bg-yellow-500 border border-separator-border inline-block mr-2 -mt-0.5"></div>
            Bookmarked
            <span
              className={`ml-2 px-2 py-0.5 text-xs border border-separator-border ${
                selectedTab === 'bookmarked' ? 'bg-background-primary-default text-text-primary' : 'bg-text-primary text-text-white'
              }`}
              suppressHydrationWarning
            >
              {getTabCount(events, 'bookmarked')}
            </span>
          </button>

          <button
            onClick={() => setSelectedTab('manual')}
            className={`px-6 py-4 h-full flex items-center font-semibold transition-all duration-200 ${
              selectedTab === 'manual'
                ? 'bg-text-primary text-text-white'
                : 'text-text-primary hover:bg-background-secondary-hover'
            }`}
          >
            <div className="w-3 h-3 bg-gray-500 border border-separator-border inline-block mr-2 -mt-0.5"></div>
            Manual Events
            <span
              className={`ml-2 px-2 py-0.5 text-xs border border-separator-border ${
                selectedTab === 'manual' ? 'bg-background-primary-default text-text-primary' : 'bg-text-primary text-text-white'
              }`}
              suppressHydrationWarning
            >
              {getTabCount(events, 'manual')}
            </span>
          </button>
        </div>

        {/* Show Per Page Selector */}
        <div className="flex items-center space-x-3 px-6 py-4 border-l border-separator-border">
          <span className="text-sm text-text-primary font-medium">Show:</span>
          <div className="w-20">
            <SynapsasDropdown
              options={itemsPerPageOptions}
              value={itemsPerPage.toString()}
              onChange={(value) => handleItemsPerPageChange(parseInt(value))}
            />
          </div>
          <span className="text-sm text-text-primary font-medium">per page</span>
        </div>
      </nav>

      {/* Mobile Tabs */}
      <div className="md:hidden">
        {/* Mobile Tab Grid */}
        <div className="grid grid-cols-2 gap-0">
          <button
            onClick={() => setSelectedTab('all')}
            className={`px-3 py-3 flex flex-col items-center font-medium text-xs transition-all duration-200 border-r border-separator-border ${
              selectedTab === 'all'
                ? 'bg-text-primary text-text-white'
                : 'text-text-primary hover:bg-background-secondary-hover'
            }`}
          >
            <span className="mb-1">All Events</span>
            <span
              className={`px-1.5 py-0.5 text-xs border border-separator-border ${
                selectedTab === 'all' ? 'bg-background-primary-default text-text-primary' : 'bg-text-primary text-text-white'
              }`}
              suppressHydrationWarning
            >
              {events.length}
            </span>
          </button>

          <button
            onClick={() => setSelectedTab('generated')}
            className={`px-3 py-3 flex flex-col items-center font-medium text-xs transition-all duration-200 ${
              selectedTab === 'generated'
                ? 'bg-text-primary text-text-white'
                : 'text-text-primary hover:bg-background-secondary-hover'
            }`}
          >
            <div className="flex items-center gap-1 mb-1">
              <div className="w-2 h-2 bg-accent-500 border border-separator-border"></div>
              <span>Generated</span>
            </div>
            <span
              className={`px-1.5 py-0.5 text-xs border border-separator-border ${
                selectedTab === 'generated' ? 'bg-background-primary-default text-text-primary' : 'bg-text-primary text-text-white'
              }`}
              suppressHydrationWarning
            >
              {getTabCount(events, 'generated')}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-0 border-t border-separator-border">
          <button
            onClick={() => setSelectedTab('bookmarked')}
            className={`px-3 py-3 flex flex-col items-center font-medium text-xs transition-all duration-200 border-r border-separator-border ${
              selectedTab === 'bookmarked'
                ? 'bg-text-primary text-text-white'
                : 'text-text-primary hover:bg-background-secondary-hover'
            }`}
          >
            <div className="flex items-center gap-1 mb-1">
              <div className="w-2 h-2 bg-yellow-500 border border-separator-border"></div>
              <span>Bookmarked</span>
            </div>
            <span
              className={`px-1.5 py-0.5 text-xs border border-separator-border ${
                selectedTab === 'bookmarked' ? 'bg-background-primary-default text-text-primary' : 'bg-text-primary text-text-white'
              }`}
              suppressHydrationWarning
            >
              {getTabCount(events, 'bookmarked')}
            </span>
          </button>

          <button
            onClick={() => setSelectedTab('manual')}
            className={`px-3 py-3 flex flex-col items-center font-medium text-xs transition-all duration-200 ${
              selectedTab === 'manual'
                ? 'bg-text-primary text-text-white'
                : 'text-text-primary hover:bg-background-secondary-hover'
            }`}
          >
            <div className="flex items-center gap-1 mb-1">
              <div className="w-2 h-2 bg-gray-500 border border-separator-border"></div>
              <span>Manual</span>
            </div>
            <span
              className={`px-1.5 py-0.5 text-xs border border-separator-border ${
                selectedTab === 'manual' ? 'bg-background-primary-default text-text-primary' : 'bg-text-primary text-text-white'
              }`}
              suppressHydrationWarning
            >
              {getTabCount(events, 'manual')}
            </span>
          </button>
        </div>

        {/* Mobile Per Page Selector */}
        <div className="flex items-center justify-center space-x-2 px-4 py-3 border-t border-separator-border bg-background-secondary-default">
          <span className="text-xs text-text-primary font-medium">Show:</span>
          <div className="w-16">
            <SynapsasDropdown
              options={itemsPerPageOptions}
              value={itemsPerPage.toString()}
              onChange={(value) => handleItemsPerPageChange(parseInt(value))}
            />
          </div>
          <span className="text-xs text-text-primary font-medium">per page</span>
        </div>
      </div>
    </div>
  );
}