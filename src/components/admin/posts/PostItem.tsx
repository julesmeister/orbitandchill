/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { memo, useCallback, useMemo } from 'react';
import {
  RiDeleteBinLine,
  RiExternalLinkLine,
  RiPencilLine,
  RiStarFill,
  RiStarLine,
} from '@remixicon/react';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { Chip } from '@/components/base/badges/chip';
import { stripHtmlTags } from '@/utils/textUtils';
import { formatRelativeTime, formatDetailedDateTime } from '@/utils/dateFormatting';
import StatusBadge from './StatusBadge';
import ActionButton from './ActionButton';
import MetaSeparator from './MetaSeparator';
import type { Thread } from './types';

interface PostItemProps {
  thread: Thread;
  isSelected: boolean;
  onSelect: (threadId: string) => void;
  onEdit: (thread: Thread) => void;
  onDelete: (thread: Thread) => void;
  onTogglePin: (thread: Thread) => void;
  /** Changes periodically so relative times re-render while memoized. */
  timeTick?: number;
}

const MAX_EXCERPT = 150;

function PostItem({
  thread,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
  onTogglePin
}: PostItemProps) {
  const excerpt = useMemo(() => {
    const source = thread.excerpt || thread.content;
    const text = stripHtmlTags(source || 'No description available');
    return text.length > MAX_EXCERPT && source ? `${text.substring(0, MAX_EXCERPT)}...` : text.substring(0, MAX_EXCERPT);
  }, [thread.excerpt, thread.content]);

  const viewHref = useMemo(
    () => `/discussions/${thread.slug || thread.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}`,
    [thread.slug, thread.title]
  );

  const handleSelect = useCallback(() => onSelect(thread.id), [onSelect, thread.id]);
  const handleEdit = useCallback(() => onEdit(thread), [onEdit, thread]);
  const handleDelete = useCallback(() => onDelete(thread), [onDelete, thread]);
  const handleTogglePin = useCallback(() => onTogglePin(thread), [onTogglePin, thread]);

  const isPinned = Boolean(thread.isPinned);
  const wasEdited = Boolean(thread.updatedAt && thread.updatedAt !== thread.createdAt);

  return (
    <div
      className="flex flex-col gap-3 p-3 transition-colors hover:bg-background-secondary-hover data-[selected=true]:bg-background-secondary-default md:p-4 xl:flex-row xl:items-start xl:justify-between xl:gap-4"
      data-selected={isSelected}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3 md:gap-4">
        <Checkbox
          isSelected={isSelected}
          onChange={handleSelect}
          aria-label={`Select "${thread.title}"`}
          className="mt-1"
        />

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-4">
            <h4 className="text-headline-medium text-text-primary lg:min-w-0 lg:flex-1 lg:truncate">{thread.title}</h4>
            <div className="flex flex-wrap items-center gap-1.5 lg:shrink-0">
              {thread.isPinned && (
                <StatusBadge type="featured">
                  <RiStarFill aria-hidden className="size-3" />
                  Featured
                </StatusBadge>
              )}
              <StatusBadge type={thread.isBlogPost ? 'blog' : 'forum'}>
                {thread.isBlogPost ? 'Blog' : 'Forum'}
              </StatusBadge>
              <StatusBadge type={thread.isPublished ? 'published' : 'draft'}>
                {thread.isPublished ? 'Published' : 'Draft'}
              </StatusBadge>
            </div>
          </div>

          <p className="line-clamp-2 text-body-2-regular text-text-secondary">{excerpt}</p>

          <div className="flex flex-wrap items-center gap-2 text-caption-1-medium text-text-tertiary">
            <span>by {thread.authorName || 'Unknown Author'}</span>
            <MetaSeparator />
            <span>{thread.category}</span>
            <MetaSeparator />
            <span
              title={formatDetailedDateTime(thread.createdAt)}
              className="cursor-help transition-colors hover:text-text-primary"
            >
              {formatRelativeTime(thread.createdAt)}
            </span>
            {wasEdited && (
              <>
                <MetaSeparator />
                <span
                  title={`Updated: ${formatDetailedDateTime(thread.updatedAt)}`}
                  className="cursor-help text-text-secondary transition-colors hover:text-text-primary"
                >
                  edited {formatRelativeTime(thread.updatedAt)}
                </span>
              </>
            )}
            <MetaSeparator />
            <span>{thread.views} views</span>
            <MetaSeparator />
            <span>{thread.likes} likes</span>
            {thread.tags.length > 0 && (
              <>
                <MetaSeparator />
                <div className="flex flex-wrap items-center gap-1">
                  {thread.tags.slice(0, 3).map((tag: string, idx: number) => (
                    <Chip key={idx} variant="caption" color="soft" className="rounded-full px-2 py-0.5">
                      {tag}
                    </Chip>
                  ))}
                  {thread.tags.length > 3 && (
                    <Chip variant="caption" color="soft" className="rounded-full px-2 py-0.5">
                      +{thread.tags.length - 3}
                    </Chip>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 self-start ps-7 md:ps-8 xl:ps-0">
        <ActionButton
          href={viewHref}
          title={`View ${thread.isBlogPost ? 'blog post' : 'discussion'}`}
          variant="view"
          icon={RiExternalLinkLine}
          label="View"
        />

        {Boolean(thread.isBlogPost) && (
          <ActionButton
            onClick={handleTogglePin}
            title={isPinned ? "Unpin from featured" : "Pin as featured"}
            variant="pin"
            icon={isPinned ? RiStarFill : RiStarLine}
            isActive={isPinned}
            label={isPinned ? "Unpin" : "Pin"}
          />
        )}

        <ActionButton
          onClick={handleEdit}
          title="Edit"
          variant="edit"
          icon={RiPencilLine}
          label="Edit"
        />

        <ActionButton
          onClick={handleDelete}
          title="Delete"
          variant="delete"
          icon={RiDeleteBinLine}
          label="Delete"
        />
      </div>
    </div>
  );
}

export default memo(PostItem);
