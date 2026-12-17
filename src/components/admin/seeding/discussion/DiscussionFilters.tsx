/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { RiRefreshLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { SearchField } from "@/components/base/search-field/search-field";
import { Select, SelectItem } from "@/components/base/select/select";
import React from 'react';
import type { Key } from 'react-aria-components';

type DiscussionFilter = 'all' | 'forum' | 'recent';

interface DiscussionFiltersProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filter: DiscussionFilter;
  setFilter: (filter: DiscussionFilter) => void;
  filteredCount: number;
  onRefresh: () => void;
}

const FILTER_OPTIONS: { id: DiscussionFilter; label: string }[] = [
  { id: 'all', label: 'All Discussions' },
  { id: 'forum', label: 'Forum Only' },
  { id: 'recent', label: 'Recent (7 days)' },
];

export default function DiscussionFilters({
  searchQuery,
  setSearchQuery,
  filter,
  setFilter,
  filteredCount,
  onRefresh
}: DiscussionFiltersProps) {
  const handleFilterChange = (key: Key | null) => {
    if (key === 'all' || key === 'forum' || key === 'recent') setFilter(key);
  };

  return (
    <section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchField
          aria-label="Search discussions"
          placeholder="Search discussions..."
          value={searchQuery}
          onChange={setSearchQuery}
          shape="rounded"
          className="flex-1"
        />
        <div className="flex items-center gap-2">
          <Select
            aria-label="Filter discussions"
            selectedKey={filter}
            onSelectionChange={handleFilterChange}
            className="min-w-44"
          >
            {FILTER_OPTIONS.map((option) => (
              <SelectItem key={option.id} id={option.id} textValue={option.label}>
                {option.label}
              </SelectItem>
            ))}
          </Select>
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
      
      <p className="text-body-2-regular text-text-secondary" aria-live="polite">
        Found {filteredCount} discussions
      </p>
    </section>
  );
}
