/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { memo, useEffect, useMemo } from 'react';
import { RiChat3Line, RiCheckboxCircleFill } from '@remixicon/react';
import { Chip } from '@/components/base/badges/chip';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { Pagination } from '@/components/base/pagination/pagination';
import { Skeleton, SkeletonText } from '@/components/base/skeleton/skeleton';
import { ScrollFade, useScrollFade } from '@/components/foundations/scroll-fade/scroll-fade';
import { stripHtmlTags } from '@/utils/textUtils';
import { cx } from '@/utils/cx';
import { formatRelativeTime } from './utils';

interface DiscussionListProps {
  discussions: any[];
  selectedDiscussion: any;
  onDiscussionSelect: (discussion: any) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  discussionsPerPage: number;
  totalCount?: number;
  totalPages?: number;
  isLoading?: boolean;
  /** Enables a checkbox per row for bulk actions. */
  checkedIds?: ReadonlySet<string>;
  onToggleChecked?: (discussion: any, checked: boolean) => void;
  onSetPageChecked?: (discussions: any[], checked: boolean) => void;
  /** Disables the checkboxes (e.g. while a bulk run is in progress). */
  isSelectionDisabled?: boolean;
}

const CARD = 'rounded-3xl border border-border-button-default bg-background-primary-default';

const DiscussionRow = memo(function DiscussionRow({
  discussion,
  isSelected,
  onSelect,
  isChecked,
  onToggleChecked,
  isCheckDisabled,
}: {
  discussion: any;
  isSelected: boolean;
  onSelect: (discussion: any) => void;
  isChecked?: boolean;
  onToggleChecked?: (discussion: any, checked: boolean) => void;
  isCheckDisabled?: boolean;
}) {
  const preview = useMemo(
    () => stripHtmlTags(discussion.content || '').substring(0, 200),
    [discussion.content],
  );

  return (
    <li className="flex items-stretch">
      {onToggleChecked && (
        <div className="flex shrink-0 items-start ps-5 pt-[18px]">
          <Checkbox
            aria-label={`Select "${discussion.title}" for bulk seeding`}
            isSelected={!!isChecked}
            isDisabled={isCheckDisabled}
            onChange={(checked) => onToggleChecked(discussion, checked)}
          />
        </div>
      )}
      <div
        role="button"
        tabIndex={0}
        aria-pressed={isSelected}
        onClick={() => onSelect(discussion)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(discussion);
          }
        }}
        className={cx(
          'flex min-w-0 flex-1 cursor-pointer items-start justify-between gap-4 border-s-2 px-5 py-4 transition-colors',
          'outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring',
          isSelected
            ? 'border-accent-600 bg-background-secondary-default'
            : 'border-transparent hover:bg-background-secondary-hover',
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-body-semibold text-text-primary">{discussion.title}</h3>
            {discussion.category && (
              <Chip variant="caption" color="neutral">{discussion.category}</Chip>
            )}
            <Chip variant="caption" color="lime">{discussion.replies} replies</Chip>
          </div>
          <p className="line-clamp-2 text-body-2-regular text-text-secondary">{preview}...</p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-caption-1-medium text-text-tertiary">
            <span>by {discussion.authorName}</span>
            <span aria-hidden>·</span>
            <span>{formatRelativeTime(discussion.createdAt)}</span>
            <span aria-hidden>·</span>
            <span>{discussion.views} views</span>
          </div>
        </div>
        {isSelected && (
          <RiCheckboxCircleFill className="size-5 shrink-0 text-accent-600" aria-hidden />
        )}
      </div>
    </li>
  );
});

function DiscussionListSkeleton() {
  return (
    <div className={cx(CARD, 'divide-y divide-separator-border')} aria-busy="true" aria-label="Loading discussions">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex flex-col gap-3 px-5 py-4">
          <div className="flex items-center gap-2">
            <Skeleton shape="text" className="h-4 w-2/5" />
            <Skeleton shape="text" className="h-4 w-20" />
          </div>
          <SkeletonText lines={2} />
          <Skeleton shape="text" className="h-3 w-1/3" />
        </div>
      ))}
    </div>
  );
}

export default function DiscussionList({
  discussions,
  selectedDiscussion,
  onDiscussionSelect,
  currentPage,
  setCurrentPage,
  discussionsPerPage,
  totalCount = 0,
  totalPages = 0,
  isLoading = false,
  checkedIds,
  onToggleChecked,
  onSetPageChecked,
  isSelectionDisabled = false,
}: DiscussionListProps) {
  const fade = useScrollFade();
  const resetFade = fade.reset;

  // A new page starts at the top, so the fade starts hidden again.
  useEffect(() => {
    resetFade();
  }, [currentPage, resetFade]);

  if (isLoading && discussions.length === 0) {
    return <DiscussionListSkeleton />;
  }

  if (discussions.length === 0 && !isLoading && currentPage === 1) {
    return (
      <div className={cx(CARD, 'flex flex-col items-center gap-2 p-12 text-center')}>
        <RiChat3Line className="size-12 text-foreground-icon-quaternary" aria-hidden />
        <h3 className="text-headline-medium text-text-primary">No discussions found</h3>
        <p className="text-body-regular text-text-secondary">Try adjusting your search terms or filters.</p>
      </div>
    );
  }

  const startIndex = (currentPage - 1) * discussionsPerPage + 1;
  const endIndex = Math.min(currentPage * discussionsPerPage, totalCount);
  const selectedId = selectedDiscussion?.id;
  const checkedOnPage = checkedIds ? discussions.filter((d) => checkedIds.has(d.id)).length : 0;

  return (
    <section className={cx(CARD, 'flex flex-col overflow-hidden')} aria-busy={isLoading || undefined}>
      {onSetPageChecked && discussions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator-border px-5 py-3">
          <Checkbox
            isSelected={checkedOnPage === discussions.length}
            isIndeterminate={checkedOnPage > 0 && checkedOnPage < discussions.length}
            isDisabled={isSelectionDisabled}
            onChange={(checked) => onSetPageChecked(discussions, checked)}
          >
            Select this page
          </Checkbox>
          {checkedIds && checkedIds.size > 0 && (
            <span className="text-body-2-regular text-text-secondary">{checkedIds.size} selected</span>
          )}
        </div>
      )}
      <div className="relative min-h-0">
        <ul
          key={currentPage}
          onScroll={fade.onScroll}
          className="max-h-[640px] divide-y divide-separator-border overflow-y-auto overscroll-contain"
        >
          {discussions.map((discussion) => (
            <DiscussionRow
              key={discussion.id}
              discussion={discussion}
              isSelected={selectedId === discussion.id}
              onSelect={onDiscussionSelect}
              isChecked={checkedIds?.has(discussion.id)}
              onToggleChecked={onToggleChecked}
              isCheckDisabled={isSelectionDisabled}
            />
          ))}
        </ul>
        <ScrollFade progress={fade.progress} />
      </div>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-separator-border px-5 py-3">
          <p className="text-body-2-regular text-text-secondary">
            {totalCount > 0 ? <>Showing {startIndex}-{endIndex} of {totalCount}</> : <>No results</>}
          </p>
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onChange={setCurrentPage}
            aria-label="Discussion pages"
          />
        </div>
      )}
    </section>
  );
}
