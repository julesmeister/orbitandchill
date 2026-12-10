/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useRef, useState } from "react";
import { SearchField } from "@/components/base/search-field/search-field";
import { Select, SelectItem } from "@/components/base/select/select";

interface UsersFiltersProps {
  itemsPerPage: number;
  userFilter: string;
  timeFilter: string;
  searchQuery: string;
  onItemsPerPageChange: (value: number) => void;
  onUserFilterChange: (value: string) => void;
  onTimeFilterChange: (value: string) => void;
  onSearchChange: (value: string) => void;
  onPageReset: () => void;
}

const PAGE_SIZE_OPTIONS = ["5", "10", "15", "25", "50"];
const USER_FILTER_OPTIONS = ["Named Users", "All Users", "Anonymous Users", "Active Users"];
const TIME_FILTER_OPTIONS = ["Last 30 days", "Last 7 days", "Last 24 hours"];
const SEARCH_DEBOUNCE_MS = 300;

export default function UsersFilters({
  itemsPerPage,
  userFilter,
  timeFilter,
  searchQuery,
  onItemsPerPageChange,
  onUserFilterChange,
  onTimeFilterChange,
  onSearchChange,
  onPageReset,
}: UsersFiltersProps) {
  // Typing updates the field at once; the parent (which fetches) hears about it once typing pauses.
  const [query, setQuery] = useState(searchQuery);
  const lastEmitted = useRef(searchQuery);

  useEffect(() => {
    // Only adopt outside changes (e.g. a reset), never the echo of our own debounced value.
    if (searchQuery !== lastEmitted.current) {
      lastEmitted.current = searchQuery;
      setQuery(searchQuery);
    }
  }, [searchQuery]);

  useEffect(() => {
    if (query === lastEmitted.current) return;
    const timer = setTimeout(() => {
      lastEmitted.current = query;
      onSearchChange(query);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, onSearchChange]);

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-separator-border bg-background-secondary-default px-4 py-3 md:px-6">
      <div className="flex items-center gap-2">
        <span className="text-body-medium text-text-secondary">Show</span>
        <Select
          aria-label="Users per page"
          selectedKey={itemsPerPage.toString()}
          onSelectionChange={(key) => {
            if (key == null) return;
            onItemsPerPageChange(parseInt(String(key), 10));
            onPageReset();
          }}
        >
          {PAGE_SIZE_OPTIONS.map((option) => (
            <SelectItem key={option} id={option}>
              {option}
            </SelectItem>
          ))}
        </Select>
      </div>
      <Select
        aria-label="User type"
        className="min-w-40"
        selectedKey={userFilter}
        onSelectionChange={(key) => key != null && onUserFilterChange(String(key))}
      >
        {USER_FILTER_OPTIONS.map((option) => (
          <SelectItem key={option} id={option}>
            {option}
          </SelectItem>
        ))}
      </Select>
      <Select
        aria-label="Time range"
        className="min-w-36"
        selectedKey={timeFilter}
        onSelectionChange={(key) => key != null && onTimeFilterChange(String(key))}
      >
        {TIME_FILTER_OPTIONS.map((option) => (
          <SelectItem key={option} id={option}>
            {option}
          </SelectItem>
        ))}
      </Select>
      <div className="min-w-48 flex-1">
        <SearchField aria-label="Search users" placeholder="Search users..." value={query} onChange={setQuery} />
      </div>
    </div>
  );
}
