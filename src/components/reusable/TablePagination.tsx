"use client";
import { Pagination } from "@/components/base/pagination/pagination";

interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  startIndex: number;
  endIndex: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (itemsPerPage: number) => void;
  showItemsPerPageSelector?: boolean;
  itemsPerPageOptions?: number[];
  /** Kept so existing callers still compile. The new design ignores it. */
  backgroundColor?: string;
  label?: string;
}

export default function TablePagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  startIndex,
  endIndex,
  onPageChange,
  onItemsPerPageChange,
  showItemsPerPageSelector = false,
  itemsPerPageOptions = [5, 10, 25, 50],
  label = "entries",
}: TablePaginationProps) {
  const from = totalItems === 0 ? 0 : startIndex + 1;
  const to = Math.min(endIndex, totalItems);

  return (
    <div className="flex flex-col gap-3 border-t border-separator-border bg-background-primary-default px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-body-regular text-text-secondary">
          Showing <span className="text-body-medium text-text-primary">{from}</span> to{" "}
          <span className="text-body-medium text-text-primary">{to}</span> of{" "}
          <span className="text-body-medium text-text-primary">{totalItems}</span> {label}
        </p>
        {showItemsPerPageSelector && onItemsPerPageChange && (
          <label className="flex items-center gap-2 text-body-regular text-text-secondary">
            Show
            <select
              value={itemsPerPage}
              onChange={(e) => onItemsPerPageChange(parseInt(e.target.value, 10))}
              className="h-8 rounded-lg border border-border-button-default bg-background-primary-default px-2 text-body-medium text-text-primary shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              {itemsPerPageOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {totalPages > 1 && (
        <Pagination page={currentPage} totalPages={totalPages} onChange={onPageChange} />
      )}
    </div>
  );
}
