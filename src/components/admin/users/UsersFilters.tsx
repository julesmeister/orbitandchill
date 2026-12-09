import AdminDropdown from "@/components/reusable/AdminDropdown";
import { SearchField } from "@/components/base/search-field/search-field";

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
  return (
    <div className="border-b border-separator-border bg-background-secondary-default px-4 py-3 md:px-8 md:py-4">
      <div className="flex flex-wrap items-center gap-3">
        <AdminDropdown
          options={["5", "10", "15", "25", "50"]}
          value={itemsPerPage.toString()}
          onChange={(value) => {
            onItemsPerPageChange(parseInt(value, 10));
            onPageReset();
          }}
          label="Show"
        />
        <AdminDropdown
          options={["Named Users", "All Users", "Anonymous Users", "Active Users"]}
          value={userFilter}
          onChange={onUserFilterChange}
        />
        <AdminDropdown
          options={["Last 30 days", "Last 7 days", "Last 24 hours"]}
          value={timeFilter}
          onChange={onTimeFilterChange}
        />
        <div className="min-w-48 flex-1">
          <SearchField
            aria-label="Search users"
            placeholder="Search users..."
            shape="rounded"
            value={searchQuery}
            onChange={onSearchChange}
          />
        </div>
      </div>
    </div>
  );
}
