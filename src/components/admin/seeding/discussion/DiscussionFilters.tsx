/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiRefreshLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import React from 'react';

interface DiscussionFiltersProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filter: 'all' | 'forum' | 'recent';
  setFilter: (filter: 'all' | 'forum' | 'recent') => void;
  filteredCount: number;
  onRefresh: () => void;
}

export default function DiscussionFilters({
  searchQuery,
  setSearchQuery,
  filter,
  setFilter,
  filteredCount,
  onRefresh
}: DiscussionFiltersProps) {
  return (
    <div className="bg-background-primary-default border border-separator-border p-6 rounded-2xl">
      <div className="flex flex-col lg:flex-row gap-4 mb-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search discussions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-separator-border bg-background-primary-default text-text-primary focus:outline-none focus:ring-2 focus:ring-border-focus-ring rounded-xl"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as 'all' | 'forum' | 'recent')}
            className="px-4 py-2 border border-separator-border bg-background-primary-default text-text-primary rounded-xl"
          >
            <option value="all">All Discussions</option>
            <option value="forum">Forum Only</option>
            <option value="recent">Recent (7 days)</option>
          </select>
          {filter === 'forum' && (
            <Button
              variant="secondary"
              leadingIcon={RiRefreshLine}
              onClick={onRefresh}
              title="Refresh discussions"
            >
              Refresh
            </Button>
          )}
        </div>
      </div>
      
      <div className="text-sm text-text-secondary">
        Found {filteredCount} discussions
      </div>
    </div>
  );
}