import React from "react";
import { BlogPaginationInfo } from "@/types/blog";
import { Button } from "@/components/base/buttons/button";
import { Pagination } from "@/components/base/pagination/pagination";

interface BlogPaginationProps {
  paginationInfo: BlogPaginationInfo;
  onPageChange: (page: number) => void;
}

const BlogPagination: React.FC<BlogPaginationProps> = ({ paginationInfo, onPageChange }) => {
  const { currentPage, totalPages, totalPosts, postsPerPage } = paginationInfo;
  const startPost = (currentPage - 1) * postsPerPage + 1;
  const endPost = Math.min(currentPage * postsPerPage, totalPosts);

  return (
    <div className="mt-12 border-t border-separator-border pt-8">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <p className="text-body-regular text-text-secondary">
          Showing <span className="text-body-medium text-text-primary">{startPost}</span> to{" "}
          <span className="text-body-medium text-text-primary">{endPost}</span> of{" "}
          <span className="text-body-medium text-text-primary">{totalPosts}</span> posts
        </p>
        {totalPages > 1 && (
          <>
            <div className="hidden sm:block">
              <Pagination page={currentPage} totalPages={totalPages} onChange={onPageChange} />
            </div>
            <div className="flex items-center gap-2 sm:hidden">
              <Button variant="secondary" size="small" disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}>
                Previous
              </Button>
              <span className="text-body-medium text-text-secondary">
                Page {currentPage} of {totalPages}
              </span>
              <Button variant="secondary" size="small" disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)}>
                Next
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BlogPagination;
