/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { memo, useMemo } from 'react';
import { RiFileList3Line } from '@remixicon/react';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { Pagination } from '@/components/base/pagination/pagination';
import { Select, SelectItem } from '@/components/base/select/select';
import { Skeleton, SkeletonText } from '@/components/base/skeleton/skeleton';
import PostItem from './PostItem';
import { formatCurrentTime, formatRelativeTime } from '@/utils/dateFormatting';
import type { Thread } from './types';

interface PostsListProps {
  // Data
  filteredThreads: Thread[];
  currentPosts: Thread[];
  threads: Thread[];
  
  // Pagination
  currentPage: number;
  totalPages: number;
  postsPerPage: number;
  indexOfFirstPost: number;
  indexOfLastPost: number;
  totalThreads: number;
  
  // Filter and UI state
  filter: string;
  isLoading: boolean;
  
  // Selection state
  selectedPosts: Set<string>;
  
  // Event handlers
  onSelectAll: (currentPosts: Thread[]) => void;
  onSelectPost: (postId: string) => void;
  onEdit: (thread: Thread) => void;
  onDelete: (thread: Thread) => void;
  onTogglePin: (thread: Thread) => void;
  onPageChange: (page: number) => void;
  onPostsPerPageChange: (postsPerPage: number) => void;

  /** Changes periodically so relative times re-render while memoized. */
  timeTick?: number;
}

const POSTS_PER_PAGE_OPTIONS = [5, 10, 20, 50];
const SKELETON_ROWS = [1, 2, 3, 4, 5];

function PostRowSkeleton() {
  return (
    <div className="flex flex-col gap-3 p-3 md:flex-row md:items-start md:justify-between md:gap-4 md:p-4">
      <div className="flex flex-1 items-start gap-3 md:gap-4">
        <Skeleton shape="text" className="mt-1 size-4" />
        <div className="flex flex-1 flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <Skeleton shape="text" className="h-5 w-full sm:w-3/4" />
            <div className="flex gap-1.5">
              <Skeleton shape="text" className="h-6 w-12" />
              <Skeleton shape="text" className="h-6 w-16" />
            </div>
          </div>
          <SkeletonText lines={2} lineClassName="h-3" />
          <div className="flex flex-wrap items-center gap-2 md:gap-4">
            <Skeleton shape="text" className="h-3 w-20" />
            <Skeleton shape="text" className="h-3 w-16" />
            <Skeleton shape="text" className="h-3 w-14" />
            <Skeleton shape="text" className="h-3 w-12" />
          </div>
        </div>
      </div>
      <div className="flex gap-1 ps-7 md:ps-0">
        <Skeleton className="size-8 rounded-lg" />
        <Skeleton className="size-8 rounded-lg" />
        <Skeleton className="size-8 rounded-lg" />
      </div>
    </div>
  );
}

function PostsList({
  filteredThreads,
  currentPosts,
  threads,
  currentPage,
  totalPages,
  postsPerPage,
  indexOfFirstPost,
  indexOfLastPost,
  totalThreads,
  filter,
  isLoading,
  selectedPosts,
  onSelectAll,
  onSelectPost,
  onEdit,
  onDelete,
  onTogglePin,
  onPageChange,
  onPostsPerPageChange,
  timeTick
}: PostsListProps) {
  const mostRecentCreatedAt = useMemo(() => {
    if (threads.length === 0) return null;
    return threads.reduce((latest, current) =>
      new Date(current.createdAt) > new Date(latest.createdAt) ? current : latest
    ).createdAt;
  }, [threads]);
  // Formatted on every render so the `timeTick` prop refreshes it
  const mostRecent = mostRecentCreatedAt ? formatRelativeTime(mostRecentCreatedAt) : null;

  const selectedOnPage = useMemo(
    () => currentPosts.reduce((count, post) => (selectedPosts.has(post.id) ? count + 1 : count), 0),
    [currentPosts, selectedPosts]
  );
  const allSelected = selectedPosts.size === currentPosts.length && currentPosts.length > 0;

  const heading = filter === 'all' ? 'All Posts' : `${filter.charAt(0).toUpperCase() + filter.slice(1)} Posts`;

  return (
    <section
      aria-busy={isLoading || undefined}
      className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default"
    >
      <div className="flex flex-col gap-3 border-b border-separator-border p-3 md:flex-row md:items-center md:justify-between md:p-4">
        <div className="flex items-center gap-3 md:gap-4">
          {currentPosts.length > 0 && (
            <Checkbox
              isSelected={allSelected}
              isIndeterminate={!allSelected && selectedOnPage > 0}
              onChange={() => onSelectAll(currentPosts)}
            >
              <span className="hidden text-body-2-medium text-text-secondary sm:inline">Select all on page</span>
              <span className="text-body-2-medium text-text-secondary sm:hidden">Select all</span>
            </Checkbox>
          )}
          <h3 className="text-headline-medium text-text-primary">{heading}</h3>
        </div>
        <div className="flex flex-col gap-0.5 text-body-2-regular text-text-secondary md:items-end">
          <span>Showing {indexOfFirstPost + 1}-{Math.min(indexOfLastPost, totalThreads)} of {totalThreads} posts</span>
          {mostRecent && (
            <span className="text-caption-1-medium text-text-tertiary">Most recent: {mostRecent}</span>
          )}
        </div>
      </div>

      <div className="divide-y divide-separator-border">
        {isLoading ? (
          SKELETON_ROWS.map((i) => <PostRowSkeleton key={i} />)
        ) : filteredThreads.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-8 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-background-tertiary-default">
              <RiFileList3Line aria-hidden className="size-6 text-foreground-icon-tertiary" />
            </span>
            <p className="text-body-regular text-text-secondary">No posts found matching the current filter.</p>
          </div>
        ) : (
          currentPosts.map((thread: any) => (
            <PostItem
              key={thread.id}
              thread={thread}
              isSelected={selectedPosts.has(thread.id)}
              onSelect={onSelectPost}
              onEdit={onEdit}
              onDelete={onDelete}
              onTogglePin={onTogglePin}
              timeTick={timeTick}
            />
          ))
        )}
      </div>

      {filteredThreads.length > 0 && totalPages <= 1 && (
        <div className="border-t border-separator-border bg-background-secondary-default px-3 py-2 text-center text-caption-1-medium text-text-tertiary md:px-4">
          Times updated {formatCurrentTime()} • Showing all {filteredThreads.length} posts
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex flex-col gap-4 border-t border-separator-border px-3 py-3 md:px-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="text-body-2-medium text-text-primary">Page {currentPage} of {totalPages}</span>
            <span className="text-caption-1-medium text-text-tertiary">Times updated {formatCurrentTime()}</span>
          </div>

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onChange={(page) => onPageChange(Math.min(Math.max(page, 1), totalPages))}
            aria-label="Posts pagination"
            className="lg:w-auto lg:flex-1 lg:justify-center"
          />

          <div className="flex items-center justify-center gap-2 lg:justify-end">
            <span className="text-body-2-medium text-text-secondary">Posts per page</span>
            <Select
              aria-label="Posts per page"
              size="sm"
              selectedKey={String(postsPerPage)}
              onSelectionChange={(key) => {
                if (key != null) onPostsPerPageChange(parseInt(String(key), 10));
              }}
            >
              {POSTS_PER_PAGE_OPTIONS.map((n) => (
                <SelectItem key={n} id={String(n)}>{String(n)}</SelectItem>
              ))}
            </Select>
          </div>
        </div>
      )}
    </section>
  );
}

export default memo(PostsList);
