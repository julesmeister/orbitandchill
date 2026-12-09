/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Link from "next/link";
import { SearchField } from "@/components/base/search-field/search-field";
import AdminDropdown from "@/components/reusable/AdminDropdown";

interface MobileSearchFiltersProps {
  searchQuery: string;
  sortBy: string;
  loading: boolean;
  onSearchChange: (query: string) => void;
  onSortChange: (sort: string) => void;
  onRefresh: () => void;
}

const sortOptions = [
  { value: "recent", label: "Recent" },
  { value: "popular", label: "Popular" },
  { value: "replies", label: "Replies" },
  { value: "views", label: "Views" },
];

export default function MobileSearchFilters({
  searchQuery,
  sortBy,
  loading,
  onSearchChange,
  onSortChange,
  onRefresh,
}: MobileSearchFiltersProps) {
  return (
    <div className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] lg:hidden">
      <section className="px-4 py-4">
        <div className="mb-3">
          <SearchField
            aria-label="Search discussions"
            placeholder="Search discussions..."
            shape="rounded"
            value={searchQuery}
            onChange={onSearchChange}
          />
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <AdminDropdown options={sortOptions} value={sortBy} onChange={onSortChange} className="w-full" />
          </div>
          <Link
            href="/discussions/new"
            className="inline-flex h-10 shrink-0 items-center rounded-xl bg-accent-600 px-4 text-body-medium text-text-white transition-colors hover:bg-accent-700"
          >
            New
          </Link>
        </div>
      </section>
    </div>
  );
}
