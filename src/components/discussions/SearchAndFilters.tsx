"use client";

import Select from '../reusable/Select';

interface SearchAndFiltersProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortBy: string;
  setSortBy: (sort: string) => void;
}

const sortOptions = [
  { value: "recent", label: "Most Recent" },
  { value: "popular", label: "Most Popular" },
  { value: "replies", label: "Most Replies" },
  { value: "views", label: "Most Views" }
];

export default function SearchAndFilters({
  searchQuery,
  setSearchQuery,
  sortBy,
  setSortBy
}: SearchAndFiltersProps) {
  return (
    <div className="bg-background-primary-default rounded-lg border border-separator-border p-6 mb-6">
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        {/* Search */}
        <div className="flex-1 relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-text-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-border-button-default rounded-lg focus:ring-2 focus:ring-border-focus-ring focus:border-transparent transition-colors duration-200"
            placeholder="Search discussions, topics, or tags..."
          />
        </div>

        {/* Sort */}
        <div className="min-w-[180px]">
          <Select
            options={sortOptions}
            value={sortBy}
            onChange={setSortBy}
            placeholder="Sort by..."
          />
        </div>

        {/* Mobile New Discussion Button */}
        <button className="lg:hidden bg-accent-600 text-text-white px-6 py-3 rounded-lg font-medium hover:bg-accent-700 transition-colors whitespace-nowrap">
          Start Discussion
        </button>
      </div>
    </div>
  );
}