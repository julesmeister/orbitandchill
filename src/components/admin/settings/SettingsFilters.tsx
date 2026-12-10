/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useEffect, useRef, useState } from "react";
import { SearchField } from "@/components/base/search-field/search-field";
import { Select, SelectItem } from "@/components/base/select/select";
import { Switch } from "@/components/base/switch/switch";
import { Category, CategoryInfo } from "@/types/adminSettings";

interface SettingsFiltersProps {
  categories: Category[];
  categoryInfo: Record<string, CategoryInfo>;
  selectedCategory: string;
  searchQuery: string;
  showAdvanced: boolean;
  onCategoryChange: (category: string) => void;
  onSearchChange: (query: string) => void;
  onAdvancedToggle: (show: boolean) => void;
}

const SEARCH_DEBOUNCE_MS = 300;

export default function SettingsFilters({
  categories,
  categoryInfo,
  selectedCategory,
  searchQuery,
  showAdvanced,
  onCategoryChange,
  onSearchChange,
  onAdvancedToggle,
}: SettingsFiltersProps) {
  // Each search change refetches settings, so wait for a pause in typing.
  const [query, setQuery] = useState(searchQuery);
  const lastEmitted = useRef(searchQuery);

  useEffect(() => {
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
    <div className="grid grid-cols-1 items-end gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-4 lg:grid-cols-3">
      <Select
        label="Category"
        className="w-full"
        selectedKey={selectedCategory}
        onSelectionChange={(key) => key != null && onCategoryChange(String(key))}
      >
        <SelectItem id="all">All Categories</SelectItem>
        {categories.map((cat) => (
          <SelectItem key={cat.category} id={cat.category}>
            {`${categoryInfo[cat.category]?.name || cat.category} (${cat.count})`}
          </SelectItem>
        ))}
      </Select>

      <SearchField
        label="Search settings"
        placeholder="Search by name or description..."
        shape="rounded"
        value={query}
        onChange={setQuery}
      />

      <div className="flex h-9 items-center lg:justify-end">
        <Switch isSelected={showAdvanced} onChange={onAdvancedToggle}>
          Show advanced
        </Switch>
      </div>
    </div>
  );
}
