/* eslint-disable @typescript-eslint/no-unused-vars */

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BlogPaginationInfo } from '@/types/blog';

interface BlogPaginationProps {
  paginationInfo: BlogPaginationInfo;
  onPageChange: (page: number) => void;
}

const BlogPagination: React.FC<BlogPaginationProps> = ({
  paginationInfo,
  onPageChange
}) => {
  const { currentPage, totalPages, totalPosts, postsPerPage } = paginationInfo;

  // Calculate the range of posts being displayed
  const startPost = (currentPage - 1) * postsPerPage + 1;
  const endPost = Math.min(currentPage * postsPerPage, totalPosts);

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxPagesToShow = 7;
    
    if (totalPages <= maxPagesToShow) {
      // Show all pages if total is less than max
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show first page
      pages.push(1);
      
      if (currentPage > 3) {
        pages.push('...');
      }
      
      // Show pages around current page
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      
      if (currentPage < totalPages - 2) {
        pages.push('...');
      }
      
      // Show last page
      pages.push(totalPages);
    }
    
    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="mt-12 border-t border-separator-border pt-8">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Post count info */}
        <div className="text-sm text-text-secondary">
          Showing <span className="font-medium text-text-primary">{startPost}</span> to{' '}
          <span className="font-medium text-text-primary">{endPost}</span> of{' '}
          <span className="font-medium text-text-primary">{totalPosts}</span> posts
        </div>

        {/* Pagination controls */}
        <nav className="flex items-center space-x-2">
          {/* Previous button */}
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`flex items-center px-3 py-2 text-sm font-medium border rounded-none transition-colors duration-200 ${
              currentPage === 1
                ? 'bg-background-secondary-default text-text-tertiary border-separator-border cursor-not-allowed'
                : 'bg-background-primary-default text-text-secondary border-border-button-default hover:bg-background-secondary-hover hover:border-border-button-hover'
            }`}
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Previous
          </button>

          {/* Page numbers */}
          <div className="hidden sm:flex items-center space-x-1">
            {pageNumbers.map((page, index) => (
              <React.Fragment key={index}>
                {page === '...' ? (
                  <span className="px-3 py-2 text-text-tertiary">...</span>
                ) : (
                  <button
                    onClick={() => onPageChange(page as number)}
                    className={`px-3 py-2 text-sm font-medium border rounded-none transition-colors duration-200 ${
                      currentPage === page
                        ? 'bg-text-primary text-text-white border-separator-border'
                        : 'bg-background-primary-default text-text-secondary border-border-button-default hover:bg-background-secondary-hover hover:border-border-button-hover'
                    }`}
                    aria-label={`Go to page ${page}`}
                  >
                    {page}
                  </button>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Mobile page indicator */}
          <div className="sm:hidden text-sm font-medium text-text-secondary">
            Page {currentPage} of {totalPages}
          </div>

          {/* Next button */}
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`flex items-center px-3 py-2 text-sm font-medium border rounded-none transition-colors duration-200 ${
              currentPage === totalPages
                ? 'bg-background-secondary-default text-text-tertiary border-separator-border cursor-not-allowed'
                : 'bg-background-primary-default text-text-secondary border-border-button-default hover:bg-background-secondary-hover hover:border-border-button-hover'
            }`}
            aria-label="Next page"
          >
            Next
            <ChevronRight className="w-4 h-4 ml-1" />
          </button>
        </nav>
      </div>

      {/* Jump to page (optional enhancement) */}
      <div className="mt-4 flex items-center justify-center sm:hidden">
        <label htmlFor="page-select" className="sr-only">
          Go to page
        </label>
        <select
          id="page-select"
          value={currentPage}
          onChange={(e) => onPageChange(Number(e.target.value))}
          className="px-3 py-2 text-sm border border-border-button-default rounded-none focus:outline-none focus:border-border-focus-ring"
        >
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <option key={page} value={page}>
              Page {page}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default BlogPagination;