/* eslint-disable @typescript-eslint/no-unused-vars */
import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";

interface DiscussionsPagePaginationProps {
  loading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  indexOfFirstItem: number;
  indexOfLastItem: number;
  totalItems: number;
  generatePageNumbers: () => (number | string)[];
  hasNextPage: boolean;
  hasPrevPage: boolean;
  onPageChange: (page: number) => void;
}

/**
 * Pagination Component for Discussions Page
 */
export default function DiscussionsPagePagination({
  loading,
  error,
  currentPage,
  totalPages,
  indexOfFirstItem,
  indexOfLastItem,
  totalItems,
  generatePageNumbers,
  hasNextPage,
  hasPrevPage,
  onPageChange
}: DiscussionsPagePaginationProps) {
  // Don't show pagination if loading, error, or only one page
  if (loading || error || totalPages <= 1) {
    return null;
  }

  return (
    <div className="border-t border-separator-border p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-text-secondary">
          Showing{" "}
          <span className="font-medium text-text-primary">
            {indexOfFirstItem + 1}-
            {Math.min(indexOfLastItem, totalItems)}
          </span>{" "}
          of{" "}
          <span className="font-medium text-text-primary">
            {totalItems}
          </span>{" "}
          discussions
        </div>

        <div className="text-sm text-text-secondary">
          Page{" "}
          <span className="font-medium text-text-primary">{currentPage}</span>{" "}
          of{" "}
          <span className="font-medium text-text-primary">{totalPages}</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2">
        {/* Previous Button */}
        <Button
          variant="ghost"
          size="small"
          leadingIcon={RiArrowLeftSLine}
          className="inline-flex"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={!hasPrevPage}
        >
          Previous
        </Button>

        {/* Page Numbers */}
        <div className="flex items-center gap-1 mx-4">
          {generatePageNumbers().map((pageNumber, index) => {
            if (pageNumber === "...") {
              return (
                <div key={`ellipsis-${index}`} className="flex items-center justify-center w-10 h-10">
                  <span className="text-text-tertiary">...</span>
                </div>
              );
            }

            const isCurrentPage = pageNumber === currentPage;
            return (
              <Button
                variant={isCurrentPage ? "primary" : "ghost"}
                size="small"
                key={pageNumber}
                onClick={() => onPageChange(pageNumber as number)}
              >
                {pageNumber}
              </Button>
            );
          })}
        </div>

        {/* Next Button */}
        <Button
          variant="ghost"
          size="small"
          trailingIcon={RiArrowRightSLine}
          className="inline-flex"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={!hasNextPage}
        >
          Next
        </Button>
      </div>
    </div>
  );
}