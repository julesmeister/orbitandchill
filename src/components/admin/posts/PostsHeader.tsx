/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo, useMemo } from 'react';
import type { ComponentType } from 'react';
import {
  RiAddLine,
  RiArticleLine,
  RiChat3Line,
  RiCheckboxCircleLine,
  RiFolderTransferLine,
  RiPriceTag3Line,
  RiRefreshLine,
  RiTimeLine,
} from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { formatRelativeTime } from '@/utils/dateFormatting';

interface Thread {
  id: string;
  isBlogPost: boolean;
  isPublished: boolean;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

interface TotalCounts {
  blogPosts: number;
  forumThreads: number;
  published: number;
  total: number;
}

interface PostsHeaderProps {
  threads: Thread[];
  totalCounts: TotalCounts;
  onCategoryManagerToggle: () => void;
  onUncategorizedManagerToggle: () => void;
  onCreatePost: () => void;
  onRefresh: () => void;
  /** Changes periodically so relative times re-render while memoized. */
  timeTick?: number;
}

type IconComponent = ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

function StatTile({ icon: Icon, value, label }: { icon: IconComponent; value: string | number; label: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-separator-border bg-background-secondary-default p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-caption-1-medium text-text-secondary">{label}</span>
        <Icon aria-hidden className="size-4 text-foreground-icon-tertiary" />
      </div>
      <span className="text-title-2-semibold text-text-primary">{value}</span>
    </div>
  );
}

function ResponsiveLabel({ full, short }: { full: string; short: string }) {
  return (
    <>
      <span className="hidden sm:inline">{full}</span>
      <span className="sm:hidden">{short}</span>
    </>
  );
}

function PostsHeader({
  threads,
  totalCounts,
  onCategoryManagerToggle,
  onUncategorizedManagerToggle,
  onCreatePost,
  onRefresh
}: PostsHeaderProps) {
  // Use totalCounts for accurate statistics instead of current page threads
  const { blogPosts: blogPostsCount, forumThreads: forumThreadsCount, published: publishedCount } = totalCounts;

  const mostRecentTimestamp = useMemo(() => {
    if (threads.length === 0) return null;
    const mostRecentThread = threads.reduce((latest, current) =>
      new Date(current.updatedAt || current.createdAt) > new Date(latest.updatedAt || latest.createdAt) ? current : latest
    );
    return mostRecentThread.updatedAt || mostRecentThread.createdAt;
  }, [threads]);
  // Formatted on every render so the `timeTick` prop refreshes it
  const mostRecentActivity = mostRecentTimestamp ? formatRelativeTime(mostRecentTimestamp) : null;

  return (
    <section className="rounded-3xl border border-border-button-default bg-background-primary-default">
      <div className="flex flex-col gap-3 border-b border-separator-border p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-title-2-semibold text-text-primary">Posts & Threads</h2>
          <p className="text-body-2-regular text-text-secondary">Manage content and categories</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="small"
            leadingIcon={RiPriceTag3Line}
            onClick={onCategoryManagerToggle}
            title="Manage Categories"
          >
            <ResponsiveLabel full="Categories" short="Cat." />
          </Button>
          <Button
            variant="secondary"
            size="small"
            leadingIcon={RiFolderTransferLine}
            onClick={onUncategorizedManagerToggle}
            title="Manage Uncategorized Posts"
          >
            <ResponsiveLabel full="Organize" short="Org." />
          </Button>
          <Button
            variant="secondary"
            size="small"
            leadingIcon={RiRefreshLine}
            onClick={onRefresh}
            title="Refresh Posts List"
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="small"
            leadingIcon={RiAddLine}
            onClick={onCreatePost}
            title="Create New Post"
          >
            <ResponsiveLabel full="Create New Post" short="Create" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 p-4 md:grid-cols-4">
        <StatTile icon={RiArticleLine} value={blogPostsCount} label="Blog Posts" />
        <StatTile icon={RiChat3Line} value={forumThreadsCount} label="Forum Threads" />
        <StatTile icon={RiCheckboxCircleLine} value={publishedCount} label="Published" />
        <StatTile
          icon={RiTimeLine}
          value={mostRecentActivity || '—'}
          label={threads.length > 0 ? 'Last Activity' : 'No Activity'}
        />
      </div>
    </section>
  );
}

export default memo(PostsHeader);
