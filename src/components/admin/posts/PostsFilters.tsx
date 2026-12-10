/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo, useMemo } from 'react';
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';
import { Counter } from '@/components/base/badges/counter';
import type { PostsFilter } from './types';

interface Thread {
  id: string;
  isBlogPost: boolean;
  isPublished: boolean;
  isPinned: boolean;
}

interface PostsFiltersProps {
  threads: Thread[];
  currentFilter: PostsFilter;
  onFilterChange: (filter: PostsFilter) => void;
}

function PostsFilters({ threads, currentFilter, onFilterChange }: PostsFiltersProps) {
  const filterOptions = useMemo(() => {
    let blog = 0;
    let published = 0;
    let featured = 0;
    for (const t of threads) {
      if (t.isBlogPost) blog++;
      if (t.isPublished) published++;
      if (t.isPinned) featured++;
    }
    return [
      { key: 'all' as const, label: 'All Posts', count: threads.length },
      { key: 'published' as const, label: 'Published', count: published },
      { key: 'draft' as const, label: 'Drafts', count: threads.length - published },
      { key: 'blog' as const, label: 'Blog Posts', count: blog },
      { key: 'forum' as const, label: 'Forum Threads', count: threads.length - blog },
      { key: 'featured' as const, label: 'Featured', count: featured },
    ];
  }, [threads]);

  return (
    <div className="overflow-x-auto rounded-3xl border border-border-button-default bg-background-primary-default p-3">
      <SegmentedControl
        aria-label="Filter posts"
        selectedKeys={[currentFilter]}
        onSelectionChange={(keys) => {
          const [next] = Array.from(keys) as PostsFilter[];
          if (next) onFilterChange(next);
        }}
      >
        {filterOptions.map(({ key, label, count }) => (
          <SegmentedControlItem key={key} id={key} className="gap-1.5">
            {label}
            <Counter color={currentFilter === key ? 'primary' : 'neutral'}>{count}</Counter>
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
}

export default memo(PostsFilters);
