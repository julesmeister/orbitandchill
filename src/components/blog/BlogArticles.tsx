/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import Link from "next/link";
import { RiArrowLeftLine, RiBookOpenLine } from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { Select, SelectItem } from "@/components/base/select/select";
import { Skeleton, SkeletonText } from "@/components/base/skeleton/skeleton";
import type { BlogFilters, BlogPaginationInfo, BlogPost } from "@/types/blog";
import { cx } from "@/utils/cx";
import BlogPagination from "./BlogPagination";
import BlogPostCard from "./BlogPostCard";

const BackIcon = ({ className }: { className?: string }) => <RiArrowLeftLine aria-hidden="true" className={cx(className, "rtl:rotate-180")} />;

interface BlogArticlesProps {
  title: string;
  posts: BlogPost[];
  filters: BlogFilters;
  paginationInfo: BlogPaginationInfo;
  isLoading: boolean;
  error: string | null;
  onFiltersChange: (filters: BlogFilters) => void;
  onPageChange: (page: number) => void;
  categoryName?: string;
}

export default function BlogArticles({ title, posts, filters, paginationInfo, isLoading, error, onFiltersChange, onPageChange, categoryName }: BlogArticlesProps) {
  const clearFilters = () => onFiltersChange({ category: filters.category, sortBy: "newest" });

  return (
    <section aria-labelledby="blog-articles-heading" className="min-w-0">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-caption-1-semibold text-text-tertiary">THE JOURNAL</p>
          <h2 id="blog-articles-heading" className="mt-1 text-title-2-semibold text-text-primary">{title}</h2>
          {!isLoading && !error && <p className="mt-1 text-body-2-regular text-text-secondary">{paginationInfo.totalPosts} article{paginationInfo.totalPosts === 1 ? "" : "s"}{filters.searchQuery ? " found" : " to explore"}</p>}
        </div>
        <Select
          aria-label="Sort articles"
          selectedKey={filters.sortBy || "newest"}
          onSelectionChange={(key) => {
            if (key === "newest" || key === "oldest" || key === "popular") onFiltersChange({ ...filters, sortBy: key });
          }}
        >
          <SelectItem id="newest">Newest first</SelectItem>
          <SelectItem id="oldest">Oldest first</SelectItem>
          <SelectItem id="popular">Most popular</SelectItem>
        </Select>
      </div>
      {isLoading && <div role="status" aria-label="Loading articles" aria-busy="true" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => <div key={index} className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5"><Skeleton className="h-40 w-full" /><Skeleton className="h-6 w-24" /><SkeletonText lines={3} /><Skeleton className="h-8 w-32" /></div>)}
      </div>}
      {!isLoading && error && <div role="alert" className="rounded-3xl border border-border-error-default bg-background-tertiary-error p-6 text-body-regular text-text-error-primary">Unable to load articles: {error}</div>}
      {!isLoading && !error && posts.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-background-secondary-default"><RiBookOpenLine aria-hidden="true" className="size-6 text-foreground-icon-secondary" /></span>
          <h3 className="text-title-3-semibold text-text-primary">No articles found</h3>
          <p className="max-w-md text-body-2-regular text-text-secondary">{filters.searchQuery || filters.tags?.length ? "Try a different search or clear your filters." : categoryName ? `Check back later for new articles in ${categoryName}.` : "There are no articles to show yet."}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {(filters.searchQuery || Boolean(filters.tags?.length)) && <Button variant="secondary" onClick={clearFilters}>Clear filters</Button>}
            {categoryName && <Link href="/blog" legacyBehavior passHref><ButtonLink variant="secondary" leadingIcon={BackIcon}>Browse all articles</ButtonLink></Link>}
          </div>
        </div>
      )}
      {!isLoading && !error && posts.length > 0 && <>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{posts.map((post) => <BlogPostCard key={post.id} post={post} />)}</div>
        {paginationInfo.totalPages > 1 && <BlogPagination paginationInfo={paginationInfo} onPageChange={onPageChange} />}
      </>}
    </section>
  );
}
