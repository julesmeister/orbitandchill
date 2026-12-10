/* eslint-disable @typescript-eslint/no-unused-vars */
import { Button } from "@/components/base/buttons/button";
import React from 'react';
import type { AstrologicalEvent } from '../../../types/events';
import AdminDropdown from "@/components/reusable/AdminDropdown";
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
          <Button
            variant={selectedTab === 'all' ? "primary" : "ghost"}
            onClick={() => setSelectedTab('all')}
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
          </Button>

          <Button
            variant={selectedTab === 'generated' ? "primary" : "ghost"}
            onClick={() => setSelectedTab('generated')}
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
          </Button>

          <Button
            variant={selectedTab === 'bookmarked' ? "primary" : "ghost"}
            onClick={() => setSelectedTab('bookmarked')}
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
          </Button>

          <Button
            variant={selectedTab === 'manual' ? "primary" : "ghost"}
            onClick={() => setSelectedTab('manual')}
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
          </Button>
        </div>

        {/* Show Per Page Selector */}
        <div className="flex items-center space-x-3 px-6 py-4 border-l border-separator-border">
          <span className="text-sm text-text-primary font-medium">Show:</span>
          <div className="w-20">
            <AdminDropdown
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
          <Button
            variant={selectedTab === 'all' ? "primary" : "ghost"}
            size="small"
            onClick={() => setSelectedTab('all')}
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
          </Button>

          <Button
            variant={selectedTab === 'generated' ? "primary" : "ghost"}
            size="small"
            onClick={() => setSelectedTab('generated')}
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
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-0 border-t border-separator-border">
          <Button
            variant={selectedTab === 'bookmarked' ? "primary" : "ghost"}
            size="small"
            onClick={() => setSelectedTab('bookmarked')}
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
          </Button>

          <Button
            variant={selectedTab === 'manual' ? "primary" : "ghost"}
            size="small"
            onClick={() => setSelectedTab('manual')}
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
          </Button>
        </div>

        {/* Mobile Per Page Selector */}
        <div className="flex items-center justify-center space-x-2 px-4 py-3 border-t border-separator-border bg-background-secondary-default">
          <span className="text-xs text-text-primary font-medium">Show:</span>
          <div className="w-16">
            <AdminDropdown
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