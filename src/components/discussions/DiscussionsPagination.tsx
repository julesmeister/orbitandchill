"use client";

import { Pagination } from "@/components/base/pagination/pagination";

interface DiscussionsPaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

export default function DiscussionsPagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
}: DiscussionsPaginationProps) {
  if (totalPages <= 1) return null;

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  return (
    <div className="flex flex-col gap-3 border-t border-separator-border p-6 md:flex-row md:items-center md:justify-between">
      <p className="text-body-regular text-text-secondary">
        Showing{" "}
        <span className="text-body-medium text-text-primary">
          {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, totalItems)}
        </span>{" "}
        of <span className="text-body-medium text-text-primary">{totalItems}</span> discussions
      </p>
      <Pagination page={currentPage} totalPages={totalPages} onChange={onPageChange} />
    </div>
  );
}
